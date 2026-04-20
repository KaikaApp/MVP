"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Heart,
  Calendar,
  Link2,
  Star,
  BookOpen,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { KaidexCollectionItem } from "@/lib/kaidex/types";
import { RARITY_COLORS, KAIDEX_EMOTIONS } from "@/lib/kaidex/types";
import { RarityBadge } from "./RarityBadge";
import { KaidexCreatureIllustration } from "./KaidexCreatureIllustration";

interface AnimalDetailSheetProps {
  item: KaidexCollectionItem | null;
  isOpen: boolean;
  onClose: () => void;
  onFavorite?: () => void;
  onLinkToNote?: () => void;
  hint?: string;
}

export function AnimalDetailSheet({
  item,
  isOpen,
  onClose,
  onFavorite,
  onLinkToNote,
  hint,
}: AnimalDetailSheetProps) {
  const [showFullStory, setShowFullStory] = useState(false);

  // Reset state when item changes
  useEffect(() => {
    setShowFullStory(false);
  }, [item?.animal.id]);

  if (!item) return null;

  const { animal, isDiscovered, discoveredAt, timesAssociated, isFavorite } =
    item;
  const colors = RARITY_COLORS[animal.rarity];
  const emotion = KAIDEX_EMOTIONS.find((e) => e.value === animal.emotion_affinity);

  const formattedDate = discoveredAt
    ? new Date(discoveredAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
          />

          {/* Sheet */}
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={cn(
              "fixed inset-x-0 bottom-0 z-50",
              "max-h-[90vh] overflow-hidden",
              "rounded-t-3xl",
              "bg-white shadow-premium"
            )}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 rounded-full bg-cream-200" />
            </div>

            {/* Header avec gradient */}
            <div
              className={cn(
                "relative px-6 py-8 overflow-hidden",
                "bg-gradient-to-br",
                isDiscovered ? colors.gradient : "from-gray-100 to-gray-200"
              )}
            >
              {/* Bouton fermer */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/80 hover:bg-white transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>

              {/* Bouton favori */}
              {isDiscovered && onFavorite && (
                <button
                  onClick={onFavorite}
                  className={cn(
                    "absolute top-4 left-4 p-2 rounded-full transition-colors",
                    isFavorite
                      ? "bg-rose-100 text-rose-500"
                      : "bg-white/80 text-text-muted hover:text-rose-400"
                  )}
                >
                  <Heart
                    className={cn("w-5 h-5", isFavorite && "fill-current")}
                  />
                </button>
              )}

              {/* Illustration */}
              <div className="flex justify-center mb-4">
                <div
                  className={cn(
                    "w-32 h-32 rounded-2xl flex items-center justify-center",
                    "bg-white/60 backdrop-blur-sm",
                    isDiscovered ? "" : "opacity-50"
                  )}
                >
                  {isDiscovered ? (
                    animal.illustration_url ? (
                      <img
                        src={animal.illustration_url}
                        alt={animal.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <KaidexCreatureIllustration
                        slug={animal.slug}
                        className="w-28 h-28"
                        showStars={animal.rarity !== "common"}
                      />
                    )
                  ) : (
                    <KaidexCreatureIllustration
                      slug={animal.slug}
                      className="w-28 h-28"
                      locked
                      showStars={false}
                    />
                  )}
                </div>
              </div>

              {/* Nom et rareté */}
              <div className="text-center">
                <h2
                  className={cn(
                    "font-serif text-2xl mb-2",
                    isDiscovered ? "text-text-primary" : "text-gray-400"
                  )}
                >
                  {isDiscovered ? animal.name : "???"}
                </h2>
                {isDiscovered && <RarityBadge rarity={animal.rarity} />}
              </div>
            </div>

            {/* Contenu scrollable */}
            <div className="overflow-y-auto max-h-[50vh] px-6 py-6 space-y-6">
              {isDiscovered ? (
                <>
                  {/* Symbolique */}
                  <section>
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-lilas-400" />
                      <h3 className="font-medium text-text-primary">
                        Symbolique
                      </h3>
                    </div>
                    <p className="text-text-secondary leading-relaxed">
                      {animal.symbolism}
                    </p>
                    {emotion && (
                      <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-lilas-100">
                        <span>{emotion.emoji}</span>
                        <span className="text-sm text-lilas-600">
                          {emotion.label}
                        </span>
                      </div>
                    )}
                  </section>

                  {/* Histoire */}
                  <section>
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpen className="w-4 h-4 text-gold-400" />
                      <h3 className="font-medium text-text-primary">
                        Légende
                      </h3>
                    </div>
                    <div
                      className={cn(
                        "relative",
                        !showFullStory && animal.story.length > 200 && "max-h-24 overflow-hidden"
                      )}
                    >
                      <p className="text-text-secondary leading-relaxed italic">
                        « {animal.story} »
                      </p>
                      {!showFullStory && animal.story.length > 200 && (
                        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent" />
                      )}
                    </div>
                    {animal.story.length > 200 && (
                      <button
                        onClick={() => setShowFullStory(!showFullStory)}
                        className="mt-2 text-sm text-dusty hover:text-dusty-dark transition-colors"
                      >
                        {showFullStory ? "Voir moins" : "Lire la suite"}
                      </button>
                    )}
                  </section>

                  {/* Métadonnées */}
                  <section className="flex flex-wrap gap-4 text-sm">
                    {formattedDate && (
                      <div className="flex items-center gap-2 text-text-muted">
                        <Calendar className="w-4 h-4" />
                        <span>Découvert le {formattedDate}</span>
                      </div>
                    )}
                    {timesAssociated !== undefined && timesAssociated > 0 && (
                      <div className="flex items-center gap-2 text-text-muted">
                        <Link2 className="w-4 h-4" />
                        <span>
                          Associé à {timesAssociated} note
                          {timesAssociated > 1 ? "s" : ""}
                        </span>
                      </div>
                    )}
                  </section>

                  {/* Actions */}
                  {onLinkToNote && (
                    <section className="pt-4 border-t border-cream-200">
                      <button
                        onClick={onLinkToNote}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                      >
                        <Link2 className="w-4 h-4" />
                        Associer à une note
                      </button>
                    </section>
                  )}
                </>
              ) : (
                // Animal non découvert
                <section className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <Lock className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="font-serif text-xl text-text-primary mb-2">
                    Animal mystérieux
                  </h3>
                  <p className="text-text-muted max-w-sm mx-auto">
                    {hint || "Continuez votre voyage pour découvrir cet animal..."}
                  </p>
                </section>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Version modale (pour desktop)
export function AnimalDetailModal({
  item,
  isOpen,
  onClose,
  onFavorite,
  onLinkToNote,
  hint,
}: AnimalDetailSheetProps) {
  if (!item) return null;

  const { animal, isDiscovered, discoveredAt, timesAssociated, isFavorite } =
    item;
  const colors = RARITY_COLORS[animal.rarity];
  const emotion = KAIDEX_EMOTIONS.find((e) => e.value === animal.emotion_affinity);

  const formattedDate = discoveredAt
    ? new Date(discoveredAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={cn(
              "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
              "w-full max-w-lg max-h-[85vh]",
              "rounded-3xl overflow-hidden",
              "bg-white shadow-premium"
            )}
          >
            {/* Header */}
            <div
              className={cn(
                "relative px-8 py-10 overflow-hidden",
                "bg-gradient-to-br",
                isDiscovered ? colors.gradient : "from-gray-100 to-gray-200"
              )}
            >
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/80 hover:bg-white transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>

              {isDiscovered && onFavorite && (
                <button
                  onClick={onFavorite}
                  className={cn(
                    "absolute top-4 left-4 p-2 rounded-full transition-colors",
                    isFavorite
                      ? "bg-rose-100 text-rose-500"
                      : "bg-white/80 text-text-muted hover:text-rose-400"
                  )}
                >
                  <Heart
                    className={cn("w-5 h-5", isFavorite && "fill-current")}
                  />
                </button>
              )}

              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "w-40 h-40 rounded-2xl flex items-center justify-center mb-4",
                    "bg-white/60 backdrop-blur-sm",
                    isDiscovered ? "" : "opacity-50"
                  )}
                >
                  {isDiscovered ? (
                    animal.illustration_url ? (
                      <img
                        src={animal.illustration_url}
                        alt={animal.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <KaidexCreatureIllustration
                        slug={animal.slug}
                        className="w-36 h-36"
                        showStars={animal.rarity !== "common"}
                      />
                    )
                  ) : (
                    <KaidexCreatureIllustration
                      slug={animal.slug}
                      className="w-36 h-36"
                      locked
                      showStars={false}
                    />
                  )}
                </div>

                <h2
                  className={cn(
                    "font-serif text-3xl mb-3",
                    isDiscovered ? "text-text-primary" : "text-gray-400"
                  )}
                >
                  {isDiscovered ? animal.name : "???"}
                </h2>
                {isDiscovered && <RarityBadge rarity={animal.rarity} size="lg" />}
              </div>
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[40vh] px-8 py-6 space-y-6">
              {isDiscovered ? (
                <>
                  <section>
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-lilas-400" />
                      <h3 className="font-medium text-text-primary">
                        Symbolique
                      </h3>
                    </div>
                    <p className="text-text-secondary leading-relaxed">
                      {animal.symbolism}
                    </p>
                    {emotion && (
                      <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-lilas-100">
                        <span>{emotion.emoji}</span>
                        <span className="text-sm text-lilas-600">
                          {emotion.label}
                        </span>
                      </div>
                    )}
                  </section>

                  <section>
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpen className="w-4 h-4 text-gold-400" />
                      <h3 className="font-medium text-text-primary">
                        Légende
                      </h3>
                    </div>
                    <p className="text-text-secondary leading-relaxed italic">
                      « {animal.story} »
                    </p>
                  </section>

                  <section className="flex flex-wrap gap-4 text-sm">
                    {formattedDate && (
                      <div className="flex items-center gap-2 text-text-muted">
                        <Calendar className="w-4 h-4" />
                        <span>Découvert le {formattedDate}</span>
                      </div>
                    )}
                    {timesAssociated !== undefined && timesAssociated > 0 && (
                      <div className="flex items-center gap-2 text-text-muted">
                        <Link2 className="w-4 h-4" />
                        <span>
                          Associé à {timesAssociated} note
                          {timesAssociated > 1 ? "s" : ""}
                        </span>
                      </div>
                    )}
                  </section>

                  {onLinkToNote && (
                    <section className="pt-4 border-t border-cream-200">
                      <button
                        onClick={onLinkToNote}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                      >
                        <Link2 className="w-4 h-4" />
                        Associer à une note
                      </button>
                    </section>
                  )}
                </>
              ) : (
                <section className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <Lock className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="font-serif text-xl text-text-primary mb-2">
                    Animal mystérieux
                  </h3>
                  <p className="text-text-muted max-w-sm mx-auto">
                    {hint || "Continuez votre voyage pour découvrir cet animal..."}
                  </p>
                </section>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}




