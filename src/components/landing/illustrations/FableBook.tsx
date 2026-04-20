"use client";

interface FableBookProps {
  className?: string;
}

export function FableBook({ className = "" }: FableBookProps) {
  return (
    <svg
      viewBox="0 0 260 200"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Un livre ouvert enchanté duquel s'échappent des étoiles"
    >
      <defs>
        <linearGradient id="fb-cover" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#bfa3e6" />
          <stop offset="100%" stopColor="#8f6bc7" />
        </linearGradient>
        <linearGradient id="fb-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf9" />
          <stop offset="100%" stopColor="#fef5e7" />
        </linearGradient>
        <radialGradient id="fb-glow" cx="50%" cy="0%" r="70%">
          <stop offset="0%" stopColor="#d4b06c" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#d4b06c" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Magic glow */}
      <ellipse cx="130" cy="30" rx="90" ry="50" fill="url(#fb-glow)" />

      {/* Book — open */}
      <g transform="translate(30 100)">
        {/* Cover */}
        <path d="M0 20 Q 0 10 10 10 L 200 10 Q 200 10 200 20 L 200 70 Q 100 90 0 70 Z" fill="url(#fb-cover)" />
        {/* Pages */}
        <path d="M10 14 L 100 10 L 100 78 Q 55 82 10 72 Z" fill="url(#fb-page)" />
        <path d="M100 10 L 190 14 L 190 72 Q 145 82 100 78 Z" fill="url(#fb-page)" />
        {/* Spine */}
        <line x1="100" y1="10" x2="100" y2="78" stroke="#000" opacity="0.15" strokeWidth="1" />
        {/* Text lines */}
        {[22, 32, 42, 52].map((y, i) => (
          <g key={i}>
            <rect x={14} y={y} width={i % 2 === 0 ? 70 : 58} height="2" rx="1" fill="#bfa3e6" opacity="0.5" />
            <rect x={106} y={y} width={i % 2 === 0 ? 60 : 72} height="2" rx="1" fill="#bfa3e6" opacity="0.5" />
          </g>
        ))}
      </g>

      {/* Floating stars escaping from book */}
      {[
        { x: 100, y: 70, s: 1 },
        { x: 140, y: 50, s: 1.3 },
        { x: 180, y: 75, s: 0.9 },
        { x: 70, y: 55, s: 0.7 },
        { x: 200, y: 40, s: 0.8 },
      ].map((s, i) => (
        <path
          key={i}
          transform={`translate(${s.x} ${s.y}) scale(${s.s})`}
          d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z"
          fill="#d4b06c"
          opacity="0.9"
        />
      ))}

      {/* Small sparkles */}
      <g fill="#fbb6c4">
        <circle cx="50" cy="30" r="2" opacity="0.8" />
        <circle cx="220" cy="20" r="2.5" opacity="0.7" />
        <circle cx="160" cy="20" r="1.5" opacity="0.6" />
      </g>
    </svg>
  );
}
