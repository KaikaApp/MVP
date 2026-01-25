"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, Heart, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { KaidexCollectionItem } from "@/lib/kaidex/types";
import { RARITY_COLORS } from "@/lib/kaidex/types";
import { RarityBadge } from "./RarityBadge";

interface AnimalCardProps {
  item: KaidexCollectionItem;
  onClick?: () => void;
  onFavorite?: () => void;
  index?: number;
  showHint?: boolean;
  hint?: string;
}

export function AnimalCard({
  item,
  onClick,
  onFavorite,
  index = 0,
  showHint = false,
  hint,
}: AnimalCardProps) {
  const { animal, isDiscovered, isFavorite, timesAssociated } = item;
  const [isHovered, setIsHovered] = useState(false);
  const colors = RARITY_COLORS[animal.rarity];

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavorite?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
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
        isDiscovered ? "shadow-soft hover:shadow-premium" : "shadow-sm"
      )}
    >
      {/* Fond avec gradient selon rareté */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br",
          isDiscovered ? colors.gradient : "from-gray-100 to-gray-200",
          "transition-all duration-300"
        )}
      />

      {/* Bordure */}
      <div
        className={cn(
          "absolute inset-0 border rounded-2xl",
          isDiscovered ? colors.border : "border-gray-200",
          isHovered && isDiscovered && "border-opacity-100",
          "transition-all duration-300"
        )}
      />

      {/* Glow effect pour les animaux découverts */}
      {isDiscovered && animal.rarity !== "common" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 0.6 : 0.3 }}
          className={cn(
            "absolute inset-0 rounded-2xl",
            colors.glow,
            "blur-xl -z-10"
          )}
        />
      )}

      {/* Contenu */}
      <div className="relative p-4 flex flex-col items-center">
        {/* Badge favori */}
        {isDiscovered && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 }}
            onClick={handleFavoriteClick}
            className={cn(
              "absolute top-3 right-3 p-1.5 rounded-full",
              "transition-all duration-200 z-10",
              isFavorite
                ? "bg-rose-100 text-rose-500"
                : "bg-white/50 text-text-muted hover:bg-white/80 hover:text-rose-400"
            )}
          >
            <Heart
              className={cn("w-4 h-4", isFavorite && "fill-current")}
            />
          </motion.button>
        )}

        {/* Illustration */}
        <div
          className={cn(
            "relative w-24 h-24 mb-3",
            "flex items-center justify-center",
            "transition-all duration-300"
          )}
        >
          {isDiscovered ? (
            // Animal découvert
            <>
              {animal.illustration_url ? (
                <img
                  src={animal.illustration_url}
                  alt={animal.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                // Placeholder avec emoji/icône
                <AnimalPlaceholder
                  name={animal.name}
                  rarity={animal.rarity}
                />
              )}
              
              {/* Effet de particules pour legendary */}
              {animal.rarity === "legendary" && isHovered && (
                <SparkleEffect />
              )}
            </>
          ) : (
            // Animal non découvert - silhouette
            <div className="relative w-full h-full">
              {animal.silhouette_url ? (
                <img
                  src={animal.silhouette_url}
                  alt="???"
                  className="w-full h-full object-contain opacity-30 blur-[2px]"
                />
              ) : (
                <div
                  className={cn(
                    "w-full h-full rounded-full",
                    "bg-gradient-to-br from-gray-300 to-gray-400",
                    "flex items-center justify-center",
                    "opacity-40"
                  )}
                >
                  <Lock className="w-8 h-8 text-gray-500" />
                </div>
              )}
              
              {/* Overlay cadenas */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="p-2 rounded-full bg-gray-200/80">
                  <Lock className="w-5 h-5 text-gray-500" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Nom */}
        <h3
          className={cn(
            "font-serif text-center mb-1",
            isDiscovered
              ? "text-text-primary text-lg"
              : "text-gray-400 text-base"
          )}
        >
          {isDiscovered ? animal.name : "???"}
        </h3>

        {/* Badge rareté */}
        {isDiscovered && (
          <RarityBadge rarity={animal.rarity} size="sm" />
        )}

        {/* Indice pour animaux non découverts */}
        {!isDiscovered && showHint && hint && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            className="text-xs text-gray-400 text-center mt-2 line-clamp-2"
          >
            {hint}
          </motion.p>
        )}

        {/* Compteur d'associations */}
        {isDiscovered && timesAssociated && timesAssociated > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            className="mt-2 text-xs text-text-muted"
          >
            Associé {timesAssociated} fois
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

// Placeholder avec initiale de l'animal
function AnimalPlaceholder({
  name,
  rarity,
}: {
  name: string;
  rarity: string;
}) {
  const colors = RARITY_COLORS[rarity as keyof typeof RARITY_COLORS];
  
  return (
    <div
      className={cn(
        "w-full h-full rounded-2xl",
        "bg-gradient-to-br from-white/80 to-white/40",
        "flex items-center justify-center",
        "border",
        colors.border
      )}
    >
      <span className={cn("text-4xl font-serif", colors.text)}>
        {name.charAt(0)}
      </span>
    </div>
  );
}

// Effet de particules scintillantes
function SparkleEffect() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          initial={{
            opacity: 0,
            scale: 0,
            x: Math.random() * 80 - 40,
            y: Math.random() * 80 - 40,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
            x: Math.random() * 80 - 40,
            y: Math.random() * 80 - 40,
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

// Skeleton pour le chargement
export function AnimalCardSkeleton() {
  return (
    <div className="rounded-2xl bg-cream-100 overflow-hidden">
      <div className="p-4 flex flex-col items-center">
        <div className="w-24 h-24 rounded-full bg-cream-200 shimmer mb-3" />
        <div className="w-20 h-5 rounded bg-cream-200 shimmer mb-2" />
        <div className="w-16 h-4 rounded-full bg-cream-200 shimmer" />
      </div>
    </div>
  );
}




