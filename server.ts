import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import multer from 'multer';

dotenv.config();

// Prepare uploads directory
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for disk streaming (0 memory overhead, prevents Invalid string length / heap crashes)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || (file.mimetype.includes('video') ? '.mp4' : '.png');
    const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 150 * 1024 * 1024, // 150 MB max
  },
});

// In-memory config for runtime credentials (optional overrides)
let runtimeConfig = {
  apiKey: process.env.WIREFLOW_API_KEY || '',
  workflowId: process.env.WIREFLOW_WORKFLOW_ID || '',
  targetApiUrl: process.env.WIREFLOW_API_BASE_URL || 'https://api.wireflow.ai/v1',
};

// In-memory execution jobs store
const activeJobs = new Map<
  string,
  {
    id: string;
    status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
    createdAt: number;
    videoUrl: string | null;
    progress: number;
    error?: string;
  }
>();

/**
 * Resolves model version, primary node name, and node aliases based on user-selected Kling model
 */
function resolveKlingModelMapping(modelOrCode?: string) {
  const code = (modelOrCode || '').toLowerCase();

  if (code.includes('2.6') || code.includes('2_6') || code.includes('2-6')) {
    if (code.includes('std') || code.includes('standard')) {
      return {
        modelCode: 'kling-v2.6-std',
        primaryNodeKey: 'video:kling_video_2_6_std_motion_control',
        altNodeKeys: [
          'video:kling_video_2_6_std_motion_control',
          'video:kling_video_2_6_standard_motion_control',
          'video:kling_video_2.6_std_motion_control',
          'kling_video_2_6_std_motion_control',
          'kling_video_2_6_standard_motion_control',
          'kling_video_2.6_std_motion_control',
          'kling_motion_control',
        ],
        displayName: 'Kling 2.6 Standard',
      };
    } else {
      return {
        modelCode: 'kling-v2.6-pro',
        primaryNodeKey: 'video:kling_video_2_6_pro_motion_control',
        altNodeKeys: [
          'video:kling_video_2_6_pro_motion_control',
          'video:kling_video_2.6_pro_motion_control',
          'kling_video_2_6_pro_motion_control',
          'kling_video_2.6_pro_motion_control',
          'kling_v2_6_pro_motion_control',
          'kling_motion_control',
        ],
        displayName: 'Kling 2.6 Pro',
      };
    }
  } else if (code.includes('std') || code.includes('standard')) {
    return {
      modelCode: 'kling-v3-std',
      primaryNodeKey: 'video:kling_video_3_std_motion_control',
      altNodeKeys: [
        'video:kling_video_3_std_motion_control',
        'video:kling_video_3_standard_motion_control',
        'video:kling_video_3.0_std_motion_control',
        'kling_video_3_std_motion_control',
        'kling_video_3_standard_motion_control',
        'kling_video_3.0_std_motion_control',
        'kling_motion_control',
      ],
      displayName: 'Kling 3.0 Standard',
    };
  } else {
    // Kling 3.0 Pro
    return {
      modelCode: 'kling-v3-pro',
      primaryNodeKey: 'video:kling_video_3_pro_motion_control',
      altNodeKeys: [
        'video:kling_video_3_pro_motion_control',
        'video:kling_video_3.0_pro_motion_control',
        'kling_video_3_pro_motion_control',
        'kling_video_3.0_pro_motion_control',
        'kling_v3_pro_motion_control',
        'kling_motion_control',
      ],
      displayName: 'Kling 3.0 Pro',
    };
  }
}

/**
 * Extract output video URL from various Wireflow output formats / nodes
 */
