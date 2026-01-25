"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, X, ChevronDown, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { 
  AtelierFilters as FiltersType, 
  AtelierSortBy,
  AtelierItemType,
  ItemRarity,
} from "@/lib/atelier/types";
import { 
  ITEM_TYPE_LABELS, 
  ITEM_RARITIES, 
  ATELIER_SORT_OPTIONS,
} from "@/lib/atelier/types";

interface AtelierFiltersProps {
  filters: FiltersType;
  sortBy: AtelierSortBy;
  onFiltersChange: (filters: Partial<FiltersType>) => void;
  onSortChange: (sortBy: AtelierSortBy) => void;
  onReset: () => void;
  showTypeFilter?: boolean;
  className?: string;
}

export function AtelierFilters({
  filters,
  sortBy,
  onFiltersChange,
  onSortChange,
  onReset,
  showTypeFilter = true,
  className,
}: AtelierFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const hasActiveFilters = !!(
    filters.type ||
    filters.rarity ||
    filters.owned !== undefined ||
    filters.favorite ||
    filters.free ||
    filters.kaikaPlus ||
    filters.searchQuery
  );
  
  const typeOptions = Object.entries(ITEM_TYPE_LABELS).map(([value, info]) => ({
    value: value as AtelierItemType,
    label: info.label,
    emoji: info.emoji,
  }));
  
  const rarityOptions = ITEM_RARITIES.map(r => ({
    value: r.value,
    label: r.label,
  }));
  
  return (
    <div className={cn("space-y-4", className)}>
      {/* Barre principale */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Recherche */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={filters.searchQuery || ""}
            onChange={(e) => onFiltersChange({ searchQuery: e.target.value || undefined })}
            placeholder="Rechercher..."
            className={cn(
              "w-full pl-10 pr-4 py-2.5 rounded-xl",
              "bg-white border border-cream-200",
              "text-sm placeholder:text-text-muted",
              "focus:outline-none focus:ring-2 focus:ring-kaika-lavender-300 focus:border-transparent"
            )}
          />
          {filters.searchQuery && (
            <button
              onClick={() => onFiltersChange({ searchQuery: undefined })}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-cream-200 transition-colors"
            >
              <X className="w-3 h-3 text-text-muted" />
            </button>
          )}
        </div>
        
        {/* Tri */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as AtelierSortBy)}
            className={cn(
              "appearance-none px-4 py-2.5 pr-10 rounded-xl",
              "bg-white border border-cream-200",
              "text-sm font-medium text-text-primary",
              "focus:outline-none focus:ring-2 focus:ring-kaika-lavender-300 focus:border-transparent",
              "cursor-pointer"
            )}
          >
            {ATELIER_SORT_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>
        
        {/* Toggle filtres avancés */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl",
            "border transition-all duration-200",
            showAdvanced || hasActiveFilters
              ? "bg-kaika-lavender-50 border-kaika-lavender-300 text-kaika-lavender-700"
              : "bg-white border-cream-200 text-text-primary hover:border-kaika-lavender-200"
          )}
        >
          <Filter className="w-4 h-4" />
          <span className="text-sm font-medium">Filtres</span>
          {hasActiveFilters && (
            <span className="w-5 h-5 rounded-full bg-kaika-lavender-500 text-white text-xs flex items-center justify-center">
              !
            </span>
          )}
        </button>
        
        {/* Reset */}
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 px-3 py-2 text-sm text-text-muted hover:text-text-primary transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Réinitialiser</span>
          </button>
        )}
      </div>
      
      {/* Filtres avancés */}
      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 space-y-4">
              {/* Types */}
              {showTypeFilter && (
                <div>
                  <label className="text-sm font-medium text-text-primary mb-2 block">
                    Type
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <FilterChip
                      label="Tous"
                      isActive={!filters.type}
                      onClick={() => onFiltersChange({ type: undefined })}
                    />
                    {typeOptions.map(option => (
                      <FilterChip
                        key={option.value}
                        label={`${option.emoji} ${option.label}`}
                        isActive={filters.type === option.value}
                        onClick={() => onFiltersChange({ 
                          type: filters.type === option.value ? undefined : option.value 
                        })}
                      />
                    ))}
                  </div>
                </div>
              )}
              
              {/* Rareté */}
              <div>
                <label className="text-sm font-medium text-text-primary mb-2 block">
                  Rareté
                </label>
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    label="Toutes"
                    isActive={!filters.rarity}
                    onClick={() => onFiltersChange({ rarity: undefined })}
                  />
                  {rarityOptions.map(option => (
                    <FilterChip
                      key={option.value}
                      label={option.label}
                      isActive={filters.rarity === option.value}
                      onClick={() => onFiltersChange({ 
                        rarity: filters.rarity === option.value ? undefined : option.value 
                      })}
                      color={option.value}
                    />
                  ))}
                </div>
              </div>
              
              {/* Possession */}
              <div>
                <label className="text-sm font-medium text-text-primary mb-2 block">
                  Possession
                </label>
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    label="Tous"
                    isActive={filters.owned === undefined}
                    onClick={() => onFiltersChange({ owned: undefined })}
                  />
                  <FilterChip
                    label="Possédés"
                    isActive={filters.owned === true}
                    onClick={() => onFiltersChange({ 
                      owned: filters.owned === true ? undefined : true 
                    })}
                  />
                  <FilterChip
                    label="Non possédés"
                    isActive={filters.owned === false}
                    onClick={() => onFiltersChange({ 
                      owned: filters.owned === false ? undefined : false 
                    })}
                  />
                </div>
              </div>
              
              {/* Options rapides */}
              <div>
                <label className="text-sm font-medium text-text-primary mb-2 block">
                  Options
                </label>
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    label="⭐ Favoris"
                    isActive={!!filters.favorite}
                    onClick={() => onFiltersChange({ favorite: !filters.favorite || undefined })}
                  />
                  <FilterChip
                    label="🆓 Gratuits"
                    isActive={!!filters.free}
                    onClick={() => onFiltersChange({ free: !filters.free || undefined })}
                  />
                  <FilterChip
                    label="👑 Kaika+"
                    isActive={!!filters.kaikaPlus}
                    onClick={() => onFiltersChange({ kaikaPlus: !filters.kaikaPlus || undefined })}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Chip de filtre
