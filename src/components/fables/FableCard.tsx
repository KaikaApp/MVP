"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, Bookmark, Share2, BookOpen, Clock, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton, spatialDefault, spatialFast, spatialSlow, effectsSlow } from "@/components/m3";
import type { FableCardData } from "@/lib/fables/types";
import { FABLE_CATEGORIES } from "@/lib/fables/types";
import { findEmotion, findTheme } from "@/lib/shared/emotions";

interface FableCardProps {
  fable: FableCardData;
  onLike: (fableId: string) => void;
  onUnlike: (fableId: string) => void;
  onSave: (fableId: string) => void;
  onUnsave: (fableId: string) => void;
  onShare: (fable: FableCardData) => void;
  index?: number;
}

export function FableCard({
  fable,
  onLike,
  onUnlike,
  onSave,
  onUnsave,
  onShare,
  index = 0,
}: FableCardProps) {
  const category = FABLE_CATEGORIES.find(c => c.value === fable.category);
  // Les fables du mobile ont un thème (et la catégorie « Autres » par
  // défaut) : le thème prime alors sur la catégorie.
  const theme = findTheme(fable.theme);
  const emotion = findEmotion(fable.emotion);
  const tag =
    theme && (!category || category.value === "other")
      ? { emoji: theme.emoji, label: theme.label }
      : { emoji: category?.emoji, label: category?.label };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (fable.isLiked) {
      onUnlike(fable.id);
    } else {
      onLike(fable.id);
    }
  };

  const handleSaveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (fable.isSaved) {
      onUnsave(fable.id);
    } else {
      onSave(fable.id);
    }
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onShare(fable);
  };

  const delay = Math.min(index, 8) * 0.06;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ y: { ...spatialSlow, delay }, opacity: { ...effectsSlow, delay } }}
      className="group relative"
      aria-labelledby={`fable-${fable.id}-title`}
    >
      {/* Carte : les coins se resserrent légèrement au survol (shape morph) */}
      <motion.div
        className="relative overflow-hidden bg-m3-surface-container-low text-m3-on-surface"
        initial={{ borderRadius: 28 }}
        whileHover={{ borderRadius: 40 }}
        transition={spatialDefault}
      >
        {/* Image de couverture */}
        {fable.cover_image && (
          <div className="relative h-48 overflow-hidden sm:h-56">
            <img
              src={fable.cover_image}
              alt=""
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" aria-hidden="true" />

            {/* Catégorie sur l'image */}
            <div className="absolute left-4 top-4">
              <span className="inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-m3-surface-container-highest/90 px-3 type-label-m text-m3-on-surface backdrop-blur-sm">
                <span aria-hidden="true">{tag.emoji}</span>
                <span>{tag.label}</span>
                {emotion && (
                  <span title={emotion.label} aria-label={`Émotion : ${emotion.label}`}>
                    {emotion.emoji}
                  </span>
                )}
              </span>
            </div>
          </div>
        )}

        {/* Contenu */}
        <div className="p-6 sm:p-8">
          {/* Catégorie (si pas d'image) */}
          {!fable.cover_image && (
            <div className="mb-4">
              <span className="inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-m3-secondary-container px-3 type-label-m text-m3-on-secondary-container">
                <span aria-hidden="true">{tag.emoji}</span>
                <span>{tag.label}</span>
                {emotion && (
                  <span title={emotion.label} aria-label={`Émotion : ${emotion.label}`}>
                    {emotion.emoji}
                  </span>
                )}
              </span>
            </div>
          )}

          {/* Titre */}
          <h2
            id={`fable-${fable.id}-title`}
            className="mb-3 type-headline-m text-m3-on-surface transition-colors group-hover:text-m3-primary"
          >
            {fable.title}
          </h2>

          {/* Auteur */}
          <p className="mb-4 flex items-center gap-2 type-body-m text-m3-on-surface-variant">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full bg-m3-tertiary-container type-label-m text-m3-on-tertiary-container"
              aria-hidden="true"
            >
              {fable.authorName[0]?.toUpperCase()}
            </span>
            <span>{fable.authorName}</span>
          </p>

          {/* Extrait */}
          <p className="mb-6 line-clamp-4 type-body-l text-m3-on-surface-variant">
            {fable.firstChapterExcerpt}
          </p>

          {/* Métadonnées */}
          <div className="mb-6 flex flex-wrap items-center gap-4 type-label-m text-m3-on-surface-variant">
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" aria-hidden="true" />
              {fable.reading_time} min
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Vues :</span>
              {fable.views_count}
            </span>
            <span className="flex items-center gap-1.5">
              <Heart className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">J&apos;aime :</span>
              {fable.likes_count}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-3">
            {/* Lire */}
            <Link
              href={`/fables/${fable.slug}`}
              className="m3-btn state-layer inline-flex h-10 items-center gap-2 rounded-full bg-m3-primary px-6 type-label-l text-m3-on-primary elev-1"
            >
              <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
              Lire la fable
            </Link>

            {/* Actions secondaires */}
            <div className="flex items-center gap-1">
              <motion.button
                type="button"
                onClick={handleLikeClick}
                aria-pressed={!!fable.isLiked}
                aria-label={fable.isLiked ? "Retirer le j'aime" : "J'aime"}
                title={fable.isLiked ? "Retirer le j'aime" : "J'aime"}
                whileTap={{ scale: 0.85 }}
                animate={{ borderRadius: fable.isLiked ? 14 : 20 }}
                transition={spatialFast}
                className={cn(
                  "state-layer flex h-10 w-10 items-center justify-center",
                  fable.isLiked
                    ? "bg-m3-tertiary-container text-m3-on-tertiary-container"
                    : "text-m3-on-surface-variant"
                )}
              >
                <Heart className={cn("h-5 w-5", fable.isLiked && "fill-current")} aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                onClick={handleSaveClick}
                aria-pressed={!!fable.isSaved}
                aria-label={fable.isSaved ? "Retirer des favoris" : "Ajouter aux favoris"}
                title={fable.isSaved ? "Retirer des favoris" : "Ajouter aux favoris"}
                whileTap={{ scale: 0.85 }}
                animate={{ borderRadius: fable.isSaved ? 14 : 20 }}
                transition={spatialFast}
                className={cn(
                  "state-layer flex h-10 w-10 items-center justify-center",
                  fable.isSaved
                    ? "bg-m3-secondary-container text-m3-on-secondary-container"
                    : "text-m3-on-surface-variant"
                )}
              >
                <Bookmark className={cn("h-5 w-5", fable.isSaved && "fill-current")} aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                onClick={handleShareClick}
                aria-label="Partager"
                title="Partager"
                whileTap={{ scale: 0.85 }}
                transition={spatialFast}
                className="state-layer flex h-10 w-10 items-center justify-center rounded-full text-m3-on-surface-variant"
              >
                <Share2 className="h-5 w-5" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}

// Squelette pour le chargement
export function FableCardSkeleton() {
  return (
    <div className="relative overflow-hidden rounded-[28px] bg-m3-surface-container-low" aria-hidden="true">
      <Skeleton className="h-48 rounded-none sm:h-56" />
      <div className="space-y-4 p-6 sm:p-8">
        <Skeleton className="h-8 w-24 rounded-[10px]" />
        <Skeleton className="h-8 w-3/4 rounded-[12px]" />
        <Skeleton className="h-4 w-32" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="flex items-center justify-between pt-4">
          <Skeleton className="h-10 w-36" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-10 w-10" />
          </div>
        </div>
      </div>
    </div>
  );
}