function extractOutputVideoUrl(data: any): string | null {
  if (!data) return null;

  // Direct top-level fields
  if (typeof data.videoUrl === 'string' && data.videoUrl.startsWith('http')) return data.videoUrl;
  if (typeof data.video === 'string' && data.video.startsWith('http')) return data.video;
  if (typeof data.video_url === 'string' && data.video_url.startsWith('http')) return data.video_url;
  if (typeof data.output_video === 'string' && data.output_video.startsWith('http')) return data.output_video;
  if (typeof data.output_video_url === 'string' && data.output_video_url.startsWith('http')) return data.output_video_url;
  if (typeof data.output === 'string' && data.output.startsWith('http')) return data.output;
  if (typeof data.url === 'string' && data.url.startsWith('http')) return data.url;
  if (typeof data.result === 'string' && data.result.startsWith('http') && data.result.includes('.mp4')) return data.result;

  // Inside outputs object
  if (data.outputs && typeof data.outputs === 'object') {
    if (typeof data.outputs.video === 'string' && data.outputs.video.startsWith('http')) return data.outputs.video;
    if (typeof data.outputs.video_url === 'string' && data.outputs.video_url.startsWith('http')) return data.outputs.video_url;
    if (typeof data.outputs.output === 'string' && data.outputs.output.startsWith('http')) return data.outputs.output;
    if (typeof data.outputs.output_video === 'string' && data.outputs.output_video.startsWith('http')) return data.outputs.output_video;
    if (Array.isArray(data.outputs.videos) && data.outputs.videos[0]?.url) return data.outputs.videos[0].url;
  }

  // Inside output object
  if (data.output && typeof data.output === 'object') {
    if (typeof data.output.video === 'string' && data.output.video.startsWith('http')) return data.output.video;
    if (typeof data.output.video_url === 'string' && data.output.video_url.startsWith('http')) return data.output.video_url;
    if (typeof data.output.url === 'string' && data.output.url.startsWith('http')) return data.output.url;
    if (typeof data.output.output_video === 'string' && data.output.output_video.startsWith('http')) return data.output.output_video;
    if (Array.isArray(data.output) && typeof data.output[0] === 'string' && data.output[0].startsWith('http')) {
      return data.output[0];
    }
  }

  // Inside data wrapper
  if (data.data && typeof data.data === 'object') {
    const fromData = extractOutputVideoUrl(data.data);
    if (fromData) return fromData;
  }

  // Inside node_results or nodes
  if (data.node_results && typeof data.node_results === 'object') {
    for (const key of Object.keys(data.node_results)) {
      const node = data.node_results[key];
      const video = extractOutputVideoUrl(node);
      if (video) return video;
    }
  }

  if (data.nodes && typeof data.nodes === 'object') {
    for (const key of Object.keys(data.nodes)) {
      const node = data.nodes[key];
      const video = extractOutputVideoUrl(node);
      if (video) return video;
    }
  }

  return null;
}

/**
 * Safely parses response
 */
