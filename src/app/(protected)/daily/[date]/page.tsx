"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useDailyJournalStore } from "@/lib/stores/daily-journal";
import { AnimatedPage } from "@/components/app/animated-page";
import { MoodSelector } from "@/components/app/mood-selector";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Check,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import type { Mood } from "@/lib/types";

const MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

const DAYS = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];

export default function DailyEntryPage() {
  const params = useParams();
  const dateParam = params.date as string;
  const router = useRouter();
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<Mood | undefined>(undefined);
  const [showSaved, setShowSaved] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const initialLoadRef = useRef(true);

  const currentEntry = useDailyJournalStore((state) => state.currentEntry);
  const loading = useDailyJournalStore((state) => state.loading);
  const saving = useDailyJournalStore((state) => state.saving);
  const fetchEntryByDate = useDailyJournalStore((state) => state.fetchEntryByDate);
  const saveEntry = useDailyJournalStore((state) => state.saveEntry);

  const dateObj = new Date(dateParam + "T12:00:00");
  const isValidDate = !isNaN(dateObj.getTime());
  const today = new Date().toISOString().split("T")[0];
  const isFuture = dateParam > today;

  // Format date for display
  const formattedDate = isValidDate
    ? `${DAYS[dateObj.getDay()]} ${dateObj.getDate()} ${MONTHS[dateObj.getMonth()]} ${dateObj.getFullYear()}`
    : "Date invalide";

  // Load entry on mount
  useEffect(() => {
    if (isValidDate && !isFuture) {
      fetchEntryByDate(dateParam);
    }
  }, [dateParam, fetchEntryByDate, isValidDate, isFuture]);

  // Set initial content from fetched entry
  useEffect(() => {
    if (currentEntry && initialLoadRef.current) {
      setContent(currentEntry.content || "");
      setMood(currentEntry.mood as Mood | undefined);
      initialLoadRef.current = false;
    }
  }, [currentEntry]);

  // Reset initial load ref when date changes
  useEffect(() => {
    initialLoadRef.current = true;
    setContent("");
    setMood(undefined);
  }, [dateParam]);

  // Autosave with debounce
  const handleSave = useCallback(
    async (newContent: string, newMood?: Mood) => {
      if (isFuture) return;
      
      const result = await saveEntry(dateParam, newContent, newMood);
      if (result) {
        setShowSaved(true);
        setTimeout(() => setShowSaved(false), 2000);
      }
    },
    [dateParam, saveEntry, isFuture]
  );

  // Autosave on content change
  useEffect(() => {
    if (initialLoadRef.current || isFuture) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      handleSave(content, mood);
    }, 1000);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [content, mood, handleSave, isFuture]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  const handleMoodChange = (newMood: string) => {
    setMood(newMood as Mood);
  };

  // Navigation
  const navigateToDate = (offset: number) => {
    const newDate = new Date(dateObj);
    newDate.setDate(newDate.getDate() + offset);
    const newDateString = newDate.toISOString().split("T")[0];
    if (newDateString <= today) {
      router.push(`/daily/${newDateString}`);
    }
  };

  const canGoNext = dateParam < today;

  if (!isValidDate) {
    return (
      <AnimatedPage>
        <div className="text-center py-12">
          <p className="text-kaika-slate-500">Date invalide</p>
        </div>
      </AnimatedPage>
    );
  }

  if (isFuture) {
    return (
      <AnimatedPage>
        <div className="text-center py-12">
          <CalendarDays className="w-12 h-12 text-kaika-slate-300 mx-auto mb-4" />
          <p className="text-kaika-slate-500">
            Tu ne peux pas écrire pour une date future 😉
          </p>
          <button
            onClick={() => router.push(`/daily/${today}`)}
            className="mt-4 text-kaika-lavender-600 hover:text-kaika-lavender-700 font-medium"
          >
            Aller à aujourd&apos;hui
          </button>
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      {/* Header */}
      <div className="mb-6">
        <motion.button
          onClick={() => router.push("/daily")}
          className="flex items-center gap-2 text-kaika-slate-500 hover:text-kaika-slate-700 mb-4"
          whileHover={{ x: -4 }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au calendrier</span>
        </motion.button>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.button
              onClick={() => navigateToDate(-1)}
              className="p-2 rounded-xl text-kaika-slate-500 hover:bg-kaika-slate-100 hover:text-kaika-slate-700 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-kaika-slate-800">
                {formattedDate}
              </h1>
              {dateParam === today && (
                <span className="text-sm text-kaika-lavender-600 font-medium">
                  Aujourd&apos;hui
                </span>
              )}
            </div>
            <motion.button
              onClick={() => navigateToDate(1)}
              disabled={!canGoNext}
              className="p-2 rounded-xl text-kaika-slate-500 hover:bg-kaika-slate-100 hover:text-kaika-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              whileHover={canGoNext ? { scale: 1.05 } : undefined}
              whileTap={canGoNext ? { scale: 0.95 } : undefined}
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Save indicator */}
          <AnimatePresence mode="wait">
            {saving ? (
              <motion.div
                key="saving"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-2 text-kaika-slate-400"
              >
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Enregistrement...</span>
              </motion.div>
            ) : showSaved ? (
              <motion.div
                key="saved"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-2 text-kaika-mint-600"
              >
                <Check className="w-4 h-4" />
                <span className="text-sm">Enregistré</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* Mood selector */}
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <label className="block text-sm font-medium text-kaika-slate-600 mb-3">
          Comment te sens-tu ?
        </label>
        <MoodSelector value={mood || ""} onChange={handleMoodChange} />
      </motion.div>

      {/* Editor */}
      <motion.div
        className="relative"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {loading ? (
          <div className="h-[400px] bg-white rounded-2xl border border-white/20 shadow-soft flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-kaika-lavender-400" />
          </div>
        ) : (
          <textarea
            value={content}
            onChange={handleContentChange}
            placeholder="Qu'as-tu vécu aujourd'hui ? Qu'est-ce qui t'a marqué ?"
            className="w-full h-[400px] p-6 bg-white rounded-2xl border border-white/20 shadow-soft resize-none focus:outline-none focus:ring-2 focus:ring-kaika-lavender-300 text-kaika-slate-700 placeholder:text-kaika-slate-400 leading-relaxed"
          />
        )}
      </motion.div>

      {/* Word count */}
      <motion.div
        className="mt-4 text-right text-sm text-kaika-slate-400"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {content.split(/\s+/).filter(Boolean).length} mots
      </motion.div>
    </AnimatedPage>
  );
}

