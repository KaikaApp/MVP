"use client";

/**
 * Ma semaine : bilan des sept derniers jours glissants (weekly_recap_page
 * du mobile), recalculé depuis les notes à chaque ouverture, puis « le mois
 * écoulé » relu par Emma (Kaika+).
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, Clock, Flame, Heart, Images, LifeBuoy, PenLine, TrendingUp, Type, Feather, CalendarRange } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { Button } from "@/components/m3/ui/button";
import { PageHeader, ShapeBadge, Skeleton, StatTile, enterUp } from "@/components/m3";
import { useNotesStore } from "@/lib/stores/notes";
import { usePremium } from "@/lib/shared/use-premium";
import { KAIKA_PLUS_OFFERED } from "@/lib/shared/premium-status";
import { createClient } from "@/lib/supabase/client";
import { detectCrisis } from "@/lib/shared/crisis";
import { emotionInfo } from "@/lib/notes/model";
import {
  EMPTY_INSIGHTS,
  buildInsightsExcerpt,
  computeWeeklyRecap,
  estimatedMinutes,
  insightsIsEmpty,
  parseInsights,
  progressPercent,
  recapHeadline,
  recapProgressText,
  type EmotionalInsights,
} from "@/lib/home/weekly";

function weekdayLabel(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const s = new Date(y, m - 1, d).toLocaleDateString("fr-FR", { weekday: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function RecapPage() {
  const notes = useNotesStore((s) => s.notes);
  const loaded = useNotesStore((s) => s.loaded);
  const fetchAll = useNotesStore((s) => s.fetchAll);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const recap = useMemo(() => computeWeeklyRecap(notes), [notes]);
  const percent = progressPercent(recap);
  const minutes = estimatedMinutes(recap.wordsWritten);
  const mood = emotionInfo(recap.dominantMood);

  return (
    <AnimatedPage>
      <PageHeader
        icon={<CalendarDays className="h-7 w-7" aria-hidden="true" />}
        shape="cookie9"
        tone="primary"
        title="Ma semaine"
        subtitle="Vos sept derniers jours d'écriture, relus avec douceur."
      />

      {!loaded ? (
        <div className="space-y-4" role="status" aria-label="Relecture de la semaine">
          <Skeleton className="h-10 w-2/3" />
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-28 rounded-[24px]" />
            ))}
          </div>
          <Skeleton className="h-40 rounded-[28px]" />
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-8">
          {recap.notesWritten === 0 ? (
            <motion.section {...enterUp(0.05)} className="rounded-[28px] bg-m3-surface-container-low p-8 text-center">
              <div className="mx-auto mb-4 w-fit">
                <ShapeBadge shape="cookie9" tone="secondary" className="h-16 w-16">
                  <Feather className="h-7 w-7" aria-hidden="true" />
                </ShapeBadge>
              </div>
              <h2 className="mb-2 type-headline-s text-m3-on-surface">Une semaine silencieuse</h2>
              <p className="type-body-l text-m3-on-surface-variant">
                Rien d&apos;écrit ces sept derniers jours.
                <br />
                Ce n&apos;est pas grave — la page reste ouverte.
              </p>
              <Button asChild className="mt-6">
                <Link href="/notes/new">
                  <PenLine aria-hidden="true" />
                  Écrire maintenant
                </Link>
              </Button>
            </motion.section>
          ) : (
            <>
              <motion.h2 {...enterUp(0.05)} className="type-headline-m text-m3-on-surface">
                {recapHeadline(recap)}
              </motion.h2>

              <motion.div {...enterUp(0.1)} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatTile
                  icon={<PenLine className="h-5 w-5" aria-hidden="true" />}
                  label={recap.notesWritten > 1 ? "écrits" : "écrit"}
                  value={recap.notesWritten}
                  tone="primary"
                  shape="cookie9"
                />
                <StatTile
                  icon={<Type className="h-5 w-5" aria-hidden="true" />}
                  label={recap.wordsWritten > 1 ? "mots" : "mot"}
                  value={recap.wordsWritten}
                  tone="secondary"
                  shape="clover4"
                />
                <StatTile
                  icon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}
                  label="jours"
                  value={`${recap.daysWritten}/7`}
                  tone="success"
                  shape="cookie6"
                />
              </motion.div>

              <motion.ul {...enterUp(0.16)} className="space-y-3 rounded-[28px] bg-m3-surface-container-low p-5 sm:p-6">
                <RecapLine icon={Clock}>
                  Environ {minutes} minute{minutes > 1 ? "s" : ""} passées à écrire.
                </RecapLine>
                {recap.bestDay && (
                  <RecapLine icon={Flame}>
                    Votre plus belle journée : {weekdayLabel(recap.bestDay)}, avec {recap.bestDayWords} mots.
                  </RecapLine>
                )}
                {mood && (
                  <RecapLine icon={Heart}>
                    Votre humeur dominante : {mood.emoji} {mood.label.toLowerCase()}.
                  </RecapLine>
                )}
                {percent !== null && <RecapLine icon={TrendingUp}>{recapProgressText(percent)}</RecapLine>}
              </motion.ul>

              <motion.div {...enterUp(0.2)}>
                <Button variant="outline" size="lg" asChild className="w-full">
                  <Link href="/album">
                    <Images aria-hidden="true" />
                    Revoir l&apos;album de la semaine
                  </Link>
                </Button>
              </motion.div>
            </>
          )}

          <MonthInsights />

          <p className="type-body-s text-m3-on-surface-variant">
            Ce bilan se recalcule à chaque ouverture : il suit les sept derniers jours, il ne fige rien.
          </p>
        </div>
      )}
    </AnimatedPage>
  );
}

function RecapLine({ icon: Icon, children }: { icon: typeof Clock; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 type-body-l text-m3-on-surface">
      <Icon className="mt-1 h-5 w-5 shrink-0 text-m3-on-surface-variant" aria-hidden="true" />
      <span>{children}</span>
    </li>
  );
}

type InsightsState = { phase: "idle" | "loading" | "done"; data: EmotionalInsights };

/**
 * « Le mois écoulé » : relecture des trente derniers jours par Emma
 * (`emma-insights`), Kaika+ uniquement. Comme sur mobile, la détresse est
 * détectée avant tout appel, et le silence remplace un message d'erreur.
 */
