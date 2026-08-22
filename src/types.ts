export type ApiBackendStatus =
  | 'WIREFLOW BACKEND CONNECTED'
  | 'WIREFLOW BACKEND NOT CONFIGURED'
  | 'CHECKING';

export interface BackendConfigStatus {
  configured: boolean;
  hasApiKey: boolean;
  hasWorkflowId: boolean;
  maskedWorkflowId: string | null;
  status: ApiBackendStatus;
}

export type KlingModelId =
  | 'kling-3-pro'
  | 'kling-3-standard'
  | 'kling-2-6-pro'
  | 'kling-2-6-standard';

export interface KlingModelConfig {
  id: KlingModelId;
  name: string;
  version: string;
  modelVersionCode: string; // The exact model_version string sent to Wireflow (e.g. 'kling-v3-pro', 'kling-v2.6-std')
  nodeType: string; // The primary node type (e.g. 'video:kling_video_3_pro_motion_control', 'video:kling_video_2_6_std_motion_control')
  description: string;
  mode: 'pro' | 'standard';
  maxDuration: number;
}

export type DurationOption = '5s' | '10s' | '15s';
export type AspectRatioOption = '9:16' | '16:9' | '1:1';
export type ResolutionOption = '720p' | '1080p';
export type FpsOption = '24fps' | '30fps';
export type MotionValue = 25 | 50 | 75 | 100 | number;

export interface DetectedImageRatioInfo {
  ratio: AspectRatioOption;
  label: string;
  orientation: 'portrait' | 'landscape' | 'square';
  width: number;
  height: number;
  aspectValue: number;
}

export type WireflowExecutionStatus = 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED';

export type GenerationStep =
  | 'idle'
  | 'validating'
  | 'uploading'
  | 'queued'
  | 'running'
  | 'rendering'
  | 'completed'
  | 'failed'
  | 'not_configured';

export interface MediaItemValue {
  file: File | null;
  url: string | null;
  previewUrl: string | null;
  fileName?: string;
  fileSize?: number;
  mode: 'file' | 'url';
}

export interface WireflowGenerationPayload {
  model: KlingModelConfig;
  characterImage?: string | null; // URL
  characterImageFile?: File | null; // Raw binary File (FormData)
  referenceVideo?: string | null; // URL
  referenceVideoFile?: File | null; // Raw binary File (FormData)
  motionPrompt?: string; // Optional user motion instruction
  motionStrength: number; // 25, 50, 75, 100
  duration: DurationOption;
  resolution: ResolutionOption;
  aspectRatio: AspectRatioOption;
  fps: FpsOption;
}

export interface WireflowGenerationResult {
  success: boolean;
  videoUrl?: string;
  executionId?: string;
  status?: WireflowExecutionStatus;
  error?: string;
  message?: string;
  isNotConfigured?: boolean;
}
