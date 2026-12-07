"use client";

/**
 * Espace Entraide (SOS) : demande d'écoute anonyme de 30 minutes, écoute
 * bénévole sous charte, en temps réel. Même modèle que l'app mobile.
 */
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HeartHandshake, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { effectsDefault, spatialDefault } from "@/components/m3";
import {
  SOSBreathingButton,
  SOSCharter,
  SOSChat,
  SOSEndedScreen,
  SOSHelpLines,
  SOSListenerPanel,
  SOSRequestPanel,
  SOSWaitingRoom,
} from "@/components/sos";
import { useSOSStore } from "@/lib/stores/sos";

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: effectsDefault,
};

export default function SOSPage() {
  const { view, loading, busy, listener, initialize, openRequest, acceptCharter } = useSOSStore();
  const [showCharter, setShowCharter] = useState(false);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  const handleRequest = async (intent: Parameters<typeof openRequest>[0]) => {
    if (!(await openRequest(intent))) {
      toast.error(useSOSStore.getState().error ?? "Impossible d'envoyer la demande.");
    }
  };

  const handleAcceptCharter = async () => {
    if (await acceptCharter()) {
      setShowCharter(false);
      toast.success("Merci pour votre engagement. Vous êtes disponible pour écouter.");
    } else {
      toast.error(useSOSStore.getState().error ?? "Impossible d'enregistrer votre engagement.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" role="status">
        <Loader2 className="h-8 w-8 text-m3-primary motion-safe:animate-spin" aria-hidden="true" />
        <span className="sr-only">Chargement de l&apos;espace Entraide…</span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ y: spatialDefault, opacity: effectsDefault }}
      className="pb-8"
    >
      <AnimatePresence mode="wait">
        {view === "home" && showCharter && (
          <motion.div key="charter" {...fade}>
            <SOSCharter
              onAccept={handleAcceptCharter}
              onCancel={() => setShowCharter(false)}
              isLoading={busy}
              isUpdate={!!listener}
            />
          </motion.div>
        )}

        {view === "home" && !showCharter && (
          <motion.div key="home" {...fade}>
            <header className="mx-auto mb-10 max-w-lg text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-m3-secondary-container text-m3-on-secondary-container">
                <HeartHandshake className="h-10 w-10" aria-hidden="true" />
              </div>
              <h1 className="mb-3 type-headline-l text-m3-on-surface">Espace Entraide</h1>
              <p className="mx-auto max-w-md type-body-l text-m3-on-surface-variant">
                Un espace bienveillant pour parler ou écouter.
                <br />
                Parfois, une oreille attentive fait toute la différence.
              </p>
            </header>

            <div className="mx-auto max-w-lg space-y-6">
              <SOSRequestPanel onRequest={handleRequest} isLoading={busy} />

              <div className="flex justify-center">
                <SOSBreathingButton />
              </div>

              <div className="flex items-center gap-4" aria-hidden="true">
                <div className="h-px flex-1 bg-m3-outline-variant" />
                <span className="type-label-l text-m3-on-surface-variant">ou</span>
                <div className="h-px flex-1 bg-m3-outline-variant" />
              </div>

              <SOSListenerPanel onOpenCharter={() => setShowCharter(true)} />

              <SOSHelpLines />
            </div>
          </motion.div>
        )}

        {view === "waiting" && (
          <motion.div key="waiting" {...fade}>
            <SOSWaitingRoom />
          </motion.div>
        )}

        {view === "room" && (
          <motion.div key="room" {...fade} className="h-[calc(100dvh-12rem)] min-h-[420px]">
            <SOSChat />
          </motion.div>
        )}

        {view === "ended" && (
          <motion.div key="ended" {...fade}>
            <SOSEndedScreen />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
