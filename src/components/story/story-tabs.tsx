"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { spatialDefault } from "@/components/m3";
import type { StoryPeriod } from "@/lib/story/types";
import { STORY_PERIODS } from "@/lib/story/types";

export function StoryPeriodTabs({
  active,
  onChange,
  validated,
}: {
  active: StoryPeriod;
  onChange: (p: StoryPeriod) => void;
  validated: Partial<Record<StoryPeriod, boolean>>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-full bg-m3-on-night/[0.06] p-1" role="group" aria-label="Périodes">
      {STORY_PERIODS.map((p) => {
        const isActive = p.id === active;
        const isDone = Boolean(validated[p.id]);
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onChange(p.id)}
            aria-pressed={isActive}
            className={cn(
              "state-layer relative h-10 rounded-full px-4 type-label-l transition-colors",
              isActive ? "text-m3-night" : "text-m3-night-variant"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="storyTabsActive"
                className="absolute inset-0 rounded-full bg-m3-on-night"
                transition={spatialDefault}
                aria-hidden="true"
              />
            )}
            <span className="relative flex items-center gap-2">
              <span>{p.short}</span>
              {isDone ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 type-label-s",
                    isActive
                      ? "bg-m3-success-container text-m3-on-success-container"
                      : "bg-m3-on-night/10 text-m3-on-night"
                  )}
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Validée
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
