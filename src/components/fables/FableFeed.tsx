"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Filter, 
  SlidersHorizontal, 
  Search, 
  X,
  Heart,
  Clock,
  Bookmark,
  ArrowUpDown,
  Sparkles,
} from "lucide-react";
import { FableCard, FableCardSkeleton } from "./FableCard";
import { useFablesData, useFablesActions, useFablesFilters } from "@/lib/stores/fables";
import { 
  FABLE_CATEGORIES, 
  FABLE_SORT_OPTIONS, 
  FABLE_LENGTHS,
  type FableCardData,
  type FableCategory,
  type FableSortBy,
  type FableLength,
} from "@/lib/fables/types";
import { cn } from "@/lib/utils";

export function FableFeed() {
  const { fables, loading, loadingMore, hasMore, error } = useFablesData();
  const { fetchFables, likeFable, unlikeFable, saveFable, unsaveFable } = useFablesActions();
  const { filters, setFilters, resetFilters } = useFablesFilters();
  
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Chargement initial
  useEffect(() => {
    fetchFables(true);
  }, [fetchFables]);

  // Infinite scroll
  useEffect(() => {
    if (loading || loadingMore || !hasMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          fetchFables(false);
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loading, loadingMore, hasMore, fetchFables]);

  // Recherche avec debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== filters.searchQuery) {
        setFilters({ searchQuery: searchQuery || undefined });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, filters.searchQuery, setFilters]);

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
        // L'utilisateur a annulé
      }
    } else {
      await navigator.clipboard.writeText(url);
      // TODO: Toast de confirmation
    }
  }, []);

  const hasActiveFilters = 
    filters.category || 
    filters.length || 
    filters.sortBy !== "recent" ||
    filters.searchQuery;

  return (
    <div className="space-y-6">
      {/* En-tête avec recherche et filtres */}
      <div className="sticky top-0 z-30 pt-4 pb-4 -mt-4 -mx-4 px-4 glass border-b border-cream-200/50">
        {/* Barre de recherche */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une fable..."
              className="w-full pl-11 pr-10 py-3 rounded-full bg-white/80 border border-cream-200 focus:border-dusty focus:ring-2 focus:ring-dusty/20 text-sm text-text-primary placeholder:text-text-muted transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <motion.button
            onClick={() => setShowFilters(!showFilters)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "p-3 rounded-full border transition-all",
              showFilters || hasActiveFilters
                ? "bg-dusty/10 border-dusty text-dusty"
                : "bg-white/80 border-cream-200 text-text-muted hover:border-dusty hover:text-dusty"
            )}
          >
            <SlidersHorizontal className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Filtres */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pb-4 space-y-4">
                {/* Catégories */}
                <div>
                  <label className="text-xs font-medium text-text-muted mb-2 block">
                    Catégorie
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <FilterPill
                      active={!filters.category}
                      onClick={() => setFilters({ category: undefined })}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Toutes
                    </FilterPill>
                    {FABLE_CATEGORIES.map((cat) => (
                      <FilterPill
                        key={cat.value}
                        active={filters.category === cat.value}
                        onClick={() => setFilters({ category: cat.value as FableCategory })}
                      >
                        <span>{cat.emoji}</span>
                        {cat.label}
                      </FilterPill>
                    ))}
                  </div>
                </div>

                {/* Tri */}
                <div>
                  <label className="text-xs font-medium text-text-muted mb-2 block">
                    Trier par
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {FABLE_SORT_OPTIONS.map((opt) => (
                      <FilterPill
                        key={opt.value}
                        active={filters.sortBy === opt.value}
                        onClick={() => setFilters({ sortBy: opt.value as FableSortBy })}
                      >
                        {opt.value === "recent" && <Clock className="w-3.5 h-3.5" />}
                        {opt.value === "popular" && <Heart className="w-3.5 h-3.5" />}
                        {opt.value === "saved" && <Bookmark className="w-3.5 h-3.5" />}
                        {opt.value === "length" && <ArrowUpDown className="w-3.5 h-3.5" />}
                        {opt.label}
                      </FilterPill>
                    ))}
                  </div>
                </div>

                {/* Longueur */}
                <div>
                  <label className="text-xs font-medium text-text-muted mb-2 block">
                    Longueur
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <FilterPill
                      active={!filters.length}
                      onClick={() => setFilters({ length: undefined })}
                    >
                      Toutes
                    </FilterPill>
                    {FABLE_LENGTHS.map((len) => (
                      <FilterPill
                        key={len.value}
                        active={filters.length === len.value}
                        onClick={() => setFilters({ length: len.value as FableLength })}
                      >
                        {len.label} ({len.readingTime})
                      </FilterPill>
                    ))}
                  </div>
                </div>

                {/* Réinitialiser */}
                {hasActiveFilters && (
                  <button
                    onClick={resetFilters}
                    className="text-sm text-dusty hover:text-dusty-dark underline underline-offset-2"
                  >
                    Réinitialiser les filtres
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Erreur */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm">
          {error}
        </div>
      )}

      {/* Liste des fables */}
      <div className="space-y-6">
        {loading ? (
          // Skeletons
          Array.from({ length: 3 }).map((_, i) => (
            <FableCardSkeleton key={i} />
          ))
        ) : fables.length === 0 ? (
          // État vide
          <EmptyState hasFilters={!!hasActiveFilters} onReset={resetFilters} />
        ) : (
          // Fables
          fables.map((fable, index) => (
            <FableCard
              key={fable.id}
              fable={fable}
              index={index}
              onLike={likeFable}
              onUnlike={unlikeFable}
              onSave={saveFable}
              onUnsave={unsaveFable}
              onShare={handleShare}
            />
          ))
        )}

        {/* Chargement supplémentaire */}
        {loadingMore && (
          <div className="space-y-6">
            <FableCardSkeleton />
            <FableCardSkeleton />
          </div>
        )}

        {/* Observateur pour infinite scroll */}
        {hasMore && !loading && <div ref={loadMoreRef} className="h-20" />}

        {/* Fin du flux */}
        {!hasMore && fables.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-text-muted text-sm">
              ✨ Vous avez tout lu ! Revenez bientôt pour de nouvelles fables.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// Composant FilterPill
function FilterPill({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
        active
          ? "bg-dusty text-white shadow-rose"
          : "bg-white/80 text-text-secondary border border-cream-200 hover:border-dusty hover:text-dusty"
      )}
    >
      {children}
    </motion.button>
  );
}

// État vide
function EmptyState({
  hasFilters,
  onReset,
}: {
  hasFilters: boolean;
  onReset: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16"
    >
      <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-dusty-light/30 to-lilas-200/30 flex items-center justify-center">
        <span className="text-4xl">📚</span>
      </div>
      <h3 className="font-serif text-xl text-text-primary mb-2">
        {hasFilters ? "Aucune fable trouvée" : "Aucune fable pour le moment"}
      </h3>
      <p className="text-text-muted text-sm mb-6 max-w-sm mx-auto">
        {hasFilters
          ? "Essayez de modifier vos filtres pour découvrir plus de fables."
          : "Soyez le premier à partager une histoire inspirante !"}
      </p>
      {hasFilters && (
        <button
          onClick={onReset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-dusty text-white text-sm font-medium shadow-rose hover:shadow-lg transition-all"
        >
          <X className="w-4 h-4" />
          Réinitialiser les filtres
        </button>
      )}
    </motion.div>
  );
}



