"use client";

/**
 * Humeur d'une note : les 5 émotions communes au web et au mobile
 * (`good`, `neutral`, `sad`, `stressed`, `inspired`).
 */
import { motion } from "framer-motion";
import { spatialFast } from "@/components/m3";
import { cn } from "@/lib/utils";
import { NOTE_EMOTIONS, emotionInfo, type NoteEmotion } from "@/lib/notes/model";

export function EmotionSelector({
  value,
  onChange,
  label = "Comment te sens-tu ?",
  className,
}: {
  value: NoteEmotion | null;
  onChange: (emotion: NoteEmotion | null) => void;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("space-y-3", className)}>
      <span id="emotion-selector-label" className="block type-label-l text-m3-on-surface-variant">
        {label}
      </span>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby="emotion-selector-label">
        {NOTE_EMOTIONS.map((emotion) => {
          const selected = value === emotion.value;
          return (
            <motion.button
              key={emotion.value}
              type="button"
              // Un second clic retire l'humeur (comme sur le mobile).
              onClick={() => onChange(selected ? null : emotion.value)}
              aria-pressed={selected}
              className={cn(
                "state-layer flex h-10 items-center gap-2 border pl-2.5 pr-4 type-label-l transition-colors duration-200",
                selected
                  ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
                  : "border-m3-outline-variant bg-transparent text-m3-on-surface-variant hover:text-m3-on-surface"
              )}
              initial={false}
              animate={{ borderRadius: selected ? 20 : 10 }}
              whileTap={{ scale: 0.94 }}
              transition={spatialFast}
            >
              <motion.span
                className="text-lg"
                animate={selected ? { scale: [1, 1.3, 1], rotate: [0, -12, 0] } : { scale: 1, rotate: 0 }}
                transition={{ duration: 0.45 }}
                aria-hidden="true"
              >
                {emotion.emoji}
              </motion.span>
              <span>{emotion.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function EmotionBadge({
  emotion,
  showLabel = true,
  className,
}: {
  emotion: string | null | undefined;
  showLabel?: boolean;
  className?: string;
}) {
  const info = emotionInfo(emotion);
  if (!info) return null;
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full bg-m3-secondary-container px-2.5 type-label-m text-m3-on-secondary-container",
        className
      )}
    >
      <span aria-hidden="true">{info.emoji}</span>
      {showLabel ? <span>{info.label}</span> : <span className="sr-only">{info.label}</span>}
    </span>
  );
}
