"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useCompliceData } from "@/lib/stores/complice";
import { Button } from "@/components/m3/ui/button";
import { MorphShape, ShapeBadge, spatialDefault, effectsDefault } from "@/components/m3";
import { cn } from "@/lib/utils";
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

  // Couleur du point de présence (rôles M3)
  const presenceColor = hasWrittenToday
    ? "bg-m3-success"
    : daysSinceLastWrite && daysSinceLastWrite > 7
    ? "bg-m3-outline"
    : "bg-m3-tertiary";

  const presenceFill = hasWrittenToday
    ? "fill-m3-success-container"
    : daysSinceLastWrite && daysSinceLastWrite > 7
    ? "fill-m3-surface-container-highest"
    : "fill-m3-tertiary-container";

  if (compact) {
    return (
      <div className={cn("flex h-10 items-center gap-2 rounded-full bg-m3-surface-container-high px-3", className)}>
        {/* Point de présence compact */}
        <span className="relative flex h-3 w-3" aria-hidden="true">
          {hasWrittenToday && (
            <motion.span
              className={cn("absolute inset-0 rounded-full", presenceColor)}
              animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
            />
          )}
          <span className={cn("relative h-3 w-3 rounded-full", presenceColor)} />
        </span>
        <span className="type-label-m text-m3-on-surface-variant">
          {hasWrittenToday ? "Présent·e" : "En attente"}
        </span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ y: spatialDefault, opacity: effectsDefault }}
      className={cn("flex items-center gap-4 rounded-[24px] bg-m3-surface-container-low p-4 sm:px-5", className)}
    >
      {/* Présence : forme tonale qui respire doucement */}
      <div className="relative h-12 w-12 shrink-0" aria-hidden="true">
        <MorphShape
          cycle={hasWrittenToday ? ["cookie9", "circle"] : ["circle", "cookie6"]}
          interval={hasWrittenToday ? 2600 : 5200}
          spin={hasWrittenToday ? 20 : 8}
          className="absolute inset-0 h-full w-full"
          pathClassName={presenceFill}
        />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className={cn("h-4 w-4 rounded-full", presenceColor)} />
        </span>
      </div>

      {/* Message */}
      <div className="min-w-0 flex-1">
        <motion.p
          key={message}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={effectsDefault}
          className="type-body-l text-m3-on-surface"
          aria-live="polite"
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
      transition={{ y: spatialDefault, opacity: effectsDefault }}
      role="status"
      className="relative overflow-hidden rounded-[28px] bg-m3-secondary-container p-5 text-m3-on-secondary-container elev-1 sm:p-6"
    >
      <div className="relative flex items-start gap-4">
        {/* Icône */}
        <motion.div initial="rest" animate="rest" whileHover="hover">
          <ShapeBadge shape="cookie9" tone="primary" className="h-12 w-12">
            <span className="text-xl" aria-hidden="true">💜</span>
          </ShapeBadge>
        </motion.div>

        {/* Contenu */}
        <div className="min-w-0 flex-1">
          <p className="mb-1 type-title-m">
            Ton complice aurait besoin d&apos;une oreille bienveillante
          </p>
          <p className="mb-4 type-body-m opacity-80">
            Prends un moment pour toi aussi, si tu le souhaites.
          </p>
          <Button onClick={onAcknowledge} className="h-12">
            <Check aria-hidden="true" />
            J&apos;ai vu
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
