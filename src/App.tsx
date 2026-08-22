import React, { useState, useEffect, useCallback } from 'react';
import { MediaUploader } from './components/MediaUploader';
import { ModelSelector } from './components/ModelSelector';
import { MotionControl } from './components/MotionControl';
import { ProcessingOverlay } from './components/ProcessingOverlay';
import { ResultViewer } from './components/ResultViewer';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { LandingPage } from './components/LandingPage';
import {
  executeWireflowWorkflow,
  checkBackendConfigStatus,
} from './services/wireflowClient';
import {
  KlingModelConfig,
  KlingModelId,
  DurationOption,
  AspectRatioOption,
  ResolutionOption,
  FpsOption,
  GenerationStep,
  BackendConfigStatus,
  MediaItemValue,
  DetectedImageRatioInfo,
} from './types';
import { Zap, Sparkles, Workflow, MessageSquare } from 'lucide-react';

const WIREFLOW_MODELS: KlingModelConfig[] = [
  {
    id: 'kling-3-pro',
    name: 'Kling 3.0 Pro',
    version: '3.0 Pro',
    modelVersionCode: 'kling-v3-pro',
    nodeType: 'video:kling_video_3_pro_motion_control',
    mode: 'pro',
    description: 'High-definition 3.0 Pro Kling Motion Control',
    maxDuration: 15,
  },
  {
    id: 'kling-3-standard',
    name: 'Kling 3.0 Standard',
    version: '3.0 Std',
    modelVersionCode: 'kling-v3-std',
    nodeType: 'video:kling_video_3_std_motion_control',
    mode: 'standard',
    description: 'Next-gen Kling 3.0 Standard Motion Control',
    maxDuration: 15,
  },
  {
    id: 'kling-2-6-pro',
    name: 'Kling 2.6 Pro',
    version: '2.6 Pro',
    modelVersionCode: 'kling-v2.6-pro',
    nodeType: 'video:kling_video_2_6_pro_motion_control',
    mode: 'pro',
    description: 'Professional high dynamic Kling 2.6 Pro model',
    maxDuration: 10,
  },
  {
    id: 'kling-2-6-standard',
    name: 'Kling 2.6 Standard',
    version: '2.6 Std',
    modelVersionCode: 'kling-v2.6-std',
    nodeType: 'video:kling_video_2_6_std_motion_control',
    mode: 'standard',
    description: 'Standard Kling 2.6 efficient motion transfer',
    maxDuration: 10,
  },
];

