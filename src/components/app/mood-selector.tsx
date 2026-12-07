"use client";

import { motion } from "framer-motion";
import { MOODS } from "@/lib/types";
import { cn } from "@/lib/utils";
import { spatialFast } from "@/components/m3";

interface MoodSelectorProps {
  value: string;
  onChange: (mood: string) => void;
  className?: string;
}

export function MoodSelector({ value, onChange, className }: MoodSelectorProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <label id="mood-selector-label" className="type-label-l text-m3-on-surface-variant">
        Comment te sens-tu ?
      </label>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby="mood-selector-label">
        {MOODS.map((mood) => {
          const isSelected = value === mood.value;
          return (
            <motion.button
              key={mood.value}
              type="button"
              onClick={() => onChange(mood.value)}
              aria-pressed={isSelected}
              className={cn(
                "state-layer flex h-10 items-center gap-2 border pl-2.5 pr-4 type-label-l transition-colors duration-200",
                isSelected
                  ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
                  : "border-m3-outline-variant bg-transparent text-m3-on-surface-variant hover:text-m3-on-surface"
              )}
              initial={false}
              animate={{ borderRadius: isSelected ? 20 : 10 }}
              whileTap={{ scale: 0.94 }}
              transition={spatialFast}
            >
              <motion.span
                className="text-lg mood-emoji"
                animate={isSelected ? { scale: [1, 1.3, 1], rotate: [0, -12, 0] } : { scale: 1, rotate: 0 }}
                transition={{ duration: 0.45 }}
                aria-hidden="true"
              >
                {mood.emoji}
              </motion.span>
              <span>{mood.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// Compact version for cards
interface MoodBadgeProps {
  mood: string;
  className?: string;
  showLabel?: boolean;
}

export function MoodBadge({ mood, className, showLabel = true }: MoodBadgeProps) {
  const moodData = MOODS.find((m) => m.value === mood);
  
  if (!moodData) return null;

  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 type-label-m",
        getMoodBgColor(mood),
        className
      )}
    >
      <span className="mood-emoji">{moodData.emoji}</span>
      {showLabel && <span>{moodData.label}</span>}
    </span>
  );
}

function getMoodBgColor(mood: string): string {
  // Rôles tonals M3 (suivent le thème clair/sombre)
  const colors: Record<string, string> = {
    happy: "bg-m3-tertiary-container text-m3-on-tertiary-container",
    sad: "bg-m3-secondary-container text-m3-on-secondary-container",
    calm: "bg-m3-success-container text-m3-on-success-container",
    excited: "bg-m3-tertiary-container text-m3-on-tertiary-container",
    anxious: "bg-m3-secondary-container text-m3-on-secondary-container",
    grateful: "bg-m3-success-container text-m3-on-success-container",
    inspired: "bg-m3-primary-container text-m3-on-primary-container",
    reflective: "bg-m3-surface-container-highest text-m3-on-surface-variant",
    loved: "bg-m3-primary-container text-m3-on-primary-container",
    peaceful: "bg-m3-success-container text-m3-on-success-container",
  };
  return colors[mood] || "bg-m3-surface-container-highest text-m3-on-surface-variant";
}
