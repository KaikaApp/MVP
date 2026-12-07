"use client";

import { motion } from "framer-motion";
import { spatialSlow } from "@/components/m3";

export function StoryProgressBar({
  percent,
  label,
}: {
  percent: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <div
          className="h-2 overflow-hidden rounded-full bg-m3-on-night/10"
          role="progressbar"
          aria-label="Progression du récit"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={clamped}
          aria-valuetext={label ? `${clamped} % (${label})` : `${clamped} %`}
        >
          <motion.div
            className="h-full rounded-full bg-m3-on-night"
            initial={false}
            animate={{ width: `${clamped}%` }}
            transition={spatialSlow}
          />
        </div>
      </div>
      <div className="shrink-0 type-label-m tabular-nums text-m3-night-variant" aria-hidden="true">
        {label ? <span className="mr-2 hidden sm:inline">{label}</span> : null}
        <span className="type-label-l text-m3-on-night">{clamped}%</span>
      </div>
    </div>
  );
}
