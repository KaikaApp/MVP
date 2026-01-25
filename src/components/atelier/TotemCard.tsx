"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Star, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AtelierItemWithOwnership } from "@/lib/atelier/types";
import { RARITY_COLORS, TOTEM_EMOTIONS } from "@/lib/atelier/types";
import { TOTEM_QUOTES } from "@/lib/atelier/constants";
import { RarityBadge } from "./RarityBadge";
import { KaikaPlusBadge, KaikaPlusOverlay } from "./KaikaPlusBadge";

interface TotemCardProps {
  totem: AtelierItemWithOwnership;
  hasKaikaPlus?: boolean;
  isActive?: boolean;
  onClick?: () => void;
  onFavorite?: () => void;
  onActivate?: () => void;
  index?: number;
  expanded?: boolean;
}

export function TotemCard({
  totem,
  hasKaikaPlus = false,
  isActive = false,
  onClick,
  onFavorite,
  onActivate,
  index = 0,
  expanded = false,
}: TotemCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showQuote, setShowQuote] = useState(false);
  const colors = RARITY_COLORS[totem.rarity];
  
  const isLocked = totem.requires_kaika_plus && !hasKaikaPlus && !totem.isOwned;
  const emotionInfo = totem.emotion_link 
    ? TOTEM_EMOTIONS.find(e => e.value === totem.emotion_link)
    : null;
  const quote = TOTEM_QUOTES[totem.slug];
  
  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavorite?.();
  };
  
  const handleQuoteToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowQuote(!showQuote);
  };
  
  const totemColor = totem.metadata?.color as string || colors.text.replace("text-", "#");
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      whileHover={{ y: -6, scale: 1.02 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className={cn(
        "relative group cursor-pointer rounded-3xl overflow-hidden",
        "transition-all duration-300",
        totem.isOwned ? "shadow-premium" : "shadow-soft",
        isActive && "ring-2 ring-kaika-lavender-400 ring-offset-2",
        expanded ? "aspect-[3/4]" : "aspect-square"
      )}
    >
      {/* Fond avec gradient animé */}
      <motion.div
        className={cn(
          "absolute inset-0 bg-gradient-to-br transition-all duration-500",
          totem.isOwned ? colors.gradient : "from-gray-100 to-gray-200"
        )}
        animate={{
          backgroundPosition: isHovered ? ["0% 0%", "100% 100%"] : "0% 0%",
        }}
        transition={{ duration: 3, repeat: isHovered ? Infinity : 0 }}
      />
      
      {/* Pattern décoratif */}
      {totem.isOwned && (
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle at 30% 70%, ${totemColor}40 0%, transparent 50%)`,
          }}
        />
      )}
      
      {/* Bordure */}
      <div
        className={cn(
          "absolute inset-0 border-2 rounded-3xl transition-all duration-300",
          totem.isOwned ? colors.border : "border-gray-200",
          isActive && "border-kaika-lavender-400"
        )}
      />
      
      {/* Glow pour items rares+ */}
      {totem.isOwned && totem.rarity !== "common" && (
        <motion.div
          animate={{ 
            opacity: isHovered ? 0.8 : 0.4,
            scale: isHovered ? 1.1 : 1,
          }}
          className={cn(
            "absolute inset-0 rounded-3xl blur-2xl -z-10",
            colors.glow
          )}
        />
      )}
      
      {/* Overlay Kaika+ */}
      {isLocked && <KaikaPlusOverlay />}
      
      {/* Contenu */}
      <div className="relative h-full p-5 flex flex-col items-center">
        {/* Actions haut */}
        <div className="absolute top-3 left-3 right-3 flex justify-between z-20">
          {/* Info / Quote */}
          {quote && totem.isOwned && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              onClick={handleQuoteToggle}
              className={cn(
                "p-1.5 rounded-full transition-all duration-200",
                showQuote
                  ? "bg-kaika-lavender-100 text-kaika-lavender-600"
                  : "bg-white/50 text-text-muted hover:bg-white/80"
              )}
            >
              <Info className="w-4 h-4" />
            </motion.button>
          )}
          
          {/* Favori */}
          {totem.isOwned && onFavorite && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              onClick={handleFavoriteClick}
              className={cn(
                "p-1.5 rounded-full transition-all duration-200 ml-auto",
                totem.isFavorite
                  ? "bg-rose-100 text-rose-500"
                  : "bg-white/50 text-text-muted hover:bg-white/80 hover:text-rose-400"
              )}
            >
              <Heart
                className={cn("w-4 h-4", totem.isFavorite && "fill-current")}
              />
            </motion.button>
          )}
        </div>
        
        {/* Badge Kaika+ */}
        {totem.requires_kaika_plus && !totem.isOwned && (
          <KaikaPlusBadge variant="corner" />
        )}
        
        {/* Citation overlay */}
        <AnimatePresence>
          {showQuote && quote && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute inset-4 z-30 flex items-center justify-center p-4 rounded-2xl bg-white/95 backdrop-blur-sm"
            >
              <p className="text-sm italic text-center text-text-secondary font-serif">
                {quote}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Illustration */}
        <div className="flex-1 flex items-center justify-center">
          <motion.div
            animate={{
              rotate: isHovered && totem.metadata?.animated ? [0, 5, -5, 0] : 0,
              scale: isHovered ? 1.1 : 1,
            }}
            transition={{ duration: 0.5 }}
            className={cn(
              "relative w-24 h-24",
              "flex items-center justify-center"
            )}
          >
            {totem.isOwned || totem.is_free ? (
              <>
                {totem.icon_svg ? (
                  <div
                    className="w-full h-full flex items-center justify-center"
                    style={{ color: totemColor }}
                    dangerouslySetInnerHTML={{ __html: totem.icon_svg }}
                  />
                ) : (
                  <div
                    className={cn(
                      "w-full h-full rounded-full",
                      "bg-gradient-to-br from-white/80 to-white/40",
                      "flex items-center justify-center",
                      "border",
                      colors.border
                    )}
                  >
                    <span className="text-4xl">🦋</span>
                  </div>
                )}
                
                {/* Effet particules - TODO: implémenter TotemStars */}
                {/* {totem.rarity === "legendary" && isHovered && (
                  <TotemStars color={totemColor} />
                )} */}
                
                {/* Flammes pour les totems animés */}
                {totem.metadata?.flames && isHovered && (
                  <FlameEffect />
                )}
              </>
            ) : (
              // Totem verrouillé
              <div
                className={cn(
                  "w-full h-full rounded-full",
                  "bg-gradient-to-br from-gray-200 to-gray-300",
                  "flex items-center justify-center",
                  "opacity-50"
                )}
              >
                <span className="text-4xl grayscale">🔮</span>
              </div>
            )}
          </motion.div>
        </div>
        
        {/* Infos bas */}
        <div className="w-full text-center space-y-2">
          {/* Nom */}
          <h3
            className={cn(
              "font-serif text-lg font-medium",
              totem.isOwned ? "text-text-primary" : "text-gray-400"
            )}
          >
            {totem.isOwned ? totem.name : "???"}
          </h3>
          
          {/* Symbolique */}
          {totem.isOwned && totem.symbolism && expanded && (
            <p className="text-xs text-text-muted line-clamp-2">
              {totem.symbolism}
            </p>
          )}
          
          {/* Émotion liée */}
          {totem.isOwned && emotionInfo && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs font-medium",
                emotionInfo.color
              )}
            >
              <span>{emotionInfo.emoji}</span>
              <span>{emotionInfo.label}</span>
            </span>
          )}
          
          {/* Badge rareté */}
          <div className="flex justify-center">
            <RarityBadge rarity={totem.rarity} size="sm" />
          </div>
          
          {/* Statut actif */}
          {totem.isOwned && isActive && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-center gap-1 text-xs font-medium text-kaika-mint-600"
            >
              <Star className="w-3 h-3" />
              Totem actif
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Particules pour totems légendaires
function TotemSparkles({ color }: { color: string }) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          initial={{
            opacity: 0,
            scale: 0,
            x: 0,
            y: 0,
          }}
          animate={{
            opacity: [0, 0.8, 0],
            scale: [0, 1.2, 0],
            x: [0, (Math.random() - 0.5) * 60],
            y: [0, (Math.random() - 0.5) * 60],
          }}
          transition={{
            duration: 2,
            delay: i * 0.15,
            repeat: Infinity,
            repeatDelay: 0.2,
          }}
          className="absolute top-1/2 left-1/2"
          style={{ color }}
        >
          <Star className="w-3 h-3" />
        </motion.div>
      ))}
    </div>
  );
}

// Effet flammes
function FlameEffect() {
  return (
    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 pointer-events-none">
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 0, scale: 0.5 }}
          animate={{
            opacity: [0.6, 1, 0.6],
            y: [0, -8, 0],
            scale: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 0.8,
            delay: i * 0.2,
            repeat: Infinity,
          }}
          className="absolute"
          style={{
            left: `${(i - 1) * 8}px`,
          }}
        >
          <span className="text-lg">🔥</span>
        </motion.div>
      ))}
    </div>
  );
}


