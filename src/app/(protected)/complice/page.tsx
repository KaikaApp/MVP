"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { 
  Heart, 
  Plus, 
  Link2, 
  PenLine, 
  CalendarDays, 
  Sparkles,
  Loader2,
  Settings,
  LogOut,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedPage } from "@/components/app/animated-page";
import {
  useCompliceData,
  useCompliceActions,
  useCompliceStore,
} from "@/lib/stores/complice";
import {
  DuoCodeGenerator,
  DuoJoinForm,
  PartnerPresence,
  SOSReceivedBanner,
  CompliceStats,
  SOSButton,
} from "@/components/complice";

type CreateMode = "idle" | "creating" | "joining";

export default function ComplicePage() {
  const router = useRouter();
  const [mode, setMode] = useState<CreateMode>("idle");
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  const { duo, uiState, loading, error, hasUnreadSOS } = useCompliceData();
  const { createDuo, leaveDuo, acknowledgeSOS } = useCompliceActions();
  const sosRequests = useCompliceStore((state) => state.sosRequests);

  // Trouver le SOS non lu le plus récent
  const unreadSOS = sosRequests.find(
    (sos) => !sos.acknowledged_at && sos.sender_id !== duo?.user1_id
  );

  const handleCreate = async () => {
    setMode("creating");
    const code = await createDuo();
    if (code) {
      setGeneratedCode(code);
    } else {
      setMode("idle");
    }
  };

  const handleJoinSuccess = () => {
    setMode("idle");
  };

  const handleLeave = async () => {
    const success = await leaveDuo();
    if (success) {
      setShowLeaveConfirm(false);
    }
  };

  const handleAcknowledgeSOS = () => {
    if (unreadSOS) {
      acknowledgeSOS(unreadSOS.id);
    }
  };

  // État de chargement
  if (loading && uiState === "loading") {
    return (
      <AnimatedPage className="px-4 py-8 sm:px-6 lg:px-8 max-w-2xl mx-auto">
        <div className="flex items-center justify-center min-h-[400px]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <Heart className="w-10 h-10 text-dusty" />
          </motion.div>
        </div>
      </AnimatedPage>
    );
  }

  // État : Pas de duo
  if (uiState === "no_duo") {
    return (
      <AnimatedPage className="px-4 py-8 sm:px-6 lg:px-8 max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.5 }}
            className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-dusty/20 to-lilas-200/40 flex items-center justify-center"
          >
            <Heart className="w-10 h-10 text-dusty" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl font-display text-text-primary mb-3"
          >
            Complice
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-text-muted max-w-md mx-auto"
          >
            Un espace d&apos;écriture à deux, intime et sécurisé.
            <br />
            Écrivez en parallèle, sans jamais lire l&apos;autre.
          </motion.p>
        </div>

        {/* Mode création */}
        <AnimatePresence mode="wait">
          {mode === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <motion.button
                onClick={handleCreate}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full p-6 rounded-2xl bg-gradient-to-r from-dusty to-plum-400 text-white shadow-rose"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                    <Plus className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-lg text-white">Créer un duo</p>
                    <p className="text-sm text-white/80">
                      Génère un code à partager
                    </p>
                  </div>
                </div>
              </motion.button>

              <motion.button
                onClick={() => setMode("joining")}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full p-6 rounded-2xl bg-white border border-cream-200 shadow-soft hover:border-dusty/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-lilas-100 to-lilas-200 flex items-center justify-center">
                    <Link2 className="w-6 h-6 text-lilas-500" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-lg text-text-primary">
                      Rejoindre un duo
                    </p>
                    <p className="text-sm text-text-muted">
                      J&apos;ai reçu un code
                    </p>
                  </div>
                </div>
              </motion.button>
            </motion.div>
          )}

          {mode === "creating" && generatedCode && (
            <motion.div
              key="creating"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <DuoCodeGenerator code={generatedCode} />
              <button
                onClick={() => {
                  setMode("idle");
                  setGeneratedCode(null);
                }}
                className="w-full mt-4 text-sm text-text-muted hover:text-text-secondary transition-colors"
              >
                Annuler et revenir
              </button>
            </motion.div>
          )}

          {mode === "joining" && (
            <motion.div
              key="joining"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <DuoJoinForm
                onSuccess={handleJoinSuccess}
                onCancel={() => setMode("idle")}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Erreur */}
        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 text-center text-sm text-red-500"
          >
            {error}
          </motion.p>
        )}
      </AnimatedPage>
    );
  }

  // État : En attente du partenaire
  if (uiState === "pending" && duo) {
    return (
      <AnimatedPage className="px-4 py-8 sm:px-6 lg:px-8 max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <motion.div
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-lilas-100 to-dusty/30 flex items-center justify-center"
          >
            <Sparkles className="w-10 h-10 text-dusty" />
          </motion.div>
          <h1 className="text-3xl font-display text-text-primary mb-3">
            En attente de ton complice
          </h1>
          <p className="text-text-muted">
            Partage ce code pour créer votre espace
          </p>
        </div>

        <DuoCodeGenerator code={duo.code} />

        <button
          onClick={() => setShowLeaveConfirm(true)}
          className="w-full mt-6 text-sm text-text-muted hover:text-red-400 transition-colors"
        >
          Annuler le duo
        </button>

        {/* Modal de confirmation */}
        <AnimatePresence>
          {showLeaveConfirm && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowLeaveConfirm(false)}
                className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="fixed inset-x-4 top-1/2 -translate-y-1/2 mx-auto max-w-sm bg-white rounded-2xl shadow-premium p-6 z-50"
              >
                <h3 className="text-lg font-display text-text-primary mb-2">
                  Annuler le duo ?
                </h3>
                <p className="text-sm text-text-muted mb-6">
                  Le code sera invalidé et tu devras en créer un nouveau.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowLeaveConfirm(false)}
                    className="flex-1 px-4 py-2.5 rounded-full border border-cream-300 text-text-secondary"
                  >
                    Garder
                  </button>
                  <button
                    onClick={handleLeave}
                    className="flex-1 px-4 py-2.5 rounded-full bg-red-500 text-white"
                  >
                    Annuler
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </AnimatedPage>
    );
  }

  // État : Duo actif
  return (
    <AnimatedPage className="px-4 py-8 sm:px-6 lg:px-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display text-text-primary">
            Complice
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Votre espace d&apos;écriture à deux
          </p>
        </div>
        <button
          onClick={() => router.push("/complice/settings")}
          className="w-10 h-10 rounded-full bg-white/60 border border-cream-200/50 flex items-center justify-center text-text-muted hover:text-text-secondary transition-colors"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Notification SOS */}
      <AnimatePresence>
        {hasUnreadSOS && unreadSOS && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6"
          >
            <SOSReceivedBanner onAcknowledge={handleAcknowledgeSOS} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Présence du partenaire */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <PartnerPresence />
      </motion.div>

      {/* Action principale : Écrire */}
      <motion.button
        onClick={() => router.push("/complice/write")}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full p-6 mb-6 rounded-2xl bg-gradient-to-r from-dusty to-plum-400 text-white shadow-rose"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
            <PenLine className="w-7 h-7" />
          </div>
          <div className="text-left">
            <p className="font-medium text-xl">Écrire</p>
            <p className="text-sm text-white/80">
              Prendre un moment pour toi
            </p>
          </div>
        </div>
      </motion.button>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-6"
      >
        <CompliceStats />
      </motion.div>

      {/* Lien vers récaps */}
      <motion.button
        onClick={() => router.push("/complice/recap")}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full p-5 rounded-2xl bg-white/80 border border-cream-200/50 shadow-soft hover:border-dusty/20 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-100 to-gold-200 flex items-center justify-center">
            <CalendarDays className="w-6 h-6 text-gold-500" />
          </div>
          <div className="text-left flex-1">
            <p className="font-medium text-text-primary">Récapitulatifs</p>
            <p className="text-sm text-text-muted">
              Voir l&apos;historique des semaines
            </p>
          </div>
        </div>
      </motion.button>

      {/* Bouton SOS */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 flex justify-center"
      >
        <SOSButton />
      </motion.div>
    </AnimatedPage>
  );
}

