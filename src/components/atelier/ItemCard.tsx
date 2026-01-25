"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Lock, Check, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AtelierItemWithOwnership } from "@/lib/atelier/types";
import { RARITY_COLORS, ITEM_TYPE_LABELS } from "@/lib/atelier/types";
import { RarityBadge } from "./RarityBadge";
import { KaikaPlusBadge, KaikaPlusOverlay } from "./KaikaPlusBadge";

interface ItemCardProps {
  item: AtelierItemWithOwnership;
  hasKaikaPlus?: boolean;
  isActive?: boolean;
  onClick?: () => void;
  onFavorite?: () => void;
  onActivate?: () => void;
  index?: number;
  showType?: boolean;
}

export function ItemCard({
  item,
  hasKaikaPlus = false,
  isActive = false,
  onClick,
  onFavorite,
  onActivate,
  index = 0,
  showType = false,
}: ItemCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const colors = RARITY_COLORS[item.rarity];
  
  const isLocked = item.requires_kaika_plus && !hasKaikaPlus && !item.isOwned;
  const canActivate = item.isOwned && !isActive;
  
  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavorite?.();
  };
  
  const handleActivateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onActivate?.();
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.05,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      whileHover={{ y: -4 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className={cn(
        "relative group cursor-pointer rounded-2xl overflow-hidden",
        "transition-all duration-300",
        item.isOwned ? "shadow-soft hover:shadow-premium" : "shadow-sm",
        isActive && "ring-2 ring-kaika-lavender-400 ring-offset-2"
      )}
    >
      {/* Fond gradient selon rareté */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br transition-all duration-300",
          item.isOwned ? colors.gradient : "from-gray-100 to-gray-200"
        )}
      />
      
      {/* Bordure */}
      <div
        className={cn(
          "absolute inset-0 border rounded-2xl transition-all duration-300",
          item.isOwned ? colors.border : "border-gray-200",
          isHovered && item.isOwned && "border-opacity-100"
        )}
      />
      
      {/* Glow effect pour items rares+ possédés */}
      {item.isOwned && item.rarity !== "common" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 0.6 : 0.3 }}
          className={cn(
            "absolute inset-0 rounded-2xl blur-xl -z-10",
            colors.glow
          )}
        />
      )}
      
      {/* Overlay Kaika+ si verrouillé */}
      {isLocked && <KaikaPlusOverlay />}
      
      {/* Contenu */}
      <div className="relative p-4 flex flex-col items-center">
        {/* Badge favori */}
        {item.isOwned && onFavorite && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 }}
            onClick={handleFavoriteClick}
            className={cn(
              "absolute top-3 right-3 p-1.5 rounded-full z-20",
              "transition-all duration-200",
              item.isFavorite
                ? "bg-rose-100 text-rose-500"
                : "bg-white/50 text-text-muted hover:bg-white/80 hover:text-rose-400"
            )}
          >
            <Heart
              className={cn("w-4 h-4", item.isFavorite && "fill-current")}
            />
          </motion.button>
        )}
        
        {/* Badge Kaika+ si requis */}
        {item.requires_kaika_plus && !item.isOwned && (
          <KaikaPlusBadge variant="corner" size="sm" />
        )}
        
        {/* Illustration / Icône */}
        <div
          className={cn(
            "relative w-20 h-20 mb-3",
            "flex items-center justify-center",
            "transition-all duration-300"
          )}
        >
          {item.isOwned || item.is_free ? (
            <>
              {item.icon_svg ? (
                <div
                  className={cn(
                    "w-full h-full flex items-center justify-center",
                    colors.text
                  )}
                  dangerouslySetInnerHTML={{ __html: item.icon_svg }}
                />
              ) : (
                <ItemPlaceholder
                  name={item.name}
                  type={item.type}
                  rarity={item.rarity}
                />
              )}
              
              {/* Sparkle pour legendary */}
              {item.rarity === "legendary" && isHovered && (
                <SparkleEffect />
              )}
            </>
          ) : (
            // Item non possédé
            <div
              className={cn(
                "w-full h-full rounded-2xl",
                "bg-gradient-to-br from-gray-200 to-gray-300",
                "flex items-center justify-center",
                "opacity-60"
              )}
            >
              {isLocked ? (
                <Lock className="w-8 h-8 text-gray-400" />
              ) : item.icon_svg ? (
                <div
                  className="w-full h-full flex items-center justify-center text-gray-400 opacity-50"
                  dangerouslySetInnerHTML={{ __html: item.icon_svg }}
                />
              ) : (
                <ItemPlaceholder
                  name={item.name}
                  type={item.type}
                  rarity={item.rarity}
                  muted
                />
              )}
            </div>
          )}
        </div>
        
        {/* Nom */}
        <h3
          className={cn(
            "font-medium text-center mb-1 line-clamp-1",
            item.isOwned || item.is_free
              ? "text-text-primary"
              : "text-gray-400"
          )}
        >
          {item.name}
        </h3>
        
        {/* Type (optionnel) */}
        {showType && (
          <span className="text-xs text-text-muted mb-1">
            {ITEM_TYPE_LABELS[item.type].emoji} {ITEM_TYPE_LABELS[item.type].label}
          </span>
        )}
        
        {/* Badge rareté */}
        <RarityBadge rarity={item.rarity} size="sm" />
        
        {/* Badge "Actif" ou bouton activer */}
        {item.isOwned && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered || isActive ? 1 : 0, y: isHovered || isActive ? 0 : 10 }}
            className="mt-2"
          >
            {isActive ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-kaika-mint-600">
                <Check className="w-3 h-3" />
                Actif
              </span>
            ) : canActivate && onActivate ? (
              <button
                onClick={handleActivateClick}
                className="text-xs font-medium text-kaika-lavender-600 hover:text-kaika-lavender-700 transition-colors"
              >
                Activer
              </button>
            ) : null}
          </motion.div>
        )}
        
        {/* Badge gratuit */}
        {item.is_free && !item.isOwned && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0.7 }}
            className="mt-2 text-xs font-medium text-kaika-mint-600"
          >
            Gratuit
          </motion.span>
        )}
      </div>
    </motion.div>
  );
}

