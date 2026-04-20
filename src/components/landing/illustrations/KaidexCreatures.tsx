"use client";

interface KaidexCreaturesProps {
  className?: string;
}

export function KaidexCreatures({ className = "" }: KaidexCreaturesProps) {
  return (
    <svg
      viewBox="0 0 300 140"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Trois petites créatures totems mignonnes"
    >
      <defs>
        <linearGradient id="kc-rose" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbb6c4" />
          <stop offset="100%" stopColor="#f48fb1" />
        </linearGradient>
        <linearGradient id="kc-lilas" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4b8f0" />
          <stop offset="100%" stopColor="#bfa3e6" />
        </linearGradient>
        <linearGradient id="kc-peach" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffc9b5" />
          <stop offset="100%" stopColor="#ffa98a" />
        </linearGradient>
      </defs>

      {/* Creature 1 — Rose bunny */}
      <g transform="translate(60 75)">
        <ellipse cx="0" cy="40" rx="30" ry="4" fill="#000" opacity="0.1" />
        <path d="M-10 -20 Q-14 -35 -8 -35 Q-4 -30 -6 -18 Z" fill="url(#kc-rose)" />
        <path d="M10 -20 Q14 -35 8 -35 Q4 -30 6 -18 Z" fill="url(#kc-rose)" />
        <circle cx="0" cy="0" r="22" fill="url(#kc-rose)" />
        <circle cx="-7" cy="-2" r="2.5" fill="#4a3d35" />
        <circle cx="7" cy="-2" r="2.5" fill="#4a3d35" />
        <path d="M-3 6 Q0 9 3 6" stroke="#4a3d35" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <circle cx="-12" cy="4" r="3" fill="#f48fb1" opacity="0.5" />
        <circle cx="12" cy="4" r="3" fill="#f48fb1" opacity="0.5" />
      </g>

      {/* Creature 2 — Lilas owl */}
      <g transform="translate(150 70)">
        <ellipse cx="0" cy="45" rx="30" ry="4" fill="#000" opacity="0.1" />
        <path d="M-20 -20 L-12 -8 Z M20 -20 L12 -8 Z" stroke="url(#kc-lilas)" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="0" cy="5" rx="26" ry="30" fill="url(#kc-lilas)" />
        <circle cx="-8" cy="-2" r="7" fill="#fff" />
        <circle cx="8" cy="-2" r="7" fill="#fff" />
        <circle cx="-8" cy="-2" r="3.5" fill="#4a3d35" />
        <circle cx="8" cy="-2" r="3.5" fill="#4a3d35" />
        <path d="M-2 5 L0 9 L2 5 Z" fill="#d4b06c" />
        <path d="M-20 25 Q-15 20 -10 25 Q-15 30 -20 25" fill="#fff" opacity="0.4" />
      </g>

      {/* Creature 3 — Peach fox */}
      <g transform="translate(240 75)">
        <ellipse cx="0" cy="40" rx="30" ry="4" fill="#000" opacity="0.1" />
        <path d="M-18 -15 L-8 -5 L-20 0 Z" fill="url(#kc-peach)" />
        <path d="M18 -15 L8 -5 L20 0 Z" fill="url(#kc-peach)" />
        <circle cx="0" cy="5" r="22" fill="url(#kc-peach)" />
        <path d="M-14 2 Q-6 8 0 6 Q6 8 14 2 L 0 18 Z" fill="#fff" opacity="0.7" />
        <circle cx="-7" cy="0" r="2.5" fill="#4a3d35" />
        <circle cx="7" cy="0" r="2.5" fill="#4a3d35" />
        <ellipse cx="0" cy="8" rx="2" ry="1.5" fill="#4a3d35" />
      </g>

      {/* Sparkles */}
      <g fill="#d4b06c" opacity="0.7">
        <path d="M30 30 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1 Z" />
        <path d="M280 35 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1 Z" />
        <path d="M105 20 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1 Z" />
      </g>
    </svg>
  );
}
