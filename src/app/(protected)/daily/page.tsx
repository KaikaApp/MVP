"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useDailyJournalStore } from "@/lib/stores/daily-journal";
import { AnimatedPage } from "@/components/app/animated-page";
import { Calendar } from "@/components/app/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { 
  CalendarDays, 
  Sparkles, 
  TrendingUp, 
  Flame,
  BookOpen,
  Target,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function DailyJournalPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  const loading = useDailyJournalStore((state) => state.loading);
  const entries = useDailyJournalStore((state) => state.entries);
  const fetchEntriesByMonth = useDailyJournalStore((state) => state.fetchEntriesByMonth);
  const getDaysWithEntries = useDailyJournalStore((state) => state.getDaysWithEntries);

  useEffect(() => {
    fetchEntriesByMonth(currentDate.year, currentDate.month);
  }, [currentDate.year, currentDate.month, fetchEntriesByMonth]);

  const daysWithEntries = getDaysWithEntries(currentDate.year, currentDate.month);

  // Calculer les stats
  const stats = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const currentMonthEntries = daysWithEntries.length;
    const totalEntries = entries.length;
    
    // Calculer la série actuelle (jours consécutifs)
    let currentStreak = 0;
    const sortedDates = [...daysWithEntries].sort().reverse();
    let checkDate = new Date(today);
    
    for (const entryDate of sortedDates) {
      const checkDateString = checkDate.toISOString().split("T")[0];
      if (entryDate === checkDateString) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (entryDate < checkDateString) {
        break;
      }
    }
    
    // Meilleure série
    let bestStreak = 0;
    let tempStreak = 0;
    const uniqueDates = Array.from(new Set(entries.map(e => e.date)));
    const allDates = uniqueDates.sort();
    
    for (let i = 0; i < allDates.length; i++) {
      if (i === 0) {
        tempStreak = 1;
      } else {
        const prevDate = new Date(allDates[i - 1]);
        const currDate = new Date(allDates[i]);
        prevDate.setDate(prevDate.getDate() + 1);
        
        if (prevDate.toISOString().split("T")[0] === allDates[i]) {
          tempStreak++;
        } else {
          bestStreak = Math.max(bestStreak, tempStreak);
          tempStreak = 1;
        }
      }
    }
    bestStreak = Math.max(bestStreak, tempStreak);
    
    return {
      currentMonth: currentMonthEntries,
      total: totalEntries,
      currentStreak,
      bestStreak,
    };
  }, [daysWithEntries, entries]);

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
    const todayString = today.toISOString().split("T")[0];
    setCurrentDate({ year: today.getFullYear(), month: today.getMonth() + 1 });
    setSelectedDate(todayString);
    router.push(`/daily/${todayString}`);
  }, [router]);

  return (
    <AnimatedPage>
      {/* Header - Premium spacing and typography */}
      <div className="mb-12">
        <motion.div
          className="flex items-center gap-4 mb-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-kaika-lavender-400 to-kaika-mint-400 flex items-center justify-center shadow-soft">
            <CalendarDays className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold text-kaika-slate-900 tracking-tight">
              Journal Quotidien
            </h1>
          </div>
        </motion.div>
        <motion.p
          className="text-base text-kaika-slate-500 ml-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Une entrée par jour, chaque jour compte ✨
        </motion.p>
      </div>

      {/* Quick action - Premium design */}
      <motion.div
        className="mb-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <motion.button
          onClick={handleTodayClick}
          className="group w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 text-white font-semibold shadow-kaika hover:shadow-glow transition-all duration-300"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
        >
          <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
          <span>Écrire pour aujourd&apos;hui</span>
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
        </motion.button>
      </motion.div>

      {/* Main Layout - Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calendar - Left column */}
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {loading ? (
            <Card className="h-[500px] flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-kaika-lavender-500"></div>
                <p className="text-sm text-kaika-slate-500">Chargement du calendrier...</p>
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

        {/* Stats - Right column */}
        <motion.div
          className="space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          {/* Current Streak */}
          <Card className="border-kaika-slate-100/80">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-peach-100 to-kaika-peach-200 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-kaika-peach-600" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-kaika-slate-500">Série actuelle</h3>
                  <p className="text-2xl font-bold text-kaika-slate-900">
                    {stats.currentStreak}
                    <span className="text-base font-normal text-kaika-slate-500 ml-1">
                      {stats.currentStreak === 1 ? "jour" : "jours"}
                    </span>
                  </p>
                </div>
              </div>
              {stats.currentStreak > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-xs text-kaika-peach-600 font-medium"
                >
                  🔥 Continue comme ça !
                </motion.div>
              )}
            </CardContent>
          </Card>

          {/* This Month */}
          <Card className="border-kaika-slate-100/80">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-lavender-100 to-kaika-lavender-200 flex items-center justify-center">
                  <CalendarDays className="w-5 h-5 text-kaika-lavender-600" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-kaika-slate-500">Ce mois-ci</h3>
                  <p className="text-2xl font-bold text-kaika-slate-900">
                    {stats.currentMonth}
                    <span className="text-base font-normal text-kaika-slate-500 ml-1">
                      {stats.currentMonth === 1 ? "entrée" : "entrées"}
                    </span>
                  </p>
                </div>
              </div>
              <div className="w-full bg-kaika-slate-100 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(stats.currentMonth / 31) * 100}%` }}
                  transition={{ delay: 0.7, duration: 0.8 }}
                  className="h-full bg-gradient-to-r from-kaika-lavender-400 to-kaika-peach-400 rounded-full"
                />
              </div>
            </CardContent>
          </Card>

          {/* Total Entries */}
          <Card className="border-kaika-slate-100/80">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-mint-100 to-kaika-mint-200 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-kaika-mint-600" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-kaika-slate-500">Total</h3>
                  <p className="text-2xl font-bold text-kaika-slate-900">
                    {stats.total}
                    <span className="text-base font-normal text-kaika-slate-500 ml-1">
                      {stats.total === 1 ? "entrée" : "entrées"}
                    </span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Best Streak */}
          {stats.bestStreak > 0 && (
            <Card className="border-kaika-slate-100/80">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-peach-100 to-kaika-lavender-100 flex items-center justify-center">
                    <Target className="w-5 h-5 text-kaika-peach-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-kaika-slate-500">Meilleure série</h3>
                    <p className="text-2xl font-bold text-kaika-slate-900">
                      {stats.bestStreak}
                      <span className="text-base font-normal text-kaika-slate-500 ml-1">
                        {stats.bestStreak === 1 ? "jour" : "jours"}
                      </span>
                    </p>
                  </div>
                </div>
                {stats.currentStreak === stats.bestStreak && stats.currentStreak > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs text-kaika-mint-600 font-medium"
                  >
                    🎯 Record personnel !
                  </motion.div>
                )}
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </AnimatedPage>
  );
}



