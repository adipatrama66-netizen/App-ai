import React from 'react';

interface MotionLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export const MotionLogo: React.FC<MotionLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const svgSizes = {
    sm: 18,
    md: 22,
    lg: 28,
  };

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`} id="app-brand-logo">
      {/* Sleek Minimalist Kinetic Icon */}
      <div
        className={`relative ${iconSizes[size]} rounded-[14px] bg-gradient-to-b from-zinc-800/90 to-zinc-950/95 p-[1px] border border-white/15 shadow-md shadow-purple-950/40 flex items-center justify-center group overflow-hidden`}
      >
        {/* Subtle Ambient Radial Glow */}
        <div className="absolute inset-0 bg-gradient-to-tr from-purple-600/30 via-indigo-500/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />

        {/* Minimalist Geometric Motion Mark (SVG) */}
        <svg
          width={svgSizes[size]}
          height={svgSizes[size]}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 transition-transform duration-300 group-hover:scale-105"
        >
          <defs>
            <linearGradient id="motion-grad-1" x1="2" y1="4" x2="22" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="50%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
            <linearGradient id="motion-grad-2" x1="4" y1="12" x2="20" y2="12" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>

          {/* Kinetic Outer Flow Wave */}
          <path
            d="M3.5 14.5C3.5 14.5 6 7 12 7C18 7 20.5 14.5 20.5 14.5"
            stroke="url(#motion-grad-1)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-90"
          />

          {/* Inner Motion Play Core (Sharp Minimal Kinetic Vertex) */}
          <path
            d="M9.5 9.5L15.5 13L9.5 16.5V9.5Z"
            fill="url(#motion-grad-2)"
            stroke="white"
            strokeWidth="0.75"
            strokeLinejoin="round"
          />

          {/* Dynamic Vector Orbit Dots */}
          <circle cx="4" cy="14.5" r="1.5" fill="#c084fc" />
          <circle cx="20" cy="14.5" r="1.5" fill="#38bdf8" />
        </svg>
      </div>

      {/* Typography Hierarchy */}
      {showText && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="text-[15px] font-black tracking-tight text-white uppercase">
              MOTION
            </span>
            <span className="px-1.5 py-0.5 rounded-[6px] bg-purple-500/15 border border-purple-500/30 text-[9px] font-extrabold tracking-widest text-purple-300 uppercase">
              TOOLS
            </span>
          </div>
          <span className="text-[9px] font-semibold tracking-wider text-zinc-400 uppercase pt-0.5">
            AI Video Studio
          </span>
        </div>
      )}
    </div>
  );
};
