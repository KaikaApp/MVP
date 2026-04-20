"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Heart,
  Link2,
  Calendar,
  Star,
  BookOpen,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useKaidexStore, useKaidexActions } from "@/lib/stores/kaidex";
import {
  RarityBadge,
  LinkToNoteModal,
  KaidexCreatureIllustration,
} from "@/components/kaidex";
import { RARITY_COLORS, KAIDEX_EMOTIONS } from "@/lib/kaidex/types";
import type { KaidexCollectionItem, NoteType } from "@/lib/kaidex/types";
import { getDiscoveryHint } from "@/lib/kaidex/discovery-engine";

export default function AnimalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [showLinkModal, setShowLinkModal] = useState(false);
  const [item, setItem] = useState<KaidexCollectionItem | null>(null);

  const collection = useKaidexStore((s) => s.collection);
  const stats = useKaidexStore((s) => s.stats);
  const loading = useKaidexStore((s) => s.loading);

  const { fetchCollection, fetchStats, toggleFavorite, linkAnimalToNote } =
    useKaidexActions();

  // Charger les données
  useEffect(() => {
    if (collection.length === 0) {
      fetchCollection();
      fetchStats();
    }
  }, [collection.length, fetchCollection, fetchStats]);

  // Trouver l'animal
  useEffect(() => {
    const found = collection.find((c) => c.animal.slug === slug);
    setItem(found || null);
  }, [collection, slug]);

  const handleFavorite = async () => {
    if (!item) return;
    await toggleFavorite(item.animal.id);
    // Refresh
    const updated = collection.find((c) => c.animal.slug === slug);
    setItem(updated || null);
  };

  const handleLink = async (noteId: string, noteType: NoteType) => {
    if (!item) return false;
    const success = await linkAnimalToNote(item.animal.id, noteId, noteType);
    if (success) {
      fetchCollection();
    }
    return success;
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (!item) {
    return (
      <div className="text-center py-16">
        <h2 className="font-serif text-2xl text-text-primary mb-4">
          Animal non trouvé
        </h2>
        <Link href="/kaidex" className="btn-primary">
          Retour au Kaidex
        </Link>
      </div>
    );
  }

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

  const hint = !isDiscovered && stats ? getDiscoveryHint(animal, stats) : null;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Back button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <Link
          href="/kaidex"
          className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au Kaidex</span>
        </Link>
      </motion.div>

      {/* Card principale */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "rounded-3xl overflow-hidden",
          "bg-white shadow-premium border",
          colors.border
        )}
      >
        {/* Header avec gradient */}
        <div
          className={cn(
            "relative px-8 py-12 text-center",
            "bg-gradient-to-br",
            isDiscovered ? colors.gradient : "from-gray-100 to-gray-200"
          )}
        >
          {/* Bouton favori */}
          {isDiscovered && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              onClick={handleFavorite}
              className={cn(
                "absolute top-6 right-6 p-3 rounded-full transition-all",
                isFavorite
                  ? "bg-rose-100 text-rose-500 shadow-md"
                  : "bg-white/80 text-text-muted hover:text-rose-400 hover:bg-white"
              )}
            >
              <Heart
                className={cn("w-6 h-6", isFavorite && "fill-current")}
              />
            </motion.button>
          )}

          {/* Illustration */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", delay: 0.1 }}
            className={cn(
              "w-40 h-40 mx-auto mb-6 rounded-3xl",
              "flex items-center justify-center",
              "bg-white/70 backdrop-blur-sm shadow-lg",
              isDiscovered ? "" : "opacity-60"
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
          </motion.div>

          {/* Nom et rareté */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1
              className={cn(
                "page-title mb-4",
                !isDiscovered && "!text-gray-400"
              )}
            >
              {isDiscovered ? animal.name : "???"}
            </h1>
            {isDiscovered && <RarityBadge rarity={animal.rarity} size="lg" />}
          </motion.div>
        </div>

        {/* Contenu */}
        <div className="px-8 py-8 space-y-8">
          {isDiscovered ? (
            <>
              {/* Symbolique */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-lilas-100">
                    <Star className="w-5 h-5 text-lilas-500" />
                  </div>
                  <h2 className="font-serif text-xl text-text-primary">
                    Symbolique
                  </h2>
                </div>
                <p className="text-text-secondary leading-relaxed text-lg">
                  {animal.symbolism}
                </p>
                {emotion && (
                  <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lilas-50 border border-lilas-200">
                    <span className="text-xl">{emotion.emoji}</span>
                    <span className="font-medium text-lilas-700">
                      {emotion.label}
                    </span>
                  </div>
                )}
              </motion.section>

              {/* Histoire */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-gold-200">
                    <BookOpen className="w-5 h-5 text-gold-600" />
                  </div>
                  <h2 className="font-serif text-xl text-text-primary">
                    Légende
                  </h2>
                </div>
                <div className="p-6 rounded-2xl bg-cream-50 border border-cream-200">
                  <p className="text-text-secondary leading-relaxed italic text-lg">
                    « {animal.story} »
                  </p>
                </div>
              </motion.section>

              {/* Métadonnées */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap gap-6"
              >
                {formattedDate && (
                  <div className="flex items-center gap-3 text-text-muted">
                    <div className="p-2 rounded-lg bg-cream-100">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-text-light">Découvert le</p>
                      <p className="font-medium text-text-secondary">
                        {formattedDate}
                      </p>
                    </div>
                  </div>
                )}

                {timesAssociated !== undefined && (
                  <div className="flex items-center gap-3 text-text-muted">
                    <div className="p-2 rounded-lg bg-cream-100">
                      <Link2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-text-light">Associations</p>
                      <p className="font-medium text-text-secondary">
                        {timesAssociated} note{timesAssociated > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                )}
              </motion.section>

              {/* Action */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="pt-6 border-t border-cream-200"
              >
                <button
                  onClick={() => setShowLinkModal(true)}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-4"
                >
                  <Link2 className="w-5 h-5" />
                  Associer à une note
                </button>
              </motion.section>
            </>
          ) : (
            // Animal non découvert
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-center py-12"
            >
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
                <Lock className="w-10 h-10 text-gray-400" />
              </div>
              <h2 className="font-serif text-2xl text-text-primary mb-3">
                Animal mystérieux
              </h2>
              <p className="text-text-muted max-w-sm mx-auto text-lg">
                {hint || "Continuez votre voyage pour découvrir cet animal..."}
              </p>

              <div className="mt-8">
                <Link href="/daily" className="btn-secondary">
                  Écrire dans mon journal
                </Link>
              </div>
            </motion.section>
          )}
        </div>
      </motion.div>

      {/* Modal de lien */}
      <LinkToNoteModal
        isOpen={showLinkModal}
        onClose={() => setShowLinkModal(false)}
        onLink={handleLink}
        animal={item}
      />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="w-32 h-6 rounded bg-cream-100 shimmer" />

      <div className="rounded-3xl overflow-hidden bg-white shadow-lg">
        <div className="px-8 py-12 bg-cream-100">
          <div className="w-40 h-40 mx-auto mb-6 rounded-3xl bg-cream-200 shimmer" />
          <div className="w-48 h-10 mx-auto rounded bg-cream-200 shimmer mb-4" />
          <div className="w-24 h-6 mx-auto rounded-full bg-cream-200 shimmer" />
        </div>

        <div className="px-8 py-8 space-y-8">
          <div className="space-y-3">
            <div className="w-32 h-6 rounded bg-cream-100 shimmer" />
            <div className="w-full h-20 rounded-xl bg-cream-100 shimmer" />
          </div>

          <div className="space-y-3">
            <div className="w-24 h-6 rounded bg-cream-100 shimmer" />
            <div className="w-full h-32 rounded-xl bg-cream-100 shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}




