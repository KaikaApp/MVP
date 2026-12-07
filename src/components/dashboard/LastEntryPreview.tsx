"use client";

import { memo, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { JournalEntry } from "@/lib/types";
import { getMoodEmoji, getMoodLabel } from "@/lib/utils";
import { emotionInfo } from "@/lib/notes/model";
import { BookOpen, PenLine, Clock, ChevronRight } from "lucide-react";
import { enterUp, spatialFast } from "@/components/m3";

interface LastEntryPreviewProps {
  entry: JournalEntry | null;
  className?: string;
}

// Formater la date relative
const formatRelativeDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      if (diffMins < 5) return "À l'instant";
      return `Il y a ${diffMins} min`;
    }
    return `Il y a ${diffHours}h`;
  }
  if (diffDays === 1) return "Hier";
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} sem.`;
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
};

// Extraire un aperçu du contenu
const getContentPreview = (content: string, maxLength: number = 120): string => {
  // Supprimer les balises HTML si présentes
  const textContent = content.replace(/<[^>]*>/g, "").trim();
  
  if (textContent.length <= maxLength) return textContent;
  
  // Couper au dernier espace avant la limite
  const truncated = textContent.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");
  
  return lastSpace > 0 ? truncated.substring(0, lastSpace) + "..." : truncated + "...";
};

export const LastEntryPreview = memo(function LastEntryPreview({
  entry,
  className,
}: LastEntryPreviewProps) {
  const router = useRouter();
  
  const preview = useMemo(() => {
    if (!entry) return null;
    return {
      title: entry.title || "Sans titre",
      content: getContentPreview(entry.content),
      date: formatRelativeDate(entry.created_at),
      // Humeurs communes (5 émotions) d'abord, anciennes humeurs web ensuite.
      mood: entry.mood ? {
        emoji: emotionInfo(entry.mood)?.emoji ?? getMoodEmoji(entry.mood),
        label: emotionInfo(entry.mood)?.label ?? getMoodLabel(entry.mood),
      } : null,
    };
  }, [entry]);

  const handleEditClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (entry) {
      router.push(`/notes/${entry.id}/edit`);
    }
  }, [entry, router]);

  if (!entry || !preview) {
    return null;
  }

  return (
    <motion.div className={cn("", className)} {...enterUp(0.15)}>
      {/* En-tête */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-m3-primary-container text-m3-on-primary-container">
            <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <h3 className="type-headline-s text-m3-on-surface">
            Dernier écrit
          </h3>
        </div>
        <Link
          href={`/notes/${entry.id}`}
          className="state-layer group -mr-2 inline-flex h-10 items-center gap-1 rounded-full pl-3 pr-2 type-label-l text-m3-primary"
        >
          Relire
          <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Carte de prévisualisation */}
      <Link href={`/notes/${entry.id}`} className="group block rounded-[28px]">
        <motion.div
          className="relative overflow-hidden bg-m3-surface-container-low p-5 transition-colors duration-200 group-hover:bg-m3-surface-container"
          style={{ borderRadius: 28 }}
          initial="rest"
          animate="rest"
          whileHover="hover"
          whileTap="press"
          variants={{
            rest: { y: 0, scale: 1, borderRadius: 28 },
            hover: { y: -3, scale: 1, borderRadius: 32 },
            press: { y: 0, scale: 0.98, borderRadius: 20 },
          }}
          transition={spatialFast}
        >
          {/* Titre et mood */}
          <div className="mb-2 flex items-start justify-between gap-3">
            <h4 className="line-clamp-1 type-title-l text-m3-on-surface">
              {preview.title}
            </h4>
            {preview.mood && (
              <motion.span
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-m3-surface-container-highest text-xl"
                title={preview.mood.label}
                role="img"
                aria-label={preview.mood.label}
                variants={{ rest: { rotate: 0, scale: 1 }, hover: { rotate: -10, scale: 1.08 }, press: { rotate: 0, scale: 0.94 } }}
                transition={spatialFast}
              >
                {preview.mood.emoji}
              </motion.span>
            )}
          </div>

          {/* Aperçu du contenu */}
          <p className="mb-5 line-clamp-2 type-body-m text-m3-on-surface-variant">
            {preview.content}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-m3-outline-variant px-3 type-label-m text-m3-on-surface-variant">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{preview.date}</span>
            </span>

            {/* Action continuer */}
            <button
              onClick={handleEditClick}
              className="state-layer inline-flex h-10 items-center gap-2 rounded-full bg-m3-secondary-container px-4 type-label-l text-m3-on-secondary-container transition-[border-radius] duration-300 active:rounded-[12px]"
            >
              <PenLine className="h-4 w-4" aria-hidden="true" />
              <span>Continuer</span>
            </button>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
});

export default LastEntryPreview;
