"use client";

import { useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { 
  ArrowLeft, 
  Bookmark,
  BookOpen,
} from "lucide-react";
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
      <header className="flex items-center gap-4">
        <Link
          href="/fables"
          className="p-2 rounded-full hover:bg-cream-100 text-text-muted hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif text-3xl text-text-primary"
          >
            Fables enregistrées
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-text-muted text-sm"
          >
            {savedFables.length} fable{savedFables.length !== 1 ? "s" : ""} sauvegardée{savedFables.length !== 1 ? "s" : ""}
          </motion.p>
        </div>
      </header>

      {/* Liste des fables */}
      {loading ? (
        <div className="space-y-6">
          <FableCardSkeleton />
          <FableCardSkeleton />
        </div>
      ) : savedFables.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-gold-200/50 to-dusty-light/30 flex items-center justify-center">
            <Bookmark className="w-10 h-10 text-gold-500" />
          </div>
          <h3 className="font-serif text-xl text-text-primary mb-2">
            Aucune fable enregistrée
          </h3>
          <p className="text-text-muted text-sm mb-6 max-w-sm mx-auto">
            Explorez les fables et enregistrez celles que vous aimez pour les retrouver facilement.
          </p>
          <Link
            href="/fables"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-dusty text-white font-medium shadow-rose hover:shadow-lg transition-all"
          >
            <BookOpen className="w-5 h-5" />
            Explorer les fables
          </Link>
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




