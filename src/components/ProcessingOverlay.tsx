import React from 'react';
import { GenerationStep } from '../types';
import {
  UploadCloud,
  Film,
  AlertTriangle,
  RotateCcw,
  Clock,
  Workflow,
  Sparkles,
} from 'lucide-react';

interface ProcessingOverlayProps {
  step: GenerationStep;
  progressText?: string;
  errorMsg?: string;
  onRetry: () => void;
  onDismiss: () => void;
  onOpenApiSettings: () => void;
}

export const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({
  step,
  progressText,
  errorMsg,
  onRetry,
  onDismiss,
  onOpenApiSettings,
}) => {
  if (step === 'idle' || step === 'completed') return null;

  const isValidating = step === 'validating';
  const isUploading = step === 'uploading';
  const isQueued = step === 'queued';
  const isRunning = step === 'running';
  const isRendering = step === 'rendering';
  const isFailed = step === 'failed' || step === 'not_configured';

  const isLiveProcessing = isValidating || isUploading || isQueued || isRunning || isRendering;

  return (
    <div
      id="generation-status-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fadeIn"
    >
      <div
        id="status-card-inner"
        className="w-full max-w-sm rounded-[26px] bg-[#0d0d14] border border-zinc-800 p-6 flex flex-col items-center text-center shadow-2xl glow-purple"
      >
        {/* PROGRESS PHASES (Validating → Uploading → Queued → Running/Rendering) */}
        {isLiveProcessing && (
          <div className="w-full flex flex-col items-center gap-6 my-2">
            {/* Spinning Aura */}
            <div className="relative w-20 h-20 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-500 to-blue-500 animate-spin blur-md opacity-70" />
              <div className="relative w-16 h-16 rounded-full bg-zinc-950 flex items-center justify-center text-purple-400">
                {isValidating && <Workflow className="w-7 h-7 animate-pulse text-purple-400" />}
                {isUploading && <UploadCloud className="w-7 h-7 animate-bounce text-purple-400" />}
                {isQueued && <Clock className="w-7 h-7 animate-pulse text-indigo-400" />}
                {(isRunning || isRendering) && <Film className="w-7 h-7 animate-pulse text-blue-400" />}
              </div>
            </div>

            {/* Current Step Label */}
            <div className="flex flex-col gap-1">
              <span className="text-xl font-black tracking-wider uppercase bg-gradient-to-r from-purple-300 via-white to-blue-300 bg-clip-text text-transparent">
                {isValidating && 'VALIDATING'}
                {isUploading && 'SENDING TO VAL TOWN'}
                {isQueued && 'QUEUED'}
                {isRunning && 'RUNNING'}
                {isRendering && 'RENDERING'}
              </span>
              <span className="text-xs text-zinc-400 font-mono leading-relaxed">
                {progressText ||
                  (isUploading && 'Mengirim payload ke Val Town proxy...') ||
                  (isQueued && 'Menunggu antrian GPU cluster Wireflow...') ||
                  (isRunning && 'Memproses Kling Motion Control...') ||
                  (isRendering && 'Merender video resolusi tinggi...')}
              </span>
            </div>

            {/* Status Step Indicators */}
            <div className="flex items-center gap-1.5 w-full justify-center">
              <div
                className={`flex-1 py-1.5 px-1 rounded-xl text-[10px] font-bold border transition-all text-center ${
                  isValidating || isUploading
                    ? 'bg-purple-600/30 text-purple-200 border-purple-500 shadow-sm'
                    : isQueued || isRunning || isRendering
                    ? 'bg-zinc-900 text-purple-400 border-zinc-800'
                    : 'bg-zinc-900/40 text-zinc-600 border-zinc-800'
                }`}
              >
                Upload
              </div>

              <span className="text-zinc-600 text-xs">→</span>

              <div
                className={`flex-1 py-1.5 px-1 rounded-xl text-[10px] font-bold border transition-all text-center ${
                  isQueued
                    ? 'bg-indigo-600/30 text-indigo-200 border-indigo-500 shadow-sm'
                    : isRunning || isRendering
                    ? 'bg-zinc-900 text-indigo-400 border-zinc-800'
                    : 'bg-zinc-900/40 text-zinc-600 border-zinc-800'
                }`}
              >
                Queued
              </div>

              <span className="text-zinc-600 text-xs">→</span>

              <div
                className={`flex-1 py-1.5 px-1 rounded-xl text-[10px] font-bold border transition-all text-center ${
                  isRunning || isRendering
                    ? 'bg-blue-600/30 text-blue-200 border-blue-500 shadow-sm'
                    : 'bg-zinc-900/40 text-zinc-600 border-zinc-800'
                }`}
              >
                Render
              </div>
            </div>
          </div>
        )}

        {/* FAILED STATE */}
        {isFailed && (
          <div className="w-full flex flex-col items-center gap-4 my-2">
            <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-lg font-black text-red-400 tracking-wider uppercase">
                EKSEKUSI GAGAL
              </h3>
              <p className="text-xs text-zinc-300 max-w-xs font-mono break-words leading-relaxed">
                {errorMsg || 'Terjadi kesalahan saat mengeksekusi workflow di proxy.'}
              </p>
            </div>
            <div className="flex gap-2 w-full pt-2">
              <button
                id="btn-retry-failed"
                type="button"
                onClick={onRetry}
                className="flex-1 py-3.5 rounded-[18px] bg-red-600 hover:bg-red-500 active:scale-95 text-white font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Coba Lagi
              </button>
              <button
                id="btn-dismiss-failed"
                type="button"
                onClick={onDismiss}
                className="px-4 py-3.5 rounded-[18px] bg-zinc-900 hover:bg-zinc-800 active:scale-95 text-zinc-300 font-bold text-xs border border-zinc-800 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
