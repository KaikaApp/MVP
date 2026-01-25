"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AtelierItem } from "@/lib/atelier/types";
import { RARITY_COLORS, ITEM_TYPE_LABELS } from "@/lib/atelier/types";

interface UnlockAnimationProps {
  item: AtelierItem | null;
  isVisible: boolean;
  onComplete?: () => void;
}

export function UnlockAnimation({
  item,
  isVisible,
  onComplete,
}: UnlockAnimationProps) {
  const [stage, setStage] = useState<"intro" | "reveal" | "done">("intro");
  
  useEffect(() => {
    if (isVisible && item) {
      setStage("intro");
      
      const timer1 = setTimeout(() => setStage("reveal"), 800);
      const timer2 = setTimeout(() => {
        setStage("done");
        onComplete?.();
      }, 3000);
      
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [isVisible, item, onComplete]);
  
  if (!item) return null;
  
  const colors = RARITY_COLORS[item.rarity];
  const typeInfo = ITEM_TYPE_LABELS[item.type];
  const totemColor = item.metadata?.color as string || "#b38b94";
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
        >
          {/* Fond */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-gradient-to-b from-black/80 to-black/60 backdrop-blur-md"
          />
          
          {/* Rayons de lumière */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.3, scale: 2 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute w-96 h-96"
            style={{
              background: `conic-gradient(from 0deg, transparent 0%, ${totemColor}40 10%, transparent 20%)`,
            }}
          />
          
          {/* Particules */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {stage !== "intro" && [...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  opacity: 0,
                  scale: 0,
                  x: "50vw",
                  y: "50vh",
                }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0],
                  x: `${Math.random() * 100}vw`,
                  y: `${Math.random() * 100}vh`,
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.1,
                  ease: "easeOut",
                }}
              >
                <Star
                  className={cn(
                    "w-4 h-4",
                    i % 2 === 0 ? "text-amber-400" : "text-kaika-lavender-400"
                  )}
                  fill="currentColor"
                />
              </motion.div>
            ))}
          </div>
          
          {/* Contenu principal */}
          <div className="relative z-10 flex flex-col items-center">
            {/* Phase intro : texte */}
            <AnimatePresence mode="wait">
              {stage === "intro" && (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="text-center"
                >
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                  >
                    <Star className="w-12 h-12 text-amber-400 mx-auto mb-4 fill-amber-400" />
                  </motion.div>
                  <p className="text-xl text-white font-medium">
                    Vous avez débloqué...
                  </p>
                </motion.div>
              )}
              
              {/* Phase reveal : item */}
              {stage === "reveal" && (
                <motion.div
                  key="reveal"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", damping: 15 }}
                  className="text-center"
                >
                  {/* Icône avec glow */}
                  <motion.div
                    initial={{ rotate: -10 }}
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 0.5, repeat: 2 }}
                    className="relative mb-6"
                  >
                    {/* Glow */}
                    <motion.div
                      animate={{
                        opacity: [0.4, 0.8, 0.4],
                        scale: [1, 1.2, 1],
                      }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className={cn(
                        "absolute inset-0 rounded-3xl blur-2xl",
                        item.rarity === "legendary" && "bg-amber-400/60",
                        item.rarity === "epic" && "bg-purple-400/60",
                        item.rarity === "rare" && "bg-blue-400/60",
                        item.rarity === "common" && "bg-slate-300/60"
                      )}
                    />
                    
                    {/* Conteneur icône */}
                    <div
                      className={cn(
                        "relative w-40 h-40 rounded-3xl",
                        "bg-gradient-to-br",
                        colors.gradient,
                        "border-4",
                        colors.border,
                        "flex items-center justify-center",
                        "shadow-2xl"
                      )}
                    >
                      {item.icon_svg ? (
                        <div
                          className="w-24 h-24"
                          style={{ color: item.type === "totem" ? totemColor : undefined }}
                          dangerouslySetInnerHTML={{ __html: item.icon_svg }}
                        />
                      ) : (
                        <span className="text-6xl">{typeInfo.emoji}</span>
                      )}
                    </div>
                  </motion.div>
                  
                  {/* Nom et rareté */}
                  <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-3xl font-serif font-bold text-white mb-3"
                  >
                    {item.name}
                  </motion.h2>
                  
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-center justify-center gap-3"
                  >
                    <span className={cn(
                      "px-4 py-2 rounded-full font-bold text-lg",
                      colors.badge
                    )}>
                      {item.rarity === "legendary" && "✨ "}
                      {item.rarity.charAt(0).toUpperCase() + item.rarity.slice(1)}
                    </span>
                    <span className="text-white/70">
                      {typeInfo.emoji} {typeInfo.label}
                    </span>
                  </motion.div>
                  
                  {/* Description courte */}
                  {item.description && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.7 }}
                      className="mt-4 text-white/80 max-w-sm mx-auto"
                    >
                      {item.description}
                    </motion.p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Bouton pour fermer */}
            {stage === "reveal" && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                onClick={onComplete}
                className={cn(
                  "mt-8 px-8 py-3 rounded-xl",
                  "bg-white text-text-primary font-medium",
                  "hover:bg-cream-50 transition-colors",
                  "shadow-lg"
                )}
              >
                Continuer
              </motion.button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Version simplifiée pour notifications
export function UnlockNotification({
  item,
  isVisible,
  onClose,
}: {
  item: AtelierItem | null;
  isVisible: boolean;
  onClose?: () => void;
}) {
  if (!item) return null;
  
  const colors = RARITY_COLORS[item.rarity];
  const typeInfo = ITEM_TYPE_LABELS[item.type];
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -50, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: -50, x: "-50%" }}
          className="fixed top-4 left-1/2 z-[100]"
        >
          <div
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-2xl",
              "bg-white shadow-premium border-2",
              colors.border
            )}
          >
            <div
              className={cn(
                "w-10 h-10 rounded-xl",
                "bg-gradient-to-br",
                colors.gradient,
                "flex items-center justify-center"
              )}
            >
              {item.icon_svg ? (
                <div
                  className="w-6 h-6"
                  dangerouslySetInnerHTML={{ __html: item.icon_svg }}
                />
              ) : (
                <span>{typeInfo.emoji}</span>
              )}
            </div>
            
            <div>
              <p className="text-sm font-medium text-text-primary">
                Nouveau : {item.name}
              </p>
              <p className="text-xs text-text-muted">
                Ajouté à votre collection
              </p>
            </div>
            
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            
            {onClose && (
              <button
                onClick={onClose}
                className="ml-2 p-1 rounded-full hover:bg-cream-100 transition-colors"
              >
                ×
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


