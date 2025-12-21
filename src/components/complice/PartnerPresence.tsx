"use client";

import { motion } from "framer-motion";
import { useCompliceData } from "@/lib/stores/complice";
import { getPresenceMessage } from "@/lib/complice/utils";

interface PartnerPresenceProps {
  className?: string;
  compact?: boolean;
}

export function PartnerPresence({ className = "", compact = false }: PartnerPresenceProps) {
  const { partnerInfo } = useCompliceData();

  if (!partnerInfo) return null;

  const { hasWrittenToday, daysSinceLastWrite } = partnerInfo;
  const message = getPresenceMessage(hasWrittenToday, daysSinceLastWrite);

  // Couleur du cercle de présence
  const presenceColor = hasWrittenToday
    ? "from-emerald-300 to-emerald-400"
    : daysSinceLastWrite && daysSinceLastWrite > 7
    ? "from-rose-200 to-rose-300"
    : "from-amber-200 to-amber-300";

  const glowColor = hasWrittenToday
    ? "shadow-[0_0_20px_rgba(52,211,153,0.4)]"
    : daysSinceLastWrite && daysSinceLastWrite > 7
    ? "shadow-[0_0_15px_rgba(251,207,232,0.4)]"
    : "shadow-[0_0_15px_rgba(252,211,77,0.4)]";

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {/* Cercle pulsant compact */}
        <div className="relative">
          <motion.div
            className={`w-3 h-3 rounded-full bg-gradient-to-br ${presenceColor}`}
            animate={{
              scale: hasWrittenToday ? [1, 1.2, 1] : 1,
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>
        <span className="text-xs text-text-muted">
          {hasWrittenToday ? "Présent·e" : "En attente"}
        </span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-center gap-4 p-4 rounded-2xl bg-white/60 backdrop-blur-sm border border-cream-200/50 ${className}`}
    >
      {/* Cercle de présence animé */}
      <div className="relative">
        {/* Halo externe */}
        <motion.div
          className={`absolute inset-0 rounded-full bg-gradient-to-br ${presenceColor} opacity-30`}
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.3, 0.1, 0.3],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ filter: "blur(8px)" }}
        />
        
        {/* Cercle principal */}
        <motion.div
          className={`relative w-10 h-10 rounded-full bg-gradient-to-br ${presenceColor} ${glowColor}`}
          animate={{
            scale: hasWrittenToday ? [1, 1.08, 1] : [1, 1.03, 1],
          }}
          transition={{
            duration: hasWrittenToday ? 2 : 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {/* Éclat interne */}
          <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/40 to-transparent" />
        </motion.div>
      </div>

      {/* Message */}
      <div className="flex-1 min-w-0">
        <motion.p
          key={message}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm text-text-secondary leading-relaxed"
        >
          {message}
        </motion.p>
      </div>
    </motion.div>
  );
}

// Version pour la notification SOS
export function SOSReceivedBanner({ onAcknowledge }: { onAcknowledge: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-lilas-100 via-rose-100 to-peach-100 border border-lilas-200/50 p-5"
    >
      {/* Animation de fond subtile */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-lilas-200/20 via-transparent to-rose-200/20"
        animate={{
          x: ["-100%", "100%"],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      <div className="relative flex items-start gap-4">
        {/* Icône */}
        <div className="flex-shrink-0">
          <motion.div
            className="w-12 h-12 rounded-full bg-gradient-to-br from-lilas-300 to-dusty flex items-center justify-center"
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <span className="text-xl">💜</span>
          </motion.div>
        </div>

        {/* Contenu */}
        <div className="flex-1 min-w-0">
          <p className="text-base font-medium text-text-primary mb-1">
            Ton complice aurait besoin d&apos;une oreille bienveillante
          </p>
          <p className="text-sm text-text-muted mb-3">
            Prends un moment pour toi aussi, si tu le souhaites.
          </p>
          <button
            onClick={onAcknowledge}
            className="text-sm font-medium text-dusty hover:text-plum-500 transition-colors"
          >
            J&apos;ai vu ✨
          </button>
        </div>
      </div>
    </motion.div>
  );
}

