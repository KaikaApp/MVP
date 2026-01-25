"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  HeartHandshake, 
  ShieldCheck, 
  AlertCircle, 
  Lock, 
  Flag,
  Loader2,
  Check,
} from "lucide-react";
import { SOS_MESSAGES } from "@/lib/sos/types";

interface SOSCharterProps {
  onAccept: () => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function SOSCharter({ onAccept, onCancel, isLoading }: SOSCharterProps) {
  const [accepted, setAccepted] = useState(false);

  const handleAccept = async () => {
    if (!accepted) return;
    await onAccept();
  };

  const icons = [HeartHandshake, Lock, AlertCircle, ShieldCheck, Flag];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="max-w-md mx-auto"
    >
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5, delay: 0.1 }}
          className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-lilas-100 to-dusty/20 flex items-center justify-center"
        >
          <HeartHandshake className="w-10 h-10 text-dusty" />
        </motion.div>
        <h2 className="text-2xl font-display text-text-primary mb-3">
          {SOS_MESSAGES.charter.title}
        </h2>
        <p className="text-sm text-text-muted leading-relaxed">
          Avant de continuer, prends connaissance de notre charte de bienveillance.
        </p>
      </div>

      {/* Charte points */}
      <div className="space-y-3 mb-6">
        {SOS_MESSAGES.charter.points.map((point, index) => {
          const Icon = icons[index];
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              className="flex items-start gap-3 p-4 rounded-xl bg-white/60 backdrop-blur-sm border border-cream-200"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-lilas-100 to-dusty/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-dusty" />
              </div>
              <p className="text-sm text-text-secondary leading-relaxed pt-1">
                {point.replace(/^[^\s]+\s/, '')}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Disclaimer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/50 mb-6"
      >
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 leading-relaxed">
            {SOS_MESSAGES.charter.disclaimer}
          </p>
        </div>
      </motion.div>

      {/* Checkbox */}
      <motion.label
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="flex items-start gap-3 p-4 rounded-xl bg-white/60 border border-cream-200 cursor-pointer hover:border-dusty/30 transition-colors mb-6"
      >
        <div className="relative flex-shrink-0 mt-0.5">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="sr-only"
          />
          <div className={`w-5 h-5 rounded-md border-2 transition-all ${
            accepted 
              ? 'bg-gradient-to-br from-dusty to-plum-400 border-dusty' 
              : 'border-cream-300 bg-white'
          }`}>
            {accepted && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center justify-center h-full"
              >
                <Check className="w-3 h-3 text-white" />
              </motion.div>
            )}
          </div>
        </div>
        <span className="text-sm text-text-secondary leading-relaxed">
          J&apos;ai lu et j&apos;accepte la charte de bienveillance. Je comprends que cet espace est un lieu d&apos;écoute entre utilisateurs.
        </span>
      </motion.label>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="flex gap-3"
      >
        <button
          onClick={onCancel}
          disabled={isLoading}
          className="flex-1 px-4 py-3.5 rounded-full border border-cream-300 text-text-secondary text-sm font-medium hover:bg-cream-100 transition-colors disabled:opacity-50"
        >
          Annuler
        </button>
        <button
          onClick={handleAccept}
          disabled={!accepted || isLoading}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-gradient-to-r from-dusty to-plum-400 text-white text-sm font-medium shadow-rose disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Recherche...</span>
            </>
          ) : (
            <>
              <HeartHandshake className="w-4 h-4" />
              <span>Trouver une oreille</span>
            </>
          )}
        </button>
      </motion.div>
    </motion.div>
  );
}




