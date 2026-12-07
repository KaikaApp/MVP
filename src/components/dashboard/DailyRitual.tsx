"use client";

import { memo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { WritingRitual } from "@/lib/types";
import { RITUAL_TYPE_LABELS, RITUAL_CATEGORY_LABELS } from "@/lib/types";
import { ArrowRight, RefreshCw } from "lucide-react";
import {
  Button,
  IconButton,
  MorphShape,
  ShapeBadge,
  Skeleton,
  effectsDefault,
  enterUp,
  spatialDefault,
  spatialFast,
} from "@/components/m3";

interface DailyRitualProps {
  ritual: WritingRitual | null;
  loading?: boolean;
  onRefresh?: () => void;
  className?: string;
}

// Skeleton pour le chargement
const RitualSkeleton = () => (
  <div
    className="rounded-[28px] bg-m3-surface-container-low p-6"
    role="status"
    aria-label="Chargement du rituel du jour"
  >
    <div className="mb-5 flex items-start justify-between">
      <div className="flex items-center gap-3">
        <Skeleton className="h-11 w-11" />
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <Skeleton className="h-8 w-24" />
    </div>
    <div className="mb-7 space-y-2.5">
      <Skeleton className="h-6 w-full" />
      <Skeleton className="h-6 w-3/4" />
    </div>
    <Skeleton className="h-12 w-48" />
  </div>
);

export const DailyRitual = memo(function DailyRitual({
  ritual,
  loading = false,
  onRefresh,
  className,
}: DailyRitualProps) {
  // Tour complet de l'icône à chaque demande de nouveau rituel (purement visuel).
  const [spins, setSpins] = useState(0);

  if (loading) {
    return <RitualSkeleton />;
  }

  if (!ritual) {
    return (
      <motion.div
        className={cn(
          "rounded-[28px] bg-m3-surface-container-low p-6",
          className
        )}
        {...enterUp()}
      >
        <div className="flex items-center gap-2 type-body-l text-m3-on-surface-variant">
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
        "relative isolate overflow-hidden rounded-[28px] bg-m3-surface-container-low p-6 sm:p-7",
        className
      )}
      {...enterUp(0.25)}
    >
      {/* Décoration de fond : grande forme qui tourne très lentement */}
      <MorphShape
        shape="cookie12"
        className="pointer-events-none absolute -right-16 -top-20 -z-10 h-64 w-64 text-m3-secondary-container/45 motion-safe:animate-[spin_60s_linear_infinite]"
      />
      <MorphShape
        shape="circle"
        className="pointer-events-none absolute -bottom-20 -left-14 -z-10 h-44 w-44 text-m3-primary-container/35"
      />

      <div className="relative">
        {/* En-tête */}
        <div className="mb-5 flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 items-center gap-3">
            <motion.div
              initial={{ scale: 0, rotate: -60 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ ...spatialFast, delay: 0.2 }}
            >
              <ShapeBadge shape="cookie9" tone="primary" className="h-11 w-11">
                <span className="text-xl leading-none" aria-hidden="true">
                  {ritual.emoji}
                </span>
              </ShapeBadge>
            </motion.div>
            <div>
              <h3 className="whitespace-nowrap type-title-m text-m3-on-surface">
                Rituel du jour
              </h3>
              <p className="type-body-s text-m3-on-surface-variant">
                {typeInfo.label}
              </p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-1">
            {/* Badge catégorie */}
            <span className="inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-m3-secondary-container px-3 type-label-l text-m3-on-secondary-container">
              <span aria-hidden="true">{categoryInfo.emoji}</span> {categoryInfo.label}
            </span>

            {/* Bouton refresh */}
            {onRefresh && (
              <IconButton
                label="Nouveau rituel"
                onClick={() => {
                  setSpins((s) => s + 1);
                  onRefresh();
                }}
              >
                <motion.span
                  className="flex"
                  animate={{ rotate: spins * 360 }}
                  transition={spatialDefault}
                >
                  <RefreshCw className="h-[18px] w-[18px]" aria-hidden="true" />
                </motion.span>
              </IconButton>
            )}
          </div>
        </div>

        {/* Contenu du rituel : fondu enchaîné quand il change */}
        <div className="mb-7 min-h-[2.5rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={ritual.id}
              className="type-headline-s max-w-2xl text-m3-on-surface sm:text-[1.625rem] sm:leading-snug"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ y: spatialDefault, opacity: effectsDefault }}
            >
              {ritual.content}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* CTA + difficulté */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Button
            href={`/notes/new?ritual=${ritual.id}`}
            variant="filled"
            size="m"
            trailingIcon={ArrowRight}
          >
            Commencer ce rituel
          </Button>

          {/* Indicateur de difficulté */}
          <div
            className="flex items-center gap-1.5 pb-1"
            role="img"
            aria-label={`Difficulté ${ritual.difficulty} sur 3`}
            title={`Difficulté ${ritual.difficulty} sur 3`}
          >
            {[1, 2, 3].map((level) => (
              <motion.span
                key={level}
                className={cn(
                  "block h-2 rounded-full",
                  level <= ritual.difficulty ? "bg-m3-primary" : "bg-m3-outline-variant"
                )}
                initial={{ width: 8 }}
                animate={{ width: level <= ritual.difficulty ? 18 : 8 }}
                transition={{ ...spatialFast, delay: 0.4 + level * 0.06 }}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

export default DailyRitual;
