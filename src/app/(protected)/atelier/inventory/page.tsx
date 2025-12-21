"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Archive, BarChart3, Crown, Sparkles } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { AtelierNav } from "@/components/atelier/AtelierNav";
import { AtelierFilters } from "@/components/atelier/AtelierFilters";
import { InventoryGrid } from "@/components/atelier/InventoryGrid";
import { ItemDetailSheet } from "@/components/atelier/ItemDetailSheet";
import { RarityBadge } from "@/components/atelier/RarityBadge";
import { 
  useAtelierStore,
  useFilteredItems,
  useActiveItem,
  useAtelierState,
  useAtelierActions,
  useCollectionStats,
} from "@/lib/stores/atelier";
import { useAuthStore } from "@/lib/stores/auth";
import type { AtelierItemWithOwnership, AtelierItemType, ItemRarity } from "@/lib/atelier/types";
import { ITEM_TYPE_LABELS, ITEM_RARITIES } from "@/lib/atelier/types";
import { cn } from "@/lib/utils";

export default function InventoryPage() {
  const user = useAuthStore((state) => state.user);
  const { loading, initialized, hasKaikaPlus } = useAtelierState();
  const { initialize, toggleFavorite, setActiveItem } = useAtelierActions();
  const filters = useAtelierStore((state) => state.filters);
  const sortBy = useAtelierStore((state) => state.sortBy);
  const setFilters = useAtelierStore((state) => state.setFilters);
  const setSortBy = useAtelierStore((state) => state.setSortBy);
  const resetFilters = useAtelierStore((state) => state.resetFilters);
  
  const filteredItems = useFilteredItems();
  const stats = useCollectionStats();
  
  // Items actifs
  const activeTheme = useActiveItem("theme");
  const activePaper = useActiveItem("paper");
  const activeFrame = useActiveItem("frame");
  const activeAmbiance = useActiveItem("ambiance");
  const activeTotem = useActiveItem("totem");
  
  const [selectedItem, setSelectedItem] = useState<AtelierItemWithOwnership | null>(null);
  const [showStats, setShowStats] = useState(false);
  
  // Initialiser
  useEffect(() => {
    if (user?.id && !initialized) {
      initialize(user.id);
    }
  }, [user?.id, initialized, initialize]);
  
  // Calculer les stats détaillées
  const detailedStats = filteredItems.reduce((acc, item) => {
    // Par type
    if (!acc.byType[item.type]) {
      acc.byType[item.type] = { total: 0, owned: 0 };
    }
    acc.byType[item.type].total++;
    if (item.isOwned) acc.byType[item.type].owned++;
    
    // Par rareté
    if (!acc.byRarity[item.rarity]) {
      acc.byRarity[item.rarity] = { total: 0, owned: 0 };
    }
    acc.byRarity[item.rarity].total++;
    if (item.isOwned) acc.byRarity[item.rarity].owned++;
    
    return acc;
  }, {
    byType: {} as Record<AtelierItemType, { total: number; owned: number }>,
    byRarity: {} as Record<ItemRarity, { total: number; owned: number }>,
  });
  
  const getActiveItems = () => ({
    theme: activeTheme?.id || null,
    paper: activePaper?.id || null,
    frame: activeFrame?.id || null,
    ambiance: activeAmbiance?.id || null,
    sticker: null, // Géré différemment
    totem: activeTotem?.id || null,
  });
  
  const handleFavorite = async (item: AtelierItemWithOwnership) => {
    if (!user?.id) return;
    await toggleFavorite(user.id, item.id);
  };
  
  const handleActivate = async (item: AtelierItemWithOwnership) => {
    if (!user?.id) return;
    const activeItems = getActiveItems();
    const isCurrentlyActive = activeItems[item.type] === item.id;
    await setActiveItem(user.id, item.type, isCurrentlyActive ? null : item.id);
  };
  
  const ownedItems = filteredItems.filter(i => i.isOwned);
  
  return (
    <AnimatedPage>
      <AtelierNav />
      
      {/* En-tête */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-100 to-cyan-100 flex items-center justify-center">
            <Archive className="w-6 h-6 text-teal-500" />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-serif font-bold text-text-primary">
              Mon Inventaire
            </h1>
            <p className="text-text-muted">
              {stats.ownedItems} éléments collectés sur {stats.totalItems}
            </p>
          </div>
          
          {/* Toggle stats */}
          <button
            onClick={() => setShowStats(!showStats)}
            className={cn(
              "p-2 rounded-xl transition-colors",
              showStats
                ? "bg-kaika-lavender-100 text-kaika-lavender-600"
                : "bg-cream-100 text-text-muted hover:text-text-primary"
            )}
          >
            <BarChart3 className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* Barre de progression globale */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-text-primary">
            Progression globale
          </span>
          <span className="text-sm font-bold text-kaika-lavender-600">
            {stats.percentage}%
          </span>
        </div>
        <div className="h-3 bg-cream-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.percentage}%` }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="h-full bg-gradient-to-r from-kaika-lavender-400 to-kaika-peach-400 rounded-full"
          />
        </div>
      </motion.div>
      
      {/* Statistiques détaillées */}
      {showStats && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-8 overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl bg-gradient-to-br from-cream-50 to-white border border-cream-200">
            {/* Par type */}
            <div>
              <h3 className="text-sm font-medium text-text-primary mb-4">
                Par catégorie
              </h3>
              <div className="space-y-3">
                {Object.entries(detailedStats.byType).map(([type, data]) => {
                  const typeInfo = ITEM_TYPE_LABELS[type as AtelierItemType];
                  const percent = data.total > 0 ? Math.round((data.owned / data.total) * 100) : 0;
                  
                  return (
                    <div key={type}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm">
                          {typeInfo.emoji} {typeInfo.label}
                        </span>
                        <span className="text-xs text-text-muted">
                          {data.owned}/{data.total}
                        </span>
                      </div>
                      <div className="h-2 bg-cream-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-kaika-lavender-400 rounded-full transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Par rareté */}
            <div>
              <h3 className="text-sm font-medium text-text-primary mb-4">
                Par rareté
              </h3>
              <div className="space-y-3">
                {ITEM_RARITIES.map(rarity => {
                  const data = detailedStats.byRarity[rarity.value] || { total: 0, owned: 0 };
                  const percent = data.total > 0 ? Math.round((data.owned / data.total) * 100) : 0;
                  
                  return (
                    <div key={rarity.value}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "w-2 h-2 rounded-full",
                              rarity.value === "common" && "bg-slate-400",
                              rarity.value === "rare" && "bg-blue-500",
                              rarity.value === "epic" && "bg-purple-500",
                              rarity.value === "legendary" && "bg-amber-500"
                            )}
                          />
                          <span className="text-sm">{rarity.label}</span>
                        </div>
                        <span className="text-xs text-text-muted">
                          {data.owned}/{data.total}
                        </span>
                      </div>
                      <div className="h-2 bg-cream-200 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            rarity.value === "common" && "bg-slate-400",
                            rarity.value === "rare" && "bg-blue-500",
                            rarity.value === "epic" && "bg-purple-500",
                            rarity.value === "legendary" && "bg-gradient-to-r from-amber-400 to-yellow-400"
                          )}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Badge Kaika+ */}
      {!hasKaikaPlus && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200"
        >
          <div className="flex items-center gap-4">
            <Crown className="w-8 h-8 text-amber-500" />
            <div className="flex-1">
              <h3 className="font-medium text-amber-800">
                Débloquez plus avec Kaika+
              </h3>
              <p className="text-sm text-amber-700">
                Accédez à des thèmes, stickers et totems exclusifs
              </p>
            </div>
            <button className="px-4 py-2 rounded-xl bg-amber-500 text-white font-medium hover:bg-amber-600 transition-colors">
              En savoir plus
            </button>
          </div>
        </motion.div>
      )}
      
      {/* Filtres */}
      <AtelierFilters
        filters={filters}
        sortBy={sortBy}
        onFiltersChange={setFilters}
        onSortChange={setSortBy}
        onReset={resetFilters}
        showTypeFilter={true}
        className="mb-8"
      />
      
      {/* Éléments actifs */}
      {(activeTheme || activePaper || activeFrame || activeAmbiance || activeTotem) && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-5 h-5 text-kaika-lavender-500" />
            <h2 className="text-lg font-medium text-text-primary">
              Éléments actifs
            </h2>
          </div>
          
          <div className="flex flex-wrap gap-3 p-4 rounded-2xl bg-kaika-lavender-50 border border-kaika-lavender-200">
            {activeTheme && (
              <ActiveItemBadge
                item={activeTheme}
                type="Thème"
                onDeactivate={() => user?.id && setActiveItem(user.id, "theme", null)}
              />
            )}
            {activePaper && (
              <ActiveItemBadge
                item={activePaper}
                type="Papier"
                onDeactivate={() => user?.id && setActiveItem(user.id, "paper", null)}
              />
            )}
            {activeFrame && (
              <ActiveItemBadge
                item={activeFrame}
                type="Cadre"
                onDeactivate={() => user?.id && setActiveItem(user.id, "frame", null)}
              />
            )}
            {activeAmbiance && (
              <ActiveItemBadge
                item={activeAmbiance}
                type="Ambiance"
                onDeactivate={() => user?.id && setActiveItem(user.id, "ambiance", null)}
              />
            )}
            {activeTotem && (
              <ActiveItemBadge
                item={activeTotem}
                type="Totem"
                onDeactivate={() => user?.id && setActiveItem(user.id, "totem", null)}
              />
            )}
          </div>
        </motion.section>
      )}
      
      {/* Grille d'inventaire */}
      <InventoryGrid
        items={ownedItems}
        hasKaikaPlus={hasKaikaPlus}
        loading={loading}
        activeItems={getActiveItems()}
        onItemClick={setSelectedItem}
        onItemFavorite={handleFavorite}
        onItemActivate={handleActivate}
        emptyMessage="Aucun élément dans votre collection"
        groupByType={true}
      />
      
      {/* Sheet de détail */}
      <ItemDetailSheet
        item={selectedItem}
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        hasKaikaPlus={hasKaikaPlus}
        isActive={selectedItem ? getActiveItems()[selectedItem.type] === selectedItem.id : false}
        onFavorite={() => selectedItem && handleFavorite(selectedItem)}
        onActivate={() => selectedItem && handleActivate(selectedItem)}
        loading={loading}
      />
    </AnimatedPage>
  );
}

// Badge item actif
function ActiveItemBadge({
  item,
  type,
  onDeactivate,
}: {
  item: { name: string; icon_svg?: string | null; rarity: ItemRarity };
  type: string;
  onDeactivate: () => void;
}) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-kaika-lavender-200">
      {item.icon_svg ? (
        <span
          className="w-5 h-5"
          dangerouslySetInnerHTML={{ __html: item.icon_svg }}
        />
      ) : (
        <span className="text-sm">✨</span>
      )}
      <div>
        <span className="text-xs text-text-muted">{type}</span>
        <p className="text-sm font-medium text-text-primary">{item.name}</p>
      </div>
      <button
        onClick={onDeactivate}
        className="ml-2 text-rose-400 hover:text-rose-500 transition-colors"
      >
        ×
      </button>
    </div>
  );
}

