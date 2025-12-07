"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { formatRelativeDate, truncateText } from "@/lib/utils";
import { MoodBadge } from "./mood-selector";
import type { JournalEntry } from "@/lib/types";
import { Calendar, ChevronRight } from "lucide-react";

interface EntryCardProps {
  entry: JournalEntry;
  index?: number;
}

export const EntryCard = memo(function EntryCard({ entry, index = 0 }: EntryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    >
      <Link href={`/journal/${entry.id}`}>
        <motion.article
          className="group bg-white rounded-2xl border border-white/20 p-5 shadow-soft transition-all duration-300 hover:shadow-premium hover:border-kaika-lavender-200"
          whileHover={{ y: -2 }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="flex items-center gap-3 mb-2">
                {entry.mood && <MoodBadge mood={entry.mood} showLabel={false} />}
                <span className="flex items-center gap-1.5 text-xs text-kaika-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatRelativeDate(entry.created_at)}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-lg font-semibold text-kaika-slate-800 mb-2 group-hover:text-kaika-lavender-600 transition-colors">
                {entry.title || "Sans titre"}
              </h3>

              {/* Content Preview */}
              <p className="text-sm text-kaika-slate-500 leading-relaxed">
                {truncateText(entry.content || "", 120)}
              </p>
            </div>

            {/* Arrow */}
            <div className="flex-shrink-0 mt-1">
              <motion.div
                className="w-8 h-8 rounded-full bg-kaika-slate-50 flex items-center justify-center text-kaika-slate-400 group-hover:bg-kaika-lavender-100 group-hover:text-kaika-lavender-600 transition-all"
                whileHover={{ x: 2 }}
              >
                <ChevronRight className="w-4 h-4" />
              </motion.div>
            </div>
          </div>
        </motion.article>
      </Link>
    </motion.div>
  );
});

// Skeleton for loading state - memoized
export function EntryCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-white/20 p-5 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-6 bg-kaika-slate-100 rounded-md shimmer" />
            <div className="w-24 h-4 bg-kaika-slate-100 rounded shimmer" />
          </div>
          <div className="w-3/4 h-6 bg-kaika-slate-100 rounded shimmer" />
          <div className="space-y-2">
            <div className="w-full h-4 bg-kaika-slate-100 rounded shimmer" />
            <div className="w-2/3 h-4 bg-kaika-slate-100 rounded shimmer" />
          </div>
        </div>
        <div className="w-8 h-8 bg-kaika-slate-100 rounded-full shimmer" />
      </div>
    </div>
  );
}

