"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useDailyJournalStore } from "@/lib/stores/daily-journal";
import { useNotesStore } from "@/lib/stores/notes";
import { localDayKey } from "@/lib/notes/model";
import { streaksFromDays } from "@/lib/notes/stats";
import { AnimatedPage } from "@/components/app/animated-page";
import { Calendar } from "@/components/app/calendar";
import { Card } from "@/components/m3/ui/card";
import { PageHeader, StatTile, enterUp, spatialFast, spatialSlow } from "@/components/m3";
import { 
  CalendarDays, 
  PenLine, 
  Flame,
  BookOpen,
  Target,
  ChevronRight,
} from "lucide-react";

export default function DailyJournalPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });
  const [selectedDate, setSelectedDate] = useState<string>(() => localDayKey());

  const loading = useDailyJournalStore((state) => state.loading);
  const notesLoaded = useNotesStore((state) => state.loaded);
  // Jour local courant, fixé au montage (pas d'horloge lue pendant le rendu).
  const [selectedToday] = useState(() => localDayKey());
  const entries = useDailyJournalStore((state) => state.entries);
  const fetchEntriesByMonth = useDailyJournalStore((state) => state.fetchEntriesByMonth);
  const getDaysWithEntries = useDailyJournalStore((state) => state.getDaysWithEntries);

  const fetchEntries = useDailyJournalStore((state) => state.fetchEntries);

  // Données fraîches à l'ouverture (écritures faites sur le mobile entre-temps).
  useEffect(() => {
    void fetchEntries();
  }, [fetchEntries]);

  useEffect(() => {
    fetchEntriesByMonth(currentDate.year, currentDate.month);
  }, [currentDate.year, currentDate.month, fetchEntriesByMonth]);

  const daysWithEntries = getDaysWithEntries(currentDate.year, currentDate.month);

  // Statistiques des jours de journal (une note par jour), en jours locaux.
  const stats = useMemo(() => {
    const currentMonthEntries = daysWithEntries.length;
    const totalEntries = entries.length;
    // Même calcul de série que l'accueil, appliqué aux jours du journal.
    const streaks = streaksFromDays(
      entries.map((e) => e.date),
      selectedToday
    );
    return {
      currentMonth: currentMonthEntries,
      total: totalEntries,
      currentStreak: streaks.currentStreak,
      bestStreak: streaks.bestStreak,
    };
  }, [daysWithEntries, entries, selectedToday]);

  const handlePrevMonth = useCallback(() => {
    setCurrentDate((prev) => {
      if (prev.month === 1) {
        return { year: prev.year - 1, month: 12 };
      }
      return { year: prev.year, month: prev.month - 1 };
    });
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentDate((prev) => {
      if (prev.month === 12) {
        return { year: prev.year + 1, month: 1 };
      }
      return { year: prev.year, month: prev.month + 1 };
    });
  }, []);

  const handleSelectDate = useCallback(
    (date: string) => {
      setSelectedDate(date);
      router.push(`/daily/${date}`);
    },
    [router]
  );

  const handleTodayClick = useCallback(() => {
    const today = new Date();
    const todayString = localDayKey(today);
    setCurrentDate({ year: today.getFullYear(), month: today.getMonth() + 1 });
    setSelectedDate(todayString);
    router.push(`/daily/${todayString}`);
  }, [router]);

  return (
    <AnimatedPage>
      {/* En-tête */}
      <PageHeader
        icon={<CalendarDays className="h-6 w-6" aria-hidden="true" />}
        shape="cookie9"
        tone="primary"
        title="Journal Quotidien"
        subtitle="Une entrée par jour, chaque jour compte"
      />

      {/* Action rapide : FAB étendu M3 */}
      <motion.div className="mb-10" {...enterUp(0.12)}>
        <motion.button
          type="button"
          onClick={handleTodayClick}
          className="m3-fab group flex h-16 w-full items-center justify-center gap-3 bg-m3-primary-container px-7 type-title-m text-m3-on-primary-container sm:w-auto"
          initial="rest"
          animate="rest"
          whileHover="hover"
          whileTap="press"
        >
          <motion.span
            className="flex"
            variants={{ rest: { rotate: 0 }, hover: { rotate: -14 }, press: { rotate: 0 } }}
            transition={spatialFast}
          >
            <PenLine className="h-6 w-6" aria-hidden="true" />
          </motion.span>
          <span>Écrire pour aujourd&apos;hui</span>
          <motion.span
            className="flex"
            variants={{ rest: { x: 0 }, hover: { x: 4 }, press: { x: 8 } }}
            transition={spatialFast}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </motion.span>
        </motion.button>
      </motion.div>

      {/* Grille principale */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        {/* Calendrier */}
        <motion.div className="lg:col-span-2" {...enterUp(0.2)}>
          {loading && !notesLoaded ? (
            <Card className="flex h-[500px] items-center justify-center" role="status">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-m3-secondary-container border-t-m3-primary" aria-hidden="true"></div>
                <p className="type-body-m text-m3-on-surface-variant">Chargement du calendrier...</p>
              </div>
            </Card>
          ) : (
            <Calendar
              year={currentDate.year}
              month={currentDate.month}
              selectedDate={selectedDate}
              daysWithEntries={daysWithEntries}
              onSelectDate={handleSelectDate}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
            />
          )}
        </motion.div>

        {/* Statistiques */}
        <motion.div
          className="space-y-3"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.28 } } }}
        >
          {/* Série actuelle */}
          <motion.div variants={statItem}>
            <StatTile
              icon={<Flame className="h-5 w-5" aria-hidden="true" />}
              shape="cookie9"
              tone="tertiary"
              label="Série actuelle"
              value={stats.currentStreak}
              unit={stats.currentStreak === 1 ? "jour" : "jours"}
            >
              {stats.currentStreak > 0 && (
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={spatialFast}
                  className="inline-flex rounded-full bg-m3-tertiary-container px-3 py-1 type-label-m text-m3-on-tertiary-container"
                >
                  Continue comme ça !
                </motion.span>
              )}
            </StatTile>
          </motion.div>

          {/* Ce mois-ci */}
          <motion.div variants={statItem}>
            <StatTile
              icon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}
              shape="clover4"
              tone="primary"
              label="Ce mois-ci"
              value={stats.currentMonth}
              unit={stats.currentMonth === 1 ? "entrée" : "entrées"}
            >
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-m3-secondary-container"
                role="progressbar"
                aria-label="Entrées ce mois-ci"
                aria-valuemin={0}
                aria-valuemax={31}
                aria-valuenow={stats.currentMonth}
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.min(1, stats.currentMonth / 31) }}
                  transition={{ ...spatialSlow, delay: 0.5 }}
                  className="h-full origin-left rounded-full bg-m3-primary"
                />
              </div>
            </StatTile>
          </motion.div>

          {/* Total */}
          <motion.div variants={statItem}>
            <StatTile
              icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
              shape="puffy"
              tone="secondary"
              label="Total"
              value={stats.total}
              unit={stats.total === 1 ? "entrée" : "entrées"}
            />
          </motion.div>

          {/* Meilleure série */}
          {stats.bestStreak > 0 && (
            <motion.div variants={statItem}>
              <StatTile
                icon={<Target className="h-5 w-5" aria-hidden="true" />}
                shape="cookie6"
                tone="success"
                label="Meilleure série"
                value={stats.bestStreak}
                unit={stats.bestStreak === 1 ? "jour" : "jours"}
              >
                {stats.currentStreak === stats.bestStreak && stats.currentStreak > 0 && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="inline-flex rounded-full bg-m3-success-container px-3 py-1 type-label-m text-m3-on-success-container"
                  >
                    Record personnel !
                  </motion.span>
                )}
              </StatTile>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatedPage>
  );
}

/** Entrée en cascade des tuiles de statistiques. */
const statItem = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { y: spatialSlow, scale: spatialSlow, opacity: { duration: 0.3 } } },
};
