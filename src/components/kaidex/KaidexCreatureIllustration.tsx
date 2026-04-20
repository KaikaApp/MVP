"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// === Cute style system (matches landing trio) ===
const CUTE_INK = "#4a3d35";
const CUTE_GOLD = "#d4b06c";

function CuteGradients() {
  return (
    <defs>
      <linearGradient id="kxi-rose" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fbb6c4" />
        <stop offset="100%" stopColor="#f48fb1" />
      </linearGradient>
      <linearGradient id="kxi-lilas" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d4b8f0" />
        <stop offset="100%" stopColor="#bfa3e6" />
      </linearGradient>
      <linearGradient id="kxi-peach" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffc9b5" />
        <stop offset="100%" stopColor="#ffa98a" />
      </linearGradient>
      <linearGradient id="kxi-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d4c4ff" />
        <stop offset="100%" stopColor="#a8c0f5" />
      </linearGradient>
      <linearGradient id="kxi-pearl" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fff0f8" />
        <stop offset="100%" stopColor="#fbd0e4" />
      </linearGradient>
      <linearGradient id="kxi-cream" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#ece3d2" />
      </linearGradient>
      <linearGradient id="kxi-wing-pink" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fcc5d4" />
        <stop offset="100%" stopColor="#f48fb1" />
      </linearGradient>
      <linearGradient id="kxi-wing-blue" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#cddfff" />
        <stop offset="100%" stopColor="#a8b8ee" />
      </linearGradient>
      <linearGradient id="kxi-mint" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#bfeacb" />
        <stop offset="100%" stopColor="#8ed5a8" />
      </linearGradient>
      <linearGradient id="kxi-yellow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffe89a" />
        <stop offset="100%" stopColor="#ffcf5c" />
      </linearGradient>
      <linearGradient id="kxi-red" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ff9b9b" />
        <stop offset="100%" stopColor="#e85a5a" />
      </linearGradient>
      <linearGradient id="kxi-brown" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#dec4a4" />
        <stop offset="100%" stopColor="#b8946a" />
      </linearGradient>
      <linearGradient id="kxi-grey" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#dcdce4" />
        <stop offset="100%" stopColor="#b0b0bc" />
      </linearGradient>
      <linearGradient id="kxi-dark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5c5c6a" />
        <stop offset="100%" stopColor="#2a2a36" />
      </linearGradient>
      <linearGradient id="kxi-orange" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffc59a" />
        <stop offset="100%" stopColor="#ff8a4c" />
      </linearGradient>
      <linearGradient id="kxi-teal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a8e0e8" />
        <stop offset="100%" stopColor="#5cb8c8" />
      </linearGradient>
      <linearGradient id="kxi-flame" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffd28a" />
        <stop offset="100%" stopColor="#ff7a4c" />
      </linearGradient>
      <linearGradient id="kxi-tan" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f0d8b0" />
        <stop offset="100%" stopColor="#d4a86a" />
      </linearGradient>
      <linearGradient id="kxi-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f5d780" />
        <stop offset="100%" stopColor="#d4a040" />
      </linearGradient>
      <linearGradient id="kxi-aqua" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#bfe6f0" />
        <stop offset="100%" stopColor="#7eb8d4" />
      </linearGradient>
      <linearGradient id="kxi-pink-deep" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffc8d8" />
        <stop offset="100%" stopColor="#ff8aa8" />
      </linearGradient>
    </defs>
  );
}

function CuteShadow({ rx = 30, cy = 42 }: { rx?: number; cy?: number }) {
  return <ellipse cx="0" cy={cy} rx={rx} ry="4" fill="#000" opacity={0.1} />;
}

function CuteEyes({
  spacing = 7,
  cy = -2,
  r = 2.5,
}: {
  spacing?: number;
  cy?: number;
  r?: number;
}) {
  return (
    <>
      <circle cx={-spacing} cy={cy} r={r} fill={CUTE_INK} />
      <circle cx={spacing} cy={cy} r={r} fill={CUTE_INK} />
    </>
  );
}

function CuteSmile({ cy = 6, w = 3 }: { cy?: number; w?: number }) {
  return (
    <path
      d={`M-${w} ${cy} Q0 ${cy + 3} ${w} ${cy}`}
      stroke={CUTE_INK}
      strokeWidth={1.5}
      fill="none"
      strokeLinecap="round"
    />
  );
}

function CuteBlush({
  color = "#f48fb1",
  cy = 4,
  dx = 12,
  r = 3,
}: {
  color?: string;
  cy?: number;
  dx?: number;
  r?: number;
}) {
  return (
    <>
      <circle cx={-dx} cy={cy} r={r} fill={color} opacity={0.5} />
      <circle cx={dx} cy={cy} r={r} fill={color} opacity={0.5} />
    </>
  );
}

function CuteOwlEyes({
  spacing = 8,
  cy = -2,
  r = 7,
  pupil = 3.5,
}: {
  spacing?: number;
  cy?: number;
  r?: number;
  pupil?: number;
}) {
  return (
    <>
      <circle cx={-spacing} cy={cy} r={r} fill="#fff" />
      <circle cx={spacing} cy={cy} r={r} fill="#fff" />
      <circle cx={-spacing} cy={cy} r={pupil} fill={CUTE_INK} />
      <circle cx={spacing} cy={cy} r={pupil} fill={CUTE_INK} />
    </>
  );
}

function CuteBeak({ cy = 6, size = 2 }: { cy?: number; size?: number }) {
  return (
    <path d={`M-${size} ${cy} L0 ${cy + 4} L${size} ${cy} Z`} fill={CUTE_GOLD} />
  );
}

