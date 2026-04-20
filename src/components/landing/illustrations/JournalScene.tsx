"use client";

interface JournalSceneProps {
  className?: string;
}

export function JournalScene({ className = "" }: JournalSceneProps) {
  return (
    <svg
      viewBox="0 0 400 500"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Un carnet ouvert posé sur un bureau, avec une plume et des fleurs délicates"
    >
      <defs>
        <linearGradient id="js-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef2f4" />
          <stop offset="100%" stopColor="#f8f5ff" />
        </linearGradient>
        <linearGradient id="js-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf9" />
          <stop offset="100%" stopColor="#fef5e7" />
        </linearGradient>
        <linearGradient id="js-cover" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c9a3ab" />
          <stop offset="100%" stopColor="#b38b94" />
        </linearGradient>
        <linearGradient id="js-petal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbb6c4" />
          <stop offset="100%" stopColor="#f48fb1" />
        </linearGradient>
        <linearGradient id="js-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a7d7b3" />
          <stop offset="100%" stopColor="#7bbf8c" />
        </linearGradient>
        <radialGradient id="js-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fbb6c4" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fbb6c4" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Background */}
      <rect width="400" height="500" rx="32" fill="url(#js-bg)" />
      <circle cx="80" cy="100" r="110" fill="url(#js-glow)" />
      <circle cx="330" cy="380" r="120" fill="url(#js-glow)" opacity="0.7" />

      {/* Desk shadow */}
      <ellipse cx="200" cy="420" rx="150" ry="14" fill="#000" opacity="0.08" />

      {/* Journal — open book */}
      <g transform="translate(60 200) rotate(-4 140 90)">
        {/* Cover left */}
        <path d="M0 20 Q0 10 10 8 L130 0 L130 180 L10 188 Q0 186 0 176 Z" fill="url(#js-cover)" />
        {/* Cover right */}
        <path d="M280 20 Q280 10 270 8 L150 0 L150 180 L270 188 Q280 186 280 176 Z" fill="url(#js-cover)" />
        {/* Pages left */}
        <path d="M14 20 L138 8 L138 180 L14 188 Z" fill="url(#js-page)" />
        {/* Pages right */}
        <path d="M266 20 L142 8 L142 180 L266 188 Z" fill="url(#js-page)" />
        {/* Spine shadow */}
        <path d="M138 8 L142 8 L142 180 L138 180 Z" fill="#000" opacity="0.1" />

        {/* Text lines */}
        {[28, 44, 60, 76, 92, 108].map((y, i) => (
          <rect
            key={`l-${i}`}
            x={22}
            y={y + (i * 0.3)}
            width={i % 2 === 0 ? 100 : 82}
            height="3"
            rx="1.5"
            fill="#c9a3ab"
            opacity="0.45"
          />
        ))}
        {[30, 46, 62, 78].map((y, i) => (
          <rect
            key={`r-${i}`}
            x={152}
            y={y + (i * 0.3)}
            width={i % 2 === 0 ? 90 : 106}
            height="3"
            rx="1.5"
            fill="#c9a3ab"
            opacity="0.45"
          />
        ))}

        {/* Heart doodle right page */}
        <path
          d="M200 120 Q195 112 188 114 Q182 116 184 124 Q186 132 200 142 Q214 132 216 124 Q218 116 212 114 Q205 112 200 120 Z"
          fill="#fbb6c4"
          opacity="0.85"
        />

        {/* Bookmark ribbon */}
        <path d="M220 0 L232 0 L232 50 L226 42 L220 50 Z" fill="#bfa3e6" />
      </g>

      {/* Feather pen */}
      <g transform="translate(250 130) rotate(25)">
        <path
          d="M0 0 Q 20 -40 60 -70 Q 50 -25 30 10 Q 15 30 0 30 Z"
          fill="url(#js-petal)"
          opacity="0.9"
        />
        <path
          d="M10 -10 Q 25 -35 50 -55"
          stroke="#fff"
          strokeWidth="1.5"
          opacity="0.5"
        />
        <rect x="-4" y="25" width="3" height="40" rx="1.5" fill="#8f6d75" transform="rotate(-15 -4 25)" />
      </g>

      {/* Flower — bottom left */}
      <g transform="translate(70 380)">
        <path d="M0 20 Q -5 -10 15 -8 Q 20 10 0 20" fill="url(#js-leaf)" />
        <path d="M10 30 Q 45 25 40 5" stroke="#7bbf8c" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* Petals */}
        <g transform="translate(42 5)">
          {[0, 72, 144, 216, 288].map((a, i) => (
            <ellipse
              key={i}
              cx="0"
              cy="-12"
              rx="7"
              ry="12"
              fill="url(#js-petal)"
              transform={`rotate(${a})`}
            />
          ))}
          <circle cx="0" cy="0" r="5" fill="#f5e4c3" />
        </g>
      </g>

      {/* Flower — top right */}
      <g transform="translate(320 120)">
        <g>
          {[0, 60, 120, 180, 240, 300].map((a, i) => (
            <ellipse
              key={i}
              cx="0"
              cy="-10"
              rx="6"
              ry="10"
              fill="#bfa3e6"
              opacity="0.85"
              transform={`rotate(${a})`}
            />
          ))}
          <circle cx="0" cy="0" r="4" fill="#f5e4c3" />
        </g>
      </g>

      {/* Sparkles */}
      <g fill="#d4b06c">
        <path d="M340 250 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 Z" />
        <path d="M50 240 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5 l4 -1.5 Z" opacity="0.8" />
        <path d="M300 420 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5 l4 -1.5 Z" opacity="0.7" />
      </g>
    </svg>
  );
}
