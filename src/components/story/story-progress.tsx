"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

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
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className={cn(
              "h-full rounded-full",
              "bg-gradient-to-r from-lilas-400 via-peach-300 to-gold-300"
            )}
            initial={false}
            animate={{ width: `${clamped}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
      <div className="shrink-0 text-xs text-white/70 tabular-nums">
        {label ? <span className="mr-2 hidden sm:inline">{label}</span> : null}
        <span className="font-medium text-white/90">{clamped}%</span>
      </div>
    </div>
  );
}