export default function App() {
  const [backendStatus, setBackendStatus] = useState<BackendConfigStatus>({
    configured: true,
    hasApiKey: true,
    hasWorkflowId: true,
    maskedWorkflowId: 'direct-engine',
    status: 'WIREFLOW BACKEND CONNECTED',
  });

  const [isApiModalOpen, setIsApiModalOpen] = useState(false);

  // Landing page ditampilkan lebih dulu, lalu masuk ke tools generator
  const [view, setView] = useState<'landing' | 'tools'>('landing');

  // Model & Media Inputs
  const [models] = useState<KlingModelConfig[]>(WIREFLOW_MODELS);
  const [selectedModelId, setSelectedModelId] = useState<KlingModelId>('kling-3-pro');

  const [imageState, setImageState] = useState<MediaItemValue>({
    file: null,
    url: null,
    previewUrl: null,
    mode: 'file',
  });

  const [videoState, setVideoState] = useState<MediaItemValue>({
    file: null,
    url: null,
    previewUrl: null,
    mode: 'file',
  });

  const [motionPrompt, setMotionPrompt] = useState<string>(
    'Animate the exact subject and background from the provided image reference, maintaining the same visual style, colors, and composition, with smooth cinematic motion.'
  );

  // Video & Motion Settings
  const [autoMatchRatio, setAutoMatchRatio] = useState<boolean>(true);
  const [detectedRatioInfo, setDetectedRatioInfo] = useState<DetectedImageRatioInfo | null>(null);
  const [duration, setDuration] = useState<DurationOption>('5s');
  const [ratio, setRatio] = useState<AspectRatioOption>('9:16');
  const [resolution, setResolution] = useState<ResolutionOption>('720p');
  const [fps, setFps] = useState<FpsOption>('24fps');
  const [motion] = useState<number>(50);

  // Otomatis Deteksi Ukuran & Rasio Gambar Referensi (Auto-Match Ratio)
  useEffect(() => {
    if (!imageState.previewUrl) {
      setDetectedRatioInfo(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageState.previewUrl;

    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (!width || !height) return;

      const aspectValue = width / height;
      let matchedRatio: AspectRatioOption = '9:16';
      let orientation: 'portrait' | 'landscape' | 'square' = 'portrait';
      let label = 'Portrait';

      if (aspectValue >= 1.25) {
        // Landscape (16:9)
        matchedRatio = '16:9';
        orientation = 'landscape';
        label = 'Landscape';
      } else if (aspectValue <= 0.8) {
        // Portrait (9:16)
        matchedRatio = '9:16';
        orientation = 'portrait';
        label = 'Portrait';
      } else {
        // Square (1:1)
        matchedRatio = '1:1';
        orientation = 'square';
        label = 'Square';
      }

      const info: DetectedImageRatioInfo = {
        ratio: matchedRatio,
        label,
        orientation,
        width,
        height,
        aspectValue,
      };

      setDetectedRatioInfo(info);

      // Jika fitur Auto-Match aktif, otomatis samakan rasio video dengan rasio gambar!
      if (autoMatchRatio) {
        setRatio(matchedRatio);
      }
    };
  }, [imageState.previewUrl, autoMatchRatio]);

  // Generation Lifecycle
  const [step, setStep] = useState<GenerationStep>('idle');
  const [progressText, setProgressText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [resultVideoUrl, setResultVideoUrl] = useState<string | null>(null);

  const refreshBackendStatus = useCallback(async () => {
    const status = await checkBackendConfigStatus();
    setBackendStatus(status);
  }, []);

  useEffect(() => {
    refreshBackendStatus();
  }, [refreshBackendStatus]);

  const handleGenerate = async () => {
    // 1. Validasi Character Image
    const hasImage = Boolean(imageState.file || (imageState.url && imageState.url.trim()));
    if (!hasImage) {
      alert('Silakan upload CHARACTER IMAGE (atau masukkan link URL) terlebih dahulu.');
      return;
    }

    // 2. Validasi Reference / Driver Video
    const hasVideo = Boolean(videoState.file || (videoState.url && videoState.url.trim()));
    if (!hasVideo) {
      alert('Silakan upload DRIVER / REFERENCE VIDEO (atau masukkan link URL) terlebih dahulu.');
      return;
    }

    const currentModel = models.find((m) => m.id === selectedModelId) || models[0];

    // 3. Initiate Execution Request Direct to Target API (Binary FormData streaming)
    setStep('validating');
    setProgressText('Memvalidasi media & mengirim payload via FormData binary streaming...');
    setErrorMsg('');

    try {
      const result = await executeWireflowWorkflow(
        {
          model: currentModel,
          characterImage: imageState.url,
          characterImageFile: imageState.file,
          referenceVideo: videoState.url,
          referenceVideoFile: videoState.file,
          motionPrompt,
          motionStrength: motion,
          duration,
          resolution,
          aspectRatio: ratio,
          fps,
        },
        (text, currentStep) => {
          setProgressText(text);
          setStep(currentStep);
        }
      );

      if (result.success && result.videoUrl) {
        setResultVideoUrl(result.videoUrl);
        setStep('completed');
      } else {
        setStep('failed');
        setErrorMsg(result.message || result.error || 'Eksekusi workflow gagal diproses.');
      }
    } catch (err: any) {
      setStep('failed');
      setErrorMsg(err?.message || 'Terjadi kesalahan koneksi saat pengiriman langsung.');
    }
  };

  const handleResetAgain = () => {
    setResultVideoUrl(null);
    setStep('idle');
    setErrorMsg('');
    setProgressText('');
  };

  const selectedModel = models.find((m) => m.id === selectedModelId) || models[0];

  if (view === 'landing') {
    return (
      <LandingPage
        onStart={() => {
          setView('tools');
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  return (
    <main
      id="tools-motion-app"
      className="w-full min-h-screen bg-[#07070a] text-zinc-100 flex flex-col items-center justify-start p-3.5 sm:p-4 selection:bg-purple-600"
    >
      {/* Centered Container */}
      <div className="w-full max-w-md flex flex-col gap-4 pb-8">
        {/* HEADER WITH TITLE & DIRECT ENGINE BADGE */}
        <header id="main-header" className="flex items-center justify-between pt-1 px-1">
          <button
            type="button"
            onClick={() => setView('landing')}
            aria-label="Kembali ke halaman utama"
            className="flex items-center gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center shadow-lg glow-purple">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg sm:text-xl font-black tracking-tight text-white uppercase">
              TOOLS MOTION
            </h1>
          </button>

          {/* DIRECT API BADGE / MODAL TRIGGER */}
          <button
            id="btn-open-wireflow-modal"
            type="button"
            onClick={() => setIsApiModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-bold border transition-all active:scale-95 bg-purple-950/60 border-purple-500/50 text-purple-300 shadow-sm glow-purple cursor-pointer hover:bg-purple-900/60"
          >
            <Workflow className="w-3.5 h-3.5 text-purple-400" />
            <span>DIRECT API</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </button>
        </header>

        {/* CONDITIONAL VIEW: RESULT OR FLOW FORM */}
        {resultVideoUrl ? (
          <ResultViewer
            videoUrl={resultVideoUrl}
            model={selectedModel}
            duration={duration}
            ratio={ratio}
            autoMatched={autoMatchRatio}
            onAgain={handleResetAgain}
          />
        ) : (
          <div id="flow-form-container" className="w-full flex flex-col gap-3.5">
            {/* 1. MEDIA UPLOAD (DUAL-MODE IMAGE & VIDEO WITH ZERO-MEMORY STREAMING) */}
            <MediaUploader
              imageState={imageState}
              videoState={videoState}
              onImageChange={setImageState}
              onVideoChange={setVideoState}
              disabled={step !== 'idle'}
            />

            {/* OPTIONAL MOTION PROMPT INPUT */}
            <div className="flex flex-col gap-2 p-3.5 rounded-[20px] bg-zinc-900/40 border border-zinc-800/80 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase flex items-center gap-1.5">
                  <MessageSquare className="w-3 h-3 text-purple-400" />
                  CINEMATIC MOTION PROMPT
                </span>
                {motionPrompt && (
                  <button
                    type="button"
                    onClick={() => setMotionPrompt('')}
                    className="text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    Hapus
                  </button>
                )}
              </div>
              <textarea
                id="input-motion-prompt"
                rows={2}
                value={motionPrompt}
                onChange={(e) => setMotionPrompt(e.target.value)}
                placeholder="Deskripsikan gaya gerak kamera, subjek, dan pencahayaan..."
                disabled={step !== 'idle'}
                className="w-full px-3 py-2 text-xs rounded-xl bg-zinc-950/70 border border-zinc-800 focus:border-purple-500 text-zinc-200 placeholder:text-zinc-600 outline-none transition-colors resize-none leading-relaxed"
              />

              {/* PROMPT PRESET CHIPS */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setMotionPrompt(
                      'Animate the exact subject and background from the provided image reference, maintaining the same visual style, colors, and composition, with smooth cinematic motion.'
                    )
                  }
                  className="px-2 py-0.5 rounded-lg bg-purple-950/50 hover:bg-purple-900/60 border border-purple-500/30 text-[10px] text-purple-300 font-medium transition-all"
                >
                  ✨ Exact Subject & Background
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMotionPrompt(
                      'Smooth cinematic camera motion keeping subject identity and original lighting completely consistent, realistic depth of field.'
                    )
                  }
                  className="px-2 py-0.5 rounded-lg bg-blue-950/50 hover:bg-blue-900/60 border border-blue-500/30 text-[10px] text-blue-300 font-medium transition-all"
                >
                  🎬 Cinematic Depth & Lighting
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMotionPrompt(
                      'Natural subtle ambient movement, realistic breathing, retaining exact texture, clothing, and background features.'
                    )
                  }
                  className="px-2 py-0.5 rounded-lg bg-zinc-950/80 hover:bg-zinc-800 border border-zinc-700 text-[10px] text-zinc-300 font-medium transition-all"
                >
                  🍃 Subtle Ambient Motion
                </button>
              </div>
            </div>

            {/* 2. KLING MODEL SELECTION (4 MODELS) */}
            <ModelSelector
              models={models}
              selectedModelId={selectedModelId}
              onSelectModel={setSelectedModelId}
              isApiConnected={true}
              disabled={step !== 'idle'}
            />

            {/* 3. AUTO-MATCH RATIO, DURATION, RESOLUTION & FPS */}
            <MotionControl
              autoMatchRatio={autoMatchRatio}
              onAutoMatchRatioChange={setAutoMatchRatio}
              detectedRatioInfo={detectedRatioInfo}
              duration={duration}
              onDurationChange={setDuration}
              resolution={resolution}
              onResolutionChange={setResolution}
              fps={fps}
              onFpsChange={setFps}
              disabled={step !== 'idle'}
            />

            {/* 4. BIG GENERATE BUTTON - DIRECTLY USABLE */}
            <button
              id="btn-generate-main"
              type="button"
              onClick={handleGenerate}
              disabled={step !== 'idle'}
              className="w-full h-15 mt-1 rounded-[22px] bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 active:scale-[0.98] text-white font-black text-lg tracking-wider uppercase flex items-center justify-center gap-3 shadow-2xl glow-purple transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-5 h-5 text-purple-200" />
              GENERATE
            </button>
          </div>
        )}
      </div>

      {/* DIRECT API SETTINGS MODAL */}
      <ApiSettingsModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        backendStatus={backendStatus}
        onRefreshStatus={refreshBackendStatus}
      />

      {/* GENERATION STATUS OVERLAY MODAL */}
      <ProcessingOverlay
        step={step}
        progressText={progressText}
        errorMsg={errorMsg}
        onRetry={handleGenerate}
        onDismiss={() => setStep('idle')}
        onOpenApiSettings={() => setIsApiModalOpen(true)}
      />
    </main>
  );
}
