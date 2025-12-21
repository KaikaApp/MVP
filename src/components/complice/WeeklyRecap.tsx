"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, Sparkles, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useCompliceStore } from "@/lib/stores/complice";
import { WeeklyRecapCard } from "./CompliceStats";
import { formatWeeklyRecap } from "@/lib/complice/utils";

export function WeeklyRecapList() {
  const duo = useCompliceStore((state) => state.duo);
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
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-48 rounded-2xl bg-cream-100 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (weeklyRecaps.length === 0) {
    return (
      <Card className="border-0 shadow-soft bg-white/80">
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-lilas-100 to-rose-100 flex items-center justify-center">
            <Calendar className="w-8 h-8 text-lilas-400" />
          </div>
          <h3 className="text-lg font-display text-text-primary mb-2">
            Pas encore de récap
          </h3>
          <p className="text-sm text-text-muted">
            Votre premier récap arrivera à la fin de cette semaine ✨
          </p>
        </CardContent>
      </Card>
    );
  }

  // Déterminer si l'utilisateur est user1 ou user2
  const isUser1 = duo?.user1_id !== null;

  return (
    <div className="space-y-6">
      {weeklyRecaps.map((recap, index) => {
        const formatted = formatWeeklyRecap(recap, isUser1);
        return (
          <motion.div
            key={recap.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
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
    <motion.button
      onClick={handleExport}
      disabled={entries.length === 0}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-cream-200 text-sm text-text-secondary hover:border-dusty/30 hover:text-dusty transition-all disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <Download className="w-4 h-4" />
      <span>Exporter mes écrits</span>
    </motion.button>
  );
}

