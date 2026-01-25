"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { WeeklyRecapList, ExportButton } from "@/components/complice";
import { useCompliceData } from "@/lib/stores/complice";

export default function CompliceRecapPage() {
  const router = useRouter();
  const { uiState } = useCompliceData();

  // Rediriger si pas de duo actif
  useEffect(() => {
    if (uiState !== "loading" && uiState !== "active" && uiState !== "sos_received") {
      router.replace("/complice");
    }
  }, [uiState, router]);

  return (
    <AnimatedPage className="px-4 py-8 sm:px-6 lg:px-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <motion.button
            onClick={() => router.push("/complice")}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-10 h-10 rounded-full bg-white/60 border border-cream-200/50 flex items-center justify-center text-text-muted hover:text-text-secondary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div>
            <h1 className="text-2xl font-display text-text-primary">
              Récapitulatifs
            </h1>
            <p className="text-sm text-text-muted">
              Votre historique hebdomadaire
            </p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ExportButton />
        </motion.div>
      </div>

      {/* Liste des récaps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <WeeklyRecapList />
      </motion.div>

      {/* Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 p-4 rounded-xl bg-cream-100/50 border border-cream-200/50"
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-100 to-gold-200 flex items-center justify-center flex-shrink-0">
            <Calendar className="w-4 h-4 text-gold-500" />
          </div>
          <div>
            <p className="text-sm text-text-secondary font-medium mb-1">
              À propos des récaps
            </p>
            <p className="text-xs text-text-muted leading-relaxed">
              Chaque dimanche, vous recevez un récap de votre semaine d&apos;écriture.
              Les statistiques sont partagées, mais le contenu de vos écrits reste
              strictement privé.
            </p>
          </div>
        </div>
      </motion.div>
    </AnimatedPage>
  );
}




