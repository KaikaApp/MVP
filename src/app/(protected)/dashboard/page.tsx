"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { useNotesStore } from "@/lib/stores/notes";
import { computeWritingStats } from "@/lib/notes/stats";
import { pickWritingIdeasForDay, themeEmoji, themeLabel } from "@/lib/notes/ideas";
import { displayTitle } from "@/lib/notes/model";
import type { JournalEntry, MomentumData, UserActivityState } from "@/lib/types";
import { WeekActivity } from "@/components/dashboard/WeekActivity";
import { useAuthStore } from "@/lib/stores/auth";
import { useRitualsStore, useRitualsData } from "@/lib/stores/rituals";
import { AnimatedPage } from "@/components/app/animated-page";
import { OnboardingTutorial } from "@/components/app/onboarding-tutorial";
import {
  WelcomeHeader,
  MomentumGauge,
  QuickActionCard,
  DailyRitual,
  WritingIdeas,
  LastEntryPreview,
  SoftStreak,
} from "@/components/dashboard";
import {
  PenLine,
  NotebookPen,
  BookOpen,
  Cat,
  Heart,
  Wrench,
  CalendarDays,
  FolderOpen,
  BarChart3,
  Sparkles,
} from "lucide-react";
import { isFeatureEnabled, Feature } from "@/lib/feature-flags";
import { effectsSlow, spatialSlow } from "@/components/m3";

// Type pour les actions rapides
type QuickActionColor = "rose" | "lilas" | "peach" | "lavender" | "gold" | "mint";

interface QuickAction {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  color?: QuickActionColor;
  variant?: "primary" | "secondary";
  badge?: string;
  feature?: Feature;
  className?: string;
}

// Toutes les actions rapides avec leur feature associée
const allQuickActions: QuickAction[] = [
  {
    href: "/notes/new",
    icon: <PenLine className="w-6 h-6" />,
    title: "Écrire",
    description: "Déposer une pensée",
    variant: "primary",
    feature: "notes",
    className: "sm:col-span-2 lg:col-span-1",
  },
  {
    href: "/notes",
    icon: <NotebookPen className="w-5 h-5" />,
    title: "Mes notes",
    description: "Tous tes écrits",
    color: "mint",
    feature: "notes",
  },
  {
    href: "/daily",
    icon: <CalendarDays className="w-5 h-5" />,
    title: "Journal quotidien",
    description: "Ton parcours jour par jour",
    color: "lavender",
    feature: "daily",
  },
  {
    href: "/binders",
    icon: <FolderOpen className="w-5 h-5" />,
    title: "Classeurs",
    description: "Organiser tes écrits",
    color: "gold",
    feature: "binders",
  },
  {
    href: "/kaidex",
    icon: <Cat className="w-5 h-5" />,
    title: "Kaidex",
    description: "Découvrir ton bestiaire",
    color: "peach",
    feature: "kaidex",
  },
  {
    href: "/atelier",
    icon: <Wrench className="w-5 h-5" />,
    title: "Atelier",
    description: "Personnalise ton espace",
    color: "rose",
    feature: "atelier",
  },
  {
    href: "/recap",
    icon: <BarChart3 className="w-5 h-5" />,
    title: "Ma semaine",
    description: "Tes sept derniers jours",
    color: "lavender",
    feature: "dashboard",
  },
  {
    href: "/mot-du-jour",
    icon: <Sparkles className="w-5 h-5" />,
    title: "Le mot du jour",
    description: "Un mot à glisser",
    color: "gold",
    feature: "dashboard",
  },
  {
    href: "/fables",
    icon: <BookOpen className="w-5 h-5" />,
    title: "Fables",
    description: "Lire ou créer",
    color: "lilas",
    feature: "fables",
  },
  {
    href: "/complice",
    icon: <Heart className="w-5 h-5" />,
    title: "Complice",
    description: "Écrire à deux",
    color: "rose",
    feature: "complice",
  },
];

