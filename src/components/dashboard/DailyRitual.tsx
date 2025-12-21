"use client";

import { memo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { WritingRitual } from "@/lib/types";
import { RITUAL_TYPE_LABELS, RITUAL_CATEGORY_LABELS } from "@/lib/types";
import { Sparkles, ArrowRight, RefreshCw } from "lucide-react";

interface DailyRitualProps {
  ritual: WritingRitual | null;
  loading?: boolean;
  onRefresh?: () => void;
  className?: string;
}

// Skeleton pour le chargement
const RitualSkeleton = () => (
  <div className="rounded-2xl p-6 bg-white border border-cream-200 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-cream-200" />
        <div className="h-4 w-24 bg-cream-200 rounded" />
      </div>
      <div className="h-5 w-16 bg-cream-200 rounded-full" />
    </div>
    <div className="space-y-2 mb-6">
      <div className="h-5 w-full bg-cream-200 rounded" />
      <div className="h-5 w-3/4 bg-cream-200 rounded" />
    </div>
    <div className="h-10 w-40 bg-cream-200 rounded-full" />
  </div>
);

export const DailyRitual = memo(function DailyRitual({
  ritual,
  loading = false,
  onRefresh,
  className,
}: DailyRitualProps) {
  if (loading) {
    return <RitualSkeleton />;
  }

  if (!ritual) {
    return (
      <motion.div
        className={cn(
          "rounded-2xl p-6 bg-gradient-to-br from-cream-50 to-cream-100 border border-cream-200",
          className
        )}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2 text-text-muted">
          <Sparkles className="w-5 h-5" />
          <span>Rituel du jour bientôt disponible</span>
        </div>
      </motion.div>
    );
  }

  const typeInfo = RITUAL_TYPE_LABELS[ritual.type];
  const categoryInfo = RITUAL_CATEGORY_LABELS[ritual.category];

  return (
    <motion.div
      className={cn(
        "relative overflow-hidden rounded-2xl p-6",
        "bg-gradient-to-br from-white via-white to-lilas-50/50",
        "border border-lilas-100",
        "shadow-soft hover:shadow-card-hover transition-shadow",
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Décoration de fond */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-lilas-100/30 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-rose-100/20 to-transparent rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="relative">
        {/* En-tête */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <motion.span
              className="text-2xl"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              {ritual.emoji}
            </motion.span>
            <div>
              <h3 className="text-sm font-semibold text-text-primary">
                Rituel du jour
              </h3>
              <p className="text-xs text-text-muted">
                {typeInfo.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Badge catégorie */}
            <span className={cn(
              "px-2 py-1 rounded-full text-xs font-medium",
              "bg-lilas-100 text-lilas-500"
            )}>
              {categoryInfo.emoji} {categoryInfo.label}
            </span>

            {/* Bouton refresh */}
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="p-1.5 rounded-full hover:bg-cream-100 text-text-light hover:text-text-muted transition-colors"
                title="Nouveau rituel"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Contenu du rituel */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-lg sm:text-xl text-text-primary font-serif leading-relaxed">
            {ritual.content}
          </p>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Link href={`/journal/new?ritual=${ritual.id}`}>
            <button className="group flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-dusty to-dusty-dark text-white font-medium text-sm shadow-rose hover:shadow-lg transition-all hover:scale-105">
              <Sparkles className="w-4 h-4" />
              <span>Commencer ce rituel</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
        </motion.div>

        {/* Indicateur de difficulté */}
        <div className="absolute bottom-6 right-6 flex items-center gap-1">
          {[1, 2, 3].map((level) => (
            <div
              key={level}
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                level <= ritual.difficulty
                  ? "bg-lilas-400"
                  : "bg-cream-200"
              )}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
});

export default DailyRitual;


