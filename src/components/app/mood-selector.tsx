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
      <label className="text-sm font-medium text-kaika-slate-700">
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
                  ? "bg-kaika-lavender-100 border-kaika-lavender-300 text-kaika-lavender-700 shadow-soft"
                  : "bg-white border-kaika-slate-200 text-kaika-slate-600 hover:border-kaika-lavender-200 hover:bg-kaika-lavender-50"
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
    happy: "bg-kaika-peach-100 text-kaika-peach-700",
    sad: "bg-kaika-lavender-100 text-kaika-lavender-700",
    calm: "bg-kaika-mint-100 text-kaika-mint-700",
    excited: "bg-kaika-peach-200 text-kaika-peach-800",
    anxious: "bg-kaika-lavender-200 text-kaika-lavender-800",
    grateful: "bg-kaika-mint-200 text-kaika-mint-800",
    inspired: "bg-gradient-to-r from-kaika-lavender-100 to-kaika-peach-100 text-kaika-lavender-700",
    reflective: "bg-kaika-slate-100 text-kaika-slate-700",
    loved: "bg-kaika-peach-100 text-kaika-peach-700",
    peaceful: "bg-kaika-mint-100 text-kaika-mint-700",
  };
  return colors[mood] || "bg-kaika-slate-100 text-kaika-slate-700";
}



