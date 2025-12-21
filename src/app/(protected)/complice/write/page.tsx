"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Heart } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { CompliceEditor, PartnerPresence, SOSInlineButton } from "@/components/complice";
import { useCompliceData } from "@/lib/stores/complice";

export default function CompliceWritePage() {
  const router = useRouter();
  const { uiState, partnerInfo } = useCompliceData();

  // Rediriger si pas de duo actif
  useEffect(() => {
    if (uiState !== "loading" && uiState !== "active" && uiState !== "sos_received") {
      router.replace("/complice");
    }
  }, [uiState, router]);

  if (uiState === "loading") {
    return (
      <AnimatedPage className="px-4 py-8 sm:px-6 lg:px-8 max-w-2xl mx-auto">
        <div className="flex items-center justify-center min-h-[400px]">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Heart className="w-10 h-10 text-dusty" />
          </motion.div>
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage className="px-4 py-8 sm:px-6 lg:px-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <motion.button
          onClick={() => router.push("/complice")}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 text-text-muted hover:text-text-secondary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Retour</span>
        </motion.button>

        <div className="flex items-center gap-3">
          {/* Présence compacte */}
          <PartnerPresence compact />
          
          {/* Bouton SOS inline */}
          <SOSInlineButton />
        </div>
      </div>

      {/* Éditeur */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <CompliceEditor />
      </motion.div>

      {/* Message de présence étendu */}
      {partnerInfo?.hasWrittenToday && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-center"
        >
          <p className="text-sm text-lilas-500">
            ✨ Ton complice a aussi pris sa plume aujourd&apos;hui
          </p>
        </motion.div>
      )}
    </AnimatedPage>
  );
}

