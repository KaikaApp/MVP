"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Package, Clock, Crown, Sparkles, Check } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { AtelierNav } from "@/components/atelier/AtelierNav";
import { PackCard } from "@/components/atelier/PackCard";
import { ItemCard } from "@/components/atelier/ItemCard";
import { RarityBadge } from "@/components/atelier/RarityBadge";
import { KaikaPlusBadge } from "@/components/atelier/KaikaPlusBadge";
import { UnlockAnimation } from "@/components/atelier/UnlockAnimation";
import { Button } from "@/components/ui/button";
import { 
  useAtelierStore,
  useAvailablePacks,
  useItemsWithOwnership,
  useAtelierState,
  useAtelierActions,
} from "@/lib/stores/atelier";
import { fetchPackWithItems } from "@/lib/atelier/api";
import { useAuthStore } from "@/lib/stores/auth";
import type { AtelierPack, AtelierItem } from "@/lib/atelier/types";
import { PACK_SEASONS, RARITY_COLORS } from "@/lib/atelier/types";
import { cn } from "@/lib/utils";

export default function PacksPage() {
  const user = useAuthStore((state) => state.user);
  const { loading, initialized, hasKaikaPlus } = useAtelierState();
  const { initialize, acquirePack } = useAtelierActions();
  const packs = useAvailablePacks();
  const allItems = useItemsWithOwnership();
  
  const [selectedPack, setSelectedPack] = useState<AtelierPack | null>(null);
  const [packItems, setPackItems] = useState<AtelierItem[]>([]);
  const [loadingPack, setLoadingPack] = useState(false);
  const [showUnlock, setShowUnlock] = useState(false);
  const [acquireLoading, setAcquireLoading] = useState(false);
  
  // Initialiser
  useEffect(() => {
    if (user?.id && !initialized) {
      initialize(user.id);
    }
  }, [user?.id, initialized, initialize]);
  
  // Charger les items du pack sélectionné
  useEffect(() => {
    if (selectedPack) {
      setLoadingPack(true);
      fetchPackWithItems(selectedPack.id).then(result => {
        if (result.data) {
          setPackItems(result.data.items);
        }
        setLoadingPack(false);
      });
    } else {
      setPackItems([]);
    }
  }, [selectedPack]);
  
  // Calculer les stats pour chaque pack
  const getPackStats = (packId: string) => {
    const items = packItems.filter(i => i.id);
    const owned = items.filter(i => 
      allItems.some(ai => ai.id === i.id && ai.isOwned)
    );
    return { total: items.length, owned: owned.length };
  };
  
  // Handler pour acquérir un pack
  const handleAcquirePack = async () => {
    if (!user?.id || !selectedPack) return;
    
    setAcquireLoading(true);
    const count = await acquirePack(user.id, selectedPack.id);
    setAcquireLoading(false);
    
    if (count > 0) {
      setShowUnlock(true);
    }
  };
  
  // Calculer le temps restant
  const getTimeRemaining = (pack: AtelierPack) => {
    if (!pack.available_until || !pack.is_limited_time) return null;
    
    const now = new Date();
    const end = new Date(pack.available_until);
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return "Expiré";
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days} jour${days > 1 ? "s" : ""} restant${days > 1 ? "s" : ""}`;
    return `${hours} heure${hours > 1 ? "s" : ""} restante${hours > 1 ? "s" : ""}`;
  };
  
  // Séparer les packs par catégorie
  const limitedPacks = packs.filter(p => p.is_limited_time);
  const permanentPacks = packs.filter(p => !p.is_limited_time);
  
  return (
    <AnimatedPage>
      <AtelierNav />
      
      {/* En-tête */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
            <Package className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h1 className="text-3xl font-serif font-bold text-text-primary">
              Packs & Collections
            </h1>
            <p className="text-text-muted">
              Collections thématiques exclusives avec thèmes, stickers et totems
            </p>
          </div>
        </div>
      </div>
      
      {/* Packs limités dans le temps */}
      {limitedPacks.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-6">
            <Clock className="w-5 h-5 text-rose-500" />
            <h2 className="text-xl font-serif font-medium text-text-primary">
              Éditions limitées
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 text-xs font-medium">
              Durée limitée
            </span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {limitedPacks.map((pack, index) => (
              <PackCard
                key={pack.id}
                pack={pack}
                hasKaikaPlus={hasKaikaPlus}
                onClick={() => setSelectedPack(pack)}
                index={index}
              />
            ))}
          </div>
        </motion.section>
      )}
      
      {/* Packs permanents */}
      {permanentPacks.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="w-5 h-5 text-kaika-lavender-500" />
            <h2 className="text-xl font-serif font-medium text-text-primary">
              Collections permanentes
            </h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {permanentPacks.map((pack, index) => (
              <PackCard
                key={pack.id}
                pack={pack}
                hasKaikaPlus={hasKaikaPlus}
                onClick={() => setSelectedPack(pack)}
                index={index}
              />
            ))}
          </div>
        </motion.section>
      )}
      
      {/* Message si aucun pack */}
      {packs.length === 0 && !loading && (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-cream-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-text-primary mb-2">
            Aucun pack disponible
          </h3>
          <p className="text-text-muted">
            De nouvelles collections arrivent bientôt !
          </p>
        </div>
      )}
      
      {/* Modal détail pack */}
      {selectedPack && (
        <PackDetailModal
          pack={selectedPack}
          items={packItems}
          allItems={allItems}
          hasKaikaPlus={hasKaikaPlus}
          loading={loadingPack}
          acquireLoading={acquireLoading}
          timeRemaining={getTimeRemaining(selectedPack)}
          onClose={() => setSelectedPack(null)}
          onAcquire={handleAcquirePack}
        />
      )}
      
      {/* Animation de déblocage */}
      <UnlockAnimation
        item={packItems[0] || null}
        isVisible={showUnlock}
        onComplete={() => {
          setShowUnlock(false);
          setSelectedPack(null);
        }}
      />
    </AnimatedPage>
  );
}

// Modal de détail du pack
function PackDetailModal({
  pack,
  items,
  allItems,
  hasKaikaPlus,
  loading,
  acquireLoading,
  timeRemaining,
  onClose,
  onAcquire,
}: {
  pack: AtelierPack;
  items: AtelierItem[];
  allItems: { id: string; isOwned: boolean }[];
  hasKaikaPlus: boolean;
  loading: boolean;
  acquireLoading: boolean;
  timeRemaining: string | null;
  onClose: () => void;
  onAcquire: () => void;
}) {
  const colors = RARITY_COLORS[pack.rarity];
  const seasonInfo = pack.season
    ? PACK_SEASONS.find(s => s.value === pack.season)
    : null;
  
  const ownedCount = items.filter(i => 
    allItems.some(ai => ai.id === i.id && ai.isOwned)
  ).length;
  const isComplete = ownedCount === items.length && items.length > 0;
  const isLocked = pack.requires_kaika_plus && !hasKaikaPlus;
  
  return (
    <>
      {/* Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      />
      
      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 z-50 sm:w-full sm:max-w-2xl sm:max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl"
      >
        {/* Header avec gradient */}
        <div
          className="relative p-8 pb-16 rounded-t-3xl"
          style={{
            background: `linear-gradient(135deg, ${pack.color_primary || "#f8f5ff"} 0%, ${pack.color_secondary || "#fff5f6"} 100%)`,
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/80 hover:bg-white transition-colors"
          >
            ✕
          </button>
          
          {/* Badge Kaika+ */}
          {pack.requires_kaika_plus && (
            <div className="absolute top-4 left-4">
              <KaikaPlusBadge size="md" />
            </div>
          )}
          
          <div className="text-center">
            {/* Saison */}
            {seasonInfo && (
              <span className={cn("text-3xl mb-2 block", seasonInfo.color)}>
                {seasonInfo.emoji}
              </span>
            )}
            
            <h2 className="text-3xl font-serif font-bold text-white drop-shadow-md mb-2">
              {pack.name}
            </h2>
            
            {pack.description && (
              <p className="text-white/80 max-w-md mx-auto">
                {pack.description}
              </p>
            )}
          </div>
        </div>
        
        {/* Contenu */}
        <div className="p-6 -mt-8">
          {/* Info card */}
          <div className="bg-white rounded-2xl shadow-soft border border-cream-200 p-4 mb-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <RarityBadge rarity={pack.rarity} size="md" />
                
                {timeRemaining && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-rose-600">
                    <Clock className="w-4 h-4" />
                    {timeRemaining}
                  </span>
                )}
              </div>
              
              <div className="text-right">
                <span className="text-sm text-text-muted">Progression</span>
                <p className="font-bold text-text-primary">
                  {ownedCount}/{items.length} éléments
                </p>
              </div>
            </div>
            
            {/* Barre de progression */}
            <div className="mt-4 h-2 bg-cream-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(ownedCount / items.length) * 100}%` }}
                className={cn(
                  "h-full rounded-full",
                  isComplete ? "bg-kaika-mint-400" : "bg-kaika-lavender-400"
                )}
              />
            </div>
          </div>
          
          {/* Items du pack */}
          <h3 className="text-lg font-medium text-text-primary mb-4">
            Contenu du pack
          </h3>
          
          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="aspect-square rounded-2xl bg-cream-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
              {items.map((item, index) => {
                const owned = allItems.some(ai => ai.id === item.id && ai.isOwned);
                const itemColors = RARITY_COLORS[item.rarity];
                
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className={cn(
                      "relative aspect-square rounded-2xl p-3",
                      "flex flex-col items-center justify-center text-center",
                      "bg-gradient-to-br",
                      owned ? itemColors.gradient : "from-gray-100 to-gray-200",
                      "border-2",
                      owned ? itemColors.border : "border-gray-200"
                    )}
                  >
                    {/* Check si possédé */}
                    {owned && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-kaika-mint-500 flex items-center justify-center">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                    
                    {item.icon_svg ? (
                      <div
                        className={cn(
                          "w-10 h-10 mb-2",
                          owned ? itemColors.text : "text-gray-400"
                        )}
                        dangerouslySetInnerHTML={{ __html: item.icon_svg }}
                      />
                    ) : (
                      <span className={cn(
                        "text-2xl mb-2",
                        !owned && "grayscale opacity-50"
                      )}>
                        {item.metadata?.emoji || "✨"}
                      </span>
                    )}
                    
                    <span className={cn(
                      "text-xs font-medium line-clamp-1",
                      owned ? "text-text-primary" : "text-gray-400"
                    )}>
                      {item.name}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          )}
          
          {/* Actions */}
          <div className="mt-8 space-y-3">
            {isComplete ? (
              <div className="flex items-center justify-center gap-2 py-4 text-kaika-mint-600 font-medium">
                <Sparkles className="w-5 h-5" />
                <span>Collection complète !</span>
              </div>
            ) : isLocked ? (
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 mb-3">
                  <Crown className="w-5 h-5 text-amber-500" />
                  <span className="text-amber-700 font-medium">
                    Pack exclusif Kaika+
                  </span>
                </div>
                <Button variant="outline" className="w-full">
                  Découvrir Kaika+
                </Button>
              </div>
            ) : (
              <Button
                onClick={onAcquire}
                loading={acquireLoading}
                className="w-full"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Débloquer ce pack
              </Button>
            )}
            
            <Button variant="ghost" onClick={onClose} className="w-full">
              Fermer
            </Button>
          </div>
        </div>
      </motion.div>
    </>
  );
}

