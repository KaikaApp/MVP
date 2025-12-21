"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Scroll, Sparkles, Info } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { AtelierNav } from "@/components/atelier/AtelierNav";
import { AtelierFilters } from "@/components/atelier/AtelierFilters";
import { TotemCard } from "@/components/atelier/TotemCard";
import { ItemDetailSheet } from "@/components/atelier/ItemDetailSheet";
import { UnlockAnimation } from "@/components/atelier/UnlockAnimation";
import { 
  useAtelierStore, 
  useItemsByType,
  useActiveItem,
  useAtelierState,
  useAtelierActions,
} from "@/lib/stores/atelier";
import { useAuthStore } from "@/lib/stores/auth";
import type { AtelierItemWithOwnership, AtelierItem } from "@/lib/atelier/types";
import { TOTEM_EMOTIONS } from "@/lib/atelier/types";
import { cn } from "@/lib/utils";

export default function TotemsPage() {
  const user = useAuthStore((state) => state.user);
  const { loading, initialized, hasKaikaPlus } = useAtelierState();
  const { initialize, acquireItem, toggleFavorite, setActiveItem } = useAtelierActions();
  const filters = useAtelierStore((state) => state.filters);
  const sortBy = useAtelierStore((state) => state.sortBy);
  const setFilters = useAtelierStore((state) => state.setFilters);
  const setSortBy = useAtelierStore((state) => state.setSortBy);
  const resetFilters = useAtelierStore((state) => state.resetFilters);
  
  const totems = useItemsByType("totem");
  const activeTotem = useActiveItem("totem");
  
  const [selectedItem, setSelectedItem] = useState<AtelierItemWithOwnership | null>(null);
  const [showUnlock, setShowUnlock] = useState(false);
  const [unlockedItem, setUnlockedItem] = useState<AtelierItem | null>(null);
  
  // Initialiser
  useEffect(() => {
    if (user?.id && !initialized) {
      initialize(user.id);
    }
  }, [user?.id, initialized, initialize]);
  
  // Handlers
  const handleAcquire = async (item: AtelierItemWithOwnership) => {
    if (!user?.id) return;
    const success = await acquireItem(user.id, item.id);
    if (success) {
      setUnlockedItem(item);
      setShowUnlock(true);
      setSelectedItem(null);
    }
  };
  
  const handleActivate = async (item: AtelierItemWithOwnership) => {
    if (!user?.id) return;
    const isCurrentlyActive = activeTotem?.id === item.id;
    await setActiveItem(user.id, "totem", isCurrentlyActive ? null : item.id);
  };
  
  const handleFavorite = async (item: AtelierItemWithOwnership) => {
    if (!user?.id) return;
    await toggleFavorite(user.id, item.id);
  };
  
  const ownedTotems = totems.filter(t => t.isOwned);
  const lockedTotems = totems.filter(t => !t.isOwned);
  
  return (
    <AnimatedPage>
      <AtelierNav />
      
      {/* En-tête */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center">
            <Scroll className="w-6 h-6 text-indigo-500" />
          </div>
          <div>
            <h1 className="text-3xl font-serif font-bold text-text-primary">
              Totems
            </h1>
            <p className="text-text-muted">
              Symboles personnels chargés de sens et d&apos;émotion
            </p>
          </div>
        </div>
      </div>
      
      {/* Info box */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100"
      >
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-500 mt-0.5" />
          <div>
            <h3 className="font-medium text-text-primary mb-1">
              Qu&apos;est-ce qu&apos;un totem ?
            </h3>
            <p className="text-sm text-text-secondary">
              Les totems sont des symboles personnels qui représentent des émotions, 
              des états d&apos;esprit ou des valeurs. Choisissez un totem actif qui 
              vous accompagnera dans votre écriture et apparaîtra dans votre espace personnel.
            </p>
          </div>
        </div>
      </motion.div>
      
      {/* Totem actif */}
      {activeTotem && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-5 h-5 text-kaika-lavender-500" />
            <h2 className="text-lg font-medium text-text-primary">
              Votre totem actif
            </h2>
          </div>
          
          <div className="max-w-sm mx-auto">
            <TotemCard
              totem={ownedTotems.find(t => t.id === activeTotem.id) || activeTotem as unknown as AtelierItemWithOwnership}
              hasKaikaPlus={hasKaikaPlus}
              isActive={true}
              expanded={true}
              onActivate={() => handleActivate(ownedTotems.find(t => t.id === activeTotem.id) as AtelierItemWithOwnership)}
            />
          </div>
        </motion.section>
      )}
      
      {/* Filtres */}
      <AtelierFilters
        filters={filters}
        sortBy={sortBy}
        onFiltersChange={setFilters}
        onSortChange={setSortBy}
        onReset={resetFilters}
        showTypeFilter={false}
        className="mb-8"
      />
      
      {/* Émotions filter rapide */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-8"
      >
        <h3 className="text-sm font-medium text-text-primary mb-3">
          Filtrer par émotion
        </h3>
        <div className="flex flex-wrap gap-2">
          {TOTEM_EMOTIONS.slice(0, 8).map(emotion => {
            const count = totems.filter(t => t.emotion_link === emotion.value).length;
            if (count === 0) return null;
            
            return (
              <button
                key={emotion.value}
                onClick={() => {
                  // Toggle filter by searching for emotion
                  const currentSearch = filters.searchQuery || "";
                  const emotionLabel = emotion.label.toLowerCase();
                  if (currentSearch.includes(emotionLabel)) {
                    setFilters({ searchQuery: currentSearch.replace(emotionLabel, "").trim() || undefined });
                  } else {
                    setFilters({ searchQuery: emotionLabel });
                  }
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full",
                  "text-sm font-medium transition-all",
                  "border",
                  filters.searchQuery?.includes(emotion.label.toLowerCase())
                    ? `bg-opacity-20 ${emotion.color} border-current`
                    : "bg-white text-text-secondary border-cream-200 hover:border-kaika-lavender-200"
                )}
              >
                <span>{emotion.emoji}</span>
                <span>{emotion.label}</span>
                <span className="text-xs opacity-60">({count})</span>
              </button>
            );
          })}
        </div>
      </motion.div>
      
      {/* Totems possédés */}
      {ownedTotems.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">🦋</span>
            <h2 className="text-xl font-serif font-medium text-text-primary">
              Vos totems
            </h2>
            <span className="text-sm text-text-muted bg-cream-100 px-2 py-0.5 rounded-full">
              {ownedTotems.length}
            </span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {ownedTotems.map((totem, index) => (
              <TotemCard
                key={totem.id}
                totem={totem}
                hasKaikaPlus={hasKaikaPlus}
                isActive={activeTotem?.id === totem.id}
                onClick={() => setSelectedItem(totem)}
                onFavorite={() => handleFavorite(totem)}
                onActivate={() => handleActivate(totem)}
                index={index}
              />
            ))}
          </div>
        </motion.section>
      )}
      
      {/* Totems à découvrir */}
      {lockedTotems.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">🔮</span>
            <h2 className="text-xl font-serif font-medium text-text-primary">
              À découvrir
            </h2>
            <span className="text-sm text-text-muted bg-cream-100 px-2 py-0.5 rounded-full">
              {lockedTotems.length}
            </span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {lockedTotems.map((totem, index) => (
              <TotemCard
                key={totem.id}
                totem={totem}
                hasKaikaPlus={hasKaikaPlus}
                onClick={() => setSelectedItem(totem)}
                index={index}
              />
            ))}
          </div>
        </motion.section>
      )}
      
      {/* Sheet de détail */}
      <ItemDetailSheet
        item={selectedItem}
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        hasKaikaPlus={hasKaikaPlus}
        isActive={selectedItem ? activeTotem?.id === selectedItem.id : false}
        onFavorite={() => selectedItem && handleFavorite(selectedItem)}
        onActivate={() => selectedItem && handleActivate(selectedItem)}
        onAcquire={() => selectedItem && handleAcquire(selectedItem)}
        loading={loading}
      />
      
      {/* Animation de déblocage */}
      <UnlockAnimation
        item={unlockedItem}
        isVisible={showUnlock}
        onComplete={() => {
          setShowUnlock(false);
          setUnlockedItem(null);
        }}
      />
    </AnimatedPage>
  );
}

