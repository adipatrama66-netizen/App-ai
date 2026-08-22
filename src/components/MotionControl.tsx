import React from 'react';
import {
  DurationOption,
  ResolutionOption,
  FpsOption,
  DetectedImageRatioInfo,
} from '../types';
import {
  Clock,
  Video,
  Sparkles,
  Scan,
  Lock,
  Smartphone,
  Monitor,
  Square,
  CheckCircle2,
} from 'lucide-react';

interface MotionControlProps {
  autoMatchRatio: boolean;
  onAutoMatchRatioChange: (enabled: boolean) => void;
  detectedRatioInfo: DetectedImageRatioInfo | null;
  duration: DurationOption;
  onDurationChange: (val: DurationOption) => void;
  resolution: ResolutionOption;
  onResolutionChange: (val: ResolutionOption) => void;
  fps: FpsOption;
  onFpsChange: (val: FpsOption) => void;
  disabled?: boolean;
}

export const MotionControl: React.FC<MotionControlProps> = ({
  autoMatchRatio,
  onAutoMatchRatioChange,
  detectedRatioInfo,
  duration,
  onDurationChange,
  resolution,
  onResolutionChange,
  fps,
  onFpsChange,
  disabled = false,
}) => {
  const durationOptions: DurationOption[] = ['5s', '10s', '15s'];
  const resolutionOptions: ResolutionOption[] = ['720p', '1080p'];
  const fpsOptions: FpsOption[] = ['24fps', '30fps'];

  return (
    <div id="motion-controls-wrapper" className="w-full flex flex-col gap-3">
      {/* ========================================================
          1. FITUR UTAMA: AUTO-MATCH RATIO (SAMAKAN DENGAN GAMBAR)
          ======================================================== */}
      <div
        id="auto-match-ratio-panel"
        className="p-3.5 rounded-[22px] border border-purple-500/40 bg-gradient-to-br from-purple-950/50 via-zinc-900/70 to-indigo-950/50 shadow-lg glow-purple backdrop-blur-md relative"
      >
        {/* Header & Status Indicator */}
        <div className="flex items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300 shadow-sm">
              <Scan className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[12px] font-extrabold tracking-wide text-white uppercase flex items-center gap-1.5">
                AUTO-MATCH RATIO
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </span>
              <span className="text-[10px] text-purple-300/90 font-medium">
                Orientasi Video Otomatis Mengikuti Gambar Referensi
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[10px] text-emerald-300 font-bold bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-500/40">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>AUTO ACTIVE</span>
          </div>
        </div>

        {/* Dynamic Status & Detected Info Box */}
        <div className="flex flex-col gap-2 p-2.5 rounded-xl bg-zinc-950/80 border border-purple-500/25">
          {detectedRatioInfo ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
                  {detectedRatioInfo.ratio === '9:16' && <Smartphone className="w-4.5 h-4.5" />}
                  {detectedRatioInfo.ratio === '16:9' && <Monitor className="w-4.5 h-4.5" />}
                  {detectedRatioInfo.ratio === '1:1' && <Square className="w-4.5 h-4.5" />}
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white tracking-wide">
                      Rasio: {detectedRatioInfo.ratio} ({detectedRatioInfo.label})
                    </span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      SYNCED
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-400 font-mono">
                    Dimensi Gambar: {detectedRatioInfo.width} × {detectedRatioInfo.height} px
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-[10px] text-purple-300 font-semibold bg-purple-950/80 px-2.5 py-1 rounded-full border border-purple-500/40 shrink-0">
                <Lock className="w-3 h-3 text-purple-400" />
                <span>Auto-Locked</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[11px] text-zinc-300">
              <Sparkles className="w-4 h-4 text-purple-400 shrink-0 animate-pulse" />
              <span>
                <b>Deteksi Otomatis Aktif:</b> Unggah gambar referensi di atas untuk otomatis menyesuaikan rasio dan orientasi video (Portrait 9:16 / Landscape 16:9 / Square 1:1).
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          2. DURATION, RESOLUTION & FPS CONTROLS (3-COLUMN CLEAN GRID)
          ======================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {/* DURATION */}
        <div className="flex flex-col gap-2 p-3 rounded-[20px] bg-zinc-900/50 border border-zinc-800/80 backdrop-blur-md">
          <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-indigo-400" />
            DURATION
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {durationOptions.map((opt) => {
              const isSelected = duration === opt;
              return (
                <button
                  key={opt}
                  id={`duration-btn-${opt}`}
                  type="button"
                  onClick={() => onDurationChange(opt)}
                  disabled={disabled}
                  className={`py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-indigo-600/30 text-indigo-200 border-indigo-500 shadow-sm'
                      : 'bg-zinc-950/40 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* RESOLUTION */}
        <div className="flex flex-col gap-2 p-3 rounded-[20px] bg-zinc-900/50 border border-zinc-800/80 backdrop-blur-md">
          <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase flex items-center gap-1.5">
            <Video className="w-3 h-3 text-cyan-400" />
            RESOLUTION
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {resolutionOptions.map((res) => {
              const isSelected = resolution === res;
              return (
                <button
                  key={res}
                  id={`res-btn-${res}`}
                  type="button"
                  onClick={() => onResolutionChange(res)}
                  disabled={disabled}
                  className={`py-1.5 rounded-xl text-xs font-bold font-mono transition-all border cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-cyan-600/30 text-cyan-200 border-cyan-500 shadow-sm'
                      : 'bg-zinc-950/40 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {res}
                </button>
              );
            })}
          </div>
        </div>

        {/* FRAME RATE */}
        <div className="flex flex-col gap-2 p-3 rounded-[20px] bg-zinc-900/50 border border-zinc-800/80 backdrop-blur-md">
          <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            FRAME RATE
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {fpsOptions.map((f) => {
              const isSelected = fps === f;
              return (
                <button
                  key={f}
                  id={`fps-btn-${f}`}
                  type="button"
                  onClick={() => onFpsChange(f)}
                  disabled={disabled}
                  className={`py-1.5 rounded-xl text-xs font-bold font-mono transition-all border cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-emerald-600/30 text-emerald-200 border-emerald-500 shadow-sm'
                      : 'bg-zinc-950/40 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
