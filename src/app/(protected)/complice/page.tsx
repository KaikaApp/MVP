"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Heart, Plus, Link2, PenLine, CalendarDays, Settings, AlertCircle } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { Button } from "@/components/m3/ui/button";
import { PageHeader, IconButton, MorphShape, enterUp, spatialDefault, effectsDefault } from "@/components/m3";
import { ActionCard, ConfirmDialog } from "@/components/complice/complice-ui";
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
  const currentUserId = useCompliceStore((state) => state.currentUserId);

  // Trouver le SOS non lu le plus récent (envoyé par le partenaire)
  const unreadSOS = sosRequests.find(
    (sos) => !sos.acknowledged_at && !!currentUserId && sos.sender_id !== currentUserId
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
      <AnimatedPage className="mx-auto max-w-2xl">
        <div className="flex min-h-[400px] items-center justify-center" role="status" aria-label="Chargement de l'espace Complice">
          <div className="relative h-20 w-20 text-m3-on-primary-container">
            <MorphShape
              cycle={["cookie9", "circle"]}
              interval={2400}
              spin={30}
              className="absolute inset-0 h-full w-full"
              pathClassName="fill-m3-primary-container"
            />
            <div className="relative flex h-full w-full items-center justify-center">
              <Heart className="h-8 w-8" aria-hidden="true" />
            </div>
          </div>
        </div>
      </AnimatedPage>
    );
  }

  // État : Pas de duo
  if (uiState === "no_duo") {
    return (
      <AnimatedPage className="mx-auto max-w-2xl">
        {/* En-tête : bloc d'ambiance nocturne */}
        <motion.section
          {...enterUp(0.05)}
          className="relative mb-8 overflow-hidden rounded-[32px] bg-m3-night px-6 py-10 text-center text-m3-on-night elev-2 sm:px-10"
          aria-labelledby="complice-title"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 opacity-20" aria-hidden="true">
            <MorphShape cycle={["cookie12", "circle"]} interval={6000} spin={12} className="h-full w-full" pathClassName="fill-m3-night-variant" />
          </div>
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={spatialDefault}
            className="relative mx-auto mb-6 h-20 w-20 text-m3-on-primary-container"
          >
            <MorphShape cycle={["cookie9", "puffy"]} interval={4200} spin={20} className="absolute inset-0 h-full w-full" pathClassName="fill-m3-primary-container" />
            <div className="relative flex h-full w-full items-center justify-center">
              <Heart className="h-9 w-9" aria-hidden="true" />
            </div>
          </motion.div>
          <h1 id="complice-title" className="relative mb-3 type-display-m">
            Complice
          </h1>
          <p className="relative mx-auto max-w-md type-body-l text-m3-night-variant">
            Un espace d&apos;écriture à deux, intime et sécurisé.
            <br />
            Écrivez en parallèle, sans jamais lire l&apos;autre.
          </p>
        </motion.section>

        {/* Mode création */}
        <AnimatePresence mode="wait">
          {mode === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ y: spatialDefault, opacity: effectsDefault }}
              className="space-y-3"
            >
              <ActionCard
                onClick={handleCreate}
                tone="filled"
                badgeTone="on-primary"
                shape="cookie9"
                icon={<Plus className="h-6 w-6" aria-hidden="true" />}
                title="Créer un duo"
                subtitle="Génère un code à partager"
              />

              <ActionCard
                onClick={() => setMode("joining")}
                tone="surface"
                badgeTone="secondary"
                shape="clover4"
                icon={<Link2 className="h-6 w-6" aria-hidden="true" />}
                title="Rejoindre un duo"
                subtitle="J'ai reçu un code"
              />
            </motion.div>
          )}

          {mode === "creating" && generatedCode && (
            <motion.div
              key="creating"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ y: spatialDefault, opacity: effectsDefault }}
            >
              <DuoCodeGenerator code={generatedCode} />
              <div className="mt-4 flex justify-center">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setMode("idle");
                    setGeneratedCode(null);
                  }}
                >
                  Annuler et revenir
                </Button>
              </div>
            </motion.div>
          )}

          {mode === "joining" && (
            <motion.div
              key="joining"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ y: spatialDefault, opacity: effectsDefault }}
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
            role="alert"
            className="mt-4 flex items-center justify-center gap-2 rounded-[20px] bg-m3-error-container px-5 py-3 type-body-m text-m3-on-error-container"
          >
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            {error}
          </motion.p>
        )}
      </AnimatedPage>
    );
  }

  // État : En attente du partenaire
  if (uiState === "pending" && duo) {
    return (
      <AnimatedPage className="mx-auto max-w-2xl">
        <motion.div className="mb-8 text-center" {...enterUp(0.05)}>
          <div className="relative mx-auto mb-6 h-24 w-24 text-m3-on-secondary-container">
            {/* Forme qui respire doucement pendant l'attente */}
            <MorphShape
              cycle={["cookie9", "circle", "clover4", "circle"]}
              interval={3000}
              spin={15}
              className="absolute inset-0 h-full w-full"
              pathClassName="fill-m3-secondary-container"
            />
            <div className="relative flex h-full w-full items-center justify-center">
              <Heart className="h-10 w-10" aria-hidden="true" />
            </div>
          </div>
          <h1 className="mb-2 type-headline-l text-m3-on-surface">
            En attente de ton complice
          </h1>
          <p className="type-body-l text-m3-on-surface-variant">
            Partage ce code pour créer votre espace
          </p>
        </motion.div>

        <DuoCodeGenerator code={duo.code ?? ""} />

        <div className="mt-6 flex justify-center">
          <Button
            variant="ghost"
            className="text-m3-error hover:text-m3-error"
            onClick={() => setShowLeaveConfirm(true)}
          >
            Annuler le duo
          </Button>
        </div>

        {/* Modal de confirmation */}
        <ConfirmDialog
          open={showLeaveConfirm}
          onDismiss={() => setShowLeaveConfirm(false)}
          title="Annuler le duo ?"
          description="Le code sera invalidé et tu devras en créer un nouveau."
        >
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setShowLeaveConfirm(false)}>
              Garder
            </Button>
            <Button variant="destructive" onClick={handleLeave}>
              Annuler
            </Button>
          </div>
        </ConfirmDialog>
      </AnimatedPage>
    );
  }

  // État : Duo actif
  return (
    <AnimatedPage className="mx-auto max-w-2xl">
      <PageHeader
        icon={<Heart className="h-6 w-6" aria-hidden="true" />}
        shape="cookie9"
        tone="primary"
        title="Complice"
        subtitle="Votre espace d'écriture à deux"
        actions={
          <IconButton
            label="Paramètres de Complice"
            onClick={() => router.push("/complice/settings")}
            className="h-12 w-12 bg-m3-surface-container-high"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        }
      />

      {/* Notification SOS */}
      <AnimatePresence>
        {hasUnreadSOS && unreadSOS && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ y: spatialDefault, opacity: effectsDefault }}
            className="mb-6"
          >
            <SOSReceivedBanner onAcknowledge={handleAcknowledgeSOS} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Présence du partenaire */}
      <motion.div {...enterUp(0.1)} className="mb-4">
        <PartnerPresence />
      </motion.div>

      {/* Action principale : Écrire (bloc nocturne) */}
      <motion.div {...enterUp(0.16)} className="mb-6">
        <ActionCard
          onClick={() => router.push("/complice/write")}
          tone="night"
          badgeTone="primary"
          shape="cookie12"
          large
          icon={<PenLine className="h-7 w-7" aria-hidden="true" />}
          title="Écrire"
          subtitle="Prendre un moment pour toi"
        />
      </motion.div>

      {/* Stats */}
      <motion.div {...enterUp(0.22)} className="mb-6">
        <CompliceStats />
      </motion.div>

      {/* Lien vers récaps */}
      <motion.div {...enterUp(0.28)}>
        <ActionCard
          onClick={() => router.push("/complice/recap")}
          tone="surface"
          badgeTone="tertiary"
          shape="clover4"
          icon={<CalendarDays className="h-6 w-6" aria-hidden="true" />}
          title="Récapitulatifs"
          subtitle="Voir l'historique des semaines"
        />
      </motion.div>

      {/* Bouton SOS */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ ...effectsDefault, delay: 0.4 }}
        className="mt-10 flex flex-col items-center"
      >
        <SOSButton />
      </motion.div>
    </AnimatedPage>
  );
}
