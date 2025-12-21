"use client";

import { memo, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { JournalEntry } from "@/lib/types";
import { getMoodEmoji, getMoodLabel } from "@/lib/utils";
import { BookOpen, PenLine, Clock, ChevronRight } from "lucide-react";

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
      mood: entry.mood ? {
        emoji: getMoodEmoji(entry.mood),
        label: getMoodLabel(entry.mood),
      } : null,
    };
  }, [entry]);

  const handleEditClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (entry) {
      router.push(`/journal/${entry.id}/edit`);
    }
  }, [entry, router]);

  if (!entry || !preview) {
    return null;
  }

  return (
    <motion.div
      className={cn("", className)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      {/* En-tête */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-dusty" />
          <h3 className="text-lg font-serif text-text-primary">
            Dernier écrit
          </h3>
        </div>
        <Link
          href={`/journal/${entry.id}`}
          className="text-sm text-dusty hover:text-dusty-dark font-medium flex items-center gap-1 group"
        >
          Relire
          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Carte de prévisualisation */}
      <Link href={`/journal/${entry.id}`}>
        <motion.div
          className={cn(
            "group rounded-2xl p-5",
            "bg-white border border-cream-200",
            "hover:border-dusty-light hover:shadow-card-hover",
            "transition-all cursor-pointer"
          )}
          whileHover={{ y: -2 }}
        >
          {/* Titre et mood */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <h4 className="text-base font-semibold text-text-primary line-clamp-1 group-hover:text-dusty transition-colors">
              {preview.title}
            </h4>
            {preview.mood && (
              <span
                className="flex-shrink-0 text-xl"
                title={preview.mood.label}
              >
                {preview.mood.emoji}
              </span>
            )}
          </div>

          {/* Aperçu du contenu */}
          <p className="text-sm text-text-muted line-clamp-2 mb-4">
            {preview.content}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between text-xs text-text-light">
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{preview.date}</span>
            </div>

            {/* Action continuer */}
            <button
              onClick={handleEditClick}
              className="flex items-center gap-1 text-dusty hover:text-dusty-dark font-medium transition-colors"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>Continuer</span>
            </button>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
});

export default LastEntryPreview;


