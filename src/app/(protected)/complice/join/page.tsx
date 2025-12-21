"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Heart, ArrowLeft } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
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
    <AnimatedPage className="px-4 py-8 sm:px-6 lg:px-8 max-w-md mx-auto">
      {/* Bouton retour */}
      <motion.button
        onClick={handleCancel}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-2 text-text-muted hover:text-text-secondary transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Retour</span>
      </motion.button>

      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-lilas-100 to-dusty/30 flex items-center justify-center"
        >
          <Heart className="w-8 h-8 text-dusty" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-display text-text-primary mb-2"
        >
          Rejoindre un duo
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-sm text-text-muted"
        >
          Entre le code partagé par ton complice
        </motion.p>
      </div>

      {/* Formulaire */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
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
      <div className="px-4 py-8 sm:px-6 lg:px-8 max-w-md mx-auto flex items-center justify-center min-h-[50vh]">
        <div className="animate-pulse text-text-muted">Chargement...</div>
      </div>
    }>
      <CompliceJoinContent />
    </Suspense>
  );
}

