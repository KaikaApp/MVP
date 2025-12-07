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

  return (
    <div className="bg-white rounded-2xl border border-kaika-slate-100/80 shadow-soft p-8">
      {/* Header - Premium design */}
      <div className="flex items-center justify-between mb-8">
        <motion.button
          onClick={onPrevMonth}
          className="p-2.5 rounded-xl text-kaika-slate-500 hover:bg-kaika-slate-50 hover:text-kaika-slate-700 transition-all duration-200 border border-transparent hover:border-kaika-slate-200"
          whileHover={{ scale: 1.05, x: -2 }}
          whileTap={{ scale: 0.95 }}
        >
          <ChevronLeft className="w-5 h-5" />
        </motion.button>
        <h2 className="text-xl font-semibold text-kaika-slate-900 tracking-tight">
          {MONTHS[month - 1]} {year}
        </h2>
        <motion.button
          onClick={onNextMonth}
          className="p-2.5 rounded-xl text-kaika-slate-500 hover:bg-kaika-slate-50 hover:text-kaika-slate-700 transition-all duration-200 border border-transparent hover:border-kaika-slate-200"
          whileHover={{ scale: 1.05, x: 2 }}
          whileTap={{ scale: 0.95 }}
        >
          <ChevronRight className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Days of week - Premium typography */}
      <div className="grid grid-cols-7 gap-2 mb-3">
        {DAYS_OF_WEEK.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-semibold text-kaika-slate-500 py-2 uppercase tracking-wider"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid - Premium spacing */}
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="aspect-square" />;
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
                "aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-semibold transition-all duration-200 relative",
                isFuture && "opacity-30 cursor-not-allowed text-kaika-slate-300",
                !isFuture && !isSelected && !isToday && "hover:bg-kaika-lavender-50 hover:border hover:border-kaika-lavender-200 text-kaika-slate-700",
                isToday && !isSelected && "ring-2 ring-kaika-lavender-400 ring-offset-2 bg-kaika-lavender-50 text-kaika-slate-900",
                isSelected && "bg-gradient-to-br from-kaika-lavender-500 to-kaika-peach-400 text-white shadow-soft scale-105",
                !isSelected && !isFuture && !isToday && "text-kaika-slate-700"
              )}
              whileHover={!isFuture ? { scale: 1.08, y: -2 } : undefined}
              whileTap={!isFuture ? { scale: 0.95 } : undefined}
            >
              {day}
              {hasEntry && !isSelected && (
                <motion.span 
                  className="absolute bottom-2 w-2 h-2 rounded-full bg-kaika-mint-500"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500 }}
                />
              )}
              {hasEntry && isSelected && (
                <motion.span 
                  className="absolute bottom-2 w-2 h-2 rounded-full bg-white/90"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Legend - Premium design */}
      <div className="flex items-center justify-center gap-6 mt-6 pt-6 border-t border-kaika-slate-100/60">
        <div className="flex items-center gap-2 text-xs text-kaika-slate-600 font-medium">
          <span className="w-2.5 h-2.5 rounded-full bg-kaika-mint-500 shadow-sm" />
          <span>Jour avec entrée</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-kaika-slate-600 font-medium">
          <span className="w-4 h-4 rounded ring-2 ring-kaika-lavender-400 ring-offset-1 bg-kaika-lavender-50" />
          <span>Aujourd&apos;hui</span>
        </div>
      </div>
    </div>
  );
}



