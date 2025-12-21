"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { KaidexCollectionItem, AnimalRarity } from "@/lib/kaidex/types";
import { ANIMAL_RARITIES, KAIDEX_SORT_OPTIONS } from "@/lib/kaidex/types";
import { useKaidexFilters } from "@/lib/stores/kaidex";
import { AnimalCard, AnimalCardSkeleton } from "./AnimalCard";

interface KaidexGridProps {
  items: KaidexCollectionItem[];
  loading?: boolean;
  onAnimalClick: (slug: string) => void;
  onFavorite: (animalId: string) => void;
  getHint?: (item: KaidexCollectionItem) => string;
}

export function KaidexGrid({
  items,
  loading,
  onAnimalClick,
  onFavorite,
  getHint,
}: KaidexGridProps) {
  const { filters, setFilters, resetFilters } = useKaidexFilters();
  const [showFilters, setShowFilters] = useState(false);

  const hasActiveFilters = Boolean(
    filters.rarity ||
    filters.discovered !== undefined ||
    filters.favorite ||
    filters.searchQuery
  );

  return (
    <div className="space-y-6">
      {/* Barre de recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Recherche */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Rechercher un animal..."
            value={filters.searchQuery || ""}
            onChange={(e) => setFilters({ searchQuery: e.target.value })}
            className={cn(
              "w-full pl-10 pr-4 py-2.5 rounded-xl",
              "bg-white/80 backdrop-blur-sm",
              "border border-cream-200",
              "text-text-primary placeholder:text-text-light",
              "focus:outline-none focus:ring-2 focus:ring-dusty/20 focus:border-dusty-light",
              "transition-all duration-200"
            )}
          />
        </div>

        {/* Bouton filtres */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl",
              "border transition-all duration-200",
              showFilters || hasActiveFilters
                ? "bg-dusty-light/20 border-dusty text-dusty-dark"
                : "bg-white/80 border-cream-200 text-text-secondary hover:bg-cream-50"
            )}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filtres</span>
            {hasActiveFilters && (
              <span className="w-5 h-5 rounded-full bg-dusty text-white text-xs flex items-center justify-center">
                !
              </span>
            )}
          </button>

          {/* Tri */}
          <div className="relative">
            <select
              value={filters.sortBy}
              onChange={(e) =>
                setFilters({ sortBy: e.target.value as typeof filters.sortBy })
              }
              className={cn(
                "appearance-none pl-4 pr-10 py-2.5 rounded-xl",
                "bg-white/80 border border-cream-200",
                "text-text-secondary",
                "focus:outline-none focus:ring-2 focus:ring-dusty/20 focus:border-dusty-light",
                "transition-all duration-200 cursor-pointer"
              )}
            >
              {KAIDEX_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Panneau de filtres */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 rounded-2xl bg-white/80 backdrop-blur-sm border border-cream-200 space-y-4">
              {/* Filtres par rareté */}
              <div>
                <label className="text-sm font-medium text-text-secondary mb-2 block">
                  Rareté
                </label>
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    label="Tous"
                    active={!filters.rarity}
                    onClick={() => setFilters({ rarity: undefined })}
                  />
                  {ANIMAL_RARITIES.map((r) => (
                    <FilterChip
                      key={r.value}
                      label={r.label}
                      active={filters.rarity === r.value}
                      onClick={() =>
                        setFilters({
                          rarity:
                            filters.rarity === r.value
                              ? undefined
                              : (r.value as AnimalRarity),
                        })
                      }
                      color={r.color}
                    />
                  ))}
                </div>
              </div>

              {/* Filtres par état */}
              <div>
                <label className="text-sm font-medium text-text-secondary mb-2 block">
                  État
                </label>
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    label="Tous"
                    active={filters.discovered === undefined && !filters.favorite}
                    onClick={() =>
                      setFilters({ discovered: undefined, favorite: undefined })
                    }
                  />
                  <FilterChip
                    label="Découverts"
                    active={filters.discovered === true}
                    onClick={() =>
                      setFilters({
                        discovered:
                          filters.discovered === true ? undefined : true,
                      })
                    }
                  />
                  <FilterChip
                    label="Non découverts"
                    active={filters.discovered === false}
                    onClick={() =>
                      setFilters({
                        discovered:
                          filters.discovered === false ? undefined : false,
                      })
                    }
                  />
                  <FilterChip
                    label="Favoris"
                    active={filters.favorite === true}
                    onClick={() =>
                      setFilters({
                        favorite: filters.favorite ? undefined : true,
                      })
                    }
                  />
                </div>
              </div>

              {/* Bouton reset */}
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-2 text-sm text-dusty hover:text-dusty-dark transition-colors"
                >
                  <X className="w-4 h-4" />
                  Réinitialiser les filtres
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compteur de résultats */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-muted">
          {items.length} animal{items.length > 1 ? "x" : ""} trouvé
          {items.length > 1 ? "s" : ""}
        </p>
      </div>

      {/* Grille */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <AnimalCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState hasFilters={hasActiveFilters} onReset={resetFilters} />
      ) : (
        <motion.div
          layout
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
        >
          <AnimatePresence mode="popLayout">
            {items.map((item, index) => (
              <AnimalCard
                key={item.animal.id}
                item={item}
                index={index}
                onClick={() => onAnimalClick(item.animal.slug)}
                onFavorite={() => onFavorite(item.animal.id)}
                showHint={!item.isDiscovered}
                hint={getHint?.(item)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

// Chip de filtre
function FilterChip({
  label,
  active,
  onClick,
  color,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  color?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-1.5 rounded-full text-sm font-medium",
        "transition-all duration-200",
        active
          ? "bg-dusty text-white"
          : "bg-cream-100 text-text-secondary hover:bg-cream-200",
        color && !active && color
      )}
    >
      {label}
    </button>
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
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="w-20 h-20 mb-4 rounded-full bg-cream-100 flex items-center justify-center">
        <Search className="w-8 h-8 text-text-muted" />
      </div>
      <h3 className="font-serif text-xl text-text-primary mb-2">
        Aucun animal trouvé
      </h3>
      <p className="text-text-muted mb-4 max-w-sm">
        {hasFilters
          ? "Aucun animal ne correspond à vos critères de recherche."
          : "Votre bestiaire est vide pour le moment."}
      </p>
      {hasFilters && (
        <button
          onClick={onReset}
          className="btn-secondary"
        >
          Réinitialiser les filtres
        </button>
      )}
    </motion.div>
  );
}



