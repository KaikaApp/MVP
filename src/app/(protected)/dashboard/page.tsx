"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { useJournalStore, useDashboardData } from "@/lib/stores/journal";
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
  BookOpen,
  Cat,
  Heart,
  Wrench,
  CalendarDays,
  FolderOpen,
} from "lucide-react";
import { isFeatureEnabled, Feature } from "@/lib/feature-flags";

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
    href: "/journal/new",
    icon: <PenLine className="w-6 h-6" />,
    title: "Écrire",
    description: "Déposer une pensée",
    variant: "primary",
    feature: "journal",
    className: "sm:col-span-2 lg:col-span-1",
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
      {filteredActions.map((action) => (
        <QuickActionCard
          key={action.href}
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
  const fetchEntries = useJournalStore((state) => state.fetchEntries);
  const loading = useJournalStore((state) => state.loading);
  const entries = useJournalStore((state) => state.entries);

  // Dashboard data (momentum, streak, etc.)
  const dashboardData = useDashboardData();

  // Rituals data - extraire les fonctions individuellement pour éviter les re-renders
  const fetchDailyRitual = useRitualsStore((state) => state.fetchDailyRitual);
  const fetchWritingIdeas = useRitualsStore((state) => state.fetchWritingIdeas);
  const { dailyRitual, writingIdeas, loading: ritualsLoading } = useRitualsData();

  // Tutorial state
  const [showTutorial, setShowTutorial] = useState(false);

  // Fetch data on mount
  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  // Fetch rituals when user is available
  useEffect(() => {
    if (user?.id) {
      fetchDailyRitual(user.id);
      fetchWritingIdeas(3, user.id);
    }
  }, [user?.id, fetchDailyRitual, fetchWritingIdeas]);

  // Check if user should see tutorial
  useEffect(() => {
    if (user && !loading) {
      const hasSeenTutorial = user.user_metadata?.onboarding_completed === true;

      // Check if user was recently created
      const userCreatedAt = new Date(user.created_at);
      const now = new Date();
      const minutesSinceCreation =
        (now.getTime() - userCreatedAt.getTime()) / (1000 * 60);
      const isNewUser = minutesSinceCreation < 10;

      // Check if user has no entries
      const hasNoEntries = entries.length === 0;

      if (!hasSeenTutorial && (isNewUser || hasNoEntries)) {
        const timer = setTimeout(() => {
          setShowTutorial(true);
        }, 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [user, entries.length, loading]);

  // Refresh daily ritual
  const handleRefreshRitual = useCallback(() => {
    if (user?.id) {
      fetchDailyRitual(user.id);
    }
  }, [user?.id, fetchDailyRitual]);

  // Activity criteria for header
  const daysSinceLastEntry = useMemo(() => {
    if (dashboardData.activityState !== "inactive") return null;
    const now = Date.now();
    const lastEntryDate = dashboardData.lastEntry?.created_at 
      ? new Date(dashboardData.lastEntry.created_at).getTime() 
      : now;
    return Math.floor((now - lastEntryDate) / (1000 * 60 * 60 * 24));
  }, [dashboardData.activityState, dashboardData.lastEntry?.created_at]);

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
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="flex-shrink-0"
          >
            <MomentumGauge momentum={dashboardData.momentum} size="md" />
          </motion.div>
        )}
      </div>

      {/* Actions rapides */}
      <motion.section
        className="mb-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <QuickActionsGrid />
      </motion.section>

      {/* Rituel du jour */}
      <motion.section
        className="mb-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <DailyRitual
          ritual={dailyRitual}
          loading={ritualsLoading}
          onRefresh={handleRefreshRitual}
        />
      </motion.section>

      {/* Grille : Idées + Dernier écrit */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Idées d'écriture */}
        <WritingIdeas ideas={writingIdeas} loading={ritualsLoading} />

        {/* Dernier écrit */}
        {dashboardData.lastEntry && (
          <LastEntryPreview entry={dashboardData.lastEntry} />
        )}
      </div>

      {/* Suivi doux */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <SoftStreak
          streak={dashboardData.streak.current}
          daysWrittenThisWeek={dashboardData.momentum.daysWrittenThisWeek}
          activityState={dashboardData.activityState}
        />
      </motion.section>
    </AnimatedPage>
  );
}
