"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sticker, Sparkles } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { AtelierNav } from "@/components/atelier/AtelierNav";
import { AtelierFilters } from "@/components/atelier/AtelierFilters";
import { ItemCard } from "@/components/atelier/ItemCard";
import { StickerPicker } from "@/components/atelier/StickerPicker";
import { ItemDetailSheet } from "@/components/atelier/ItemDetailSheet";
import { UnlockAnimation } from "@/components/atelier/UnlockAnimation";
import { 
  useAtelierStore, 
  useItemsByType,
  useActiveStickers,
  useAtelierState,
  useAtelierActions,
} from "@/lib/stores/atelier";
import { useAuthStore } from "@/lib/stores/auth";
import type { AtelierItemWithOwnership, AtelierItem } from "@/lib/atelier/types";
import { cn } from "@/lib/utils";

export default function StickersPage() {
  const user = useAuthStore((state) => state.user);
  const { loading, initialized, hasKaikaPlus } = useAtelierState();
  const { initialize, acquireItem, toggleFavorite, addActiveSticker, removeActiveSticker } = useAtelierActions();
  const filters = useAtelierStore((state) => state.filters);
  const sortBy = useAtelierStore((state) => state.sortBy);
  const setFilters = useAtelierStore((state) => state.setFilters);
  const setSortBy = useAtelierStore((state) => state.setSortBy);
  const resetFilters = useAtelierStore((state) => state.resetFilters);
  
  const stickers = useItemsByType("sticker");
  const activeStickers = useActiveStickers();
  
  const [selectedItem, setSelectedItem] = useState<AtelierItemWithOwnership | null>(null);
  const [showUnlock, setShowUnlock] = useState(false);
  const [unlockedItem, setUnlockedItem] = useState<AtelierItem | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "picker">("grid");
  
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
  
  const handleToggleSticker = async (sticker: AtelierItemWithOwnership) => {
    if (!user?.id) return;
    const isActive = activeStickers.some(s => s.id === sticker.id);
    if (isActive) {
      await removeActiveSticker(user.id, sticker.id);
    } else {
      await addActiveSticker(user.id, sticker.id);
    }
  };
  
  const handleFavorite = async (item: AtelierItemWithOwnership) => {
    if (!user?.id) return;
    await toggleFavorite(user.id, item.id);
  };
  
  const ownedStickers = stickers.filter(s => s.isOwned);
  const lockedStickers = stickers.filter(s => !s.isOwned);
  
  return (
    <AnimatedPage>
      <AtelierNav />
      
      {/* En-tête */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-100 to-violet-100 flex items-center justify-center">
            <Sticker className="w-6 h-6 text-purple-500" />
          </div>
          <div>
            <h1 className="text-3xl font-serif font-bold text-text-primary">
              Stickers
            </h1>
            <p className="text-text-muted">
              Décorez vos écrits avec des éléments visuels uniques
            </p>
          </div>
        </div>
      </div>
      
      {/* Mode selector */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 mb-6"
      >
        <button
          onClick={() => setViewMode("grid")}
          className={cn(
            "px-4 py-2 rounded-xl text-sm font-medium transition-all",
            viewMode === "grid"
              ? "bg-kaika-lavender-100 text-kaika-lavender-700 border border-kaika-lavender-300"
              : "bg-white text-text-secondary border border-cream-200 hover:border-kaika-lavender-200"
          )}
        >
          📦 Collection
        </button>
        <button
          onClick={() => setViewMode("picker")}
          className={cn(
            "px-4 py-2 rounded-xl text-sm font-medium transition-all",
            viewMode === "picker"
              ? "bg-kaika-lavender-100 text-kaika-lavender-700 border border-kaika-lavender-300"
              : "bg-white text-text-secondary border border-cream-200 hover:border-kaika-lavender-200"
          )}
        >
          ✨ Gérer les actifs
        </button>
      </motion.div>
      
      {viewMode === "picker" ? (
        /* Mode Picker */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-2xl mx-auto"
        >
          <div className="p-6 rounded-2xl bg-white border border-cream-200 shadow-soft">
            <h2 className="text-lg font-medium text-text-primary mb-4">
              Stickers actifs dans l&apos;éditeur
            </h2>
            <p className="text-sm text-text-muted mb-6">
              Sélectionnez jusqu&apos;à 5 stickers à afficher dans la barre d&apos;outils de l&apos;éditeur.
            </p>
            
            <StickerPicker
              stickers={stickers}
              activeIds={activeStickers.map(s => s.id)}
              onSelect={(sticker) => handleToggleSticker(sticker)}
              onDeselect={(id) => {
                const sticker = stickers.find(s => s.id === id);
                if (sticker) handleToggleSticker(sticker);
              }}
              maxActive={5}
            />
          </div>
        </motion.div>
      ) : (
        /* Mode Grid */
        <>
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
          
          {/* Stickers actifs */}
          {activeStickers.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10"
            >
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-5 h-5 text-kaika-lavender-500" />
                <h2 className="text-lg font-medium text-text-primary">
                  Stickers actifs
                </h2>
                <span className="text-sm text-text-muted">
                  {activeStickers.length}/5
                </span>
              </div>
              
              <div className="flex flex-wrap gap-3 p-4 rounded-2xl bg-kaika-lavender-50 border border-kaika-lavender-200">
                {activeStickers.map(sticker => (
                  <motion.div
                    key={sticker.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-kaika-lavender-200"
                  >
                    {sticker.icon_svg ? (
                      <span
                        className="w-6 h-6"
                        dangerouslySetInnerHTML={{ __html: sticker.icon_svg }}
                      />
                    ) : (
                      <span className="text-xl">{sticker.metadata?.emoji || "✨"}</span>
                    )}
                    <span className="text-sm font-medium text-text-primary">
                      {sticker.name}
                    </span>
                    <button
                      onClick={() => handleToggleSticker(sticker as AtelierItemWithOwnership)}
                      className="text-rose-400 hover:text-rose-500 ml-1"
                    >
                      ×
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}
          
          {/* Stickers possédés */}
          {ownedStickers.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10"
            >
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">📦</span>
                <h2 className="text-xl font-serif font-medium text-text-primary">
                  Ma collection
                </h2>
                <span className="text-sm text-text-muted bg-cream-100 px-2 py-0.5 rounded-full">
                  {ownedStickers.length}
                </span>
              </div>
              
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                {ownedStickers.map((sticker, index) => (
                  <ItemCard
                    key={sticker.id}
                    item={sticker}
                    hasKaikaPlus={hasKaikaPlus}
                    isActive={activeStickers.some(s => s.id === sticker.id)}
                    onClick={() => setSelectedItem(sticker)}
                    onFavorite={() => handleFavorite(sticker)}
                    onActivate={() => handleToggleSticker(sticker)}
                    index={index}
                  />
                ))}
              </div>
            </motion.section>
          )}
          
          {/* Stickers à débloquer */}
          {lockedStickers.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10"
            >
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">🔒</span>
                <h2 className="text-xl font-serif font-medium text-text-primary">
                  À découvrir
                </h2>
                <span className="text-sm text-text-muted bg-cream-100 px-2 py-0.5 rounded-full">
                  {lockedStickers.length}
                </span>
              </div>
              
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                {lockedStickers.map((sticker, index) => (
                  <ItemCard
                    key={sticker.id}
                    item={sticker}
                    hasKaikaPlus={hasKaikaPlus}
                    onClick={() => setSelectedItem(sticker)}
                    index={index}
                  />
                ))}
              </div>
            </motion.section>
          )}
        </>
      )}
      
      {/* Sheet de détail */}
      <ItemDetailSheet
        item={selectedItem}
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        hasKaikaPlus={hasKaikaPlus}
        isActive={selectedItem ? activeStickers.some(s => s.id === selectedItem.id) : false}
        onFavorite={() => selectedItem && handleFavorite(selectedItem)}
        onActivate={() => selectedItem && handleToggleSticker(selectedItem)}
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

