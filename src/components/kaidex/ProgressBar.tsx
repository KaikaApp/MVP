"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { KaidexProgress, AnimalRarity } from "@/lib/kaidex/types";
import { RARITY_COLORS, ANIMAL_RARITIES } from "@/lib/kaidex/types";

interface ProgressBarProps {
  progress: KaidexProgress;
  showDetails?: boolean;
  className?: string;
}

export function ProgressBar({
  progress,
  showDetails = true,
  className,
}: ProgressBarProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {/* Barre principale */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-text-primary">
            Collection Kaidex
          </span>
          <span className="text-text-secondary">
            {progress.discoveredAnimals} / {progress.totalAnimals} animaux
          </span>
        </div>

        <div className="relative h-3 rounded-full bg-cream-100 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress.percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-dusty to-lilas-400"
          />
          
          {/* Effet de brillance */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        </div>

        <div className="text-center">
          <span className="text-2xl font-serif text-dusty">
            {progress.percentage}%
          </span>
        </div>
      </div>

      {/* Détails par rareté */}
      {showDetails && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {progress.byRarity.map((rarity) => (
            <RarityProgressCard key={rarity.rarity} {...rarity} />
          ))}
        </div>
      )}
    </div>
  );
}

interface RarityProgressCardProps {
  rarity: AnimalRarity;
  total: number;
  discovered: number;
  percentage: number;
}

function RarityProgressCard({
  rarity,
  total,
  discovered,
  percentage,
}: RarityProgressCardProps) {
  const colors = RARITY_COLORS[rarity];
  const rarityInfo = ANIMAL_RARITIES.find((r) => r.value === rarity);

  const gradientColors = {
    common: "from-slate-400 to-slate-500",
    rare: "from-blue-400 to-blue-500",
    epic: "from-purple-400 to-purple-500",
    legendary: "from-amber-400 to-yellow-500",
  };

  return (
    <div
      className={cn(
        "p-3 rounded-xl border bg-gradient-to-br",
        colors.gradient,
        colors.border
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className={cn("font-medium text-sm", colors.text)}>
          {rarityInfo?.label}
        </span>
      </div>

      <div className="space-y-1">
        <div className="h-1.5 rounded-full bg-white/50 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={cn(
              "h-full rounded-full bg-gradient-to-r",
              gradientColors[rarity]
            )}
          />
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className={colors.text}>
            {discovered}/{total}
          </span>
          <span className={cn("font-medium", colors.text)}>{percentage}%</span>
        </div>
      </div>
    </div>
  );
}

// Version mini pour affichage inline
export function MiniProgressBar({
  progress,
  className,
}: {
  progress: KaidexProgress;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex-1 h-2 rounded-full bg-cream-100 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress.percentage}%` }}
          transition={{ duration: 0.6 }}
          className="h-full rounded-full bg-gradient-to-r from-dusty to-lilas-400"
        />
      </div>
      <span className="text-xs font-medium text-text-secondary min-w-[3rem] text-right">
        {progress.percentage}%
      </span>
    </div>
  );
}

// Animation CSS pour l'effet shimmer
const shimmerKeyframes = `
@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}
`;

// Injecter les keyframes si nécessaire
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = shimmerKeyframes;
  document.head.appendChild(style);
}




