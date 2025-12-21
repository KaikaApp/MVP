"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, Check, Lock, Sparkles, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AtelierItemWithOwnership } from "@/lib/atelier/types";
import { RARITY_COLORS, ITEM_TYPE_LABELS, TOTEM_EMOTIONS } from "@/lib/atelier/types";
import { TOTEM_QUOTES } from "@/lib/atelier/constants";
import { RarityBadge } from "./RarityBadge";
import { KaikaPlusBadge } from "./KaikaPlusBadge";
import { ThemePreview } from "./ThemePreview";
import { Button } from "@/components/ui/button";

interface ItemDetailSheetProps {
  item: AtelierItemWithOwnership | null;
  isOpen: boolean;
  onClose: () => void;
  hasKaikaPlus?: boolean;
  isActive?: boolean;
  onFavorite?: () => void;
  onActivate?: () => void;
  onAcquire?: () => void;
  loading?: boolean;
}

export function ItemDetailSheet({
  item,
  isOpen,
  onClose,
  hasKaikaPlus = false,
  isActive = false,
  onFavorite,
  onActivate,
  onAcquire,
  loading = false,
}: ItemDetailSheetProps) {
  if (!item) return null;
  
  const colors = RARITY_COLORS[item.rarity];
  const typeInfo = ITEM_TYPE_LABELS[item.type];
  const emotionInfo = item.emotion_link 
    ? TOTEM_EMOTIONS.find(e => e.value === item.emotion_link)
    : null;
  const quote = item.type === "totem" ? TOTEM_QUOTES[item.slug] : null;
  
  const isLocked = item.requires_kaika_plus && !hasKaikaPlus && !item.isOwned;
  const canAcquire = (item.is_free || (item.requires_kaika_plus && hasKaikaPlus)) && !item.isOwned;
  const canActivate = item.isOwned && !isActive;
  
  const totemColor = item.metadata?.color as string || "#b38b94";
  
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />
          
          {/* Sheet */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={cn(
              "fixed right-0 top-0 bottom-0 z-50",
              "w-full max-w-md",
              "bg-white shadow-2xl",
              "flex flex-col",
              "overflow-hidden"
            )}
          >
            {/* Header */}
            <div
              className={cn(
                "relative p-6 pb-20",
                "bg-gradient-to-br",
                item.isOwned ? colors.gradient : "from-gray-100 to-gray-200"
              )}
            >
              {/* Bouton fermer */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/80 hover:bg-white transition-colors"
              >
                <X className="w-5 h-5 text-text-primary" />
              </button>
              
              {/* Badge Kaika+ */}
              {item.requires_kaika_plus && !item.isOwned && (
                <div className="absolute top-4 left-4">
                  <KaikaPlusBadge size="md" />
                </div>
              )}
              
              {/* Illustration centrale */}
              <div className="flex justify-center pt-8">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className={cn(
                    "relative w-32 h-32 rounded-3xl",
                    "bg-white/60 backdrop-blur-sm",
                    "flex items-center justify-center",
                    "shadow-lg border-2",
                    colors.border
                  )}
                >
                  {item.isOwned || item.is_free ? (
                    <>
                      {item.icon_svg ? (
                        <div
                          className="w-20 h-20"
                          style={{ color: item.type === "totem" ? totemColor : undefined }}
                          dangerouslySetInnerHTML={{ __html: item.icon_svg }}
                        />
                      ) : (
                        <span className="text-5xl">{typeInfo.emoji}</span>
                      )}
                      
                      {/* Effet glow pour legendary */}
                      {item.rarity === "legendary" && (
                        <motion.div
                          animate={{
                            opacity: [0.3, 0.6, 0.3],
                            scale: [1, 1.1, 1],
                          }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className={cn(
                            "absolute inset-0 rounded-3xl",
                            "bg-gradient-to-br from-amber-200 to-yellow-100",
                            "-z-10 blur-xl"
                          )}
                        />
                      )}
                    </>
                  ) : (
                    <Lock className="w-12 h-12 text-gray-400" />
                  )}
                </motion.div>
              </div>
            </div>
            
            {/* Contenu scrollable */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                {/* Titre et badges */}
                <div className="text-center -mt-12">
                  <div className="inline-flex flex-col items-center px-4 py-3 rounded-2xl bg-white shadow-soft">
                    <h2 className="text-2xl font-serif font-bold text-text-primary mb-2">
                      {item.name}
                    </h2>
                    
                    <div className="flex items-center gap-2 flex-wrap justify-center">
                      <RarityBadge rarity={item.rarity} size="md" />
                      <span className="text-sm text-text-muted">
                        {typeInfo.emoji} {typeInfo.label}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Statut */}
                {item.isOwned && (
                  <div className="flex items-center justify-center gap-4">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-kaika-mint-100 text-kaika-mint-700 font-medium text-sm">
                        <Check className="w-4 h-4" />
                        Actif
                      </span>
                    ) : (
                      <span className="text-sm text-text-muted">
                        Dans votre collection
                      </span>
                    )}
                    
                    {onFavorite && (
                      <button
                        onClick={onFavorite}
                        className={cn(
                          "p-2 rounded-full transition-colors",
                          item.isFavorite
                            ? "bg-rose-100 text-rose-500"
                            : "bg-cream-100 text-text-muted hover:text-rose-400"
                        )}
                      >
                        <Heart className={cn("w-5 h-5", item.isFavorite && "fill-current")} />
                      </button>
                    )}
                  </div>
                )}
                
                {/* Description */}
                {item.description && (
                  <div className="text-center">
                    <p className="text-text-secondary leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                )}
                
                {/* Symbolique (totems) */}
                {item.symbolism && (
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-kaika-lavender-50 to-cream-50 border border-kaika-lavender-100">
                    <h3 className="text-sm font-medium text-kaika-lavender-700 mb-2">
                      Symbolique
                    </h3>
                    <p className="text-sm text-text-secondary italic">
                      {item.symbolism}
                    </p>
                  </div>
                )}
                
                {/* Citation (totems) */}
                {quote && item.isOwned && (
                  <blockquote className="text-center px-4">
                    <p className="text-sm italic text-text-muted font-serif">
                      {quote}
                    </p>
                  </blockquote>
                )}
                
                {/* Émotion liée */}
                {emotionInfo && (
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-2xl">{emotionInfo.emoji}</span>
                    <span className={cn("font-medium", emotionInfo.color)}>
                      {emotionInfo.label}
                    </span>
                  </div>
                )}
                
                {/* Aperçu thème */}
                {(item.type === "theme" || item.type === "paper" || item.type === "frame") && item.isOwned && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-text-primary">Aperçu</h3>
                    <ThemePreview
                      theme={item.type === "theme" ? item : null}
                      paper={item.type === "paper" ? item : null}
                      frame={item.type === "frame" ? item : null}
                      className="h-48"
                    />
                  </div>
                )}
                
                {/* Stats d'utilisation */}
                {item.isOwned && item.usageCount !== undefined && item.usageCount > 0 && (
                  <div className="text-center text-sm text-text-muted">
                    Utilisé {item.usageCount} fois
                  </div>
                )}
                
                {/* Message verrouillé */}
                {isLocked && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center">
                    <Crown className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                    <p className="text-sm text-amber-700 font-medium">
                      Cet élément est réservé aux membres Kaika+
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Actions fixes en bas */}
            <div className="p-6 border-t border-cream-200 bg-white space-y-3">
              {canAcquire && (
                <Button
                  onClick={onAcquire}
                  loading={loading}
                  className="w-full"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {item.is_free ? "Ajouter à ma collection" : "Débloquer avec Kaika+"}
                </Button>
              )}
              
              {canActivate && onActivate && (
                <Button
                  onClick={onActivate}
                  loading={loading}
                  className="w-full"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Activer
                </Button>
              )}
              
              {isActive && (
                <Button
                  variant="secondary"
                  onClick={onActivate}
                  className="w-full"
                >
                  Désactiver
                </Button>
              )}
              
              {isLocked && (
                <Button
                  variant="outline"
                  className="w-full"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Découvrir Kaika+
                </Button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

