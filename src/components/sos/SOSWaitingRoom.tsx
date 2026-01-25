"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Clock, Heart } from "lucide-react";
import { SOS_CONFIG, SOS_MESSAGES, formatDuration } from "@/lib/sos/types";

interface SOSWaitingRoomProps {
  onCancel: () => void;
  isLoading?: boolean;
}

export function SOSWaitingRoom({ onCancel, isLoading }: SOSWaitingRoomProps) {
  const [waitingTime, setWaitingTime] = useState(0);
  const [showTip, setShowTip] = useState(0);

  const tips = [
    "Prends une grande respiration...",
    "Tu n'es pas seul·e dans ce que tu traverses.",
    "Parfois, il faut juste du temps pour trouver les mots.",
    "Être ici est déjà un acte de courage.",
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setWaitingTime((t) => t + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const tipTimer = setInterval(() => {
      setShowTip((t) => (t + 1) % tips.length);
    }, 8000);

    return () => clearInterval(tipTimer);
  }, [tips.length]);

  const maxWaitingSeconds = SOS_CONFIG.MAX_WAITING_TIME / 1000;
  const progress = Math.min((waitingTime / maxWaitingSeconds) * 100, 100);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4"
    >
      {/* Animation de recherche */}
      <div className="relative mb-10">
        {/* Cercles pulsants */}
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-lilas-200/30 to-dusty/20"
          animate={{
            scale: [1, 1.8, 1.8],
            opacity: [0.6, 0, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeOut",
          }}
          style={{ width: 120, height: 120, left: -10, top: -10 }}
        />
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-lilas-200/30 to-dusty/20"
          animate={{
            scale: [1, 1.8, 1.8],
            opacity: [0.6, 0, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeOut",
            delay: 0.5,
          }}
          style={{ width: 120, height: 120, left: -10, top: -10 }}
        />
        
        {/* Cercle principal */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 rounded-full bg-gradient-to-br from-lilas-100 to-dusty/30 flex items-center justify-center"
        >
          <Search className="w-10 h-10 text-dusty" />
        </motion.div>
      </div>

      {/* Titre */}
      <h2 className="text-2xl font-display text-text-primary mb-3">
        {SOS_MESSAGES.ui.waitingTitle}
      </h2>

      <p className="text-text-muted mb-8 max-w-xs">
        {SOS_MESSAGES.ui.waitingMessage}
      </p>

      {/* Timer */}
      <div className="flex items-center gap-2 text-sm text-text-light mb-6">
        <Clock className="w-4 h-4" />
        <span>En attente depuis {formatDuration(waitingTime)}</span>
      </div>

      {/* Barre de progression */}
      <div className="w-full max-w-xs mb-8">
        <div className="h-1 bg-cream-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-lilas-300 to-dusty"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <p className="text-xs text-text-light mt-2">
          Temps d&apos;attente max: {Math.round(maxWaitingSeconds / 60)} minutes
        </p>
      </div>

      {/* Tips rotatifs */}
      <div className="h-12 flex items-center justify-center mb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={showTip}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 text-sm text-dusty"
          >
            <Heart className="w-4 h-4" />
            <span className="italic">{tips[showTip]}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bouton annuler */}
      <button
        onClick={onCancel}
        disabled={isLoading}
        className="flex items-center gap-2 px-6 py-3 rounded-full border border-cream-300 text-text-secondary text-sm font-medium hover:bg-cream-100 hover:border-cream-400 transition-all disabled:opacity-50"
      >
        <X className="w-4 h-4" />
        <span>Annuler la recherche</span>
      </button>
    </motion.div>
  );
}




