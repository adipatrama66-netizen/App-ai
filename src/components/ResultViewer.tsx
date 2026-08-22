import React, { useRef, useState, useEffect } from 'react';
import { Download, RotateCcw, Play, Pause, Sparkles, AlertCircle, ExternalLink, RefreshCw } from 'lucide-react';
import { KlingModelConfig } from '../types';

interface ResultViewerProps {
  videoUrl: string;
  model?: KlingModelConfig;
  duration: string;
  ratio: string;
  autoMatched?: boolean;
  onAgain: () => void;
}

export const ResultViewer: React.FC<ResultViewerProps> = ({
  videoUrl,
  model,
  duration,
  ratio,
  autoMatched = true,
  onAgain,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
    setIsPlaying(true);
  }, [videoUrl]);

  const togglePlay = () => {
    if (!videoRef.current || hasError) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {
        // Autoplay policy or format constraint
      });
      setIsPlaying(true);
    }
  };

  const handleDownload = () => {
    if (!videoUrl) return;
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = `tools-motion-${Date.now()}.mp4`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleOpenExternal = () => {
    if (videoUrl) {
      window.open(videoUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div id="result-view-container" className="w-full flex flex-col items-center gap-4 animate-fadeIn">
      {/* RESULT BADGE */}
      <div className="w-full flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm font-bold tracking-widest text-emerald-400 uppercase">
            RESULT
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono bg-zinc-900/60 px-2.5 py-1 rounded-full border border-zinc-800">
          <span>{model?.name || 'Kling'}</span>
          <span>•</span>
          <span>{ratio}</span>
          <span>•</span>
          <span>{duration}</span>
        </div>
      </div>

      {/* FULLSCREEN/MOBILE LARGE VIDEO PLAYER */}
      <div
        id="result-video-wrapper"
        onClick={togglePlay}
        className="relative w-full rounded-[24px] overflow-hidden border border-purple-500/50 bg-black shadow-2xl glow-purple cursor-pointer group flex items-center justify-center aspect-[9/16] max-h-[68vh]"
      >
        {!hasError && videoUrl ? (
          <video
            ref={videoRef}
            src={videoUrl}
            autoPlay
            loop
            playsInline
            preload="auto"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onError={(e) => {
              e.preventDefault();
              setHasError(true);
            }}
            className="w-full h-full object-contain bg-black"
          />
        ) : (
          /* Fallback when browser cannot decode video codec directly */
          <div className="flex flex-col items-center justify-center p-6 text-center gap-3 bg-zinc-950">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Sparkles className="w-7 h-7 animate-pulse" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm font-bold text-white uppercase tracking-wider">
                Video Berhasil Dibuat
              </span>
              <p className="text-xs text-zinc-400 max-w-xs leading-relaxed">
                Video telah selesai dirender. Anda dapat langsung mengunduh atau memutarnya di tab baru jika browser memerlukan codec khusus.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setHasError(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-zinc-300 hover:text-white flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Coba Putar Ulang
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenExternal();
                }}
                className="px-3 py-1.5 rounded-xl bg-purple-600/30 border border-purple-500 text-xs text-purple-200 hover:bg-purple-600/50 flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Buka di Tab Baru
              </button>
            </div>
          </div>
        )}

        {/* Play/Pause Overlay indicator */}
        {!hasError && !isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-xs transition-opacity">
            <div className="w-16 h-16 rounded-full bg-purple-600/80 border border-white/20 flex items-center justify-center text-white shadow-xl">
              <Play className="w-7 h-7 ml-1" />
            </div>
          </div>
        )}

        {/* Top Gradient Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-xs font-semibold text-white">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>{autoMatched ? `Auto-Match ${ratio}` : `Ratio ${ratio}`}</span>
        </div>
      </div>

      {/* ACTION BUTTONS: DOWNLOAD & AGAIN */}
      <div id="result-actions-grid" className="w-full flex flex-col gap-2.5 pt-1">
        {/* DOWNLOAD BUTTON */}
        <button
          id="btn-download-video"
          type="button"
          onClick={handleDownload}
          className="w-full h-14 rounded-[22px] bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 active:scale-[0.98] text-white font-extrabold text-base tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-xl glow-purple transition-all cursor-pointer"
        >
          <Download className="w-5 h-5" />
          DOWNLOAD
        </button>

        {/* AGAIN BUTTON */}
        <button
          id="btn-again"
          type="button"
          onClick={onAgain}
          className="w-full h-13 rounded-[22px] bg-zinc-900/80 hover:bg-zinc-800 active:scale-[0.98] text-zinc-200 font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 border border-zinc-800 backdrop-blur-md transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 text-purple-400" />
          AGAIN
        </button>
      </div>
    </div>
  );
};
