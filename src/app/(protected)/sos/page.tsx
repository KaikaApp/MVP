"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSOSStore } from "@/lib/stores/sos";
import {
  SOSCharter,
  SOSWaitingRoom,
  SOSChat,
  SOSMatchedNotification,
  SOSEndedScreen,
  SOSListenerToggle,
  SOSRequestButton,
} from "@/components/sos";
import { createClient } from "@/lib/supabase/client";
import { Loader2, HeartHandshake, Info } from "lucide-react";

export default function SOSPage() {
  const {
    uiState,
    listenerState,
    loading,
    currentConversation,
    partnerDisplayName,
    conversationDuration,
    initialize,
    reset,
    acceptCharter,
    createRequest,
    cancelRequest,
    rateConversation,
    subscribeToRequest,
    subscribeToNewRequests,
  } = useSOSStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Subscribe to request updates when waiting (demandeur)
  useEffect(() => {
    if (uiState === 'waiting') {
      const unsubscribe = subscribeToRequest();
      return () => unsubscribe();
    }
  }, [uiState, subscribeToRequest]);

  // Subscribe to new requests when listening (écoutant)
  useEffect(() => {
    if (listenerState === 'available') {
      const unsubscribe = subscribeToNewRequests();
      return () => unsubscribe();
    }
  }, [listenerState, subscribeToNewRequests]);

  const handleStartRequest = () => {
    acceptCharter();
  };

  const handleAcceptCharter = async () => {
    await createRequest();
  };

  const handleCancelCharter = () => {
    reset();
  };

  const handleCancelWaiting = async () => {
    await cancelRequest();
  };

  const handleEndConversation = () => {
    // L'état passera à 'ended' via le store
  };

  const handleRateAndClose = async (rating?: number, wasHelpful?: boolean) => {
    await rateConversation(rating, wasHelpful);
  };

  const handleCloseEnded = () => {
    reset();
  };

  // Déterminer si l'utilisateur est le demandeur dans la conversation
  const [isRequester, setIsRequester] = useState(false);
  useEffect(() => {
    if (currentConversation) {
      const supabase = createClient();
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          setIsRequester(currentConversation.requester_id === user.id);
        }
      });
    }
  }, [currentConversation]);

  // Loading state
  if (loading && uiState === 'idle') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-dusty animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="pb-8"
    >
      <AnimatePresence mode="wait">
        {/* État idle - Page d'accueil SOS */}
        {uiState === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Header */}
            <div className="text-center mb-10">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5, delay: 0.1 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-lilas-100 to-dusty/20 flex items-center justify-center"
              >
                <HeartHandshake className="w-10 h-10 text-dusty" />
              </motion.div>
              <h1 className="text-3xl font-display text-text-primary mb-3">
                Espace Entraide
              </h1>
              <p className="text-text-muted max-w-md mx-auto">
                Un espace bienveillant pour parler ou écouter.
                <br />
                Parfois, une oreille attentive fait toute la différence.
              </p>
            </div>

            {/* Actions principales */}
            <div className="max-w-lg mx-auto space-y-6">
              {/* Bouton demander de l'aide */}
              <SOSRequestButton
                onClick={handleStartRequest}
                isLoading={loading}
              />

              {/* Séparateur */}
              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-cream-200" />
                <span className="text-sm text-text-light">ou</span>
                <div className="flex-1 h-px bg-cream-200" />
              </div>

              {/* Toggle écoute */}
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-cream-200">
                <h3 className="font-medium text-text-primary mb-3 flex items-center gap-2">
                  <span>🎧</span>
                  <span>Devenir écoutant·e</span>
                </h3>
                <p className="text-sm text-text-muted mb-4">
                  Active le mode écoute pour être mis·e en relation avec quelqu&apos;un qui a besoin de parler.
                </p>
                <SOSListenerToggle />
              </div>

              {/* Info box */}
              <div className="flex gap-3 p-4 rounded-xl bg-lilas-50/50 border border-lilas-100">
                <Info className="w-5 h-5 text-lilas-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-lilas-700">
                  <p className="font-medium mb-1">Comment ça marche ?</p>
                  <ul className="space-y-1 text-lilas-600">
                    <li>• Accepte la charte de bienveillance</li>
                    <li>• Tu es mis·e en relation avec un·e volontaire</li>
                    <li>• Échange en toute confidentialité</li>
                    <li>• Tu peux terminer la conversation à tout moment</li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* État accepting_charter - Charte */}
        {uiState === 'accepting_charter' && (
          <motion.div
            key="charter"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SOSCharter
              onAccept={handleAcceptCharter}
              onCancel={handleCancelCharter}
              isLoading={loading}
            />
          </motion.div>
        )}

        {/* État waiting - Salle d'attente */}
        {uiState === 'waiting' && (
          <motion.div
            key="waiting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SOSWaitingRoom
              onCancel={handleCancelWaiting}
              isLoading={loading}
            />
          </motion.div>
        )}

        {/* État matched - Notification de connexion */}
        {uiState === 'matched' && (
          <motion.div
            key="matched"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SOSMatchedNotification
              partnerName={partnerDisplayName || "Quelqu'un"}
            />
          </motion.div>
        )}

        {/* État in_conversation - Chat */}
        {uiState === 'in_conversation' && (
          <motion.div
            key="chat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-[calc(100vh-12rem)]"
          >
            <SOSChat onEnd={handleEndConversation} />
          </motion.div>
        )}

        {/* État ended - Écran de fin */}
        {uiState === 'ended' && (
          <motion.div
            key="ended"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SOSEndedScreen
              isRequester={isRequester}
              partnerName={partnerDisplayName || "Votre interlocuteur"}
              duration={conversationDuration}
              onRate={handleRateAndClose}
              onClose={handleCloseEnded}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

