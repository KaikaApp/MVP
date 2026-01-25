"use client";

import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Palette, Eye, Check } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { AtelierNav } from "@/components/atelier/AtelierNav";
import { AtelierFilters } from "@/components/atelier/AtelierFilters";
import { ItemCard } from "@/components/atelier/ItemCard";
import { ThemePreview } from "@/components/atelier/ThemePreview";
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
import { cn } from "@/lib/utils";

export default function ThemesPage() {
  const user = useAuthStore((state) => state.user);
  const { loading, initialized, hasKaikaPlus } = useAtelierState();
  const { initialize, acquireItem, toggleFavorite, setActiveItem } = useAtelierActions();
  const filters = useAtelierStore((state) => state.filters);
  const sortBy = useAtelierStore((state) => state.sortBy);
  const setFilters = useAtelierStore((state) => state.setFilters);
  const setSortBy = useAtelierStore((state) => state.setSortBy);
  const resetFilters = useAtelierStore((state) => state.resetFilters);
  
  // Items par type
  const themes = useItemsByType("theme");
  const papers = useItemsByType("paper");
  const frames = useItemsByType("frame");
  const ambiances = useItemsByType("ambiance");
  
  // Items actifs
  const activeTheme = useActiveItem("theme");
  const activePaper = useActiveItem("paper");
  const activeFrame = useActiveItem("frame");
  const activeAmbiance = useActiveItem("ambiance");
  
  // États locaux
  const [selectedItem, setSelectedItem] = useState<AtelierItemWithOwnership | null>(null);
  const [previewItem, setPreviewItem] = useState<AtelierItemWithOwnership | null>(null);
  const [showUnlock, setShowUnlock] = useState(false);
  const [unlockedItem, setUnlockedItem] = useState<AtelierItem | null>(null);
  
  // Initialiser
  useEffect(() => {
    if (user?.id && !initialized) {
      initialize(user.id);
    }
  }, [user?.id, initialized, initialize]);
  
  // Tous les items visuels combinés
  const allVisualItems = useMemo(() => {
    return [...themes, ...papers, ...frames, ...ambiances];
  }, [themes, papers, frames, ambiances]);
  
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
    const isCurrentlyActive = 
      (item.type === "theme" && activeTheme?.id === item.id) ||
      (item.type === "paper" && activePaper?.id === item.id) ||
      (item.type === "frame" && activeFrame?.id === item.id) ||
      (item.type === "ambiance" && activeAmbiance?.id === item.id);
    
    await setActiveItem(user.id, item.type, isCurrentlyActive ? null : item.id);
  };
  
  const handleFavorite = async (item: AtelierItemWithOwnership) => {
    if (!user?.id) return;
    await toggleFavorite(user.id, item.id);
  };
  
  const getActiveItems = () => ({
    theme: activeTheme?.id || null,
    paper: activePaper?.id || null,
    frame: activeFrame?.id || null,
    ambiance: activeAmbiance?.id || null,
    sticker: null,
    totem: null,
  });
  
  return (
    <AnimatedPage>
      <AtelierNav />
      
      {/* En-tête */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
            <Palette className="w-6 h-6 text-pink-500" />
          </div>
          <div>
            <h1 className="text-3xl font-serif font-bold text-text-primary">
              Thèmes & Styles
            </h1>
            <p className="text-text-muted">
              Personnalisez l&apos;apparence de votre espace d&apos;écriture
            </p>
          </div>
        </div>
      </div>
      
      {/* Aperçu en temps réel */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <div className="flex items-center gap-2 mb-4">
          <Eye className="w-5 h-5 text-text-muted" />
          <h2 className="text-lg font-medium text-text-primary">
            Aperçu {previewItem ? `- ${previewItem.name}` : "actuel"}
          </h2>
          {previewItem && (
            <button
              onClick={() => setPreviewItem(null)}
              className="ml-auto text-sm text-kaika-lavender-600 hover:text-kaika-lavender-700"
            >
              Réinitialiser
            </button>
          )}
        </div>
        
        <ThemePreview
          theme={previewItem?.type === "theme" ? previewItem : activeTheme}
          paper={previewItem?.type === "paper" ? previewItem : activePaper}
          frame={previewItem?.type === "frame" ? previewItem : activeFrame}
          ambiance={previewItem?.type === "ambiance" ? previewItem : activeAmbiance}
          className="max-w-3xl mx-auto"
        />
      </motion.section>
      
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
      
      {/* Thèmes de base */}
      <Section
        title="Thèmes"
        emoji="🎨"
        items={themes}
        hasKaikaPlus={hasKaikaPlus}
        activeItems={getActiveItems()}
        onItemClick={setSelectedItem}
        onItemFavorite={handleFavorite}
        onItemActivate={handleActivate}
        onItemHover={setPreviewItem}
        loading={loading}
      />
      
      {/* Papiers */}
      <Section
        title="Papiers"
        emoji="📜"
        items={papers}
        hasKaikaPlus={hasKaikaPlus}
        activeItems={getActiveItems()}
        onItemClick={setSelectedItem}
        onItemFavorite={handleFavorite}
        onItemActivate={handleActivate}
        onItemHover={setPreviewItem}
        loading={loading}
      />
      
      {/* Cadres */}
      <Section
        title="Cadres"
        emoji="🖼️"
        items={frames}
        hasKaikaPlus={hasKaikaPlus}
        activeItems={getActiveItems()}
        onItemClick={setSelectedItem}
        onItemFavorite={handleFavorite}
        onItemActivate={handleActivate}
        onItemHover={setPreviewItem}
        loading={loading}
      />
      
      {/* Ambiances */}
      <Section
        title="Ambiances"
        emoji="✨"
        items={ambiances}
        hasKaikaPlus={hasKaikaPlus}
        activeItems={getActiveItems()}
        onItemClick={setSelectedItem}
        onItemFavorite={handleFavorite}
        onItemActivate={handleActivate}
        onItemHover={setPreviewItem}
        loading={loading}
      />
      
      {/* Sheet de détail */}
      <ItemDetailSheet
        item={selectedItem}
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        hasKaikaPlus={hasKaikaPlus}
        isActive={
          selectedItem?.type === "theme" ? activeTheme?.id === selectedItem?.id :
          selectedItem?.type === "paper" ? activePaper?.id === selectedItem?.id :
          selectedItem?.type === "frame" ? activeFrame?.id === selectedItem?.id :
          selectedItem?.type === "ambiance" ? activeAmbiance?.id === selectedItem?.id :
          false
        }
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

// Composant de section
function Section({
  title,
  emoji,
  items,
  hasKaikaPlus,
  activeItems,
  onItemClick,
  onItemFavorite,
  onItemActivate,
  onItemHover,
  loading,
}: {
  title: string;
  emoji: string;
  items: AtelierItemWithOwnership[];
  hasKaikaPlus: boolean;
  activeItems: Record<string, string | null>;
  onItemClick: (item: AtelierItemWithOwnership) => void;
  onItemFavorite: (item: AtelierItemWithOwnership) => void;
  onItemActivate: (item: AtelierItemWithOwnership) => void;
  onItemHover: (item: AtelierItemWithOwnership | null) => void;
  loading: boolean;
}) {
  if (items.length === 0) return null;
  
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-10"
    >
      <div className="flex items-center gap-3 mb-6">
        <span className="text-2xl">{emoji}</span>
        <h2 className="text-xl font-serif font-medium text-text-primary">
          {title}
        </h2>
        <span className="text-sm text-text-muted bg-cream-100 px-2 py-0.5 rounded-full">
          {items.length}
        </span>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {items.map((item, index) => (
          <div
            key={item.id}
            onMouseEnter={() => item.isOwned && onItemHover(item)}
            onMouseLeave={() => onItemHover(null)}
          >
            <ItemCard
              item={item}
              hasKaikaPlus={hasKaikaPlus}
              isActive={activeItems[item.type] === item.id}
              onClick={() => onItemClick(item)}
              onFavorite={() => onItemFavorite(item)}
              onActivate={() => onItemActivate(item)}
              index={index}
            />
          </div>
        ))}
      </div>
    </motion.section>
  );
}


