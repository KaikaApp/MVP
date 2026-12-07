"use client";

import { motion } from "framer-motion";
import { Calendar, CalendarCheck, Flame, Clock, TrendingUp } from "lucide-react";
import {
  ShapeBadge,
  WavyProgress,
  spatialFast,
  effectsDefault,
  type ShapeTone,
  type ShapeName,
} from "@/components/m3";
import { cn } from "@/lib/utils";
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
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      {/* Progression de la semaine */}
      <section
        className="col-span-2 rounded-[28px] bg-m3-surface-container-low p-5 text-m3-on-surface sm:p-6"
        aria-labelledby="complice-week-title"
      >
        <motion.div className="mb-5 flex items-center gap-4" initial="rest" animate="rest" whileHover="hover">
          <ShapeBadge shape="cookie9" tone="secondary" className="h-12 w-12">
            <Calendar className="h-5 w-5" aria-hidden="true" />
          </ShapeBadge>
          <div>
            <h3 id="complice-week-title" className="type-title-m text-m3-on-surface">Cette semaine</h3>
            <p className="type-body-s text-m3-on-surface-variant">
              {formatDateDisplay(weekStartDate)} — {formatDateDisplay(weekEndDate)}
            </p>
          </div>
        </motion.div>

        {/* Barre de progression */}
        <WavyProgress value={weekProgress / 100} label={`Semaine écoulée à ${weekProgress} %`} />

        <div className="mt-3 flex items-center justify-between type-label-m text-m3-on-surface-variant">
          <span>
            {daysRemaining} jour{daysRemaining > 1 ? "s" : ""} restant{daysRemaining > 1 ? "s" : ""}
          </span>
          <span className="tabular-nums">{weekProgress}%</span>
        </div>
      </section>

      {/* Mes jours écrits */}
      <DaysTile
        label="Toi"
        value={myDaysWritten}
        icon={<Flame className="h-5 w-5" aria-hidden="true" />}
        tone="tertiary"
        shape="cookie6"
        fill="bg-m3-tertiary"
      />

      {/* Jours du partenaire */}
      <DaysTile
        label="Complice"
        value={partnerDaysWritten}
        icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
        tone="secondary"
        shape="clover4"
        fill="bg-m3-secondary"
      />
    </div>
  );
}

/* Tuile « jours écrits » : valeur, unité et 7 segments de la semaine */
function DaysTile({
  label,
  value,
  icon,
  tone,
  shape,
  fill,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: ShapeTone;
  shape: ShapeName;
  fill: string;
}) {
  return (
    <motion.div
      className="rounded-[24px] bg-m3-surface-container-low p-4 text-m3-on-surface sm:p-5"
      initial="rest"
      animate="rest"
      whileHover="hover"
    >
      <div className="mb-3 flex items-center gap-3">
        <ShapeBadge shape={shape} tone={tone} className="h-10 w-10">
          {icon}
        </ShapeBadge>
        <span className="type-label-l text-m3-on-surface-variant">{label}</span>
      </div>
      <p className="flex items-baseline gap-1">
        <motion.span
          key={value}
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ scale: spatialFast, opacity: effectsDefault }}
          className="text-[1.75rem] font-semibold leading-tight tabular-nums text-m3-on-surface"
        >
          {value}
        </motion.span>
        <span className="type-body-m text-m3-on-surface-variant">/7 jours</span>
      </p>
      <div className="mt-3 flex gap-1" aria-hidden="true">
        {[...Array(7)].map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-2 flex-1 transition-[border-radius] duration-300",
              i < value ? cn(fill, "rounded-full") : "rounded-[3px] bg-m3-surface-container-highest"
            )}
          />
        ))}
      </div>
    </motion.div>
  );
}

// Version compacte pour le header
export function CompliceStatsCompact() {
  const { currentWeekStats } = useCompliceData();

  if (!currentWeekStats) return null;

  return (
    <div className="flex items-center gap-4 type-label-m text-m3-on-surface-variant">
      <div className="flex items-center gap-1.5">
        <Flame className="h-3.5 w-3.5 text-m3-tertiary" aria-hidden="true" />
        <span>{currentWeekStats.myDaysWritten}/7</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5 text-m3-secondary" aria-hidden="true" />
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

  const regularityTone = (value: number) =>
    value >= 80
      ? "bg-m3-success-container text-m3-on-success-container"
      : value >= 50
      ? "bg-m3-tertiary-container text-m3-on-tertiary-container"
      : "bg-m3-error-container text-m3-on-error-container";

  return (
    <motion.article
      className="rounded-[28px] bg-m3-surface-container-low p-5 text-m3-on-surface sm:p-6"
      initial="rest"
      animate="rest"
      whileHover="hover"
    >
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="type-title-m text-m3-on-surface">Récap</h3>
          <p className="type-body-s text-m3-on-surface-variant">
            {formatDateDisplay(weekStart)} — {formatDateDisplay(weekEnd)}
          </p>
        </div>
        <ShapeBadge shape="cookie9" tone="tertiary" className="h-12 w-12">
          <CalendarCheck className="h-5 w-5" aria-hidden="true" />
        </ShapeBadge>
      </div>

      {/* Stats personnelles */}
      <dl className="mb-5 flex flex-col gap-0.5">
        {[
          { label: "Jours écrits", value: `${myDaysWritten} / 7` },
          { label: "Mots écrits", value: myTotalWords.toLocaleString() },
          { label: "Temps d'écriture", value: formatDuration(myTotalDuration) },
        ].map((row) => (
          <div key={row.label} className="m3-segment flex items-center justify-between bg-m3-surface-container px-4 py-3">
            <dt className="type-body-m text-m3-on-surface-variant">{row.label}</dt>
            <dd className="type-title-s tabular-nums text-m3-on-surface">{row.value}</dd>
          </div>
        ))}
        <div className="m3-segment flex items-center justify-between bg-m3-surface-container px-4 py-3">
          <dt className="type-body-m text-m3-on-surface-variant">Régularité</dt>
          <dd className={cn("rounded-full px-3 py-0.5 type-label-l tabular-nums", regularityTone(myRegularity))}>
            {myRegularity}%
          </dd>
        </div>
      </dl>

      {/* Stats partenaire (limité) */}
      <div className="flex items-center justify-between gap-3 border-t border-m3-outline-variant pt-4">
        <span className="type-body-m text-m3-on-surface-variant">Ton complice</span>
        <div className="flex items-center gap-2">
          <span className="type-title-s text-m3-on-surface">{partnerDaysWritten} jours</span>
          <span className={cn("rounded-full px-2.5 py-0.5 type-label-m tabular-nums", regularityTone(partnerRegularity))}>
            {partnerRegularity}%
          </span>
        </div>
      </div>
    </motion.article>
  );
}
