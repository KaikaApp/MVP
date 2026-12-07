"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  SlidersHorizontal, 
  Search, 
  SearchX,
  X,
  Heart,
  Clock,
  Bookmark,
  ArrowUpDown,
  Star,
  Check,
  BookOpen,
  RotateCcw,
} from "lucide-react";
import { FableCard, FableCardSkeleton } from "./FableCard";
import { useFablesData, useFablesActions, useFablesFilters } from "@/lib/stores/fables";
import { 
  FABLE_CATEGORIES, 
  FABLE_SORT_OPTIONS, 
  FABLE_LENGTHS,
  FABLE_THEMES,
  EMOTIONS,
  type FableCardData,
  type FableCategory,
  type FableSortBy,
  type FableLength,
} from "@/lib/fables/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/m3/ui/button";
import { ShapeBadge, enterUp, spatialFast, spatialDefault, effectsDefault } from "@/components/m3";
import { toast } from "sonner";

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
      toast.success("Lien copié.");
    }
  }, []);

  const hasActiveFilters = 
    filters.category || 
    filters.theme ||
    filters.emotion ||
    filters.length || 
    filters.sortBy !== "recent" ||
    filters.searchQuery;

  return (
    <div className="space-y-6">
      {/* En-tête avec recherche et filtres */}
      <div className="sticky top-0 z-30 -mx-4 -mt-4 bg-m3-surface/95 px-4 pb-4 pt-4 backdrop-blur-md">
        {/* Barre de recherche */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-m3-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une fable..."
              aria-label="Rechercher une fable"
              className="h-12 w-full rounded-full bg-m3-surface-container-high pl-12 pr-12 type-body-l text-m3-on-surface placeholder:text-m3-on-surface-variant/70 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-m3-primary [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Effacer la recherche"
                className="state-layer absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-m3-on-surface-variant"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>
          
          <motion.button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            aria-controls="fables-filters"
            aria-label="Filtres"
            title="Filtres"
            whileTap={{ scale: 0.92 }}
            animate={{ borderRadius: showFilters ? 16 : 24 }}
            transition={spatialFast}
            className={cn(
              "state-layer relative flex h-12 w-12 items-center justify-center transition-colors sm:w-auto sm:gap-2 sm:px-5",
              showFilters || hasActiveFilters
                ? "bg-m3-secondary-container text-m3-on-secondary-container"
                : "bg-m3-surface-container-high text-m3-on-surface-variant"
            )}
          >
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            <span className="hidden type-label-l sm:inline">Filtres</span>
            {hasActiveFilters && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-m3-primary sm:static" aria-hidden="true" />
            )}
          </motion.button>
        </div>

        {/* Filtres */}
        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div
              id="fables-filters"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ height: spatialDefault, opacity: effectsDefault }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-5 rounded-[24px] bg-m3-surface-container-low p-5">
                {/* Catégories */}
                <FilterGroup label="Catégorie">
                  <FilterPill
                    active={!filters.category}
                    onClick={() => setFilters({ category: undefined })}
                  >
                    <Star className="h-4 w-4" aria-hidden="true" />
                    Toutes
                  </FilterPill>
                  {FABLE_CATEGORIES.map((cat) => (
                    <FilterPill
                      key={cat.value}
                      active={filters.category === cat.value}
                      onClick={() => setFilters({ category: cat.value as FableCategory })}
                    >
                      <span aria-hidden="true">{cat.emoji}</span>
                      {cat.label}
                    </FilterPill>
                  ))}
                </FilterGroup>

                {/* Thème (commun avec le mobile) */}
                <FilterGroup label="Thème">
                  <FilterPill
                    active={!filters.theme}
                    onClick={() => setFilters({ theme: undefined })}
                  >
                    <Star className="h-4 w-4" aria-hidden="true" />
                    Tous
                  </FilterPill>
                  {FABLE_THEMES.map((t) => (
                    <FilterPill
                      key={t.key}
                      active={filters.theme === t.key}
                      onClick={() => setFilters({ theme: t.key })}
                    >
                      <span aria-hidden="true">{t.emoji}</span>
                      {t.label}
                    </FilterPill>
                  ))}
                </FilterGroup>

                {/* Émotion */}
                <FilterGroup label="Émotion">
                  <FilterPill
                    active={!filters.emotion}
                    onClick={() => setFilters({ emotion: undefined })}
                  >
                    Toutes
                  </FilterPill>
                  {EMOTIONS.map((e) => (
                    <FilterPill
                      key={e.key}
                      active={filters.emotion === e.key}
                      onClick={() => setFilters({ emotion: e.key })}
                    >
                      <span aria-hidden="true">{e.emoji}</span>
                      {e.label}
                    </FilterPill>
                  ))}
                </FilterGroup>

                {/* Tri */}
                <FilterGroup label="Trier par">
                  {FABLE_SORT_OPTIONS.map((opt) => (
                    <FilterPill
                      key={opt.value}
                      active={filters.sortBy === opt.value}
                      onClick={() => setFilters({ sortBy: opt.value as FableSortBy })}
                    >
                      {opt.value === "recent" && <Clock className="h-4 w-4" aria-hidden="true" />}
                      {opt.value === "popular" && <Heart className="h-4 w-4" aria-hidden="true" />}
                      {opt.value === "saved" && <Bookmark className="h-4 w-4" aria-hidden="true" />}
                      {opt.value === "length" && <ArrowUpDown className="h-4 w-4" aria-hidden="true" />}
                      {opt.label}
                    </FilterPill>
                  ))}
                </FilterGroup>

                {/* Longueur */}
                <FilterGroup label="Longueur">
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
                </FilterGroup>

                {/* Réinitialiser */}
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={resetFilters} className="-ml-2 text-m3-primary">
                    <RotateCcw aria-hidden="true" />
                    Réinitialiser les filtres
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Erreur */}
      {error && (
        <div
          role="alert"
          className="rounded-[20px] bg-m3-error-container px-5 py-4 type-body-m text-m3-on-error-container"
        >
          {error}
        </div>
      )}

      {/* Liste des fables */}
      <div className="space-y-6" aria-busy={loading || loadingMore || undefined}>
        {loading ? (
          // Squelettes
          <div className="space-y-6" role="status" aria-label="Chargement des fables">
            {Array.from({ length: 3 }).map((_, i) => (
              <FableCardSkeleton key={i} />
            ))}
          </div>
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
          <div className="space-y-6" role="status" aria-label="Chargement de fables supplémentaires">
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
            transition={effectsDefault}
            className="flex flex-col items-center gap-3 py-12 text-center"
          >
            <span className="h-1 w-12 rounded-full bg-m3-outline-variant" aria-hidden="true" />
            <p className="type-body-m text-m3-on-surface-variant">
              Vous avez tout lu ! Revenez bientôt pour de nouvelles fables.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// Groupe de filtres (libellé + puces)
function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 type-label-l text-m3-on-surface-variant">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

// Puce de filtre M3 (sélection : conteneur secondaire, coins 16 → 10 px)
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
      type="button"
      onClick={onClick}
      aria-pressed={active}
      whileTap={{ scale: 0.96 }}
      animate={{ borderRadius: active ? 10 : 16 }}
      transition={spatialFast}
      className={cn(
        "state-layer inline-flex h-8 items-center gap-1.5 border px-3 type-label-l transition-colors",
        active
          ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
          : "border-m3-outline-variant text-m3-on-surface-variant"
      )}
    >
      <AnimatePresence initial={false}>
        {active && (
          <motion.span
            className="flex overflow-hidden"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "auto", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ width: spatialFast, opacity: effectsDefault }}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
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
    <motion.div className="py-16 text-center" {...enterUp(0.05)}>
      <motion.div className="mx-auto mb-6 w-fit" initial="rest" animate="rest" whileHover="hover">
        <ShapeBadge shape="cookie9" tone="tertiary" className="h-20 w-20">
          {hasFilters ? (
            <SearchX className="h-8 w-8" aria-hidden="true" />
          ) : (
            <BookOpen className="h-8 w-8" aria-hidden="true" />
          )}
        </ShapeBadge>
      </motion.div>
      <h3 className="mb-2 type-headline-s text-m3-on-surface">
        {hasFilters ? "Aucune fable trouvée" : "Aucune fable pour le moment"}
      </h3>
      <p className="mx-auto mb-6 max-w-sm type-body-l text-m3-on-surface-variant">
        {hasFilters
          ? "Essayez de modifier vos filtres pour découvrir plus de fables."
          : "Soyez le premier à partager une histoire inspirante !"}
      </p>
      {hasFilters && (
        <Button variant="secondary" onClick={onReset}>
          <X aria-hidden="true" />
          Réinitialiser les filtres
        </Button>
      )}
    </motion.div>
  );
}
