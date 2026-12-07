"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Heart, PenLine } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { MorphShape, enterUp } from "@/components/m3";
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
      <AnimatedPage className="mx-auto max-w-2xl">
        <div className="flex min-h-[400px] items-center justify-center" role="status" aria-label="Chargement">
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

  return (
    <AnimatedPage className="mx-auto max-w-2xl">
      {/* Barre supérieure */}
      <motion.div className="mb-6 flex flex-wrap items-center justify-between gap-3" {...enterUp(0.05, 12)}>
        <button
          type="button"
          onClick={() => router.push("/complice")}
          className="state-layer flex h-12 items-center gap-2 rounded-full bg-m3-surface-container-high pl-4 pr-5 type-label-l text-m3-on-surface-variant"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Retour</span>
        </button>

        <div className="flex items-center gap-3">
          {/* Présence compacte */}
          <PartnerPresence compact />

          {/* Bouton SOS inline */}
          <SOSInlineButton />
        </div>
      </motion.div>

      {/* Éditeur */}
      <motion.div {...enterUp(0.1)}>
        <CompliceEditor />
      </motion.div>

      {/* Message de présence étendu */}
      {partnerInfo?.hasWrittenToday && (
        <motion.div {...enterUp(0.4, 10)} className="mt-6 flex justify-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-m3-secondary-container px-4 py-2 type-label-l text-m3-on-secondary-container">
            <PenLine className="h-4 w-4" aria-hidden="true" />
            Ton complice a aussi pris sa plume aujourd&apos;hui
          </p>
        </motion.div>
      )}
    </AnimatedPage>
  );
}
