"use client";

import { cn } from "@/lib/utils";
import type { AnimalRarity } from "@/lib/kaidex/types";
import { RARITY_COLORS, ANIMAL_RARITIES } from "@/lib/kaidex/types";

interface RarityBadgeProps {
  rarity: AnimalRarity;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function RarityBadge({
  rarity,
  size = "md",
  showLabel = true,
  className,
}: RarityBadgeProps) {
  const colors = RARITY_COLORS[rarity];
  const rarityInfo = ANIMAL_RARITIES.find((r) => r.value === rarity);

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-xs",
    lg: "px-3 py-1.5 text-sm",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium",
        colors.badge,
        sizeClasses[size],
        rarity === "legendary" && "ring-1 ring-amber-300/50",
        className
      )}
    >
      {/* Icône de rareté */}
      <RarityIcon rarity={rarity} size={size} />
      
      {showLabel && <span>{rarityInfo?.label}</span>}
    </span>
  );
}

function RarityIcon({
  rarity,
  size,
}: {
  rarity: AnimalRarity;
  size: "sm" | "md" | "lg";
}) {
  const iconSize = {
    sm: "w-2.5 h-2.5",
    md: "w-3 h-3",
    lg: "w-4 h-4",
  };

  switch (rarity) {
    case "common":
      return (
        <svg
          className={iconSize[size]}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
    case "rare":
      return (
        <svg
          className={iconSize[size]}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </svg>
      );
    case "epic":
      return (
        <svg
          className={iconSize[size]}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2L9 9L2 12L9 15L12 22L15 15L22 12L15 9L12 2Z" />
        </svg>
      );
    case "legendary":
      return (
        <svg
          className={cn(iconSize[size], "animate-pulse")}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 1L14.5 8.5L22 12L14.5 15.5L12 23L9.5 15.5L2 12L9.5 8.5L12 1Z" />
          <circle cx="12" cy="12" r="3" fill="white" opacity="0.6" />
        </svg>
      );
  }
}

// Version compacte (juste l'icône)
export function RarityDot({
  rarity,
  className,
}: {
  rarity: AnimalRarity;
  className?: string;
}) {
  const colors = {
    common: "bg-slate-400",
    rare: "bg-blue-500",
    epic: "bg-purple-500",
    legendary: "bg-gradient-to-r from-amber-400 to-yellow-500",
  };

  return (
    <span
      className={cn(
        "inline-block w-2 h-2 rounded-full",
        colors[rarity],
        rarity === "legendary" && "animate-pulse",
        className
      )}
    />
  );
}




