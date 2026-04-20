"use client";

interface ComplicePairProps {
  className?: string;
}

export function ComplicePair({ className = "" }: ComplicePairProps) {
  return (
    <svg
      viewBox="0 0 320 220"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Deux silhouettes abstraites reliées par un fil de cœurs"
    >
      <defs>
        <linearGradient id="cp-rose" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fbb6c4" />
          <stop offset="100%" stopColor="#c9a3ab" />
        </linearGradient>
        <linearGradient id="cp-lilas" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d4b8f0" />
          <stop offset="100%" stopColor="#bfa3e6" />
        </linearGradient>
      </defs>

      {/* Thread of hearts linking the two */}
      <path
        d="M90 110 Q 160 40 230 110"
        stroke="#fbb6c4"
        strokeWidth="1.5"
        strokeDasharray="3 5"
        opacity="0.6"
        fill="none"
      />

      {/* Left silhouette — bust */}
      <g transform="translate(90 110)">
        <circle cx="0" cy="-30" r="22" fill="url(#cp-rose)" />
        <path d="M-32 40 Q-32 0 0 0 Q32 0 32 40 Z" fill="url(#cp-rose)" />
        <circle cx="0" cy="-30" r="22" fill="#fff" opacity="0.15" />
      </g>

      {/* Right silhouette — bust */}
      <g transform="translate(230 110)">
        <circle cx="0" cy="-30" r="22" fill="url(#cp-lilas)" />
        <path d="M-32 40 Q-32 0 0 0 Q32 0 32 40 Z" fill="url(#cp-lilas)" />
        <circle cx="0" cy="-30" r="22" fill="#fff" opacity="0.15" />
      </g>

      {/* Floating hearts on thread */}
      {[
        { x: 120, y: 90, s: 0.7 },
        { x: 160, y: 70, s: 1 },
        { x: 200, y: 90, s: 0.7 },
      ].map((h, i) => (
        <path
          key={i}
          transform={`translate(${h.x} ${h.y}) scale(${h.s})`}
          d="M0 6 Q-8 -4 -14 2 Q-18 8 -8 16 Q0 22 8 16 Q18 8 14 2 Q8 -4 0 6 Z"
          fill="#f48fb1"
          opacity="0.85"
        />
      ))}

      {/* Ground glow */}
      <ellipse cx="90" cy="165" rx="40" ry="5" fill="#000" opacity="0.08" />
      <ellipse cx="230" cy="165" rx="40" ry="5" fill="#000" opacity="0.08" />
    </svg>
  );
}
