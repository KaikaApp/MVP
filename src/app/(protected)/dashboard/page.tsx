"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useJournalStore } from "@/lib/stores/journal";
import { useAuthStore } from "@/lib/stores/auth";
import { AnimatedPage, StaggerContainer, StaggerItem } from "@/components/app/animated-page";
import { EntryCard, EntryCardSkeleton } from "@/components/app/entry-card";
import { JournalEmptyState } from "@/components/app/empty-state";
import { StatsCard, StatsGrid } from "@/components/app/stats-card";
import { OnboardingTutorial } from "@/components/app/onboarding-tutorial";
import { getMoodEmoji, getMoodLabel } from "@/lib/utils";
import { PenLine, BookOpen, Heart, Sparkles, CalendarDays, FolderOpen, Settings } from "lucide-react";

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const entries = useJournalStore((state) => state.entries);
  const loading = useJournalStore((state) => state.loading);
  const fetchEntries = useJournalStore((state) => state.fetchEntries);
  const getStats = useJournalStore((state) => state.getStats);
  const [showTutorial, setShowTutorial] = useState(false);
  
  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  // Vérifier si l'utilisateur doit voir le tutoriel
  useEffect(() => {
    if (user && !loading) {
      const hasSeenTutorial = user.user_metadata?.onboarding_completed === true;
      
      // Vérifier si l'utilisateur vient d'être créé (moins de 10 minutes)
      const userCreatedAt = new Date(user.created_at);
      const now = new Date();
      const minutesSinceCreation = (now.getTime() - userCreatedAt.getTime()) / (1000 * 60);
      const isNewUser = minutesSinceCreation < 10;

      // Vérifier aussi si l'utilisateur n'a pas encore d'entrées (meilleur indicateur)
      const hasNoEntries = entries.length === 0;

      // Afficher le tutoriel si l'utilisateur ne l'a pas vu et qu'il est nouveau ou n'a pas d'entrées
      if (!hasSeenTutorial && (isNewUser || hasNoEntries)) {
        // Attendre un peu pour que la page se charge complètement
        const timer = setTimeout(() => {
          setShowTutorial(true);
        }, 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [user, entries.length, loading]);

  // Mémoiser les stats pour éviter les recalculs inutiles
  const stats = useMemo(() => getStats(), [getStats]);
  const recentEntries = useMemo(() => entries.slice(0, 5), [entries]);

  // Get greeting based on time of day - mémorisé
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bonjour";
    if (hour < 18) return "Bon après-midi";
    return "Bonsoir";
  }, []);

  // Get user display name - mémorisé
  const displayName = useMemo(() => {
    if (!user) return null;
    // Essayer d'abord les métadonnées utilisateur (nom complet)
    const fullName = user.user_metadata?.name || user.user_metadata?.full_name;
    if (fullName) {
      // Extraire le prénom si c'est un nom complet
      const firstName = fullName.split(" ")[0];
      return firstName;
    }
    // Sinon, utiliser le début de l'email
    if (user.email) {
      return user.email.split("@")[0];
    }
    return null;
  }, [user]);

  // Get welcome message based on time and context - mémorisé
  const welcomeMessage = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return "Prêt(e) à commencer cette nouvelle journée ?";
    }
    if (hour < 18) {
      return "Comment se passe ta journée ?";
    }
    return "Comment s'est passée ta journée ?";
  }, []);

  return (
    <AnimatedPage>
      {/* Onboarding Tutorial */}
      <OnboardingTutorial
        open={showTutorial}
        onClose={() => setShowTutorial(false)}
      />

      {/* Header */}
      <div className="mb-8">
        <motion.h1
          className="text-3xl sm:text-4xl font-bold text-kaika-slate-800 mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {greeting}{displayName ? `, ${displayName}` : ""} ✨
        </motion.h1>
        <motion.p
          className="text-kaika-slate-500 text-base"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {welcomeMessage}
        </motion.p>
      </div>

      {/* Quick Actions */}
      <motion.div
        className="mb-8 flex flex-wrap gap-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Link href="/journal/new">
          <motion.button
            className="flex items-center justify-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 text-white font-medium shadow-kaika hover:shadow-glow transition-all"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Sparkles className="w-5 h-5" />
            <span>Nouvelle entrée</span>
          </motion.button>
        </Link>
        <Link href="/daily">
          <motion.button
            className="flex items-center justify-center gap-3 px-6 py-3 rounded-2xl bg-white border border-kaika-lavender-200 text-kaika-lavender-700 font-medium shadow-soft hover:bg-kaika-lavender-50 transition-all"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <CalendarDays className="w-5 h-5" />
            <span>Journal quotidien</span>
          </motion.button>
        </Link>
        <Link href="/binders">
          <motion.button
            className="flex items-center justify-center gap-3 px-6 py-3 rounded-2xl bg-white border border-kaika-peach-200 text-kaika-peach-700 font-medium shadow-soft hover:bg-kaika-peach-50 transition-all"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <FolderOpen className="w-5 h-5" />
            <span>Mes classeurs</span>
          </motion.button>
        </Link>
        <Link href="/settings">
          <motion.button
            className="flex items-center justify-center gap-3 px-6 py-3 rounded-2xl bg-white border border-kaika-slate-200 text-kaika-slate-700 font-medium shadow-soft hover:bg-kaika-slate-50 transition-all"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Settings className="w-5 h-5" />
            <span>Paramètres</span>
          </motion.button>
        </Link>
      </motion.div>

      {/* Stats */}
      <motion.div
        className="mb-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-lg font-semibold text-kaika-slate-800 mb-4">
          Ton parcours
        </h2>
        <StatsGrid>
          <StatsCard
            icon={<BookOpen className="w-6 h-6" />}
            label="Entrées écrites"
            value={stats.totalEntries}
            sublabel={stats.totalEntries === 1 ? "entrée" : "entrées"}
            gradient="lavender"
            index={0}
          />
          <StatsCard
            icon={<Heart className="w-6 h-6" />}
            label="Humeur dominante"
            value={
              stats.mostFrequentMood
                ? `${getMoodEmoji(stats.mostFrequentMood)} ${getMoodLabel(stats.mostFrequentMood)}`
                : "—"
            }
            sublabel={stats.mostFrequentMood ? "cette période" : "Pas encore de données"}
            gradient="peach"
            index={1}
          />
          <StatsCard
            icon={<PenLine className="w-6 h-6" />}
            label="Streak"
            value="—"
            sublabel="Fonctionnalité à venir"
            gradient="mint"
            index={2}
          />
        </StatsGrid>
      </motion.div>

      {/* Recent Entries */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-kaika-slate-800">
            Entrées récentes
          </h2>
          {entries.length > 5 && (
            <Link
              href="/journal"
              className="text-sm text-kaika-lavender-600 hover:text-kaika-lavender-700 font-medium transition-colors"
            >
              Voir tout
            </Link>
          )}
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <EntryCardSkeleton key={i} />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <JournalEmptyState />
        ) : (
          <StaggerContainer className="space-y-4" staggerDelay={0.1}>
            {recentEntries.map((entry, index) => (
              <StaggerItem key={entry.id}>
                <EntryCard entry={entry} index={index} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </AnimatedPage>
  );
}

