"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { effectsSlow } from "@/components/m3";

/**
 * Périodes affichées : celles du catalogue commun (4 branches) ; les
 * identifiants de l'ancien mode conversationnel restent acceptés.
 */
const BRANCH_OF: Record<string, "a" | "b" | "c" | "d"> = {
  enfance: "a",
  childhood: "a",
  adolescence: "b",
  teenage: "b",
  "jeune-adulte": "c",
  aujourdhui: "d",
  today: "d",
};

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
        filter: active ? "drop-shadow(0 0 10px rgba(254,237,239,0.35))" : "none",
      }}
      transition={effectsSlow}
    />
  );
}

function Fireflies({ reduced }: { reduced: boolean }) {
  if (reduced) return null;
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "absolute h-1.5 w-1.5 rounded-full",
            i % 2 === 0 ? "bg-m3-on-night" : "bg-m3-night-variant",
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
  progressByBranch,
}: {
  activePeriod: string;
  reduceAnimations: boolean;
  /** Avancement (0 → 1) par période du catalogue : les feuilles s'allument. */
  progressByBranch?: Record<string, number>;
}) {
  const active = BRANCH_OF[activePeriod];
  const lit = (ids: string[]) => {
    if (!progressByBranch) return 0;
    return Math.max(0, ...ids.map((id) => progressByBranch[id] ?? 0));
  };
  return (
    <figure className="relative h-[260px] w-full sm:h-[320px]" aria-label="Arbre de vie : la branche de la période active est mise en lumière">
      <div className="absolute inset-0 rounded-[28px] bg-gradient-to-b from-m3-on-night/[0.07] to-m3-on-night/0" aria-hidden="true" />
      <Fireflies reduced={reduceAnimations} />

      <motion.svg
        viewBox="0 0 320 320"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
        initial={false}
        animate={{ opacity: 1 }}
      >
        <defs>
          <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: "rgb(var(--m3-on-night) / 0.25)" }} />
            <stop offset="100%" style={{ stopColor: "rgb(var(--m3-on-night) / 0.12)" }} />
          </linearGradient>
          <linearGradient id="branchA" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: "rgb(var(--m3-night-variant) / 0.8)" }} />
            <stop offset="100%" style={{ stopColor: "rgb(var(--m3-on-night) / 0.6)" }} />
          </linearGradient>
          <linearGradient id="branchB" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: "rgb(var(--m3-on-night) / 0.75)" }} />
            <stop offset="100%" style={{ stopColor: "rgb(var(--m3-night-variant) / 0.55)" }} />
          </linearGradient>
          <linearGradient id="branchC" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: "rgb(var(--m3-night-variant) / 0.75)" }} />
            <stop offset="100%" style={{ stopColor: "rgb(var(--m3-on-night) / 0.55)" }} />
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
        <Branch active={active === "a"} d="M145 92 C120 85, 95 70, 70 48" stroke="url(#branchA)" />
        <Branch active={active === "b"} d="M155 132 C135 122, 112 110, 92 92" stroke="url(#branchB)" />
        <Branch active={active === "c"} d="M150 112 C172 98, 196 80, 222 62" stroke="url(#branchA)" />
        <Branch active={active === "d"} d="M165 170 C185 155, 210 140, 242 118" stroke="url(#branchC)" />

        {/* Feuilles qui s'allument avec l'avancement de chaque période */}
        {progressByBranch &&
          ([
            { ids: ["enfance", "childhood"], cx: 70, cy: 48 },
            { ids: ["adolescence", "teenage"], cx: 92, cy: 92 },
            { ids: ["jeune-adulte"], cx: 222, cy: 62 },
            { ids: ["aujourdhui", "today"], cx: 242, cy: 118 },
          ] as const).map((leaf) => (
            <motion.circle
              key={leaf.ids[0]}
              cx={leaf.cx}
              cy={leaf.cy}
              initial={false}
              animate={{ r: 6 + lit([...leaf.ids]) * 8, opacity: 0.2 + lit([...leaf.ids]) * 0.6 }}
              transition={effectsSlow}
              className="fill-m3-on-night"
            />
          ))}

        {/* Feuilles (très discrètes) */}
        <motion.circle
          cx="70"
          cy="48"
          r="6"
          className="fill-m3-on-night/[0.22]"
          animate={reduceAnimations ? undefined : { opacity: [0.18, 0.35, 0.18] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.circle
          cx="92"
          cy="92"
          r="5"
          className="fill-m3-on-night/[0.18]"
          animate={reduceAnimations ? undefined : { opacity: [0.14, 0.3, 0.14] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
        />
        <motion.circle
          cx="242"
          cy="118"
          r="6"
          className="fill-m3-on-night/20"
          animate={reduceAnimations ? undefined : { opacity: [0.16, 0.33, 0.16] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
        />
      </motion.svg>

      <figcaption className="absolute bottom-3 left-4 type-label-s text-m3-night-variant" aria-hidden="true">
        Arbre de vie — branche active mise en lumière
      </figcaption>
    </figure>
  );
}


