"use client";

/**
 * Historique navigable jour par jour : mon écrit et celui de mon complice.
 * Son texte n'est lisible que si j'ai moi aussi écrit ce jour-là (RLS de
 * duo_entries) ; sinon on indique seulement s'il a écrit.
 */
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { IconButton, Skeleton } from "@/components/m3";
import { useCompliceStore } from "@/lib/stores/complice";
import type { CompliceEntry } from "@/lib/complice/types";
import { findEmotion } from "@/lib/shared/emotions";
import { addDays, localDay, parseLocalDay } from "@/lib/shared/local-day";

interface DayState {
  mine: CompliceEntry | null;
  partner: CompliceEntry | null;
  partnerWrote: boolean;
}

export function CompliceHistory() {
  const duo = useCompliceStore((s) => s.duo);
  const fetchDay = useCompliceStore((s) => s.fetchDay);
  const [day, setDay] = useState(() => localDay());
  const [state, setState] = useState<DayState | null>(null);
  const today = localDay();
  const firstDay = duo ? localDay(new Date(duo.created_at)) : today;

  useEffect(() => {
    if (!duo) return;
    let cancelled = false;
    setState(null);
    fetchDay(day).then((result) => {
      if (!cancelled) setState(result);
    });
    return () => {
      cancelled = true;
    };
  }, [day, duo, fetchDay]);

  const label = parseLocalDay(day).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const partnerName = duo?.partnerName || "Ton complice";

  return (
    <section className="rounded-[28px] bg-m3-surface-container-low p-5" aria-labelledby="complice-history-title">
      <div className="mb-4 flex items-center justify-between gap-2">
        <IconButton label="Jour précédent" onClick={() => setDay((d) => addDays(d, -1))} disabled={day <= firstDay}>
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </IconButton>
        <h2 id="complice-history-title" className="text-center type-title-m capitalize text-m3-on-surface" aria-live="polite">
          {day === today ? "Aujourd'hui" : label}
        </h2>
        <IconButton label="Jour suivant" onClick={() => setDay((d) => addDays(d, 1))} disabled={day >= today}>
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </IconButton>
      </div>

      {!state ? (
        <div className="space-y-3" role="status" aria-label="Chargement">
          <Skeleton className="h-24 rounded-[20px]" />
          <Skeleton className="h-24 rounded-[20px]" />
        </div>
      ) : (
        <motion.div key={day} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <EntryBlock title="Moi" entry={state.mine} empty="Tu n'as pas écrit ce jour-là." />
          {state.partner ? (
            <EntryBlock title={partnerName} entry={state.partner} empty="" />
          ) : (
            <div className="flex items-start gap-3 rounded-[20px] bg-m3-surface-container p-4">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-m3-on-surface-variant" aria-hidden="true" />
              <p className="type-body-m text-m3-on-surface-variant">
                {state.partnerWrote
                  ? state.mine
                    ? `${partnerName} a écrit ce jour-là.`
                    : `${partnerName} a écrit ce jour-là. Son texte se dévoile quand vous avez écrit tous les deux.`
                  : `${partnerName} n'a pas écrit ce jour-là.`}
              </p>
            </div>
          )}
        </motion.div>
      )}
    </section>
  );
}

function EntryBlock({ title, entry, empty }: { title: string; entry: CompliceEntry | null; empty: string }) {
  const emotion = findEmotion(entry?.mood);
  return (
    <article className="rounded-[20px] bg-m3-surface-container p-4">
      <p className="mb-1 flex items-center gap-2 type-label-l text-m3-on-surface-variant">
        {title}
        {emotion && (
          <span title={emotion.label}>
            <span aria-hidden="true">{emotion.emoji}</span>
            <span className="sr-only">Humeur : {emotion.label}</span>
          </span>
        )}
      </p>
      {entry?.content.trim() ? (
        <p className="whitespace-pre-wrap type-body-l text-m3-on-surface">{entry.content}</p>
      ) : (
        <p className="type-body-m text-m3-on-surface-variant">{empty}</p>
      )}
    </article>
  );
}
