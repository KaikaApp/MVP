"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, Download } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { ShapeBadge, Skeleton, enterUp } from "@/components/m3";
import { useCompliceStore } from "@/lib/stores/complice";
import { WeeklyRecapCard } from "./CompliceStats";
import { formatWeeklyRecap } from "@/lib/complice/utils";

export function WeeklyRecapList() {
  const duo = useCompliceStore((state) => state.duo);
  const currentUserId = useCompliceStore((state) => state.currentUserId);
  const weeklyRecaps = useCompliceStore((state) => state.weeklyRecaps);
  const fetchWeeklyRecaps = useCompliceStore((state) => state.fetchWeeklyRecaps);
  const loading = useCompliceStore((state) => state.loading);

  useEffect(() => {
    if (duo) {
      fetchWeeklyRecaps();
    }
  }, [duo, fetchWeeklyRecaps]);

  if (loading) {
    return (
      <div className="space-y-4" role="status" aria-label="Chargement des récaps">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-48 rounded-[28px]" />
        ))}
      </div>
    );
  }

  if (weeklyRecaps.length === 0) {
    return (
      <motion.div
        className="rounded-[28px] bg-m3-surface-container-low px-6 py-12 text-center"
        initial="rest"
        animate="rest"
        whileHover="hover"
      >
        <ShapeBadge shape="cookie9" tone="secondary" className="mx-auto mb-4 h-16 w-16">
          <Calendar className="h-8 w-8" aria-hidden="true" />
        </ShapeBadge>
        <h2 className="mb-2 type-headline-s text-m3-on-surface">
          Pas encore de récap
        </h2>
        <p className="type-body-m text-m3-on-surface-variant">
          Votre premier récap arrivera à la fin de cette semaine
        </p>
      </motion.div>
    );
  }

  // Déterminer si l'utilisateur est user1 ou user2
  const isUser1 = !!currentUserId && duo?.user1_id === currentUserId;

  return (
    <div className="space-y-4">
      {weeklyRecaps.map((recap, index) => {
        const formatted = formatWeeklyRecap(recap, isUser1);
        return (
          <motion.div key={recap.id} {...enterUp(index * 0.08)}>
            <WeeklyRecapCard
              weekStart={formatted.weekStart}
              weekEnd={formatted.weekEnd}
              myDaysWritten={formatted.myStats.daysWritten}
              myTotalWords={formatted.myStats.totalWords}
              myTotalDuration={formatted.myStats.totalDuration * 60} // Convertir en secondes
              partnerDaysWritten={formatted.partnerStats.daysWritten}
            />
          </motion.div>
        );
      })}
    </div>
  );
}

// Bouton d'export PDF/TXT
interface ExportButtonProps {
  className?: string;
}

export function ExportButton({ className = "" }: ExportButtonProps) {
  const entries = useCompliceStore((state) => state.entries);

  const handleExport = async () => {
    if (entries.length === 0) return;

    // Générer le contenu TXT
    let content = "=== Mon Journal Complice ===\n\n";
    
    const sortedEntries = [...entries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    for (const entry of sortedEntries) {
      const date = new Date(entry.date).toLocaleDateString("fr-FR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      content += `--- ${date} ---\n`;
      if (entry.mood) {
        content += `Humeur: ${entry.mood}\n`;
      }
      content += `\n${entry.content}\n\n`;
    }

    // Télécharger le fichier
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `journal-complice-${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Button
      variant="secondary"
      size="lg"
      onClick={handleExport}
      disabled={entries.length === 0}
      className={className}
    >
      <Download aria-hidden="true" />
      <span>Exporter mes écrits</span>
    </Button>
  );
}