function FilterChip({
  label,
  isActive,
  onClick,
  color,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
  color?: ItemRarity;
}) {
  const colorClasses = color 
    ? {
        common: "bg-slate-100 text-slate-700 border-slate-300",
        rare: "bg-blue-100 text-blue-700 border-blue-300",
        epic: "bg-purple-100 text-purple-700 border-purple-300",
        legendary: "bg-amber-100 text-amber-700 border-amber-300",
      }[color]
    : "";
  
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-1.5 rounded-lg text-sm font-medium",
        "border transition-all duration-200",
        isActive
          ? color
            ? colorClasses
            : "bg-kaika-lavender-100 text-kaika-lavender-700 border-kaika-lavender-300"
          : "bg-white text-text-secondary border-cream-200 hover:border-kaika-lavender-200"
      )}
    >
      {label}
    </button>
  );
}

// Version compacte pour mobile
export function AtelierFiltersCompact({
  filters,
  onFiltersChange,
  onReset,
}: {
  filters: FiltersType;
  onFiltersChange: (filters: Partial<FiltersType>) => void;
  onReset: () => void;
}) {
  const hasFilters = !!(filters.type || filters.rarity || filters.owned !== undefined);
  
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {hasFilters && (
        <button
          onClick={onReset}
          className="flex-shrink-0 px-2 py-1 rounded-lg text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200"
        >
          ✕ Effacer
        </button>
      )}
      
      {Object.entries(ITEM_TYPE_LABELS).map(([type, info]) => (
        <button
          key={type}
          onClick={() => onFiltersChange({ 
            type: filters.type === type ? undefined : type as AtelierItemType 
          })}
          className={cn(
            "flex-shrink-0 px-3 py-1 rounded-lg text-xs font-medium",
            "border transition-colors",
            filters.type === type
              ? "bg-kaika-lavender-100 text-kaika-lavender-700 border-kaika-lavender-300"
              : "bg-white text-text-secondary border-cream-200"
          )}
        >
          {info.emoji} {info.label}
        </button>
      ))}
    </div>
  );
}