// Placeholder avec initiale
function ItemPlaceholder({
  name,
  type,
  rarity,
  muted = false,
}: {
  name: string;
  type: string;
  rarity: string;
  muted?: boolean;
}) {
  const colors = RARITY_COLORS[rarity as keyof typeof RARITY_COLORS];
  const emoji = ITEM_TYPE_LABELS[type as keyof typeof ITEM_TYPE_LABELS]?.emoji || "✨";
  
  return (
    <div
      className={cn(
        "w-full h-full rounded-2xl",
        "bg-gradient-to-br from-white/80 to-white/40",
        "flex items-center justify-center",
        "border",
        muted ? "border-gray-200" : colors.border
      )}
    >
      <span className={cn("text-3xl", muted && "grayscale opacity-50")}>
        {emoji}
      </span>
    </div>
  );
}

// Effet sparkle pour legendary
function SparkleEffect() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          initial={{
            opacity: 0,
            scale: 0,
            x: Math.random() * 60 - 30,
            y: Math.random() * 60 - 30,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
            x: Math.random() * 60 - 30,
            y: Math.random() * 60 - 30,
          }}
          transition={{
            duration: 1.5,
            delay: i * 0.2,
            repeat: Infinity,
            repeatDelay: 0.5,
          }}
          className="absolute top-1/2 left-1/2"
        >
          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
        </motion.div>
      ))}
    </div>
  );
}

// Skeleton pour chargement
export function ItemCardSkeleton() {
  return (
    <div className="rounded-2xl bg-cream-100 overflow-hidden animate-pulse">
      <div className="p-4 flex flex-col items-center">
        <div className="w-20 h-20 rounded-2xl bg-cream-200 mb-3" />
        <div className="w-16 h-4 rounded bg-cream-200 mb-2" />
        <div className="w-12 h-5 rounded-full bg-cream-200" />
      </div>
    </div>
  );
}


