"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DiscoveryResult } from "@/lib/kaidex/types";
import { RARITY_COLORS } from "@/lib/kaidex/types";
import { RarityBadge } from "./RarityBadge";
import { KaidexCreatureIllustration } from "./KaidexCreatureIllustration";
import { kaidexSlugFromAnimalName } from "@/lib/kaidex/kaidex-slug-from-name";

interface DiscoveryAnimationProps {
  discoveries: DiscoveryResult[];
  onComplete: () => void;
  onViewAnimal?: (animalId: string) => void;
}

export function DiscoveryAnimation({
  discoveries,
  onComplete,
  onViewAnimal,
}: DiscoveryAnimationProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const currentDiscovery = discoveries[currentIndex];
  const isLast = currentIndex === discoveries.length - 1;

  useEffect(() => {
    if (!isVisible && currentIndex < discoveries.length - 1) {
      const timer = setTimeout(() => {
        setCurrentIndex(currentIndex + 1);
        setIsVisible(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isVisible, currentIndex, discoveries.length]);

  const handleNext = () => {
    if (isLast) {
      onComplete();
    } else {
      setIsVisible(false);
    }
  };

  const handleView = () => {
    onViewAnimal?.(currentDiscovery.animal_id);
    handleNext();
  };

  if (!currentDiscovery) return null;

  const colors = RARITY_COLORS[currentDiscovery.animal_rarity];
  const creatureSlug =
    kaidexSlugFromAnimalName(currentDiscovery.animal_name) ?? "lapin";

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Backdrop avec effet étoilé */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md"
          >
            {/* Particules de fond */}
            <ParticleField rarity={currentDiscovery.animal_rarity} />

            {/* Carte de découverte */}
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 10 }}
              transition={{
                type: "spring",
                damping: 20,
                stiffness: 300,
              }}
              className={cn(
                "relative w-80 rounded-3xl overflow-hidden",
                "bg-gradient-to-br",
                colors.gradient,
                "shadow-2xl"
              )}
            >
              {/* Effet de brillance */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                transition={{
                  duration: 1.5,
                  delay: 0.5,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
              />

              {/* Badge "Nouveau" */}
              <motion.div
                initial={{ scale: 0, y: -20 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="absolute top-4 right-4"
              >
                <span className="px-3 py-1 rounded-full bg-white/90 text-dusty text-sm font-medium shadow-lg">
                  Nouveau !
                </span>
              </motion.div>

              {/* Bouton fermer */}
              <button
                onClick={handleNext}
                className="absolute top-4 left-4 p-2 rounded-full bg-white/50 hover:bg-white/80 transition-colors"
              >
                <X className="w-4 h-4 text-text-secondary" />
              </button>

              {/* Contenu */}
              <div className="px-8 py-12 text-center">
                {/* Icône animée */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    type: "spring",
                    delay: 0.2,
                    damping: 15,
                  }}
                  className="relative mx-auto w-32 h-32 mb-6"
                >
                  {/* Cercles animés */}
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{
                        scale: [0.8, 1.2 + i * 0.2, 0.8],
                        opacity: [0, 0.5, 0],
                      }}
                      transition={{
                        duration: 2,
                        delay: i * 0.3,
                        repeat: Infinity,
                      }}
                      className={cn(
                        "absolute inset-0 rounded-full border-2",
                        colors.border
                      )}
                    />
                  ))}

                  <div
                    className={cn(
                      "relative w-full h-full rounded-full",
                      "bg-white/80 backdrop-blur-sm",
                      "flex items-center justify-center",
                      "border-2",
                      colors.border
                    )}
                  >
                    <KaidexCreatureIllustration
                      slug={creatureSlug}
                      className="w-[5.5rem] h-[5.5rem]"
                      showStars={currentDiscovery.animal_rarity !== "common"}
                    />
                  </div>
                </motion.div>

                {/* Texte */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <p className="text-text-muted text-sm mb-2">
                    Vous avez découvert
                  </p>
                  <h2 className="font-serif text-3xl text-text-primary mb-4">
                    {currentDiscovery.animal_name}
                  </h2>
                  <RarityBadge
                    rarity={currentDiscovery.animal_rarity}
                    size="lg"
                  />
                </motion.div>

                {/* Message selon rareté */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="mt-6 text-sm text-text-secondary"
                >
                  {getRarityMessage(currentDiscovery.animal_rarity)}
                </motion.p>

                {/* Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="mt-8 flex flex-col gap-3"
                >
                  <button
                    onClick={handleView}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    <Star className="w-4 h-4" />
                    Découvrir sa symbolique
                  </button>
                  <button
                    onClick={handleNext}
                    className="btn-ghost text-text-muted"
                  >
                    {isLast ? "Fermer" : "Suivant"}
                  </button>
                </motion.div>

                {/* Indicateur de progression */}
                {discoveries.length > 1 && (
                  <div className="mt-6 flex justify-center gap-1.5">
                    {discoveries.map((_, i) => (
                      <div
                        key={i}
                        className={cn(
                          "w-2 h-2 rounded-full transition-all",
                          i === currentIndex
                            ? "bg-dusty w-4"
                            : i < currentIndex
                            ? "bg-dusty/50"
                            : "bg-dusty/20"
                        )}
                      />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Messages selon la rareté
function getRarityMessage(rarity: string): string {
  switch (rarity) {
    case "legendary":
      return "Une créature légendaire ! Vous êtes exceptionnelle.";
    case "epic":
      return "Un animal épique rejoint votre collection !";
    case "rare":
      return "Une belle découverte, cet animal est rare !";
    default:
      return "Chaque animal a une histoire à raconter...";
  }
}

// Effet de particules
function ParticleField({ rarity }: { rarity: string }) {
  const particleCount = rarity === "legendary" ? 30 : rarity === "epic" ? 20 : 10;
  const colors = RARITY_COLORS[rarity as keyof typeof RARITY_COLORS];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(particleCount)].map((_, i) => (
        <motion.div
          key={i}
          initial={{
            x: "50vw",
            y: "50vh",
            opacity: 0,
            scale: 0,
          }}
          animate={{
            x: `${Math.random() * 100}vw`,
            y: `${Math.random() * 100}vh`,
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            delay: Math.random() * 0.5,
            repeat: Infinity,
            repeatDelay: Math.random() * 2,
          }}
          className={cn(
            "absolute w-2 h-2 rounded-full",
            rarity === "legendary"
              ? "bg-amber-400"
              : rarity === "epic"
              ? "bg-purple-400"
              : rarity === "rare"
              ? "bg-blue-400"
              : "bg-gray-400"
          )}
        />
      ))}
    </div>
  );
}

// Toast de découverte (version compacte)
export function DiscoveryToast({
  discovery,
  onClose,
  onView,
}: {
  discovery: DiscoveryResult;
  onClose: () => void;
  onView?: () => void;
}) {
  const colors = RARITY_COLORS[discovery.animal_rarity];
  const toastSlug = kaidexSlugFromAnimalName(discovery.animal_name) ?? "lapin";

  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 50, scale: 0.9 }}
      className={cn(
        "fixed bottom-4 right-4 z-50",
        "flex items-center gap-4 p-4 pr-6 rounded-2xl",
        "bg-white shadow-premium border",
        colors.border
      )}
    >
      <div
        className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden",
          "bg-gradient-to-br",
          colors.gradient
        )}
      >
        <KaidexCreatureIllustration
          slug={toastSlug}
          className="w-11 h-11"
          showStars={discovery.animal_rarity !== "common"}
        />
      </div>

      <div className="flex-1">
        <p className="text-sm text-text-muted">Nouvel animal découvert !</p>
        <p className="font-serif text-lg text-text-primary">
          {discovery.animal_name}
        </p>
      </div>

      {onView && (
        <button
          onClick={onView}
          className="text-sm text-dusty hover:text-dusty-dark font-medium transition-colors"
        >
          Voir
        </button>
      )}

      <button
        onClick={onClose}
        className="p-1 rounded-full hover:bg-cream-100 transition-colors"
      >
        <X className="w-4 h-4 text-text-muted" />
      </button>
    </motion.div>
  );
}