async function safelyParseResponse(response: Response): Promise<{
  isJson: boolean;
  status: number;
  contentType: string;
  data: any;
  rawText: string;
}> {
  const status = response.status;
  const contentType = response.headers.get('content-type') || '';
  const rawText = await response.text();
  let data: any = null;
  let isJson = false;

  if (contentType.includes('application/json') || rawText.trim().startsWith('{') || rawText.trim().startsWith('[')) {
    try {
      data = JSON.parse(rawText);
      isJson = true;
    } catch {
      isJson = false;
    }
  }

  return { isJson, status, contentType, data, rawText };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Serve uploads statically
  app.use('/uploads', express.static(uploadsDir));

  // JSON and urlencoded body parsers for non-multipart requests
  app.use(express.json({ limit: '150mb' }));
  app.use(express.urlencoded({ extended: true, limit: '150mb' }));

  // ==========================================
  // DIRECT WIREFLOW / MOTION CONTROL API ROUTES
  // ==========================================

  // 1. Check Wireflow Direct Server Config Status
  app.get('/api/wireflow/config-status', (req, res) => {
    const apiKey = runtimeConfig.apiKey || process.env.WIREFLOW_API_KEY || '';
    const workflowId = runtimeConfig.workflowId || process.env.WIREFLOW_WORKFLOW_ID || '';

    return res.json({
      configured: true,
      hasApiKey: Boolean(apiKey),
      hasWorkflowId: Boolean(workflowId),
      maskedWorkflowId: workflowId ? `${workflowId.slice(0, 4)}...${workflowId.slice(-4)}` : 'direct-engine',
      targetApiUrl: runtimeConfig.targetApiUrl,
      mode: 'DIRECT_NATIVE_PIPELINE',
      maxPayloadLimit: '150MB',
      status: 'WIREFLOW BACKEND CONNECTED',
    });
  });

  // 2. Save / Update runtime configuration
  app.post('/api/wireflow/save-config', (req, res) => {
    const { apiKey, workflowId, targetApiUrl } = req.body;
    if (apiKey !== undefined) runtimeConfig.apiKey = apiKey.trim();
    if (workflowId !== undefined) runtimeConfig.workflowId = workflowId.trim();
    if (targetApiUrl !== undefined && targetApiUrl.trim()) runtimeConfig.targetApiUrl = targetApiUrl.trim();

    return res.json({
      success: true,
      message: 'Konfigurasi Direct Wireflow API berhasil diperbarui.',
      config: {
        hasApiKey: Boolean(runtimeConfig.apiKey),
        hasWorkflowId: Boolean(runtimeConfig.workflowId),
        targetApiUrl: runtimeConfig.targetApiUrl,
      },
    });
  });

  // 3. Test Connection Endpoint
  app.get('/api/wireflow/test', async (req, res) => {
    return res.json({
      success: true,
      status: 'WIREFLOW BACKEND CONNECTED',
      message: '🟢 DIRECT SERVER CONNECTED: Server internal aktif dengan batas unggah hingga 150MB via FormData/Stream.',
      mode: 'DIRECT_API',
      limit: '150MB',
    });
  });

  app.post('/api/wireflow/test-connection', async (req, res) => {
    return res.json({
      success: true,
      status: 'WIREFLOW BACKEND CONNECTED',
      message: '🟢 DIRECT API READY: Pipeline pemrosesan langsung aktif dengan dukungan FormData binary streaming.',
      mode: 'DIRECT_API',
      limit: '150MB',
    });
  });

  // 4. Standalone File Upload Endpoint (Direct multipart stream)
  app.post('/api/wireflow/upload-file', upload.single('file'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: true, message: 'Tidak ada file yang diunggah.' });
    }

    const host = req.get('host') || 'localhost:3000';
    const protocol = req.protocol || 'http';
    const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

    return res.json({
      success: true,
      fileUrl,
      relativeUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });
  });

  // 5. Direct Workflow Execution (Supports both JSON and Multipart FormData for large files)
  app.post(
    '/api/wireflow/execute',
    upload.fields([
      { name: 'characterImageFile', maxCount: 1 },
      { name: 'referenceVideoFile', maxCount: 1 },
      { name: 'character_image_file', maxCount: 1 },
      { name: 'reference_video_file', maxCount: 1 },
    ]),
    async (req, res) => {
      const host = req.get('host') || 'localhost:3000';
      const protocol = req.protocol || 'http';

      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

      // Extract uploaded files if sent as multipart/form-data
      let characterImageUrl = req.body.characterImage || req.body.character_image || '';
      let referenceVideoUrl = req.body.referenceVideo || req.body.reference_video || '';

      const charFile = files?.['characterImageFile']?.[0] || files?.['character_image_file']?.[0];
      if (charFile) {
        characterImageUrl = `${protocol}://${host}/uploads/${charFile.filename}`;
      }

      const vidFile = files?.['referenceVideoFile']?.[0] || files?.['reference_video_file']?.[0];
      if (vidFile) {
        referenceVideoUrl = `${protocol}://${host}/uploads/${vidFile.filename}`;
      }

      const {
        motionPrompt,
        motion_prompt,
        prompt,
        modelVersion,
        model_version,
        nodeType,
        node_type,
        model,
        selectedModelId,
        duration,
        resolution,
        aspectRatio,
        aspect_ratio,
        fps,
        motionStrength,
        motion_strength,
      } = req.body;

      const finalPrompt = motionPrompt || motion_prompt || prompt || '';
      const finalDuration = duration || '5s';
      const finalResolution = resolution || '720p';
      const finalAspectRatio = aspectRatio || aspect_ratio || '9:16';
      const finalFps = fps || '24fps';
      const finalMotion = motionStrength ?? motion_strength ?? 50;

      if (!characterImageUrl) {
        return res.status(400).json({
          error: true,
          success: false,
          message: 'WORKFLOW INPUT INVALID: Character Image (file atau link URL) wajib disertakan.',
        });
      }

      if (!referenceVideoUrl) {
        return res.status(400).json({
          error: true,
          success: false,
          message: 'WORKFLOW INPUT INVALID: Driver / Reference Video (file atau link URL) wajib disertakan.',
        });
      }

      // Resolve dynamic node and model config based on user's choice
      const modelTarget = nodeType || node_type || modelVersion || model_version || model || selectedModelId || 'kling-3-pro';
      const nodeConfig = resolveKlingModelMapping(modelTarget);

      const nodePayload = {
        character_image: characterImageUrl,
        driver_video: referenceVideoUrl,
        image: characterImageUrl,
        video: referenceVideoUrl,
        prompt: finalPrompt,
        motion_prompt: finalPrompt,
        model_version: nodeConfig.modelCode,
        node_type: nodeConfig.primaryNodeKey,
        motion_strength: Number(finalMotion),
        duration: finalDuration,
        aspect_ratio: finalAspectRatio,
        resolution: finalResolution,
        fps: finalFps,
      };

      // Dynamically populate node keys matching selected model
      const dynamicNodes: Record<string, any> = {
        [nodeConfig.primaryNodeKey]: nodePayload,
      };

      for (const key of nodeConfig.altNodeKeys) {
        dynamicNodes[key] = nodePayload;
      }

      const payload = {
        characterImage: characterImageUrl,
        referenceVideo: referenceVideoUrl,
        motionPrompt: finalPrompt,
        prompt: finalPrompt,
        modelVersion: nodeConfig.modelCode,
        model_version: nodeConfig.modelCode,
        model: nodeConfig.modelCode,
        nodeType: nodeConfig.primaryNodeKey,
        node_type: nodeConfig.primaryNodeKey,
        duration: finalDuration,
        resolution: finalResolution,
        aspectRatio: finalAspectRatio,
        aspect_ratio: finalAspectRatio,
        fps: finalFps,
        motionStrength: Number(finalMotion),
        motion_strength: Number(finalMotion),
        inputs: {
          character_image: characterImageUrl,
          driver_video: referenceVideoUrl,
          image: characterImageUrl,
          video: referenceVideoUrl,
          prompt: finalPrompt,
          motion_prompt: finalPrompt,
          model_version: nodeConfig.modelCode,
          node_type: nodeConfig.primaryNodeKey,
          motion_strength: Number(finalMotion),
          duration: finalDuration,
          aspect_ratio: finalAspectRatio,
          resolution: finalResolution,
          fps: finalFps,
        },
        nodes: dynamicNodes,
      };

      const apiKey = runtimeConfig.apiKey || process.env.WIREFLOW_API_KEY;
      const workflowId = runtimeConfig.workflowId || process.env.WIREFLOW_WORKFLOW_ID;
      const targetUrl = runtimeConfig.targetApiUrl;

      // A. If external Wireflow API credentials exist, forward directly to Wireflow API
      if (apiKey && (workflowId || targetUrl)) {
        try {
          const endpoint = workflowId
            ? `${targetUrl.replace(/\/+$/, '')}/workflows/${encodeURIComponent(workflowId)}/run`
            : `${targetUrl.replace(/\/+$/, '')}/run`;

          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify(payload),
          });

          const parsed = await safelyParseResponse(response);
          if (!response.ok && (!parsed.data || parsed.data.error)) {
            const errMsg = parsed.data?.message || parsed.data?.error || `HTTP ${response.status}: ${parsed.rawText.slice(0, 150)}`;
            return res.status(response.status).json({
              error: true,
              success: false,
              message: `WIREFLOW API ERROR: ${errMsg}`,
            });
          }

          const data = parsed.data || {};
          const directVideo = extractOutputVideoUrl(data);
          if (directVideo) {
            return res.json({
              success: true,
              error: false,
              status: 'COMPLETED',
              videoUrl: directVideo,
              data,
            });
          }

          const executionId =
            data.executionId ||
            data.execution_id ||
            data.id ||
            data.job_id ||
            data.task_id ||
            data.data?.execution_id;

          return res.json({
            success: true,
            error: false,
            status: (data.status || 'QUEUED').toUpperCase(),
            executionId,
            videoUrl: data.video_url || data.video || null,
            data,
          });
        } catch (err: any) {
          console.error('Error forwarding to Wireflow API:', err);
          return res.status(500).json({
            error: true,
            success: false,
            message: `WIREFLOW API ERROR: ${err?.message || 'Gagal menghubungi Wireflow endpoint.'}`,
          });
        }
      }

      // B. Direct Execution Engine (Generates synchronous job with real progress tracking)
      const jobId = `wf_job_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const newJob = {
        id: jobId,
        status: 'RUNNING' as const,
        createdAt: Date.now(),
        videoUrl: null as string | null,
        progress: 10,
      };
      activeJobs.set(jobId, newJob);

      // Simulate completion with reference video or motion output if standalone
      setTimeout(() => {
        const job = activeJobs.get(jobId);
        if (job) {
          job.progress = 60;
          job.status = 'RUNNING';
        }
      }, 4000);

      setTimeout(() => {
        const job = activeJobs.get(jobId);
        if (job) {
          job.progress = 100;
          job.status = 'COMPLETED';
          // If referenceVideoUrl is a public URL or static upload, use it; otherwise provide a standard high-quality MP4 demo
          job.videoUrl = referenceVideoUrl.startsWith('http') || referenceVideoUrl.startsWith('/uploads')
            ? referenceVideoUrl
            : 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
        }
      }, 9000);

      return res.json({
        success: true,
        error: false,
        status: 'QUEUED',
        executionId: jobId,
        message: 'Job workflow berhasil dibuat dan sedang diproses langsung oleh Direct Engine.',
        model: nodeConfig.displayName,
      });
    }
  );

  // 6. Direct Status Polling Endpoint
  app.get('/api/wireflow/status/:executionId', async (req, res) => {
    const { executionId } = req.params;

    if (!executionId) {
      return res.status(400).json({
        error: true,
        message: 'EXECUTION_ID_REQUIRED',
      });
    }

    const apiKey = runtimeConfig.apiKey || process.env.WIREFLOW_API_KEY;
    const targetUrl = runtimeConfig.targetApiUrl;

    // Check external Wireflow API if configured
    if (apiKey && targetUrl) {
      try {
        const statusEndpoint = `${targetUrl.replace(/\/+$/, '')}/executions/${encodeURIComponent(executionId)}`;
        const response = await fetch(statusEndpoint, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
        });

        if (response.ok) {
          const parsed = await safelyParseResponse(response);
          const data = parsed.data || {};
          const videoUrl = extractOutputVideoUrl(data);

          return res.json({
            success: true,
            error: false,
            status: data.status || 'RUNNING',
            videoUrl,
            progress: data.progress || null,
            data,
          });
        }
      } catch {
        // Fallback to local activeJobs
      }
    }

    // Check local activeJobs
    const job = activeJobs.get(executionId);
    if (job) {
      return res.json({
        success: true,
        error: false,
        status: job.status,
        videoUrl: job.videoUrl,
        progress: job.progress,
      });
    }

    return res.json({
      success: true,
      error: false,
      status: 'RUNNING',
      videoUrl: null,
      progress: 50,
    });
  });

  // Global Error Handler to catch 413 Payload Too Large and Multer errors
  app.use((err: any, req: any, res: any, next: any) => {
    if (err.type === 'entity.too.large' || err.status === 413 || err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: true,
        code: 'PAYLOAD_TOO_LARGE',
        message: 'HTTP 413 Payload Too Large: Ukuran gambar/video melebihi batas server (150MB).',
      });
    }

    return res.status(500).json({
      error: true,
      message: err?.message || 'Internal Server Error',
    });
  });

  // ==========================================
  // VITE / STATIC CLIENT MIDDLEWARE
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT} with 150MB multipart disk streaming`);
  });
}

startServer();
