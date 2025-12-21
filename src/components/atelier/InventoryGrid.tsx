"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Package, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AtelierItemWithOwnership, AtelierItemType, ItemRarity } from "@/lib/atelier/types";
import { ITEM_TYPE_LABELS } from "@/lib/atelier/types";
import { ItemCard, ItemCardSkeleton } from "./ItemCard";
import { TotemCard } from "./TotemCard";

interface InventoryGridProps {
  items: AtelierItemWithOwnership[];
  hasKaikaPlus?: boolean;
  loading?: boolean;
  activeItems?: Record<AtelierItemType, string | null>;
  onItemClick?: (item: AtelierItemWithOwnership) => void;
  onItemFavorite?: (item: AtelierItemWithOwnership) => void;
  onItemActivate?: (item: AtelierItemWithOwnership) => void;
  emptyMessage?: string;
  groupByType?: boolean;
  showAllItems?: boolean;
  className?: string;
}

export function InventoryGrid({
  items,
  hasKaikaPlus = false,
  loading = false,
  activeItems = {} as Record<AtelierItemType, string | null>,
  onItemClick,
  onItemFavorite,
  onItemActivate,
  emptyMessage = "Votre inventaire est vide",
  groupByType = true,
  showAllItems = false,
  className,
}: InventoryGridProps) {
  // Filtrer les items possédés (sauf si showAllItems)
  const displayItems = useMemo(() => {
    return showAllItems ? items : items.filter(i => i.isOwned);
  }, [items, showAllItems]);
  
  // Grouper par type si demandé
  const groupedItems = useMemo(() => {
    if (!groupByType) return { all: displayItems };
    
    const groups: Record<string, AtelierItemWithOwnership[]> = {};
    
    for (const item of displayItems) {
      if (!groups[item.type]) {
        groups[item.type] = [];
      }
      groups[item.type].push(item);
    }
    
    return groups;
  }, [displayItems, groupByType]);
  
  // Ordre des types
  const typeOrder: AtelierItemType[] = ["theme", "paper", "frame", "ambiance", "sticker", "totem"];
  const sortedGroups = Object.entries(groupedItems).sort(([a], [b]) => {
    if (a === "all") return -1;
    if (b === "all") return 1;
    return typeOrder.indexOf(a as AtelierItemType) - typeOrder.indexOf(b as AtelierItemType);
  });
  
  if (loading) {
    return (
      <div className={cn("space-y-8", className)}>
        {[1, 2, 3].map(group => (
          <div key={group} className="space-y-4">
            <div className="h-6 w-32 bg-cream-200 rounded animate-pulse" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map(i => (
                <ItemCardSkeleton key={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }
  
  if (displayItems.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "flex flex-col items-center justify-center py-16 px-4",
          "text-center",
          className
        )}
      >
        <div className="w-20 h-20 rounded-full bg-cream-100 flex items-center justify-center mb-4">
          <Package className="w-10 h-10 text-cream-300" />
        </div>
        <h3 className="text-lg font-medium text-text-primary mb-2">
          {emptyMessage}
        </h3>
        <p className="text-sm text-text-muted max-w-sm">
          Explorez l&apos;Atelier pour découvrir des thèmes, stickers et totems à ajouter à votre collection.
        </p>
      </motion.div>
    );
  }
  
  return (
    <div className={cn("space-y-10", className)}>
      <AnimatePresence mode="popLayout">
        {sortedGroups.map(([type, typeItems]) => {
          const typeInfo = type === "all" 
            ? { label: "Tous", labelPlural: "Tous", emoji: "📦" }
            : ITEM_TYPE_LABELS[type as AtelierItemType];
          
          return (
            <motion.section
              key={type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              {/* En-tête de section */}
              {groupByType && type !== "all" && (
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{typeInfo.emoji}</span>
                  <h2 className="text-xl font-serif font-medium text-text-primary">
                    {typeInfo.labelPlural}
                  </h2>
                  <span className="text-sm text-text-muted bg-cream-100 px-2 py-0.5 rounded-full">
                    {typeItems.length}
                  </span>
                </div>
              )}
              
              {/* Grille d'items */}
              <div
                className={cn(
                  "grid gap-4",
                  type === "totem"
                    ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                    : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
                )}
              >
                {typeItems.map((item, index) => {
                  const isActive = activeItems[item.type] === item.id;
                  
                  if (item.type === "totem") {
                    return (
                      <TotemCard
                        key={item.id}
                        totem={item}
                        hasKaikaPlus={hasKaikaPlus}
                        isActive={isActive}
                        onClick={() => onItemClick?.(item)}
                        onFavorite={() => onItemFavorite?.(item)}
                        onActivate={() => onItemActivate?.(item)}
                        index={index}
                      />
                    );
                  }
                  
                  return (
                    <ItemCard
                      key={item.id}
                      item={item}
                      hasKaikaPlus={hasKaikaPlus}
                      isActive={isActive}
                      onClick={() => onItemClick?.(item)}
                      onFavorite={() => onItemFavorite?.(item)}
                      onActivate={() => onItemActivate?.(item)}
                      index={index}
                    />
                  );
                })}
              </div>
            </motion.section>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// Version compacte pour aperçu
export function InventoryPreview({
  items,
  maxItems = 8,
  onViewAll,
}: {
  items: AtelierItemWithOwnership[];
  maxItems?: number;
  onViewAll?: () => void;
}) {
  const ownedItems = items.filter(i => i.isOwned).slice(0, maxItems);
  const totalOwned = items.filter(i => i.isOwned).length;
  
  if (ownedItems.length === 0) {
    return (
      <div className="text-center py-6 text-text-muted text-sm">
        Aucun élément dans votre collection
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {ownedItems.map(item => (
          <motion.div
            key={item.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={cn(
              "w-12 h-12 rounded-xl",
              "bg-gradient-to-br from-cream-50 to-cream-100",
              "border border-cream-200",
              "flex items-center justify-center",
              "shadow-soft"
            )}
            title={item.name}
          >
            {item.icon_svg ? (
              <div
                className="w-6 h-6 text-text-primary"
                dangerouslySetInnerHTML={{ __html: item.icon_svg }}
              />
            ) : (
              <span className="text-lg">
                {item.metadata?.emoji || ITEM_TYPE_LABELS[item.type].emoji}
              </span>
            )}
          </motion.div>
        ))}
        
        {totalOwned > maxItems && (
          <div
            className={cn(
              "w-12 h-12 rounded-xl",
              "bg-kaika-lavender-50 border border-kaika-lavender-200",
              "flex items-center justify-center",
              "text-sm font-medium text-kaika-lavender-600"
            )}
          >
            +{totalOwned - maxItems}
          </div>
        )}
      </div>
      
      {onViewAll && (
        <button
          onClick={onViewAll}
          className="w-full py-2 text-sm font-medium text-kaika-lavender-600 hover:text-kaika-lavender-700 transition-colors"
        >
          Voir tout l&apos;inventaire →
        </button>
      )}
    </div>
  );
}

