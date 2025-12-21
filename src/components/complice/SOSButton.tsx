"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HeartHandshake, Loader2, Check, X } from "lucide-react";
import { useCompliceStore } from "@/lib/stores/complice";
import { COMPLICE_MESSAGES } from "@/lib/complice/utils";

interface SOSButtonProps {
  className?: string;
}

export function SOSButton({ className = "" }: SOSButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  
  const canSendSOS = useCompliceStore((state) => state.canSendSOS);
  const sendSOS = useCompliceStore((state) => state.sendSOS);

  const handleSend = async () => {
    setIsSending(true);
    const success = await sendSOS();
    setIsSending(false);
    
    if (success) {
      setSent(true);
      setTimeout(() => {
        setIsOpen(false);
        setSent(false);
      }, 2000);
    }
  };

  return (
    <>
      {/* Bouton SOS discret */}
      <motion.button
        onClick={() => setIsOpen(true)}
        disabled={!canSendSOS}
        whileHover={canSendSOS ? { scale: 1.05 } : {}}
        whileTap={canSendSOS ? { scale: 0.95 } : {}}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/60 backdrop-blur-sm border border-lilas-200/50 text-sm text-text-muted hover:text-dusty hover:border-dusty/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      >
        <HeartHandshake className="w-4 h-4" />
        <span className="hidden sm:inline">Besoin d&apos;une oreille ?</span>
      </motion.button>

      {/* Modal de confirmation */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSending && !sent && setIsOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 mx-auto max-w-sm bg-white rounded-3xl shadow-premium z-50 overflow-hidden"
            >
              <div className="p-6">
                <AnimatePresence mode="wait">
                  {sent ? (
                    <motion.div
                      key="sent"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-6"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", bounce: 0.5 }}
                        className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center"
                      >
                        <Check className="w-8 h-8 text-emerald-500" />
                      </motion.div>
                      <p className="text-text-primary font-medium">
                        {COMPLICE_MESSAGES.sosSent}
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="confirm"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      {/* Header */}
                      <div className="text-center mb-6">
                        <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-br from-lilas-100 to-dusty/20 flex items-center justify-center">
                          <HeartHandshake className="w-7 h-7 text-dusty" />
                        </div>
                        <h3 className="text-lg font-display text-text-primary mb-2">
                          Envoyer un signal ?
                        </h3>
                        <p className="text-sm text-text-muted leading-relaxed">
                          Ton complice recevra un message doux, sans détail.
                          <br />
                          <span className="text-text-light">Aucune justification nécessaire.</span>
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3">
                        <button
                          onClick={() => setIsOpen(false)}
                          disabled={isSending}
                          className="flex-1 px-4 py-3 rounded-full border border-cream-300 text-text-secondary text-sm font-medium hover:bg-cream-100 transition-colors disabled:opacity-50"
                        >
                          Annuler
                        </button>
                        <button
                          onClick={handleSend}
                          disabled={isSending}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-dusty to-plum-400 text-white text-sm font-medium shadow-rose disabled:opacity-70"
                        >
                          {isSending ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Envoi...</span>
                            </>
                          ) : (
                            <span>Envoyer</span>
                          )}
                        </button>
                      </div>

                      {/* Info cooldown */}
                      <p className="mt-4 text-center text-xs text-text-light">
                        Tu pourras envoyer un nouveau signal dans 7 jours
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Message si cooldown actif */}
      {!canSendSOS && (
        <p className="text-xs text-text-light text-center mt-2">
          {COMPLICE_MESSAGES.sosCooldown}
        </p>
      )}
    </>
  );
}

// Version inline pour la page d'écriture
export function SOSInlineButton() {
  const [showTooltip, setShowTooltip] = useState(false);
  const canSendSOS = useCompliceStore((state) => state.canSendSOS);

  if (!canSendSOS) return null;

  return (
    <div className="relative">
      <motion.button
        onHoverStart={() => setShowTooltip(true)}
        onHoverEnd={() => setShowTooltip(false)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="w-10 h-10 rounded-full bg-white/60 backdrop-blur-sm border border-lilas-200/50 flex items-center justify-center text-text-muted hover:text-dusty hover:border-dusty/30 transition-all"
      >
        <HeartHandshake className="w-5 h-5" />
      </motion.button>

      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg bg-text-primary text-white text-xs whitespace-nowrap"
          >
            Besoin d&apos;une oreille ?
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-text-primary" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

