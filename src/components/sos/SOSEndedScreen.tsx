"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Star, ThumbsUp, ThumbsDown, Home } from "lucide-react";
import Link from "next/link";

interface SOSEndedScreenProps {
  isRequester: boolean;
  partnerName: string;
  duration: number;
  onRate?: (rating?: number, wasHelpful?: boolean) => Promise<void>;
  onClose: () => void;
}

export function SOSEndedScreen({
  isRequester,
  partnerName,
  duration,
  onRate,
  onClose,
}: SOSEndedScreenProps) {
  const [rated, setRated] = useState(false);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [wasHelpful, setWasHelpful] = useState<boolean | null>(null);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    if (mins < 1) return "moins d'une minute";
    if (mins === 1) return "1 minute";
    return `${mins} minutes`;
  };

  const handleSubmitRating = async () => {
    if (onRate) {
      await onRate(selectedRating || undefined, wasHelpful ?? undefined);
    }
    setRated(true);
  };

  const handleSkip = async () => {
    if (onRate) {
      await onRate();
    }
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4"
    >
      {/* Icône */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="w-20 h-20 rounded-full bg-gradient-to-br from-lilas-100 to-dusty/20 flex items-center justify-center mb-6"
      >
        <Heart className="w-10 h-10 text-dusty" />
      </motion.div>

      <h2 className="text-2xl font-display text-text-primary mb-3">
        Conversation terminée
      </h2>

      <p className="text-text-muted mb-6">
        Tu as échangé avec <strong className="text-dusty">{partnerName}</strong> pendant{" "}
        {formatDuration(duration)}.
      </p>

      {/* Évaluation (seulement pour le demandeur) */}
      {isRequester && !rated && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="w-full max-w-sm bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-cream-200 mb-6"
        >
          <p className="text-sm text-text-secondary mb-4">
            Cette conversation t&apos;a-t-elle aidé·e ?
          </p>

          {/* Helpful buttons */}
          <div className="flex justify-center gap-4 mb-6">
            <button
              onClick={() => setWasHelpful(true)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all ${
                wasHelpful === true
                  ? "border-emerald-400 bg-emerald-50 text-emerald-600"
                  : "border-cream-200 text-text-muted hover:border-cream-300"
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Oui</span>
            </button>
            <button
              onClick={() => setWasHelpful(false)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all ${
                wasHelpful === false
                  ? "border-rose-400 bg-rose-50 text-rose-600"
                  : "border-cream-200 text-text-muted hover:border-cream-300"
              }`}
            >
              <ThumbsDown className="w-4 h-4" />
              <span>Non</span>
            </button>
          </div>

          {/* Star rating */}
          <p className="text-xs text-text-light mb-3">
            Note ton expérience (optionnel)
          </p>
          <div className="flex justify-center gap-2 mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setSelectedRating(star)}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`w-8 h-8 transition-colors ${
                    selectedRating && star <= selectedRating
                      ? "text-gold-400 fill-gold-400"
                      : "text-cream-300"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSkip}
              className="flex-1 px-4 py-2.5 rounded-full border border-cream-300 text-text-muted text-sm hover:bg-cream-50 transition-colors"
            >
              Passer
            </button>
            <button
              onClick={handleSubmitRating}
              disabled={wasHelpful === null}
              className="flex-1 px-4 py-2.5 rounded-full bg-gradient-to-r from-dusty to-plum-400 text-white text-sm font-medium disabled:opacity-50"
            >
              Envoyer
            </button>
          </div>
        </motion.div>
      )}

      {/* Merci après évaluation */}
      {rated && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-emerald-50 rounded-xl px-6 py-4 mb-6"
        >
          <p className="text-emerald-700 text-sm">
            Merci pour ton retour ! 💜
          </p>
        </motion.div>
      )}

      {/* Pour l'écoutant ou après évaluation */}
      {(!isRequester || rated) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-dusty to-plum-400 text-white text-sm font-medium shadow-rose hover:shadow-lg transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Retour à l&apos;accueil</span>
          </Link>
        </motion.div>
      )}

      {/* Message d'encouragement */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="mt-8 text-sm text-text-light italic"
      >
        &ldquo;Prendre soin de soi, c&apos;est aussi accepter l&apos;aide des autres.&rdquo;
      </motion.p>
    </motion.div>
  );
}