function MonthInsights() {
  // Vrai abonnement : `emma-insights` le vérifie côté serveur.
  const { hasKaikaPlus, loaded: premiumLoaded } = usePremium();
  const notes = useNotesStore((s) => s.notes);
  const loaded = useNotesStore((s) => s.loaded);
  const [state, setState] = useState<InsightsState>({ phase: "idle", data: EMPTY_INSIGHTS });

  useEffect(() => {
    if (!premiumLoaded || !hasKaikaPlus || !loaded || state.phase !== "idle") return;
    const excerpt = buildInsightsExcerpt(notes);
    let cancelled = false;
    const finish = (data: EmotionalInsights) => {
      if (!cancelled) setState({ phase: "done", data });
    };
    if (!excerpt) {
      finish(EMPTY_INSIGHTS);
    } else if (detectCrisis(excerpt)) {
      finish({ ...EMPTY_INSIGHTS, needsSupport: true });
    } else {
      setState({ phase: "loading", data: EMPTY_INSIGHTS });
      createClient()
        .functions.invoke("emma-insights", { body: { excerpt } })
        .then(({ data, error }) => finish(error ? EMPTY_INSIGHTS : parseInsights(data)))
        .catch(() => finish(EMPTY_INSIGHTS));
    }
    return () => {
      cancelled = true;
    };
  }, [premiumLoaded, hasKaikaPlus, loaded, notes, state.phase]);

  if (!premiumLoaded) return null;

  if (!hasKaikaPlus) {
    // Kaika+ pas encore en vente : pas de relecture, et rien à proposer.
    if (!KAIKA_PLUS_OFFERED) return null;
    return (
      <motion.section {...enterUp(0.26)} className="flex items-start gap-4 rounded-[28px] bg-m3-surface-container p-5">
        <ShapeBadge shape="cookie9" tone="tertiary" className="h-12 w-12 shrink-0">
          <CalendarRange className="h-5 w-5" aria-hidden="true" />
        </ShapeBadge>
        <div>
          <h2 className="type-title-m text-m3-on-surface">Le mois écoulé</h2>
          <p className="type-body-m text-m3-on-surface-variant">
            Emma relit vos trente derniers jours et vous dit ce qui revient, avec{" "}
            <Link href="/kaika-plus" className="text-m3-primary underline-offset-4 hover:underline">
              Kaika+
            </Link>
            .
          </p>
        </div>
      </motion.section>
    );
  }

  if (state.phase === "loading") {
    return <Skeleton className="h-40 rounded-[28px]" aria-label="Relecture du mois" />;
  }
  const insights = state.data;

  if (insights.needsSupport) {
    return (
      <motion.section {...enterUp(0.05)} className="rounded-[28px] bg-m3-secondary-container p-6 text-m3-on-secondary-container">
        <h2 className="mb-2 type-title-l">Ces dernières semaines ont l&apos;air d&apos;avoir été lourdes.</h2>
        <p className="mb-5 type-body-l opacity-90">
          Vous n&apos;êtes pas obligé de traverser ça seul. Quelqu&apos;un peut vous écouter, sans jugement et sans nom.
        </p>
        <Button asChild>
          <Link href="/sos">
            <LifeBuoy aria-hidden="true" />
            Trouver une écoute
          </Link>
        </Button>
      </motion.section>
    );
  }

  if (state.phase !== "done" || insightsIsEmpty(insights)) return null;

  return (
    <motion.section {...enterUp(0.05)} aria-labelledby="month-title" className="space-y-4 rounded-[28px] bg-m3-surface-container-low p-6">
      <h2 id="month-title" className="type-title-l text-m3-on-surface">
        Le mois écoulé
      </h2>
      {insights.movement && <p className="type-body-l text-m3-on-surface">{insights.movement}</p>}
      {insights.themes.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {insights.themes.map((t) => (
            <li key={t} className="inline-flex h-8 items-center rounded-full bg-m3-secondary-container px-3 type-label-l text-m3-on-secondary-container">
              {t}
            </li>
          ))}
        </ul>
      )}
      {insights.noticed.length > 0 && (
        <ul className="space-y-1.5">
          {insights.noticed.map((line) => (
            <li key={line} className="flex gap-2 type-body-m text-m3-on-surface">
              <span aria-hidden="true">•</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      )}
      {insights.invitation && <p className="type-body-m italic text-m3-on-surface-variant">{insights.invitation}</p>}
    </motion.section>
  );
}
