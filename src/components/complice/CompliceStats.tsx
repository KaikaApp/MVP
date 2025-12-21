"use client";

import { motion } from "framer-motion";
import { Calendar, Flame, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useCompliceData } from "@/lib/stores/complice";
import { formatDuration, formatDateDisplay } from "@/lib/complice/utils";

export function CompliceStats() {
  const { currentWeekStats } = useCompliceData();

  if (!currentWeekStats) return null;

  const {
    daysRemaining,
    weekProgress,
    myDaysWritten,
    partnerDaysWritten,
    weekStartDate,
    weekEndDate,
  } = currentWeekStats;

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Progression de la semaine */}
      <Card className="col-span-2 border-0 shadow-soft bg-white/80 backdrop-blur-sm">
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-lilas-100 to-lilas-200 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-lilas-500" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-text-secondary">Cette semaine</h3>
              <p className="text-xs text-text-muted">
                {formatDateDisplay(weekStartDate)} — {formatDateDisplay(weekEndDate)}
              </p>
            </div>
          </div>

          {/* Barre de progression */}
          <div className="mb-3">
            <div className="w-full h-2 bg-cream-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${weekProgress}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-lilas-400 to-dusty rounded-full"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-text-muted">
              {daysRemaining} jour{daysRemaining > 1 ? "s" : ""} restant{daysRemaining > 1 ? "s" : ""}
            </span>
            <span className="text-text-muted">{weekProgress}%</span>
          </div>
        </CardContent>
      </Card>

      {/* Mes jours écrits */}
      <Card className="border-0 shadow-soft bg-white/80 backdrop-blur-sm">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-peach-100 to-peach-200 flex items-center justify-center">
              <Flame className="w-4 h-4 text-peach-500" />
            </div>
            <span className="text-xs font-medium text-text-muted">Toi</span>
          </div>
          <div className="flex items-baseline gap-1">
            <motion.span
              key={myDaysWritten}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-2xl font-bold text-text-primary"
            >
              {myDaysWritten}
            </motion.span>
            <span className="text-sm text-text-muted">/7 jours</span>
          </div>
          <div className="mt-2 flex gap-1">
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  i < myDaysWritten
                    ? "bg-gradient-to-r from-peach-300 to-coral-300"
                    : "bg-cream-200"
                }`}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Jours du partenaire */}
      <Card className="border-0 shadow-soft bg-white/80 backdrop-blur-sm">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-lilas-100 to-lilas-200 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-lilas-500" />
            </div>
            <span className="text-xs font-medium text-text-muted">Complice</span>
          </div>
          <div className="flex items-baseline gap-1">
            <motion.span
              key={partnerDaysWritten}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-2xl font-bold text-text-primary"
            >
              {partnerDaysWritten}
            </motion.span>
            <span className="text-sm text-text-muted">/7 jours</span>
          </div>
          <div className="mt-2 flex gap-1">
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  i < partnerDaysWritten
                    ? "bg-gradient-to-r from-lilas-300 to-plum-300"
                    : "bg-cream-200"
                }`}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Version compacte pour le header
export function CompliceStatsCompact() {
  const { currentWeekStats } = useCompliceData();

  if (!currentWeekStats) return null;

  return (
    <div className="flex items-center gap-4 text-xs text-text-muted">
      <div className="flex items-center gap-1.5">
        <Flame className="w-3.5 h-3.5 text-peach-400" />
        <span>{currentWeekStats.myDaysWritten}/7</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 text-lilas-400" />
        <span>{currentWeekStats.daysRemaining}j</span>
      </div>
    </div>
  );
}

// Affichage d'un récap hebdo
interface WeeklyRecapCardProps {
  weekStart: string;
  weekEnd: string;
  myDaysWritten: number;
  myTotalWords: number;
  myTotalDuration: number;
  partnerDaysWritten: number;
}

export function WeeklyRecapCard({
  weekStart,
  weekEnd,
  myDaysWritten,
  myTotalWords,
  myTotalDuration,
  partnerDaysWritten,
}: WeeklyRecapCardProps) {
  const myRegularity = Math.round((myDaysWritten / 7) * 100);
  const partnerRegularity = Math.round((partnerDaysWritten / 7) * 100);

  return (
    <Card className="border-0 shadow-soft bg-gradient-to-br from-white via-rose-50/20 to-lilas-50/20">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-medium text-text-secondary">Récap</h3>
            <p className="text-xs text-text-muted">
              {formatDateDisplay(weekStart)} — {formatDateDisplay(weekEnd)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-200 to-gold-300 flex items-center justify-center">
            <span className="text-lg">✨</span>
          </div>
        </div>

        {/* Stats personnelles */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Jours écrits</span>
            <span className="text-sm font-medium text-text-primary">{myDaysWritten} / 7</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Mots écrits</span>
            <span className="text-sm font-medium text-text-primary">{myTotalWords.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Temps d&apos;écriture</span>
            <span className="text-sm font-medium text-text-primary">{formatDuration(myTotalDuration)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Régularité</span>
            <span className={`text-sm font-medium ${
              myRegularity >= 80 ? "text-emerald-500" : myRegularity >= 50 ? "text-amber-500" : "text-rose-400"
            }`}>
              {myRegularity}%
            </span>
          </div>
        </div>

        {/* Séparateur */}
        <div className="h-px bg-gradient-to-r from-transparent via-cream-300 to-transparent mb-6" />

        {/* Stats partenaire (limité) */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-text-muted">Ton complice</span>
          <div className="flex items-center gap-2">
            <span className="text-sm text-text-secondary">{partnerDaysWritten} jours</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              partnerRegularity >= 80 
                ? "bg-emerald-100 text-emerald-600" 
                : partnerRegularity >= 50 
                ? "bg-amber-100 text-amber-600" 
                : "bg-rose-100 text-rose-500"
            }`}>
              {partnerRegularity}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

