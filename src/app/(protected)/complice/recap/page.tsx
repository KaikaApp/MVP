"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Calendar, CalendarDays } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { PageHeader, ShapeBadge, enterUp } from "@/components/m3";
import { WeeklyRecapList, ExportButton, CompliceHistory } from "@/components/complice";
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
    <AnimatedPage className="mx-auto max-w-2xl">
      <PageHeader
        onBack={() => router.push("/complice")}
        backLabel="Retour à Complice"
        icon={<CalendarDays className="h-6 w-6" aria-hidden="true" />}
        shape="clover4"
        tone="tertiary"
        title="Récapitulatifs"
        subtitle="Votre historique hebdomadaire"
        actions={<ExportButton />}
      />

      {/* Historique jour par jour */}
      <motion.div {...enterUp(0.05)}>
        <CompliceHistory />
      </motion.div>

      {/* Liste des récaps */}
      <motion.div {...enterUp(0.1)}>
        <WeeklyRecapList />
      </motion.div>

      {/* Info */}
      <motion.aside
        {...enterUp(0.3)}
        className="mt-8 rounded-[24px] bg-m3-surface-container p-5"
        aria-label="À propos des récaps"
      >
        <div className="flex items-start gap-4">
          <ShapeBadge shape="cookie6" tone="tertiary" className="h-10 w-10">
            <Calendar className="h-5 w-5" aria-hidden="true" />
          </ShapeBadge>
          <div>
            <p className="mb-1 type-title-s text-m3-on-surface">
              À propos des récaps
            </p>
            <p className="type-body-m text-m3-on-surface-variant">
              Chaque dimanche, vous recevez un récap de votre semaine d&apos;écriture.
              Les statistiques sont partagées ; le texte de chacun ne se dévoile à
              l&apos;autre que les jours où vous avez écrit tous les deux.
            </p>
          </div>
        </div>
      </motion.aside>
    </AnimatedPage>
  );
}
