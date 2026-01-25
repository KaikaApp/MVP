"use client";

import { cn } from "@/lib/utils";
import type { ItemRarity } from "@/lib/atelier/types";
import { RARITY_COLORS } from "@/lib/atelier/types";

interface RarityBadgeProps {
  rarity: ItemRarity;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const RARITY_LABELS: Record<ItemRarity, string> = {
  common: "Commun",
  rare: "Rare",
  epic: "Épique",
  legendary: "Légendaire",
};

export function RarityBadge({
  rarity,
  size = "sm",
  showLabel = true,
  className,
}: RarityBadgeProps) {
  const colors = RARITY_COLORS[rarity];
  
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-sm",
    lg: "px-3 py-1.5 text-base",
  };
  
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium transition-all",
        colors.badge,
        sizeClasses[size],
        rarity === "legendary" && "animate-pulse-soft",
        className
      )}
    >
      {/* Dot indicateur */}
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full",
          rarity === "common" && "bg-slate-400",
          rarity === "rare" && "bg-blue-500",
          rarity === "epic" && "bg-purple-500",
          rarity === "legendary" && "bg-amber-500"
        )}
      />
      
      {showLabel && (
        <span>{RARITY_LABELS[rarity]}</span>
      )}
    </span>
  );
}


