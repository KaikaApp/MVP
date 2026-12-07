"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { HeartHandshake, Loader2, Check } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { ShapeBadge, M3_ROOT_ID, spatialFast, spatialDefault, effectsDefault } from "@/components/m3";
import { cn } from "@/lib/utils";
import { useCompliceStore } from "@/lib/stores/complice";
import { COMPLICE_MESSAGES } from "@/lib/complice/utils";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";

interface SOSButtonProps {
  className?: string;
}

export function SOSButton({ className = "" }: SOSButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const canSendSOS = useCompliceStore((state) => state.canSendSOS);

  return (
    <>
      {/* Bouton SOS discret */}
      <motion.button
        type="button"
        onClick={() => setIsOpen(true)}
        disabled={!canSendSOS}
        aria-label="Besoin d'une oreille ? Envoyer un signal à ton complice"
        className={cn(
          "m3-btn state-layer flex h-12 items-center gap-2 rounded-full border border-m3-outline-variant bg-m3-surface-container-low px-5 type-label-l text-m3-on-surface-variant hover:text-m3-secondary disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
      >
        <HeartHandshake className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">Besoin d&apos;une oreille ?</span>
      </motion.button>

      <SOSConfirmDialog open={isOpen} onClose={() => setIsOpen(false)} />

      {/* Message si cooldown actif */}
      {!canSendSOS && (
        <p className="mt-2 text-center type-body-s text-m3-on-surface-variant">
          {COMPLICE_MESSAGES.sosCooldown}
        </p>
      )}
    </>
  );
}

/**
 * Confirmation d'envoi d'un signal SOS, partagée par le bouton principal
 * et le bouton inline de la page d'écriture.
 */
function SOSConfirmDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const sendSOS = useCompliceStore((state) => state.sendSOS);

  const close = () => {
    if (isSending || sent) return;
    onClose();
  };

  useEscapeKey(open, close);

  const handleSend = async () => {
    setIsSending(true);
    const success = await sendSOS();
    setIsSending(false);
    
    if (success) {
      setSent(true);
      setTimeout(() => {
        onClose();
        setSent(false);
      }, 2000);
    }
  };

  // Portail vers la racine M3 : la fenêtre ne dépend pas des parents animés (transform)
  const container = typeof document !== "undefined" ? document.getElementById(M3_ROOT_ID) : null;

  const dialog = (
    <>
      {/* Modal de confirmation */}
      <AnimatePresence>
        {open && (
          <>
            {/* Overlay */}
            <motion.div
              key="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={effectsDefault}
              onClick={close}
              className="fixed inset-0 z-50 bg-black/40"
              aria-hidden="true"
            />

            {/* Modal (centrée par un conteneur flex : framer-motion pilote transform) */}
            <div key="dialog" className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="complice-sos-title"
                initial={{ opacity: 0, scale: 0.92, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 16 }}
                transition={{ scale: spatialFast, y: spatialFast, opacity: effectsDefault }}
                className="pointer-events-auto w-full max-w-sm overflow-hidden rounded-[28px] bg-m3-surface-container-high text-m3-on-surface elev-3"
              >
                <div className="p-6">
                  <AnimatePresence mode="wait">
                    {sent ? (
                      <motion.div
                        key="sent"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={effectsDefault}
                        className="py-6 text-center"
                        role="status"
                      >
                        <motion.div
                          initial={{ scale: 0, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={spatialDefault}
                          className="mx-auto mb-4 w-fit"
                        >
                          <ShapeBadge shape="cookie9" tone="success" className="h-16 w-16">
                            <Check className="h-8 w-8" aria-hidden="true" />
                          </ShapeBadge>
                        </motion.div>
                        <p id="complice-sos-title" className="type-title-m text-m3-on-surface">
                          {COMPLICE_MESSAGES.sosSent}
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="confirm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={effectsDefault}
                      >
                        {/* Header */}
                        <div className="mb-6 text-center">
                          <ShapeBadge shape="clover4" tone="secondary" className="mx-auto mb-4 h-14 w-14">
                            <HeartHandshake className="h-7 w-7" aria-hidden="true" />
                          </ShapeBadge>
                          <h2 id="complice-sos-title" className="mb-2 type-headline-s text-m3-on-surface">
                            Envoyer un signal ?
                          </h2>
                          <p className="type-body-m text-m3-on-surface-variant">
                            Ton complice recevra un message doux, sans détail.
                            <br />
                            <span className="opacity-80">Aucune justification nécessaire.</span>
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3">
                          <Button
                            variant="outline"
                            className="h-12 flex-1"
                            onClick={close}
                            disabled={isSending}
                          >
                            Annuler
                          </Button>
                          <Button className="h-12 flex-1" onClick={handleSend} disabled={isSending}>
                            {isSending ? (
                              <>
                                <Loader2 className="animate-spin" aria-hidden="true" />
                                <span>Envoi...</span>
                              </>
                            ) : (
                              <span>Envoyer</span>
                            )}
                          </Button>
                        </div>

                        {/* Info cooldown */}
                        <p className="mt-4 text-center type-body-s text-m3-on-surface-variant">
                          Jusqu&apos;à 3 signaux par 24 heures. Ton complice reçoit une notification.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );

  return container ? createPortal(dialog, container) : dialog;
}

// Version inline pour la page d'écriture
export function SOSInlineButton() {
  const [showTooltip, setShowTooltip] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const canSendSOS = useCompliceStore((state) => state.canSendSOS);

  return (
    <>
      {/* Bouton masqué pendant le délai entre deux signaux ; la fenêtre reste
          montée pour afficher « envoyé » puis jouer son animation de sortie */}
      {canSendSOS && (
        <div className="relative">
          <motion.button
            type="button"
            onClick={() => {
              setShowTooltip(false);
              setIsOpen(true);
            }}
            onHoverStart={() => setShowTooltip(true)}
            onHoverEnd={() => setShowTooltip(false)}
            onFocus={() => setShowTooltip(true)}
            onBlur={() => setShowTooltip(false)}
            aria-label="Besoin d'une oreille ?"
            whileTap={{ scale: 0.9 }}
            transition={spatialFast}
            className="state-layer flex h-12 w-12 items-center justify-center rounded-full bg-m3-surface-container-high text-m3-on-surface-variant transition-[border-radius] duration-300 hover:rounded-[16px] hover:text-m3-secondary"
          >
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
          </motion.button>

          {/* Infobulle M3 « plain » (centrée par flex : framer pilote transform) */}
          <AnimatePresence>
            {showTooltip && (
              <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 flex w-0 justify-center">
                <motion.div
                  role="tooltip"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  transition={{ y: spatialFast, opacity: effectsDefault }}
                  className="whitespace-nowrap rounded-[8px] bg-m3-inverse-surface px-3 py-1.5 type-body-s text-m3-inverse-on-surface"
                >
                  Besoin d&apos;une oreille ?
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}

      <SOSConfirmDialog open={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
