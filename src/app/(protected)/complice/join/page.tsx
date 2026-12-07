"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Heart, ArrowLeft } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { Skeleton, MorphShape, enterUp, spatialDefault } from "@/components/m3";
import { DuoJoinForm } from "@/components/complice";
import { useCompliceData } from "@/lib/stores/complice";

function CompliceJoinContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const codeFromUrl = searchParams.get("code");
  
  const { uiState } = useCompliceData();

  // Rediriger si déjà dans un duo
  useEffect(() => {
    if (uiState === "active" || uiState === "pending") {
      router.replace("/complice");
    }
  }, [uiState, router]);

  const handleSuccess = () => {
    router.push("/complice");
  };

  const handleCancel = () => {
    router.push("/complice");
  };

  return (
    <AnimatedPage className="mx-auto max-w-md">
      {/* Bouton retour */}
      <motion.div className="mb-8" {...enterUp(0.05, 12)}>
        <button
          type="button"
          onClick={handleCancel}
          className="state-layer flex h-12 items-center gap-2 rounded-full bg-m3-surface-container-high pl-4 pr-5 type-label-l text-m3-on-surface-variant"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Retour</span>
        </button>
      </motion.div>

      {/* En-tête */}
      <div className="mb-8 text-center">
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={spatialDefault}
          className="relative mx-auto mb-4 h-16 w-16 text-m3-on-secondary-container"
        >
          <MorphShape cycle={["clover4", "circle"]} interval={4200} spin={20} className="absolute inset-0 h-full w-full" pathClassName="fill-m3-secondary-container" />
          <div className="relative flex h-full w-full items-center justify-center">
            <Heart className="h-7 w-7" aria-hidden="true" />
          </div>
        </motion.div>
        <motion.h1 {...enterUp(0.08, 10)} className="mb-2 type-headline-l text-m3-on-surface">
          Rejoindre un duo
        </motion.h1>
        <motion.p {...enterUp(0.12, 10)} className="type-body-l text-m3-on-surface-variant">
          Entre le code partagé par ton complice
        </motion.p>
      </div>

      {/* Formulaire */}
      <motion.div {...enterUp(0.12)}>
        <DuoJoinForm
          initialCode={codeFromUrl || undefined}
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      </motion.div>
    </AnimatedPage>
  );
}

export default function CompliceJoinPage() {
  return (
    <Suspense fallback={
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col gap-4 py-8" role="status" aria-label="Chargement">
        <Skeleton className="h-12 w-32" />
        <Skeleton className="h-80 w-full rounded-[28px]" />
      </div>
    }>
      <CompliceJoinContent />
    </Suspense>
  );
}
