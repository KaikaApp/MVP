"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { effectsDefault, spatialDefault, spatialFast } from "@/components/m3";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { localDayKey } from "@/lib/notes/model";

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
  // Jour local (et non UTC : après minuit en France, toISOString donnerait la veille).
  const today = localDayKey();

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

  // Sens du changement de mois, pour faire glisser la grille du bon côté (purement visuel).
  const monthKey = year * 12 + month;
  const [prevMonthKey, setPrevMonthKey] = useState(monthKey);
  const [direction, setDirection] = useState(1);
  if (prevMonthKey !== monthKey) {
    setDirection(monthKey > prevMonthKey ? 1 : -1);
    setPrevMonthKey(monthKey);
  }

  return (
    <div className="mx-auto max-w-3xl rounded-[28px] bg-m3-surface-container-low p-4 text-m3-on-surface sm:p-8">
      {/* En-tête : mois + navigation */}
      <div className="mb-6 flex items-center justify-between gap-2">
        <motion.button
          type="button"
          onClick={onPrevMonth}
          aria-label="Mois précédent"
          className="state-layer flex h-12 w-12 items-center justify-center rounded-full text-m3-on-surface-variant"
          whileTap={{ scale: 0.88, x: -2 }}
          transition={spatialFast}
        >
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </motion.button>
        <div className="relative flex-1 overflow-hidden text-center" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.h2
              key={monthKey}
              custom={direction}
              className="type-headline-s text-m3-on-surface sm:type-headline-m"
              variants={{
                enter: (d: number) => ({ x: 40 * d, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (d: number) => ({ x: -40 * d, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ x: spatialDefault, opacity: effectsDefault }}
            >
              {MONTHS[month - 1]} {year}
            </motion.h2>
          </AnimatePresence>
        </div>
        <motion.button
          type="button"
          onClick={onNextMonth}
          aria-label="Mois suivant"
          className="state-layer flex h-12 w-12 items-center justify-center rounded-full text-m3-on-surface-variant"
          whileTap={{ scale: 0.88, x: 2 }}
          transition={spatialFast}
        >
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </motion.button>
      </div>

      {/* Jours de la semaine */}
      <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2">
        {DAYS_OF_WEEK.map((day) => (
          <div
            key={day}
            className="text-center type-label-m uppercase tracking-wider text-m3-on-surface-variant"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Grille du mois */}
      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={monthKey}
            custom={direction}
            className="space-y-1 sm:space-y-2"
            variants={{
              enter: (d: number) => ({ x: 60 * d, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: -60 * d, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ x: spatialDefault, opacity: effectsDefault }}
          >
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="grid grid-cols-7 gap-1 sm:gap-2">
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
                      type="button"
                      onClick={() => !isFuture && onSelectDate(dateString)}
                      disabled={isFuture}
                      aria-label={`${day} ${MONTHS[month - 1]} ${year}${hasEntry ? ", avec une entrée" : ""}${isToday ? ", aujourd'hui" : ""}`}
                      aria-current={isToday ? "date" : undefined}
                      aria-pressed={isSelected}
                      className={cn(
                        "m3-day state-layer relative flex aspect-square min-h-[40px] flex-col items-center justify-center tabular-nums sm:min-h-[56px]",
                        hasEntry ? "type-title-m sm:text-lg" : "type-body-l",
                        isFuture && "cursor-not-allowed opacity-[0.38]",
                        !isSelected && !hasEntry && "text-m3-on-surface",
                        !isSelected && hasEntry && "bg-m3-primary-container font-semibold text-m3-on-primary-container",
                        isToday && !isSelected && "shadow-[inset_0_0_0_2px_rgb(var(--m3-primary))]",
                        isSelected && "m3-day-selected bg-m3-primary font-semibold text-m3-on-primary elev-1"
                      )}
                      whileTap={!isFuture ? { scale: 0.9 } : undefined}
                      transition={spatialFast}
                    >
                      {day}
                      {/* Pastille : jour avec entrée */}
                      {hasEntry && (
                        <motion.span
                          className={cn(
                            "absolute bottom-1.5 h-1 w-1 rounded-full sm:bottom-2 sm:h-1.5 sm:w-1.5",
                            isSelected ? "bg-m3-on-primary/90" : "bg-m3-on-primary-container"
                          )}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={spatialFast}
                          aria-hidden="true"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Légende */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-m3-outline-variant pt-5">
        <div className="flex items-center gap-2 type-label-l text-m3-on-surface-variant">
          <span className="h-4 w-4 rounded-full bg-m3-primary-container" aria-hidden="true" />
          <span>Jour avec entrée</span>
        </div>
        <div className="flex items-center gap-2 type-label-l text-m3-on-surface-variant">
          <span className="h-4 w-4 rounded-full shadow-[inset_0_0_0_2px_rgb(var(--m3-primary))]" aria-hidden="true" />
          <span>Aujourd&apos;hui</span>
        </div>
      </div>
    </div>
  );
}
