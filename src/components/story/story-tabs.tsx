"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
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
    <div className="flex items-center gap-2">
      {STORY_PERIODS.map((p) => {
        const isActive = p.id === active;
        const isDone = Boolean(validated[p.id]);
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onChange(p.id)}
            className={cn(
              "relative px-3 py-2 rounded-xl text-sm transition-colors",
              "border border-white/10 bg-white/5 hover:bg-white/8",
              isActive ? "text-white" : "text-white/70"
            )}
          >
            {isActive && (
              <motion.div
                layoutId="storyTabsActive"
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/10 to-white/5 border border-white/15"
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
              />
            )}
            <span className="relative flex items-center gap-2">
              <span className="font-medium">{p.short}</span>
              {isDone ? (
                <span className="text-[11px] px-1.5 py-0.5 rounded-lg bg-emerald-400/15 text-emerald-200 border border-emerald-300/20">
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






