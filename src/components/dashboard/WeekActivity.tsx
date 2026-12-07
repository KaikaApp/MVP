"use client";

/**
 * Activité de la semaine (lundi → dimanche), record de série et régularité
 * sur 14 jours — mêmes indicateurs que l'accueil mobile.
 */
import { motion } from "framer-motion";
import { Trophy, CalendarCheck2, NotebookPen } from "lucide-react";
import { Card, CardContent } from "@/components/m3/ui/card";
import { enterUp, spatialFast } from "@/components/m3";
import { MOMENTUM_WINDOW_DAYS, type WritingStats } from "@/lib/notes/stats";
import { cn } from "@/lib/utils";

const DAY_NAMES = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

export function WeekActivity({
  week,
  bestStreak,
  totalNotes,
  daysWrittenLast14,
  className,
}: {
  week: WritingStats["week"];
  bestStreak: number;
  totalNotes: number;
  daysWrittenLast14: number;
  className?: string;
}) {
  return (
    <motion.div className={className} {...enterUp(0.12)}>
      <Card>
        <CardContent className="flex flex-col gap-6 p-5 pt-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h3 className="mb-3 type-title-m text-m3-on-surface">Cette semaine</h3>
            <ol className="flex gap-2" aria-label="Jours écrits cette semaine">
              {week.map((d, i) => (
                <motion.li
                  key={d.day}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ ...spatialFast, delay: 0.05 * i }}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-full type-label-l",
                      d.written
                        ? "bg-m3-primary text-m3-on-primary"
                        : d.isFuture
                        ? "border border-dashed border-m3-outline-variant text-m3-on-surface-variant/60"
                        : "bg-m3-surface-container-highest text-m3-on-surface-variant",
                      d.isToday && !d.written && "ring-2 ring-m3-primary"
                    )}
                    aria-label={`${DAY_NAMES[i]} : ${d.written ? "écrit" : d.isFuture ? "à venir" : "pas d'écrit"}`}
                  >
                    {d.label}
                  </span>
                </motion.li>
              ))}
            </ol>
          </div>
          <dl className="grid grid-cols-3 gap-4 sm:gap-6">
            <Stat icon={<Trophy className="h-4 w-4" />} label="Record" value={`${bestStreak} j`} />
            <Stat
              icon={<CalendarCheck2 className="h-4 w-4" />}
              label={`Sur ${MOMENTUM_WINDOW_DAYS} jours`}
              value={`${daysWrittenLast14}`}
            />
            <Stat icon={<NotebookPen className="h-4 w-4" />} label="Notes" value={totalNotes.toLocaleString("fr-FR")} />
          </dl>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 type-label-m text-m3-on-surface-variant">
        <span aria-hidden="true">{icon}</span>
        {label}
      </dt>
      <dd className="mt-1 type-title-l tabular-nums text-m3-on-surface">{value}</dd>
    </div>
  );
}
