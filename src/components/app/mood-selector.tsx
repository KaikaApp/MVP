"use client";

import { motion } from "framer-motion";
import { MOODS } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MoodSelectorProps {
  value: string;
  onChange: (mood: string) => void;
  className?: string;
}

export function MoodSelector({ value, onChange, className }: MoodSelectorProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <label className="text-sm font-medium text-text-secondary">
        Comment te sens-tu ?
      </label>
      <div className="flex flex-wrap gap-2">
        {MOODS.map((mood) => {
          const isSelected = value === mood.value;
          return (
            <motion.button
              key={mood.value}
              type="button"
              onClick={() => onChange(mood.value)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border",
                isSelected
                  ? "bg-lilas-100 border-lilas-300 text-lilas-500 shadow-soft"
                  : "bg-white border-cream-200 text-text-secondary hover:border-lilas-200 hover:bg-lilas-50"
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="text-lg mood-emoji">{mood.emoji}</span>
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
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium",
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
  const colors: Record<string, string> = {
    happy: "bg-peach-100 text-coral-400",
    sad: "bg-lilas-100 text-lilas-500",
    calm: "bg-kaika-mint-100 text-kaika-mint-600",
    excited: "bg-peach-200 text-coral-400",
    anxious: "bg-lilas-200 text-lilas-500",
    grateful: "bg-kaika-mint-200 text-kaika-mint-700",
    inspired: "bg-gradient-to-r from-lilas-100 to-peach-100 text-lilas-500",
    reflective: "bg-cream-200 text-text-secondary",
    loved: "bg-rose-100 text-rose-600",
    peaceful: "bg-kaika-mint-100 text-kaika-mint-600",
  };
  return colors[mood] || "bg-cream-200 text-text-secondary";
}