function StarAccents({ locked }: { locked: boolean }) {
  if (locked) return null;
  const s = (x: number, y: number) => (
    <path
      key={`${x}-${y}`}
      transform={`translate(${x} ${y})`}
      d="M0 0l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1Z"
      fill={CUTE_GOLD}
      opacity={0.55}
    />
  );
  return (
    <g>
      {s(-38, -40)}
      {s(36, -36)}
      {s(32, 38)}
    </g>
  );
}

function CreatureGroup({ children }: { children: ReactNode }) {
  return <g transform="translate(52, 50)">{children}</g>;
}

// Side bird beak (looks left or right)
function SideBeak({ cx = 16, cy = 0, w = 14 }: { cx?: number; cy?: number; w?: number }) {
  return <path d={`M${cx} ${cy} L${cx + w} ${cy - 2} L${cx + w * 0.5} ${cy + 6} Z`} fill={CUTE_GOLD} />;
}

function renderBySlug(slug: string): ReactNode {
  switch (slug) {
    // === ALREADY REDESIGNED (landing) ===
    case "papillon":
    case "papillon-eternel":
      return (
        <>
          <CuteShadow rx={24} />
          <ellipse cx="-20" cy="-2" rx="16" ry="20" fill="url(#kxi-wing-pink)" />
          <ellipse cx="20" cy="-2" rx="16" ry="20" fill="url(#kxi-wing-blue)" />
          <circle cx="-22" cy="-8" r="3" fill="#fff" opacity={0.55} />
          <circle cx="22" cy="-8" r="3" fill="#fff" opacity={0.55} />
          <circle cx="-18" cy="10" r="2" fill="#fff" opacity={0.45} />
          <circle cx="18" cy="10" r="2" fill="#fff" opacity={0.45} />
          <ellipse cx="0" cy="2" rx="5" ry="18" fill="#b89adc" />
          <path d="M-2 -18 Q-6 -26 -8 -28" stroke={CUTE_INK} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <path d="M2 -18 Q6 -26 8 -28" stroke={CUTE_INK} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <circle cx="-8" cy="-28" r="1.5" fill={CUTE_INK} />
          <circle cx="8" cy="-28" r="1.5" fill={CUTE_INK} />
          <circle cx="-2" cy="-2" r="1.2" fill={CUTE_INK} />
          <circle cx="2" cy="-2" r="1.2" fill={CUTE_INK} />
          {slug === "papillon-eternel" && (
            <g fill={CUTE_GOLD} opacity={0.55}>
              <circle cx="-28" cy="-12" r="1.8" />
              <circle cx="28" cy="8" r="1.8" />
            </g>
          )}
        </>
      );

    case "renard":
    case "kitsune":
      return (
        <>
          <CuteShadow />
          <path d="M-20 -16 L-8 -4 L-22 2 Z" fill="url(#kxi-peach)" />
          <path d="M20 -16 L8 -4 L22 2 Z" fill="url(#kxi-peach)" />
          <circle cx="0" cy="6" r="26" fill="url(#kxi-peach)" />
          <path d="M-16 4 Q-8 12 0 10 Q8 12 16 4 L0 22 Z" fill="#fff" opacity={0.75} />
          <CuteEyes spacing={8} cy={2} />
          <ellipse cx="0" cy="10" rx="2" ry="1.5" fill={CUTE_INK} />
          {slug === "kitsune" && (
            <path d="M-28 20 Q-35 8 -30 -4 M28 20 Q35 8 30 -4" stroke="#fde8d4" strokeWidth="4" strokeLinecap="round" fill="none" opacity={0.9} />
          )}
        </>
      );

    case "hibou":
      return (
        <>
          <CuteShadow rx={28} />
          <path d="M-20 -22 L-14 -10" stroke="url(#kxi-lilas)" strokeWidth="7" strokeLinecap="round" />
          <path d="M20 -22 L14 -10" stroke="url(#kxi-lilas)" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="0" cy="6" rx="28" ry="32" fill="url(#kxi-lilas)" />
          <CuteOwlEyes spacing={9} cy={-2} />
          <CuteBeak cy={8} size={2.5} />
          <path d="M-20 24 Q-14 18 -8 24 Q-14 30 -20 24" fill="#fff" opacity={0.35} />
        </>
      );

    case "licorne":
      return (
        <>
          <CuteShadow />
          <path d="M-3 -28 L0 -46 L3 -28 Z" fill={CUTE_GOLD} />
          <path d="M-2 -38 L2 -38 M-2.5 -32 L2.5 -32" stroke="#b88a46" strokeWidth={0.8} strokeLinecap="round" />
          <path d="M-14 -20 L-10 -30 L-6 -20 Z" fill="url(#kxi-pearl)" />
          <path d="M14 -20 L10 -30 L6 -20 Z" fill="url(#kxi-pearl)" />
          <circle cx="0" cy="6" r="26" fill="url(#kxi-pearl)" />
          <path d="M-16 -6 Q-10 -14 -2 -8" stroke="#f8a8d0" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.75} />
          <path d="M-16 -2 Q-10 -8 -4 -4" stroke="#c4b0f0" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.6} />
          <CuteEyes spacing={7} cy={2} />
          <CuteSmile cy={10} w={3} />
          <CuteBlush color="#f48fb1" cy={8} dx={14} />
        </>
      );

    case "cygne":
      return (
        <>
          <CuteShadow rx={26} />
          <path d="M4 -8 Q16 -18 22 -26" stroke="url(#kxi-cream)" strokeWidth="9" fill="none" strokeLinecap="round" />
          <ellipse cx="-2" cy="10" rx="26" ry="22" fill="url(#kxi-cream)" />
          <circle cx="22" cy="-26" r="9" fill="url(#kxi-cream)" />
          <path d="M28 -26 L38 -24 L28 -20 Z" fill={CUTE_GOLD} />
          <circle cx="20" cy="-28" r="1.6" fill={CUTE_INK} />
          <path d="M-16 10 Q-6 22 12 18" fill="none" stroke="#d8ceb8" strokeWidth="1.5" opacity={0.55} />
        </>
      );

    case "dragon-eau":
    case "dragon-celeste":
      return (
        <>
          <CuteShadow rx={30} />
          <path d="M-28 -4 Q-40 -22 -22 -22 Q-18 -12 -24 -2 Z" fill="url(#kxi-sky)" opacity={0.9} />
          <path d="M28 -4 Q40 -22 22 -22 Q18 -12 24 -2 Z" fill="url(#kxi-sky)" opacity={0.9} />
          <path d="M-10 -22 L-7 -32 L-4 -22 Z" fill={CUTE_GOLD} />
          <path d="M10 -22 L7 -32 L4 -22 Z" fill={CUTE_GOLD} />
          <circle cx="0" cy="6" r="28" fill="url(#kxi-sky)" />
          <CuteOwlEyes spacing={9} cy={-2} />
          <CuteSmile cy={10} w={3} />
          <circle cx="0" cy="22" r="2" fill="#fff" opacity={0.55} />
        </>
      );

    // === MAMMALS — small ===
    case "lapin":
      return (
        <>
          <CuteShadow />
          <path d="M-10 -22 Q-14 -40 -7 -40 Q-3 -32 -6 -18 Z" fill="url(#kxi-rose)" />
          <path d="M10 -22 Q14 -40 7 -40 Q3 -32 6 -18 Z" fill="url(#kxi-rose)" />
          <path d="M-8 -32 Q-10 -38 -6 -38 Q-4 -34 -6 -28 Z" fill="#f48fb1" opacity={0.5} />
          <path d="M8 -32 Q10 -38 6 -38 Q4 -34 6 -28 Z" fill="#f48fb1" opacity={0.5} />
          <circle cx="0" cy="6" r="26" fill="url(#kxi-rose)" />
          <CuteEyes spacing={8} cy={2} />
          <CuteSmile cy={10} w={3} />
          <CuteBlush color="#f48fb1" cy={8} dx={14} />
        </>
      );

    case "souris":
      return (
        <>
          <CuteShadow rx={26} />
          <circle cx="-22" cy="-14" r="11" fill="url(#kxi-grey)" />
          <circle cx="22" cy="-14" r="11" fill="url(#kxi-grey)" />
          <circle cx="-22" cy="-14" r="6" fill="#f8c8d8" opacity={0.7} />
          <circle cx="22" cy="-14" r="6" fill="#f8c8d8" opacity={0.7} />
          <circle cx="0" cy="8" r="24" fill="url(#kxi-grey)" />
          <CuteEyes spacing={7} cy={4} />
          <ellipse cx="0" cy="12" rx="2" ry="1.5" fill={CUTE_INK} />
          <path d="M22 22 Q34 18 32 30" stroke="#f0c0d8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <CuteBlush color="#e0a8b8" cy={10} dx={13} r={2.5} />
        </>
      );

    case "ecureuil":
      return (
        <>
          <CuteShadow />
          <path d="M22 -2 Q42 -16 36 14 Q30 32 14 24" fill="url(#kxi-peach)" />
          <path d="M26 0 Q38 -8 34 8" fill="#fde8d4" opacity={0.6} />
          <path d="M-16 -22 L-8 -8 L-18 -2 Z" fill="url(#kxi-peach)" />
          <path d="M16 -22 L8 -8 L18 -2 Z" fill="url(#kxi-peach)" />
          <circle cx="0" cy="6" r="26" fill="url(#kxi-peach)" />
          <CuteEyes spacing={8} cy={2} />
          <CuteSmile cy={10} w={3} />
          <ellipse cx="0" cy="8" rx="1.6" ry="1.2" fill={CUTE_INK} />
        </>
      );

    case "herisson":
      return (
        <>
          <CuteShadow />
          {[-22, -14, -6, 2, 10, 18].map((x, i) => (
            <path
              key={i}
              d={`M${x} -22 L${x + 4} -36 L${x + 8} -22 Z`}
              fill="#9c8470"
            />
          ))}
          <ellipse cx="0" cy="6" rx="28" ry="24" fill="url(#kxi-brown)" />
          <ellipse cx="-2" cy="10" rx="22" ry="16" fill="#f0d8b8" opacity={0.7} />
          <CuteEyes spacing={7} cy={4} />
          <ellipse cx="0" cy="12" rx="2" ry="1.5" fill={CUTE_INK} />
          <CuteSmile cy={16} w={2.5} />
        </>
      );

    case "ours":
      return (
        <>
          <CuteShadow />
          <circle cx="-20" cy="-22" r="10" fill="url(#kxi-brown)" />
          <circle cx="20" cy="-22" r="10" fill="url(#kxi-brown)" />
          <circle cx="-20" cy="-22" r="5" fill="#f0d8b8" opacity={0.6} />
          <circle cx="20" cy="-22" r="5" fill="#f0d8b8" opacity={0.6} />
          <circle cx="0" cy="6" r="28" fill="url(#kxi-brown)" />
          <ellipse cx="0" cy="14" rx="14" ry="10" fill="#f0d8b8" opacity={0.6} />
          <CuteEyes spacing={9} cy={0} />
          <ellipse cx="0" cy="10" rx="2.5" ry="2" fill={CUTE_INK} />
          <CuteSmile cy={16} w={3} />
          <CuteBlush color="#d8a888" cy={8} dx={16} />
        </>
      );

    case "panda":
      return (
        <>
          <CuteShadow />
          <circle cx="-22" cy="-22" r="11" fill="url(#kxi-dark)" />
          <circle cx="22" cy="-22" r="11" fill="url(#kxi-dark)" />
          <circle cx="0" cy="6" r="28" fill="url(#kxi-cream)" />
          <ellipse cx="-12" cy="0" rx="9" ry="11" fill="url(#kxi-dark)" />
          <ellipse cx="12" cy="0" rx="9" ry="11" fill="url(#kxi-dark)" />
          <circle cx="-12" cy="2" r="3" fill="#fff" />
          <circle cx="12" cy="2" r="3" fill="#fff" />
          <circle cx="-12" cy="2" r="1.8" fill={CUTE_INK} />
          <circle cx="12" cy="2" r="1.8" fill={CUTE_INK} />
          <ellipse cx="0" cy="12" rx="2.5" ry="2" fill={CUTE_INK} />
          <CuteSmile cy={16} w={3} />
        </>
      );

    case "loutre":
      return (
        <>
          <CuteShadow />
          <ellipse cx="0" cy="8" rx="28" ry="22" fill="url(#kxi-brown)" />
          <ellipse cx="0" cy="14" rx="16" ry="10" fill="#f0d8b8" opacity={0.7} />
          <circle cx="-22" cy="-12" r="8" fill="url(#kxi-brown)" />
          <circle cx="22" cy="-12" r="8" fill="url(#kxi-brown)" />
          <CuteEyes spacing={8} cy={0} />
          <ellipse cx="0" cy="6" rx="3" ry="2.2" fill={CUTE_INK} />
          <CuteSmile cy={12} w={3} />
          <CuteBlush color="#d8a888" cy={8} dx={16} />
        </>
      );

    case "loup":
    case "loup-blanc":
      return (
        <>
          <CuteShadow />
          <path d="M-18 -20 L-6 -4 L-22 4 Z" fill={slug === "loup-blanc" ? "url(#kxi-cream)" : "url(#kxi-grey)"} />
          <path d="M18 -20 L6 -4 L22 4 Z" fill={slug === "loup-blanc" ? "url(#kxi-cream)" : "url(#kxi-grey)"} />
          <circle cx="0" cy="6" r="26" fill={slug === "loup-blanc" ? "url(#kxi-cream)" : "url(#kxi-grey)"} />
          <path d="M-12 8 Q0 18 12 8 L0 22 Z" fill="#fff" opacity={0.7} />
          <CuteEyes spacing={8} cy={0} />
          <ellipse cx="0" cy="10" rx="2" ry="1.5" fill={CUTE_INK} />
        </>
      );

    case "biche":
    case "cerf":
      return (
        <>
          <CuteShadow />
          <path d="M-10 -28 L-12 -42 M10 -28 L12 -42" stroke="#a07850" strokeWidth="3" strokeLinecap="round" />
          {slug === "cerf" && (
            <path d="M-12 -38 L-20 -46 M-12 -34 L-18 -38 M12 -38 L20 -46 M12 -34 L18 -38" stroke="#a07850" strokeWidth="2" strokeLinecap="round" />
          )}
          <path d="M-14 -20 L-10 -30 L-6 -20 Z" fill="url(#kxi-tan)" />
          <path d="M14 -20 L10 -30 L6 -20 Z" fill="url(#kxi-tan)" />
          <circle cx="0" cy="6" r="26" fill="url(#kxi-tan)" />
          <CuteEyes spacing={8} cy={2} />
          <ellipse cx="0" cy="10" rx="2" ry="1.5" fill={CUTE_INK} />
          <CuteBlush color="#d8a878" cy={8} dx={14} />
        </>
      );

    // === MAMMALS — large ===
    case "tigre":
      return (
        <>
          <CuteShadow />
          <path d="M-18 -18 L-12 -8 L-22 -2 Z" fill="url(#kxi-orange)" />
          <path d="M18 -18 L12 -8 L22 -2 Z" fill="url(#kxi-orange)" />
          <circle cx="0" cy="6" r="28" fill="url(#kxi-orange)" />
          <path d="M-22 -4 Q-12 -2 -18 4 M22 -4 Q12 -2 18 4 M-6 -16 L-4 -8 M6 -16 L4 -8" stroke={CUTE_INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <ellipse cx="0" cy="14" rx="14" ry="10" fill="#fff" opacity={0.55} />
          <CuteEyes spacing={9} cy={2} />
          <ellipse cx="0" cy="10" rx="2.5" ry="2" fill={CUTE_INK} />
          <CuteSmile cy={16} w={3} />
        </>
      );

    case "lion":
      return (
        <>
          <CuteShadow rx={32} />
          <circle cx="0" cy="6" r="36" fill="url(#kxi-tan)" opacity={0.7} />
          {[-32, -22, 0, 22, 32].map((x, i) => (
            <circle key={i} cx={x} cy={i % 2 === 0 ? -22 : 24} r="6" fill="url(#kxi-tan)" opacity={0.6} />
          ))}
          <circle cx="0" cy="6" r="26" fill="url(#kxi-yellow)" />
          <ellipse cx="0" cy="14" rx="14" ry="10" fill="#fff" opacity={0.5} />
          <CuteEyes spacing={9} cy={0} />
          <ellipse cx="0" cy="10" rx="2.5" ry="2" fill={CUTE_INK} />
          <CuteSmile cy={16} w={3} />
        </>
      );

    case "panthere-noire":
      return (
        <>
          <CuteShadow />
          <path d="M-18 -18 L-12 -8 L-22 -2 Z" fill="url(#kxi-dark)" />
          <path d="M18 -18 L12 -8 L22 -2 Z" fill="url(#kxi-dark)" />
          <circle cx="0" cy="6" r="28" fill="url(#kxi-dark)" />
          <path d="M-12 8 Q0 16 12 8 L0 18 Z" fill="#3a3a48" />
          <circle cx="-9" cy="0" r="3" fill={CUTE_GOLD} />
          <circle cx="9" cy="0" r="3" fill={CUTE_GOLD} />
          <circle cx="-9" cy="0" r="1.2" fill={CUTE_INK} />
          <circle cx="9" cy="0" r="1.2" fill={CUTE_INK} />
        </>
      );

    case "lynx":
      return (
        <>
          <CuteShadow />
          <path d="M-22 -16 L-14 -32 L-8 -18 Z" fill="url(#kxi-tan)" />
          <path d="M22 -16 L14 -32 L8 -18 Z" fill="url(#kxi-tan)" />
          <path d="M-14 -32 L-12 -42" stroke={CUTE_INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M14 -32 L12 -42" stroke={CUTE_INK} strokeWidth="2" strokeLinecap="round" />
          <circle cx="0" cy="6" r="26" fill="url(#kxi-tan)" />
          <path d="M-26 4 Q-22 16 -14 14 M26 4 Q22 16 14 14" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity={0.7} />
          <CuteEyes spacing={8} cy={0} />
          <ellipse cx="0" cy="8" rx="2" ry="1.5" fill={CUTE_INK} />
          <CuteSmile cy={14} w={3} />
        </>
      );

    case "elephant":
      return (
        <>
          <CuteShadow rx={32} />
          <ellipse cx="-26" cy="0" rx="14" ry="20" fill="url(#kxi-grey)" />
          <ellipse cx="26" cy="0" rx="14" ry="20" fill="url(#kxi-grey)" />
          <ellipse cx="-26" cy="2" rx="8" ry="14" fill="#f8c8d8" opacity={0.5} />
          <ellipse cx="26" cy="2" rx="8" ry="14" fill="#f8c8d8" opacity={0.5} />
          <circle cx="0" cy="8" r="28" fill="url(#kxi-grey)" />
          <path d="M-6 14 Q-8 28 -14 32 Q-20 28 -16 22" fill="url(#kxi-grey)" stroke="#9090a0" strokeWidth="1" />
          <CuteEyes spacing={9} cy={2} />
          <CuteBlush color="#f8a8c8" cy={10} dx={16} />
        </>
      );

    case "morse":
      return (
        <>
          <CuteShadow rx={32} />
          <ellipse cx="0" cy="8" rx="32" ry="26" fill="url(#kxi-brown)" />
          <ellipse cx="0" cy="16" rx="18" ry="10" fill="#f0d8b8" opacity={0.7} />
          <CuteEyes spacing={9} cy={0} />
          <path d="M-4 14 L-6 26 M4 14 L6 26" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="0" cy="10" rx="3" ry="2" fill={CUTE_INK} />
          <path d="M-4 4 L-2 6 M4 4 L2 6" stroke={CUTE_INK} strokeWidth="0.8" strokeLinecap="round" />
        </>
      );

    case "baleine":
      return (
        <>
          <CuteShadow rx={34} />
          <path d="M-34 4 Q-22 -22 8 -18 Q34 -10 34 8 Q22 24 -8 20 Q-32 16 -34 4" fill="url(#kxi-aqua)" />
          <path d="M-30 -2 L-44 -10 L-38 6 Z" fill="url(#kxi-aqua)" />
          <path d="M-22 8 Q0 14 22 8" fill="#fff" opacity={0.45} />
          <circle cx="14" cy="-2" r="2.5" fill={CUTE_INK} />
          <CuteSmile cy={6} w={4} />
          <path d="M0 -22 Q-2 -30 -6 -30 Q-2 -26 0 -20" fill="#bfe6f0" opacity={0.7} />
        </>
      );

    case "dauphin":
      return (
        <>
          <CuteShadow rx={32} />
          <path d="M-2 -16 L4 -28 L12 -16 Z" fill="url(#kxi-aqua)" />
          <ellipse cx="0" cy="8" rx="32" ry="22" fill="url(#kxi-aqua)" />
          <path d="M-22 10 Q0 18 22 10" fill="#fff" opacity={0.55} />
          <circle cx="-8" cy="2" r="2.5" fill={CUTE_INK} />
          <CuteSmile cy={10} w={4} />
        </>
      );

    case "pieuvre":
      return (
        <>
          <CuteShadow />
          <ellipse cx="0" cy="-2" rx="28" ry="26" fill="url(#kxi-lilas)" />
          <CuteOwlEyes spacing={9} cy={-4} r={6} pupil={3} />
          <CuteSmile cy={8} w={3} />
          {[-1, 0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${-18 + i * 12} 18 Q${-22 + i * 12} 36 ${-14 + i * 12} 42`}
              stroke="#a888d8"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
          ))}
          <CuteBlush color="#c890f0" cy={4} dx={18} />
        </>
      );

    // === BIRDS ===
    case "moineau":
    case "mesange":
    case "fauvette":
    case "merle":
    case "rouge-gorge":
    case "hirondelle": {
      const tones: Record<string, string> = {
        moineau: "url(#kxi-brown)",
        mesange: "url(#kxi-mint)",
        fauvette: "url(#kxi-tan)",
        merle: "url(#kxi-dark)",
        "rouge-gorge": "url(#kxi-brown)",
        hirondelle: "url(#kxi-aqua)",
      };
      return (
        <>
          <CuteShadow rx={26} />
          <ellipse cx="0" cy="6" rx="26" ry="28" fill={tones[slug]} />
          {slug === "rouge-gorge" && (
            <path d="M-6 8 Q0 22 16 12 Q8 6 -6 8" fill="url(#kxi-red)" />
          )}
          {slug === "mesange" && (
            <path d="M-22 -6 Q0 -28 22 -6 Z" fill="#2d2d2d" />
          )}
          {slug === "hirondelle" && (
            <path d="M-22 22 L-10 32 L-6 28 M22 22 L10 32 L6 28" stroke="#6a9ac4" strokeWidth="3" fill="none" strokeLinecap="round" />
          )}
          <SideBeak cx={16} cy={2} w={12} />
          <CuteEyes spacing={6} cy={-2} />
        </>
      );
    }

    case "tourterelle":
    case "colombe":
      return (
        <>
          <CuteShadow rx={28} />
          <ellipse cx="0" cy="6" rx="28" ry="28" fill="url(#kxi-cream)" />
          <path d="M16 4 L34 0 L26 12 Z" fill="url(#kxi-cream)" />
          <SideBeak cx={14} cy={4} w={10} />
          <CuteEyes spacing={6} cy={-2} />
          {slug === "colombe" && (
            <path d="M0 -24 Q-4 -32 0 -32 Q4 -32 0 -24" fill={CUTE_GOLD} opacity={0.6} />
          )}
        </>
      );

    case "canard":
      return (
        <>
          <CuteShadow rx={28} />
          <ellipse cx="0" cy="6" rx="28" ry="28" fill="url(#kxi-yellow)" />
          <path d="M14 0 L36 0 L18 12 Z" fill="url(#kxi-orange)" />
          <CuteEyes spacing={7} cy={-4} />
          <path d="M-22 14 Q-12 22 -2 18" fill="none" stroke="#e8b840" strokeWidth="2" opacity={0.6} />
        </>
      );

    case "pic-vert":
      return (
        <>
          <CuteShadow rx={26} />
          <ellipse cx="0" cy="6" rx="26" ry="28" fill="url(#kxi-mint)" />
          <path d="M-8 -22 L0 -32 L10 -22 Z" fill="url(#kxi-red)" />
          <SideBeak cx={14} cy={2} w={14} />
          <CuteEyes spacing={6} cy={-2} />
        </>
      );

    case "colibri":
      return (
        <>
          <CuteShadow rx={22} />
          <ellipse cx="-22" cy="6" rx="10" ry="16" fill="url(#kxi-aqua)" opacity={0.85} />
          <ellipse cx="0" cy="6" rx="22" ry="20" fill="url(#kxi-teal)" />
          <path d="M14 4 L42 -2 L18 10 Z" fill={CUTE_GOLD} />
          <CuteEyes spacing={6} cy={0} />
          <CuteBlush color="#88d4dc" cy={6} dx={12} r={2.5} />
        </>
      );

    case "faucon":
    case "aigle":
      return (
        <>
          <CuteShadow rx={28} />
          <path d="M-10 -28 L0 -38 L10 -28 Z" fill="url(#kxi-tan)" />
          <ellipse cx="0" cy="6" rx="28" ry="30" fill="url(#kxi-brown)" />
          {slug === "aigle" && (
            <ellipse cx="0" cy="-4" rx="20" ry="14" fill="url(#kxi-cream)" />
          )}
          <SideBeak cx={14} cy={4} w={14} />
          <CuteEyes spacing={7} cy={-2} />
          <path d="M-22 14 Q-14 24 -4 22 M22 14 Q14 24 4 22" stroke="#8a6840" strokeWidth="3" fill="none" strokeLinecap="round" opacity={0.5} />
        </>
      );

    case "corbeau":
      return (
        <>
          <CuteShadow rx={28} />
          <ellipse cx="0" cy="6" rx="28" ry="30" fill="url(#kxi-dark)" />
          <SideBeak cx={14} cy={4} w={14} />
          <circle cx="-7" cy="-2" r="2.5" fill={CUTE_GOLD} />
          <circle cx="7" cy="-2" r="2.5" fill={CUTE_GOLD} />
          <circle cx="-7" cy="-2" r="1.2" fill={CUTE_INK} />
          <circle cx="7" cy="-2" r="1.2" fill={CUTE_INK} />
        </>
      );

    case "paon":
      return (
        <>
          <CuteShadow rx={28} />
          <path d="M0 -8 Q-30 -42 -38 -6 M0 -8 Q30 -42 38 -6 M0 -8 Q-22 -38 0 -46 M0 -8 Q22 -38 0 -46" stroke="url(#kxi-teal)" strokeWidth="5" fill="none" strokeLinecap="round" opacity={0.8} />
          <circle cx="-30" cy="-22" r="3" fill={CUTE_GOLD} opacity={0.8} />
          <circle cx="30" cy="-22" r="3" fill={CUTE_GOLD} opacity={0.8} />
          <circle cx="0" cy="-36" r="3" fill={CUTE_GOLD} opacity={0.8} />
          <ellipse cx="0" cy="10" rx="22" ry="22" fill="url(#kxi-teal)" />
          <SideBeak cx={12} cy={6} w={10} />
          <CuteEyes spacing={6} cy={2} />
        </>
      );

    case "phenix":
      return (
        <>
          <CuteShadow rx={28} />
          <path d="M-10 24 Q-22 6 -14 -16 M10 24 Q22 6 14 -16 M0 28 Q0 6 0 -22" stroke="url(#kxi-flame)" strokeWidth="6" fill="none" strokeLinecap="round" opacity={0.85} />
          <ellipse cx="0" cy="8" rx="24" ry="26" fill="url(#kxi-flame)" />
          <SideBeak cx={12} cy={4} w={10} />
          <CuteEyes spacing={6} cy={0} />
          <path d="M-6 -14 L0 -28 L6 -14 Z" fill={CUTE_GOLD} opacity={0.8} />
        </>
      );

    case "griffon":
      return (
        <>
          <CuteShadow />
          <path d="M-10 -28 L0 -38 L10 -28 Z" fill="url(#kxi-gold)" />
          <path d="M-30 -10 Q-42 -24 -22 -22 Q-18 -14 -22 -6 Z" fill="url(#kxi-gold)" opacity={0.85} />
          <path d="M30 -10 Q42 -24 22 -22 Q18 -14 22 -6 Z" fill="url(#kxi-gold)" opacity={0.85} />
          <ellipse cx="0" cy="6" rx="28" ry="30" fill="url(#kxi-gold)" />
          <SideBeak cx={12} cy={4} w={12} />
          <CuteOwlEyes spacing={9} cy={-2} r={6} pupil={3} />
        </>
      );

    case "flamant-rose":
      return (
        <>
          <CuteShadow rx={26} />
          <path d="M8 -2 Q22 -16 18 -36" stroke="url(#kxi-pink-deep)" strokeWidth="9" fill="none" strokeLinecap="round" />
          <circle cx="18" cy="-36" r="9" fill="url(#kxi-pink-deep)" />
          <path d="M24 -36 L34 -32 L24 -28 Z" fill={CUTE_GOLD} />
          <path d="M28 -32 L34 -26" stroke={CUTE_INK} strokeWidth="0.8" />
          <ellipse cx="-2" cy="10" rx="26" ry="20" fill="url(#kxi-pink-deep)" />
          <circle cx="16" cy="-38" r="1.6" fill={CUTE_INK} />
          <path d="M-16 12 Q-6 22 12 18" fill="none" stroke="#e87aa0" strokeWidth="1.5" opacity={0.5} />
        </>
      );

    // === REPTILES & AMPHIBIANS ===
    case "grenouille":
      return (
        <>
          <CuteShadow />
          <ellipse cx="0" cy="8" rx="30" ry="24" fill="url(#kxi-mint)" />
          <circle cx="-16" cy="-12" r="11" fill="url(#kxi-mint)" />
          <circle cx="16" cy="-12" r="11" fill="url(#kxi-mint)" />
          <circle cx="-16" cy="-12" r="6" fill="#fff" />
          <circle cx="16" cy="-12" r="6" fill="#fff" />
          <circle cx="-16" cy="-10" r="3" fill={CUTE_INK} />
          <circle cx="16" cy="-10" r="3" fill={CUTE_INK} />
          <CuteSmile cy={10} w={5} />
          <CuteBlush color="#9ad88a" cy={8} dx={18} />
        </>
      );

    case "tortue":
      return (
        <>
          <CuteShadow rx={28} />
          <ellipse cx="0" cy="-2" rx="28" ry="22" fill="url(#kxi-mint)" />
          <ellipse cx="0" cy="-2" rx="22" ry="16" fill="#7ac49a" />
          <path d="M-10 -12 L-12 8 M10 -12 L12 8 M-2 -16 L-2 8 M2 -16 L2 8" stroke="#5ca47a" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="0" cy="20" rx="14" ry="10" fill="url(#kxi-mint)" />
          <CuteEyes spacing={6} cy={20} />
          <CuteSmile cy={26} w={2.5} />
        </>
      );

    case "salamandre":
      return (
        <>
          <CuteShadow />
          <path d="M22 18 Q38 6 32 -8" stroke="url(#kxi-orange)" strokeWidth="9" fill="none" strokeLinecap="round" />
          <ellipse cx="0" cy="6" rx="28" ry="22" fill="url(#kxi-orange)" />
          <circle cx="-14" cy="-2" r="2.5" fill="#fff" />
          <circle cx="-2" cy="6" r="2" fill="#fff" />
          <circle cx="12" cy="0" r="2.5" fill="#fff" />
          <circle cx="6" cy="14" r="2" fill="#fff" />
          <circle cx="-8" cy="12" r="2" fill="#fff" />
          <CuteEyes spacing={9} cy={-4} />
          <CuteSmile cy={10} w={3} />
        </>
      );

    case "cameleon":
      return (
        <>
          <CuteShadow />
          <path d="M28 8 Q42 0 38 -14 Q34 -22 28 -16" stroke="url(#kxi-mint)" strokeWidth="6" fill="none" strokeLinecap="round" />
          <ellipse cx="0" cy="6" rx="28" ry="24" fill="url(#kxi-mint)" />
          <path d="M-8 -22 Q-14 -32 -22 -28" stroke="url(#kxi-mint)" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="-14" cy="-2" r="9" fill="url(#kxi-mint)" />
          <circle cx="-14" cy="-2" r="5" fill="#fff" />
          <circle cx="-14" cy="-2" r="2.5" fill={CUTE_INK} />
          <circle cx="14" cy="0" r="3" fill={CUTE_INK} />
          <CuteSmile cy={10} w={4} />
        </>
      );

    case "serpent-lune":
      return (
        <>
          <CuteShadow rx={26} />
          <path d="M28 22 Q42 6 26 -10 Q14 -22 0 -14" stroke="url(#kxi-lilas)" strokeWidth="11" fill="none" strokeLinecap="round" />
          <circle cx="0" cy="-8" r="14" fill="url(#kxi-lilas)" />
          <circle cx="-5" cy="-10" r="2.5" fill={CUTE_GOLD} />
          <circle cx="5" cy="-10" r="2.5" fill={CUTE_GOLD} />
          <path d="M-3 -2 Q0 1 3 -2" stroke={CUTE_INK} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <path d="M-2 -22 L2 -22 L0 -28 Z" fill={CUTE_GOLD} opacity={0.7} />
        </>
      );

    // === INSECTS & SMALL CRITTERS ===
    case "coccinelle":
      return (
        <>
          <CuteShadow rx={26} />
          <circle cx="0" cy="-22" r="7" fill={CUTE_INK} />
          <circle cx="0" cy="6" r="26" fill="url(#kxi-red)" />
          <rect x="-1.5" y="-16" width="3" height="36" fill={CUTE_INK} />
          <circle cx="-12" cy="-2" r="3" fill={CUTE_INK} />
          <circle cx="10" cy="2" r="2.5" fill={CUTE_INK} />
          <circle cx="-8" cy="14" r="2.5" fill={CUTE_INK} />
          <circle cx="12" cy="-10" r="2" fill={CUTE_INK} />
          <circle cx="-3" cy="-22" r="1.5" fill="#fff" />
          <circle cx="3" cy="-22" r="1.5" fill="#fff" />
        </>
      );

    case "abeille":
      return (
        <>
          <CuteShadow rx={26} />
          <ellipse cx="-30" cy="-4" rx="12" ry="18" fill="url(#kxi-wing-blue)" opacity={0.85} />
          <ellipse cx="30" cy="-4" rx="12" ry="18" fill="url(#kxi-wing-blue)" opacity={0.85} />
          <ellipse cx="0" cy="6" rx="26" ry="24" fill="url(#kxi-yellow)" />
          <path d="M-20 -2 H20 M-22 8 H22 M-18 18 H18" stroke={CUTE_INK} strokeWidth="3.5" strokeLinecap="round" />
          <CuteEyes spacing={8} cy={-2} />
          <CuteSmile cy={6} w={3} />
          <path d="M-2 -20 Q-2 -28 -6 -28 M2 -20 Q2 -28 6 -28" stroke={CUTE_INK} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </>
      );

    case "fourmi":
      return (
        <>
          <CuteShadow rx={20} />
          <circle cx="0" cy="-18" r="9" fill="url(#kxi-dark)" />
          <ellipse cx="0" cy="4" rx="12" ry="14" fill="url(#kxi-dark)" />
          <ellipse cx="0" cy="24" rx="13" ry="11" fill="url(#kxi-dark)" />
          <path d="M-12 0 L-26 -6 M-12 8 L-28 12 M12 0 L26 -6 M12 8 L28 12 M-10 24 L-24 32 M10 24 L24 32" stroke={CUTE_INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M-3 -24 Q-6 -32 -8 -34 M3 -24 Q6 -32 8 -34" stroke={CUTE_INK} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <circle cx="-3" cy="-20" r="1.2" fill="#fff" />
          <circle cx="3" cy="-20" r="1.2" fill="#fff" />
        </>
      );

    case "escargot":
      return (
        <>
          <CuteShadow rx={28} />
          <ellipse cx="-10" cy="14" rx="22" ry="14" fill="url(#kxi-mint)" />
          <circle cx="10" cy="2" r="20" fill="url(#kxi-tan)" />
          <path d="M10 2 Q22 -6 18 8 Q14 16 6 12 Q2 8 10 2" fill="none" stroke="#a0784a" strokeWidth="1.5" />
          <path d="M-18 0 L-20 -10 M-12 -2 L-14 -12" stroke={CUTE_INK} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="-20" cy="-12" r="1.5" fill={CUTE_INK} />
          <circle cx="-14" cy="-14" r="1.5" fill={CUTE_INK} />
          <CuteSmile cy={16} w={2} />
        </>
      );

    case "libellule":
      return (
        <>
          <CuteShadow rx={22} />
          <ellipse cx="-26" cy="-4" rx="14" ry="18" fill="url(#kxi-wing-blue)" opacity={0.85} />
          <ellipse cx="26" cy="-4" rx="14" ry="18" fill="url(#kxi-wing-blue)" opacity={0.85} />
          <ellipse cx="-22" cy="14" rx="10" ry="14" fill="url(#kxi-wing-blue)" opacity={0.7} />
          <ellipse cx="22" cy="14" rx="10" ry="14" fill="url(#kxi-wing-blue)" opacity={0.7} />
          <ellipse cx="0" cy="6" rx="8" ry="28" fill="url(#kxi-teal)" />
          <CuteOwlEyes spacing={7} cy={-12} r={6} pupil={3} />
        </>
      );

    case "luciole":
      return (
        <>
          <CuteShadow rx={22} />
          <ellipse cx="0" cy="6" rx="22" ry="26" fill="url(#kxi-mint)" />
          <circle cx="0" cy="22" r="7" fill="#fff5a8" opacity={0.95} />
          <circle cx="0" cy="22" r="11" fill="#fff5a8" opacity={0.4} />
          <CuteOwlEyes spacing={7} cy={-4} r={5} pupil={2.5} />
          <CuteSmile cy={6} w={2.5} />
        </>
      );

    case "cigale":
      return (
        <>
          <CuteShadow rx={26} />
          <ellipse cx="-22" cy="-2" rx="12" ry="16" fill="url(#kxi-mint)" opacity={0.5} />
          <ellipse cx="22" cy="-2" rx="12" ry="16" fill="url(#kxi-mint)" opacity={0.5} />
          <ellipse cx="0" cy="6" rx="22" ry="28" fill="url(#kxi-mint)" />
          <CuteOwlEyes spacing={9} cy={-6} r={7} pupil={3.5} />
          <CuteSmile cy={10} w={3} />
        </>
      );

    case "etoile-de-mer":
      return (
        <>
          <CuteShadow rx={28} />
          <path d="M0 -32 L8 -4 L32 8 L10 14 L0 36 L-10 14 L-32 8 L-8 -4 Z" fill="url(#kxi-pink-deep)" transform="translate(0,4) scale(0.85)" />
          <ellipse cx="0" cy="6" rx="10" ry="9" fill="#fff" opacity={0.45} />
          <CuteEyes spacing={5} cy={4} r={2} />
          <CuteSmile cy={10} w={2.5} />
        </>
      );

    default:
      return (
        <>
          <CuteShadow />
          <circle cx="0" cy="6" r="26" fill="url(#kxi-pearl)" />
          <CuteEyes spacing={7} cy={2} />
          <CuteSmile cy={10} w={3} />
        </>
      );
  }
}

export interface KaidexCreatureIllustrationProps {
  slug: string;
  className?: string;
  locked?: boolean;
  /** Petites étoiles dorées (style landing). */
  showStars?: boolean;
}

export function KaidexCreatureIllustration({
  slug,
  className,
  locked = false,
  showStars = true,
}: KaidexCreatureIllustrationProps) {
  return (
    <svg
      viewBox="0 0 104 100"
      className={cn("shrink-0", locked && "opacity-[0.42] grayscale", className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      aria-hidden
    >
      <CuteGradients />
      <CreatureGroup>
        {renderBySlug(slug)}
        {showStars && <StarAccents locked={locked} />}
      </CreatureGroup>
    </svg>
  );
}
