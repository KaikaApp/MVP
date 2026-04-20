"use client";

interface AtelierPaletteProps {
  className?: string;
}

export function AtelierPalette({ className = "" }: AtelierPaletteProps) {
  return (
    <svg
      viewBox="0 0 260 180"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Une palette de peinture avec un pinceau et des stickers"
    >
      <defs>
        <linearGradient id="ap-wood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f5e4c3" />
          <stop offset="100%" stopColor="#d4b06c" />
        </linearGradient>
      </defs>

      {/* Palette */}
      <g transform="translate(30 50)">
        <path
          d="M0 60 Q 0 0 70 0 Q 140 0 140 60 Q 140 90 110 90 Q 95 90 95 105 Q 95 120 80 120 L 20 120 Q 0 120 0 100 Z"
          fill="url(#ap-wood)"
        />
        {/* Thumb hole */}
        <ellipse cx="105" cy="80" rx="10" ry="15" fill="#fffdf9" />
        {/* Paint blobs */}
        <circle cx="30" cy="40" r="12" fill="#fbb6c4" />
        <circle cx="65" cy="25" r="11" fill="#bfa3e6" />
        <circle cx="100" cy="35" r="10" fill="#ffba9e" />
        <circle cx="35" cy="75" r="10" fill="#a7d7b3" />
        <circle cx="70" cy="68" r="9" fill="#d4b06c" />
      </g>

      {/* Brush */}
      <g transform="translate(175 30) rotate(20)">
        <rect x="0" y="0" width="60" height="8" rx="2" fill="#8f6d75" />
        <rect x="60" y="-1" width="14" height="10" rx="1" fill="#c9a3ab" />
        <path d="M74 -2 Q 95 4 100 5 Q 95 5 74 10 Z" fill="#fbb6c4" />
      </g>

      {/* Stickers floating */}
      <g>
        <g transform="translate(200 110) rotate(-10)">
          <rect x="-14" y="-14" width="28" height="28" rx="6" fill="#fff" stroke="#bfa3e6" strokeWidth="1.5" />
          <text x="0" y="6" fontSize="16" textAnchor="middle">🌸</text>
        </g>
        <g transform="translate(225 145) rotate(8)">
          <rect x="-14" y="-14" width="28" height="28" rx="6" fill="#fff" stroke="#fbb6c4" strokeWidth="1.5" />
          <text x="0" y="6" fontSize="16" textAnchor="middle">✨</text>
        </g>
        <g transform="translate(170 150) rotate(-15)">
          <rect x="-14" y="-14" width="28" height="28" rx="6" fill="#fff" stroke="#d4b06c" strokeWidth="1.5" />
          <text x="0" y="6" fontSize="16" textAnchor="middle">🦋</text>
        </g>
      </g>

      {/* Sparkles */}
      <g fill="#d4b06c" opacity="0.75">
        <path d="M20 30 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1 Z" />
        <path d="M240 60 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1 Z" />
      </g>
    </svg>
  );
}
