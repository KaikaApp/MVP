"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { StoryPeriod } from "@/lib/story/types";

function Branch({
  active,
  d,
  stroke,
}: {
  active: boolean;
  d: string;
  stroke: string;
}) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={active ? 3.2 : 2.2}
      strokeLinecap="round"
      initial={false}
      animate={{
        opacity: active ? 0.95 : 0.28,
        filter: active ? "drop-shadow(0 0 10px rgba(191,163,230,0.35))" : "none",
      }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    />
  );
}

function Fireflies({ reduced }: { reduced: boolean }) {
  if (reduced) return null;
  return (
    <div className="absolute inset-0 pointer-events-none">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "absolute w-1.5 h-1.5 rounded-full",
            "bg-gradient-to-r from-gold-200 to-peach-300",
            "opacity-70 blur-[0.2px]"
          )}
          style={{
            top: `${12 + ((i * 13) % 70)}%`,
            left: `${18 + ((i * 17) % 60)}%`,
            animation: `story-fly ${6 + (i % 4) * 2}s ease-in-out ${i * 0.6}s infinite alternate`,
          }}
        />
      ))}
      <style>{`
        @keyframes story-fly {
          0% { transform: translate3d(0, 0, 0); opacity: 0.35; }
          50% { opacity: 0.75; }
          100% { transform: translate3d(10px, -14px, 0); opacity: 0.45; }
        }
      `}</style>
    </div>
  );
}

export function StoryTree({
  activePeriod,
  reduceAnimations,
}: {
  activePeriod: StoryPeriod;
  reduceAnimations: boolean;
}) {
  return (
    <div className="relative w-full h-[260px] sm:h-[320px]">
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-white/6 to-white/0 border border-white/10" />
      <Fireflies reduced={reduceAnimations} />

      <motion.svg
        viewBox="0 0 320 320"
        className="absolute inset-0 w-full h-full"
        initial={false}
        animate={{ opacity: 1 }}
      >
        <defs>
          <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.12)" />
          </linearGradient>
          <linearGradient id="branchA" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(191,163,230,0.75)" />
            <stop offset="100%" stopColor="rgba(255,186,158,0.55)" />
          </linearGradient>
          <linearGradient id="branchB" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(245,228,195,0.7)" />
            <stop offset="100%" stopColor="rgba(191,163,230,0.55)" />
          </linearGradient>
          <linearGradient id="branchC" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(255,186,158,0.7)" />
            <stop offset="100%" stopColor="rgba(245,228,195,0.55)" />
          </linearGradient>
        </defs>

        {/* Tronc */}
        <path
          d="M160 300 C158 250, 160 220, 160 180 C160 140, 150 120, 145 90"
          fill="none"
          stroke="url(#trunk)"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* Branches (périodes) */}
        <Branch
          active={activePeriod === "childhood"}
          d="M145 92 C120 85, 95 70, 70 48"
          stroke="url(#branchA)"
        />
        <Branch
          active={activePeriod === "teenage"}
          d="M155 132 C135 122, 112 110, 92 92"
          stroke="url(#branchB)"
        />
        <Branch
          active={activePeriod === "today"}
          d="M165 170 C185 155, 210 140, 242 118"
          stroke="url(#branchC)"
        />

        {/* Feuilles (très discrètes) */}
        <motion.circle
          cx="70"
          cy="48"
          r="6"
          fill="rgba(255,255,255,0.22)"
          animate={reduceAnimations ? undefined : { opacity: [0.18, 0.35, 0.18] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.circle
          cx="92"
          cy="92"
          r="5"
          fill="rgba(255,255,255,0.18)"
          animate={reduceAnimations ? undefined : { opacity: [0.14, 0.3, 0.14] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
        />
        <motion.circle
          cx="242"
          cy="118"
          r="6"
          fill="rgba(255,255,255,0.2)"
          animate={reduceAnimations ? undefined : { opacity: [0.16, 0.33, 0.16] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
        />
      </motion.svg>

      <div className="absolute bottom-3 left-4 text-xs text-white/55">
        Arbre de vie — branche active mise en lumière
      </div>
    </div>
  );
}


