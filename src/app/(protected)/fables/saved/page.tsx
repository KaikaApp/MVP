"use client";

import { useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { 
  Bookmark,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { PageHeader, ShapeBadge, enterUp } from "@/components/m3";
import { useFablesStore } from "@/lib/stores/fables";
import { FableCard, FableCardSkeleton } from "@/components/fables/FableCard";
import type { FableCardData } from "@/lib/fables/types";

export default function SavedFablesPage() {
  const { savedFables, loading, fetchSavedFables, likeFable, unlikeFable, unsaveFable } = useFablesStore();

  useEffect(() => {
    fetchSavedFables();
  }, [fetchSavedFables]);

  const handleShare = useCallback(async (fable: FableCardData) => {
    const url = `${window.location.origin}/fables/${fable.slug}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: fable.title,
          text: fable.firstChapterExcerpt,
          url,
        });
      } catch {
        // Annulé
      }
    } else {
      await navigator.clipboard.writeText(url);
    }
  }, []);

  // On ne peut pas "save" une fable déjà sauvegardée, donc on utilise unsaveFable pour les deux
  const handleSave = () => {
    // Ne rien faire, déjà sauvegardé
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <PageHeader
        className="mb-2"
        backHref="/fables"
        backLabel="Retour aux fables"
        icon={<Bookmark className="h-6 w-6" aria-hidden="true" />}
        shape="cookie6"
        tone="secondary"
        title="Fables enregistrées"
        subtitle={`${savedFables.length} fable${savedFables.length !== 1 ? "s" : ""} sauvegardée${savedFables.length !== 1 ? "s" : ""}`}
      />

      {/* Liste des fables */}
      {loading ? (
        <div className="space-y-6" role="status" aria-label="Chargement des fables enregistrées">
          <FableCardSkeleton />
          <FableCardSkeleton />
        </div>
      ) : savedFables.length === 0 ? (
        <motion.div className="py-16 text-center" {...enterUp(0.1)}>
          <motion.div className="mx-auto mb-6 w-fit" initial="rest" animate="rest" whileHover="hover">
            <ShapeBadge shape="cookie9" tone="secondary" className="h-20 w-20">
              <Bookmark className="h-9 w-9" aria-hidden="true" />
            </ShapeBadge>
          </motion.div>
          <h2 className="mb-2 type-headline-s text-m3-on-surface">
            Aucune fable enregistrée
          </h2>
          <p className="mx-auto mb-6 max-w-sm type-body-l text-m3-on-surface-variant">
            Explorez les fables et enregistrez celles que vous aimez pour les retrouver facilement.
          </p>
          <Button asChild size="lg">
            <Link href="/fables">
              <BookOpen aria-hidden="true" />
              Explorer les fables
            </Link>
          </Button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {savedFables.map((fable, index) => (
            <FableCard
              key={fable.id}
              fable={fable}
              index={index}
              onLike={likeFable}
              onUnlike={unlikeFable}
              onSave={handleSave}
              onUnsave={unsaveFable}
              onShare={handleShare}
            />
          ))}
        </div>
      )}
    </div>
  );
}
