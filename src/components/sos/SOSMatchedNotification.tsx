"use client";

import { motion } from "framer-motion";
import { Check, Heart } from "lucide-react";

interface SOSMatchedNotificationProps {
  partnerName: string;
}

export function SOSMatchedNotification({ partnerName }: SOSMatchedNotificationProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4"
    >
      {/* Animation de succès */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
        className="relative mb-8"
      >
        {/* Particules */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0, 1, 0],
              scale: [0, 1.5, 2],
              x: Math.cos((i * Math.PI) / 4) * 60,
              y: Math.sin((i * Math.PI) / 4) * 60,
            }}
            transition={{ duration: 1, delay: 0.3 + i * 0.05 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <Heart className="w-4 h-4 text-dusty/60" />
          </motion.div>
        ))}
        
        {/* Cercle principal */}
        <motion.div
          className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Check className="w-12 h-12 text-emerald-500" />
        </motion.div>
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-2xl font-display text-text-primary mb-3"
      >
        Connexion établie !
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-text-muted max-w-xs mb-6"
      >
        Tu es maintenant en contact avec <strong className="text-dusty">{partnerName}</strong>.
        <br />
        Prends ton temps pour t&apos;exprimer.
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="flex items-center gap-2 text-sm text-emerald-600"
      >
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>Préparation de la conversation...</span>
      </motion.div>
    </motion.div>
  );
}




