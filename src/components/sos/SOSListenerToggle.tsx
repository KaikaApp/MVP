"use client";

import { motion } from "framer-motion";
import { Headphones, Loader2 } from "lucide-react";
import { useSOSStore } from "@/lib/stores/sos";

interface SOSListenerToggleProps {
  className?: string;
}

export function SOSListenerToggle({ className = "" }: SOSListenerToggleProps) {
  const listenerState = useSOSStore((state) => state.listenerState);
  const loading = useSOSStore((state) => state.loading);
  const toggleListenerMode = useSOSStore((state) => state.toggleListenerMode);
  const listenerStatus = useSOSStore((state) => state.listenerStatus);

  const isAvailable = listenerState === 'available';
  const isInConversation = listenerState === 'in_conversation';

  if (isInConversation) {
    return (
      <div className={`flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-50 text-emerald-600 text-sm ${className}`}>
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>En conversation</span>
      </div>
    );
  }

  return (
    <motion.button
      onClick={() => toggleListenerMode()}
      disabled={loading}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`flex items-center gap-3 px-5 py-3 rounded-full transition-all ${
        isAvailable
          ? "bg-gradient-to-r from-emerald-100 to-emerald-50 border border-emerald-200 text-emerald-700"
          : "bg-white/60 backdrop-blur-sm border border-cream-200 text-text-secondary hover:border-dusty/30 hover:text-dusty"
      } ${className}`}
    >
      {loading ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : isAvailable ? (
        <>
          <div className="relative">
            <Headphones className="w-5 h-5" />
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-emerald-50 animate-pulse" />
          </div>
          <div className="text-left">
            <p className="text-sm font-medium">Mode écoute actif</p>
            <p className="text-xs text-emerald-600/70">
              {listenerStatus?.total_conversations || 0} conversations
            </p>
          </div>
        </>
      ) : (
        <>
          <Headphones className="w-5 h-5 opacity-60" />
          <span className="text-sm font-medium">Activer le mode écoute</span>
        </>
      )}
    </motion.button>
  );
}

