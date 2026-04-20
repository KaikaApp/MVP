"use client";

interface SupportHandsProps {
  className?: string;
}

export function SupportHands({ className = "" }: SupportHandsProps) {
  return (
    <svg
      viewBox="0 0 240 180"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Deux mains tendues portant un cœur"
    >
      <defs>
        <linearGradient id="sh-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffc9b5" />
          <stop offset="100%" stopColor="#ffa98a" />
        </linearGradient>
        <linearGradient id="sh-heart" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbb6c4" />
          <stop offset="100%" stopColor="#f48fb1" />
        </linearGradient>
        <radialGradient id="sh-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fbb6c4" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fbb6c4" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Glow */}
      <circle cx="120" cy="70" r="60" fill="url(#sh-glow)" />

      {/* Left hand (palm up) */}
      <g transform="translate(40 100)">
        <path
          d="M0 40 Q 0 10 20 5 L 60 0 Q 80 0 78 20 L 75 55 Q 70 65 55 65 L 10 65 Q 0 60 0 40 Z"
          fill="url(#sh-skin)"
        />
        <path d="M20 10 L22 -5 M35 6 L37 -10 M50 4 L52 -12 M65 6 L67 -8" stroke="url(#sh-skin)" strokeWidth="8" strokeLinecap="round" />
      </g>

      {/* Right hand (palm up, mirrored) */}
      <g transform="translate(200 100) scale(-1 1)">
        <path
          d="M0 40 Q 0 10 20 5 L 60 0 Q 80 0 78 20 L 75 55 Q 70 65 55 65 L 10 65 Q 0 60 0 40 Z"
          fill="url(#sh-skin)"
        />
        <path d="M20 10 L22 -5 M35 6 L37 -10 M50 4 L52 -12 M65 6 L67 -8" stroke="url(#sh-skin)" strokeWidth="8" strokeLinecap="round" />
      </g>

      {/* Heart floating between hands */}
      <g transform="translate(120 70)">
        <path
          d="M0 14 Q -14 -6 -28 2 Q -38 12 -22 28 Q -8 40 0 46 Q 8 40 22 28 Q 38 12 28 2 Q 14 -6 0 14 Z"
          fill="url(#sh-heart)"
        />
        <path
          d="M-10 8 Q -8 4 -4 6"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
          fill="none"
        />
      </g>

      {/* Sparkles */}
      <g fill="#d4b06c" opacity="0.75">
        <path d="M60 40 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1 Z" />
        <path d="M180 50 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1 Z" />
        <path d="M120 20 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5 l4 -1.5 Z" />
      </g>
    </svg>
  );
}