// Composant qui affiche les actions filtrées selon les feature flags
function QuickActionsGrid() {
  const filteredActions = useMemo(() => {
    return allQuickActions.filter(action => {
      if (!action.feature) return true;
      return isFeatureEnabled(action.feature);
    });
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredActions.map((action, index) => (
        <QuickActionCard
          key={action.href}
          index={index}
          href={action.href}
          icon={action.icon}
          title={action.title}
          description={action.description}
          variant={action.variant}
          color={action.color}
          badge={action.badge}
          className={action.className}
        />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const notes = useNotesStore((state) => state.notes);
  const loaded = useNotesStore((state) => state.loaded);
  const fetchAll = useNotesStore((state) => state.fetchAll);

  // Rituals data - extraire les fonctions individuellement pour éviter les re-renders
  const fetchDailyRitual = useRitualsStore((state) => state.fetchDailyRitual);
  const { dailyRitual, loading: ritualsLoading } = useRitualsData();

  // Tutorial state
  const [showTutorial, setShowTutorial] = useState(false);
  // Heure de référence des statistiques, lue après le montage (pas pendant le rendu).
  const [now, setNow] = useState<Date | null>(null);

  // Données fraîches à chaque ouverture (les écritures du mobile comprises).
  useEffect(() => {
    setNow(new Date());
    void fetchAll(true);
  }, [fetchAll]);

  // Rituel du jour
  useEffect(() => {
    if (user?.id) {
      fetchDailyRitual(user.id);
    }
  }, [user?.id, fetchDailyRitual]);

  // Statistiques calculées depuis les notes (mêmes règles que l'accueil mobile).
  const stats = useMemo(() => (now ? computeWritingStats(notes, now) : null), [notes, now]);

  const dashboardData = useMemo(() => {
    const last = stats?.lastNote ?? null;
    const lastEntry: JournalEntry | null = last
      ? {
          id: last.id,
          user_id: last.ownerId,
          title: displayTitle(last),
          content: last.content,
          mood: last.emotion ?? "",
          created_at: last.createdAt,
          updated_at: last.updatedAt,
        }
      : null;
    const daysSinceLast =
      last && now ? Math.floor((now.getTime() - new Date(last.createdAt).getTime()) / (1000 * 60 * 60 * 24)) : null;
    const activityState: UserActivityState =
      !stats || stats.totalNotes === 0 ? "new" : daysSinceLast !== null && daysSinceLast > 7 ? "inactive" : "active";
    const momentum: MomentumData = {
      score: stats?.momentum ?? 0,
      daysWrittenThisWeek: stats?.daysWrittenThisWeek ?? 0,
      streak: stats?.currentStreak ?? 0,
      trend: stats?.trend ?? "stable",
      lastWrittenAt: last?.createdAt ?? null,
    };
    return {
      lastEntry,
      activityState,
      momentum,
      streak: { current: stats?.currentStreak ?? 0, longest: stats?.bestStreak ?? 0 },
      daysSinceLast,
    };
  }, [stats, now]);

  // Trois idées du jour, stables sur la journée (même sélection que le mobile).
  const writingIdeas = useMemo(
    () =>
      now
        ? pickWritingIdeasForDay(now, 3).map((idea) => ({
            key: String(idea.index),
            text: idea.text,
            emoji: themeEmoji(idea.theme),
            themeLabel: themeLabel(idea.theme),
            href: `/notes/new?idea=${idea.index}`,
          }))
        : [],
    [now]
  );

  // Check if user should see tutorial
  useEffect(() => {
    if (user && loaded) {
      const hasSeenTutorial = user.user_metadata?.onboarding_completed === true;

      // Check if user was recently created
      const userCreatedAt = new Date(user.created_at);
      const minutesSinceCreation = (Date.now() - userCreatedAt.getTime()) / (1000 * 60);
      const isNewUser = minutesSinceCreation < 10;

      // Check if user has no notes
      const hasNoEntries = notes.filter((n) => !n.deletedAt).length === 0;

      if (!hasSeenTutorial && (isNewUser || hasNoEntries)) {
        const timer = setTimeout(() => {
          setShowTutorial(true);
        }, 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [user, notes, loaded]);

  // Refresh daily ritual
  const userId = user?.id;
  const handleRefreshRitual = useCallback(() => {
    if (userId) {
      fetchDailyRitual(userId);
    }
  }, [userId, fetchDailyRitual]);

  const daysSinceLastEntry = dashboardData.activityState === "inactive" ? dashboardData.daysSinceLast : null;

  return (
    <AnimatedPage>
      {/* Onboarding Tutorial */}
      <OnboardingTutorial
        open={showTutorial}
        onClose={() => setShowTutorial(false)}
      />

      {/* Header avec jauge d'élan */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-10">
        <WelcomeHeader
          user={user}
          activityState={dashboardData.activityState}
          daysSinceLastEntry={daysSinceLastEntry}
          className="flex-1"
        />

        {/* Jauge d'élan - visible uniquement si l'utilisateur a écrit */}
        {dashboardData.activityState !== "new" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ scale: { ...spatialSlow, delay: 0.2 }, opacity: { ...effectsSlow, delay: 0.2 } }}
            className="flex-shrink-0 self-center lg:self-start"
          >
            <MomentumGauge momentum={dashboardData.momentum} size="md" />
          </motion.div>
        )}
      </div>

      {/* Actions rapides */}
      <section className="mb-10" aria-label="Actions rapides">
        <QuickActionsGrid />
      </section>

      {/* Rituel du jour */}
      <section className="mb-10">
        <DailyRitual
          ritual={dailyRitual}
          loading={ritualsLoading}
          onRefresh={handleRefreshRitual}
        />
      </section>

      {/* Grille : Idées + Dernier écrit */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Idées d'écriture */}
        <WritingIdeas ideas={writingIdeas} loading={!now} moreHref="/ideas" />

        {/* Dernier écrit */}
        {dashboardData.lastEntry && (
          <LastEntryPreview entry={dashboardData.lastEntry} />
        )}
      </div>

      {/* Activité de la semaine et record */}
      {stats && stats.totalNotes > 0 && (
        <section className="mb-10" aria-label="Activité de la semaine">
          <WeekActivity
            week={stats.week}
            bestStreak={stats.bestStreak}
            totalNotes={stats.totalNotes}
            daysWrittenLast14={stats.daysWrittenLast14}
          />
        </section>
      )}

      {/* Suivi doux */}
      <section>
        <SoftStreak
          streak={dashboardData.streak.current}
          daysWrittenThisWeek={dashboardData.momentum.daysWrittenThisWeek}
          activityState={dashboardData.activityState}
        />
      </section>
    </AnimatedPage>
  );
}
