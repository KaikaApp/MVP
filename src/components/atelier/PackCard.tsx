"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Clock, Gift, Sparkles, ChevronRight, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AtelierPack } from "@/lib/atelier/types";
import { RARITY_COLORS, PACK_SEASONS } from "@/lib/atelier/types";
import { SEASON_COLORS } from "@/lib/atelier/constants";
import { RarityBadge } from "./RarityBadge";
import { KaikaPlusBadge } from "./KaikaPlusBadge";

interface PackCardProps {
  pack: AtelierPack;
  hasKaikaPlus?: boolean;
  isOwned?: boolean;
  itemCount?: number;
  ownedItemCount?: number;
  onClick?: () => void;
  index?: number;
}

export function PackCard({
  pack,
  hasKaikaPlus = false,
  isOwned = false,
  itemCount = 0,
  ownedItemCount = 0,
  onClick,
  index = 0,
}: PackCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const colors = RARITY_COLORS[pack.rarity];
  
  const isLocked = pack.requires_kaika_plus && !hasKaikaPlus && !isOwned;
  
  const seasonInfo = pack.season
    ? PACK_SEASONS.find(s => s.value === pack.season)
    : null;
  
  const seasonColors = pack.season
    ? SEASON_COLORS[pack.season as keyof typeof SEASON_COLORS]
    : SEASON_COLORS.special;
  
  // Calcul du temps restant
  const timeRemaining = useMemo(() => {
    if (!pack.available_until || !pack.is_limited_time) return null;
    
    const now = new Date();
    const end = new Date(pack.available_until);
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return "Expiré";
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}j ${hours}h`;
    return `${hours}h restantes`;
  }, [pack.available_until, pack.is_limited_time]);
  
  // Progression
  const progress = itemCount > 0 ? (ownedItemCount / itemCount) * 100 : 0;
  const isComplete = ownedItemCount === itemCount && itemCount > 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      whileHover={{ y: -6, scale: 1.02 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className={cn(
        "relative group cursor-pointer rounded-3xl overflow-hidden",
        "transition-all duration-300",
        "shadow-soft hover:shadow-premium",
        isComplete && "ring-2 ring-kaika-mint-400 ring-offset-2"
      )}
    >
      {/* Fond avec dégradé */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, ${pack.color_primary || seasonColors.primary} 0%, ${pack.color_secondary || seasonColors.secondary} 100%)`,
        }}
      />
      
      {/* Pattern décoratif */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle at 80% 20%, ${seasonColors.accent}60 0%, transparent 40%)`,
        }}
      />
      
      {/* Bordure */}
      <div
        className={cn(
          "absolute inset-0 border-2 rounded-3xl transition-all duration-300",
          colors.border
        )}
      />
      
      {/* Glow */}
      {pack.rarity !== "common" && (
        <motion.div
          animate={{
            opacity: isHovered ? 0.6 : 0.3,
          }}
          className={cn(
            "absolute inset-0 rounded-3xl blur-2xl -z-10",
            colors.glow
          )}
        />
      )}
      
      {/* Contenu */}
      <div className="relative p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          {/* Saison */}
          {seasonInfo && (
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
                "bg-white/80 backdrop-blur-sm",
                seasonInfo.color
              )}
            >
              <span>{seasonInfo.emoji}</span>
              <span>{seasonInfo.label}</span>
            </span>
          )}
          
          {/* Badge Kaika+ */}
          {pack.requires_kaika_plus && !isOwned && (
            <KaikaPlusBadge size="sm" />
          )}
        </div>
        
        {/* Icône centrale */}
        <div className="flex justify-center mb-4">
          <motion.div
            animate={{
              rotate: isHovered ? [0, 5, -5, 0] : 0,
              scale: isHovered ? 1.1 : 1,
            }}
            transition={{ duration: 0.4 }}
            className={cn(
              "w-20 h-20 rounded-2xl",
              "bg-white/30 backdrop-blur-sm",
              "flex items-center justify-center",
              "border border-white/40"
            )}
          >
            {isLocked ? (
              <Lock className="w-10 h-10 text-white/70" />
            ) : isComplete ? (
              <Sparkles className="w-10 h-10 text-kaika-mint-500" />
            ) : (
              <Gift className="w-10 h-10 text-white" />
            )}
          </motion.div>
        </div>
        
        {/* Nom et description */}
        <div className="text-center mb-4">
          <h3 className="text-xl font-serif font-bold text-white drop-shadow-sm mb-1">
            {pack.name}
          </h3>
          {pack.description && (
            <p className="text-sm text-white/80 line-clamp-2">
              {pack.description}
            </p>
          )}
        </div>
        
        {/* Rareté */}
        <div className="flex justify-center mb-4">
          <RarityBadge rarity={pack.rarity} size="sm" />
        </div>
        
        {/* Temps restant */}
        {timeRemaining && (
          <div className="flex items-center justify-center gap-1 mb-4">
            <Clock className="w-4 h-4 text-white/80" />
            <span className="text-sm font-medium text-white/80">
              {timeRemaining}
            </span>
          </div>
        )}
        
        {/* Progression */}
        {itemCount > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs text-white/80 mb-1">
              <span>Collection</span>
              <span>{ownedItemCount}/{itemCount}</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className={cn(
                  "h-full rounded-full",
                  isComplete
                    ? "bg-kaika-mint-400"
                    : "bg-white"
                )}
              />
            </div>
          </div>
        )}
        
        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0.8 }}
          className={cn(
            "flex items-center justify-center gap-2 py-2 px-4 rounded-xl",
            "bg-white/20 backdrop-blur-sm",
            "text-white font-medium text-sm",
            "transition-all duration-200"
          )}
        >
          {isLocked ? (
            <>
              <Lock className="w-4 h-4" />
              <span>Débloquer avec Kaika+</span>
            </>
          ) : isComplete ? (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Collection complète !</span>
            </>
          ) : (
            <>
              <span>Voir le contenu</span>
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}

