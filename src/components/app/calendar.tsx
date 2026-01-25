"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CalendarProps {
  year: number;
  month: number;
  selectedDate?: string;
  daysWithEntries?: string[];
  onSelectDate: (date: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const DAYS_OF_WEEK = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTHS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

export function Calendar({
  year,
  month,
  selectedDate,
  daysWithEntries = [],
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: CalendarProps) {
  const today = new Date().toISOString().split("T")[0];

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const daysInMonth = lastDay.getDate();

    // Jour de la semaine du premier jour (0 = dimanche, ajusté pour lundi = 0)
    let startDay = firstDay.getDay() - 1;
    if (startDay < 0) startDay = 6;

    const days: (number | null)[] = [];

    // Jours vides avant le premier jour
    for (let i = 0; i < startDay; i++) {
      days.push(null);
    }

    // Jours du mois
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  }, [year, month]);

  const formatDate = (day: number) => {
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  };

  // Grouper les jours par semaine pour afficher les séparateurs
  const weeks = useMemo(() => {
    const result: (number | null)[][] = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
      result.push(calendarDays.slice(i, i + 7));
    }
    return result;
  }, [calendarDays]);

  return (
    <div className="bg-white rounded-2xl border border-kaika-slate-100/80 shadow-soft p-6 sm:p-10 max-w-3xl mx-auto">
      {/* Header - Monochrome design */}
      <div className="flex items-center justify-between mb-8">
        <motion.button
          onClick={onPrevMonth}
          className="p-3 rounded-xl text-kaika-slate-500 hover:bg-dusty-light/20 hover:text-dusty-dark transition-all duration-200 border border-transparent hover:border-dusty-light/40"
          whileHover={{ scale: 1.05, x: -2 }}
          whileTap={{ scale: 0.95 }}
        >
          <ChevronLeft className="w-6 h-6" />
        </motion.button>
        <h2 className="text-2xl font-semibold text-kaika-slate-800 tracking-tight">
          {MONTHS[month - 1]} {year}
        </h2>
        <motion.button
          onClick={onNextMonth}
          className="p-3 rounded-xl text-kaika-slate-500 hover:bg-dusty-light/20 hover:text-dusty-dark transition-all duration-200 border border-transparent hover:border-dusty-light/40"
          whileHover={{ scale: 1.05, x: 2 }}
          whileTap={{ scale: 0.95 }}
        >
          <ChevronRight className="w-6 h-6" />
        </motion.button>
      </div>

      {/* Days of week header - Typographie marquée */}
      <div className="grid grid-cols-7 gap-2 sm:gap-3 mb-2 pb-3 border-b border-dusty-light/30">
        {DAYS_OF_WEEK.map((day) => (
          <div
            key={day}
            className="text-center text-xs sm:text-sm font-bold text-dusty-dark uppercase tracking-wider"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid par semaines avec séparateurs */}
      <div className="space-y-0">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex}>
            {/* Séparateur entre semaines (sauf première) */}
            {weekIndex > 0 && (
              <div className="border-t border-kaika-slate-100/60 my-1" />
            )}
            <div className="grid grid-cols-7 gap-2 sm:gap-3 py-1">
              {week.map((day, dayIndex) => {
                if (day === null) {
                  return <div key={`empty-${weekIndex}-${dayIndex}`} className="aspect-square" />;
                }

                const dateString = formatDate(day);
                const isToday = dateString === today;
                const isSelected = dateString === selectedDate;
                const hasEntry = daysWithEntries.includes(dateString);
                const isFuture = dateString > today;

                return (
                  <motion.button
                    key={dateString}
                    onClick={() => !isFuture && onSelectDate(dateString)}
                    disabled={isFuture}
                    className={cn(
                      "aspect-square rounded-xl sm:rounded-2xl flex flex-col items-center justify-center transition-all duration-200 relative min-h-[48px] sm:min-h-[60px]",
                      // Typographie : plus grand et bold si entrée
                      hasEntry ? "text-lg sm:text-xl font-bold" : "text-base font-medium",
                      // États
                      isFuture && "opacity-30 cursor-not-allowed text-kaika-slate-300",
                      !isFuture && !isSelected && !isToday && "hover:bg-dusty-light/15 hover:border hover:border-dusty-light/40 text-kaika-slate-700",
                      isToday && !isSelected && "ring-2 ring-dusty-light ring-offset-2 bg-dusty-light/10 text-dusty-dark",
                      isSelected && "bg-dusty text-white shadow-soft scale-105",
                      !isSelected && !isFuture && !isToday && hasEntry && "text-dusty-dark"
                    )}
                    whileHover={!isFuture ? { scale: 1.06, y: -1 } : undefined}
                    whileTap={!isFuture ? { scale: 0.95 } : undefined}
                  >
                    {day}
                    {/* Pastille élégante pour jour avec entrée */}
                    {hasEntry && !isSelected && (
                      <motion.span 
                        className="absolute bottom-1.5 sm:bottom-2 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-dusty-dark"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500 }}
                      />
                    )}
                    {hasEntry && isSelected && (
                      <motion.span 
                        className="absolute bottom-1.5 sm:bottom-2 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white/90"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500 }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Légende - Design monochrome */}
      <div className="flex items-center justify-center gap-6 sm:gap-8 mt-6 pt-6 border-t border-kaika-slate-100/60">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-kaika-slate-600 font-medium">
          <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-dusty-dark" />
          <span>Jour avec entrée</span>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-kaika-slate-600 font-medium">
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded ring-2 ring-dusty-light ring-offset-1 bg-dusty-light/10" />
          <span>Aujourd&apos;hui</span>
        </div>
      </div>
    </div>
  );
}



