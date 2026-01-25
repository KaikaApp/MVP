"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AtelierItemWithOwnership } from "@/lib/atelier/types";
import { RARITY_COLORS } from "@/lib/atelier/types";
import { RarityBadge } from "./RarityBadge";

interface StickerPickerProps {
  stickers: AtelierItemWithOwnership[];
  activeIds?: string[];
  onSelect?: (sticker: AtelierItemWithOwnership) => void;
  onDeselect?: (stickerId: string) => void;
  maxActive?: number;
  className?: string;
}

export function StickerPicker({
  stickers,
  activeIds = [],
  onSelect,
  onDeselect,
  maxActive = 5,
  className,
}: StickerPickerProps) {
  const [search, setSearch] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  
  // Filtrer les stickers possédés
  const ownedStickers = useMemo(() => {
    return stickers.filter(s => s.isOwned);
  }, [stickers]);
  
  // Filtrer par recherche
  const filteredStickers = useMemo(() => {
    if (!search) return ownedStickers;
    const query = search.toLowerCase();
    return ownedStickers.filter(s => 
      s.name.toLowerCase().includes(query) ||
      s.metadata?.emoji?.toString().includes(query)
    );
  }, [ownedStickers, search]);
  
  const canSelectMore = activeIds.length < maxActive;
  
  const handleStickerClick = (sticker: AtelierItemWithOwnership) => {
    const isActive = activeIds.includes(sticker.id);
    
    if (isActive) {
      onDeselect?.(sticker.id);
    } else if (canSelectMore) {
      onSelect?.(sticker);
    }
  };
  
  return (
    <div className={cn("space-y-4", className)}>
      {/* Barre de recherche */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un sticker..."
          className={cn(
            "w-full pl-10 pr-4 py-2.5 rounded-xl",
            "bg-cream-50 border border-cream-200",
            "text-sm placeholder:text-text-muted",
            "focus:outline-none focus:ring-2 focus:ring-kaika-lavender-300 focus:border-transparent"
          )}
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-cream-200 transition-colors"
          >
            <X className="w-3 h-3 text-text-muted" />
          </button>
        )}
      </div>
      
      {/* Compteur */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-text-muted">
          {activeIds.length}/{maxActive} stickers actifs
        </span>
        {!canSelectMore && (
          <span className="text-amber-600 font-medium">
            Maximum atteint
          </span>
        )}
      </div>
      
      {/* Stickers actifs */}
      {activeIds.length > 0 && (
        <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-kaika-lavender-50 border border-kaika-lavender-200">
          <span className="text-xs text-kaika-lavender-600 font-medium w-full mb-1">
            Stickers actifs :
          </span>
          {activeIds.map(id => {
            const sticker = stickers.find(s => s.id === id);
            if (!sticker) return null;
            
            return (
              <motion.button
                key={id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                onClick={() => onDeselect?.(id)}
                className={cn(
                  "relative group flex items-center gap-1 px-2 py-1 rounded-lg",
                  "bg-white border border-kaika-lavender-200",
                  "hover:border-rose-300 transition-colors"
                )}
              >
                {sticker.icon_svg ? (
                  <span
                    className="w-5 h-5"
                    dangerouslySetInnerHTML={{ __html: sticker.icon_svg }}
                  />
                ) : (
                  <span>{sticker.metadata?.emoji || "✨"}</span>
                )}
                <span className="text-xs text-text-secondary">{sticker.name}</span>
                <X className="w-3 h-3 text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.button>
            );
          })}
        </div>
      )}
      
      {/* Grille de stickers */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
        <AnimatePresence mode="popLayout">
          {filteredStickers.map((sticker, index) => {
            const isActive = activeIds.includes(sticker.id);
            const colors = RARITY_COLORS[sticker.rarity];
            
            return (
              <motion.button
                key={sticker.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.02 }}
                onHoverStart={() => setHoveredId(sticker.id)}
                onHoverEnd={() => setHoveredId(null)}
                onClick={() => handleStickerClick(sticker)}
                disabled={!isActive && !canSelectMore}
                className={cn(
                  "relative aspect-square rounded-xl p-2",
                  "flex items-center justify-center",
                  "transition-all duration-200",
                  "border-2",
                  isActive
                    ? "bg-kaika-lavender-50 border-kaika-lavender-400 shadow-soft"
                    : cn(
                        "bg-white hover:bg-cream-50",
                        colors.border,
                        canSelectMore ? "hover:scale-105" : "opacity-50 cursor-not-allowed"
                      )
                )}
              >
                {/* Icône sticker */}
                {sticker.icon_svg ? (
                  <div
                    className={cn(
                      "w-8 h-8",
                      isActive ? "text-kaika-lavender-600" : colors.text
                    )}
                    dangerouslySetInnerHTML={{ __html: sticker.icon_svg }}
                  />
                ) : (
                  <span className="text-2xl">
                    {sticker.metadata?.emoji || "✨"}
                  </span>
                )}
                
                {/* Check si actif */}
                {isActive && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-kaika-lavender-500 flex items-center justify-center"
                  >
                    <Check className="w-3 h-3 text-white" />
                  </motion.div>
                )}
                
                {/* Badge rareté au hover */}
                <AnimatePresence>
                  {hoveredId === sticker.id && sticker.rarity !== "common" && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      className="absolute -bottom-6 left-1/2 -translate-x-1/2 z-10"
                    >
                      <RarityBadge rarity={sticker.rarity} size="sm" showLabel={false} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
      
      {/* État vide */}
      {filteredStickers.length === 0 && (
        <div className="text-center py-8">
          {search ? (
            <p className="text-text-muted">
              Aucun sticker trouvé pour &quot;{search}&quot;
            </p>
          ) : (
            <p className="text-text-muted">
              Vous n&apos;avez pas encore de stickers.
              <br />
              Explorez l&apos;Atelier pour en découvrir !
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// Version inline pour l'éditeur
export function StickerPickerInline({
  stickers,
  onInsert,
}: {
  stickers: AtelierItemWithOwnership[];
  onInsert: (html: string) => void;
}) {
  const ownedStickers = stickers.filter(s => s.isOwned);
  
  const handleClick = (sticker: AtelierItemWithOwnership) => {
    const emoji = sticker.metadata?.emoji || "✨";
    onInsert(`<span class="journal-sticker">${emoji}</span>`);
  };
  
  return (
    <div className="flex flex-wrap gap-1.5">
      {ownedStickers.slice(0, 12).map(sticker => (
        <button
          key={sticker.id}
          onClick={() => handleClick(sticker)}
          className={cn(
            "w-9 h-9 rounded-lg",
            "flex items-center justify-center",
            "border border-cream-200 hover:border-kaika-lavender-300",
            "bg-white hover:bg-kaika-lavender-50",
            "transition-all duration-150 hover:scale-110"
          )}
          title={sticker.name}
        >
          {sticker.icon_svg ? (
            <div
              className="w-5 h-5 text-text-primary"
              dangerouslySetInnerHTML={{ __html: sticker.icon_svg }}
            />
          ) : (
            <span className="text-lg">
              {sticker.metadata?.emoji || "✨"}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}


