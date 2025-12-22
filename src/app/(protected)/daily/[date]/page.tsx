"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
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
  Copy,
  Trash2,
  RefreshCw,
} from "lucide-react";
import type { Mood } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RichJournalEditor } from "@/components/journal/rich-journal-editor";
import type { JournalEditorMeta, JournalTemplate } from "@/lib/journal/types";
import { decodeJournalContent, encodeJournalContentRich, textToMinimalHtml } from "@/lib/journal/codec";

function capitalizeFirstLetter(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function DailyEntryPage() {
  const params = useParams();
  const dateParam = params.date as string;
  const router = useRouter();
  const [contentText, setContentText] = useState("");
  const [contentEncoded, setContentEncoded] = useState("");
  const [html, setHtml] = useState("");
  const [initialHtml, setInitialHtml] = useState("");
  const [meta, setMeta] = useState<JournalEditorMeta | null>(null);
  const [mood, setMood] = useState<Mood | undefined>(undefined);
  const [showSaved, setShowSaved] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const initialLoadRef = useRef(true);

  const currentEntry = useDailyJournalStore((state) => state.currentEntry);
  const loading = useDailyJournalStore((state) => state.loading);
  const saving = useDailyJournalStore((state) => state.saving);
  const error = useDailyJournalStore((state) => state.error);
  const fetchEntryByDate = useDailyJournalStore((state) => state.fetchEntryByDate);
  const saveEntry = useDailyJournalStore((state) => state.saveEntry);
  const deleteEntry = useDailyJournalStore((state) => state.deleteEntry);
  const setCurrentEntry = useDailyJournalStore((state) => state.setCurrentEntry);

  const dateObj = useMemo(() => new Date(dateParam + "T12:00:00"), [dateParam]);
  const isValidDate = !isNaN(dateObj.getTime());
  const today = useMemo(() => new Date().toISOString().split("T")[0], []);
  const isFuture = dateParam > today;

  const defaultMeta: JournalEditorMeta = useMemo(
    () => ({
      fontFamily: "sans",
      fontSize: 16,
      lineHeight: 1.7,
      textAlign: "left",
      textColor: "#3d3028",
      highlightColor: "#ffe8db",
      themeId: "papier-cream",
      frameId: "none",
      bookmarks: [],
      ambience: { enabled: false, preset: "pluie", volume: 0.18 },
    }),
    []
  );

  const templates: JournalTemplate[] = useMemo(
    () => [
      {
        id: "3-moments",
        label: "3 moments marquants",
        html: `
          <h2>Aujourd’hui, ce qui m’a marqué</h2>
          <ul><li></li><li></li><li></li></ul>
          <h2>Pourquoi c’était important</h2>
          <p></p>
        `,
      },
      {
        id: "gratitude",
        label: "Gratitude",
        html: `
          <h2>Gratitude du jour</h2>
          <ol><li></li><li></li><li></li></ol>
          <h2>Une chose simple que je veux savourer</h2>
          <p></p>
        `,
      },
      {
        id: "reflexion",
        label: "Réflexion",
        html: `
          <h2>Ce que j’ai appris aujourd’hui</h2>
          <p></p>
          <h2>Ce que je ferai différemment demain</h2>
          <p></p>
        `,
      },
      {
        id: "intention",
        label: "Intention",
        html: `
          <h2>Intention pour demain</h2>
          <ul><li></li></ul>
          <h2>Un petit pas concret</h2>
          <p></p>
        `,
      },
    ],
    []
  );

  // Format date for display
  const formattedDate = useMemo(() => {
    if (!isValidDate) return "Date invalide";
    const formatted = new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(dateObj);
    return capitalizeFirstLetter(formatted);
  }, [dateObj, isValidDate]);

  // Load entry on mount
  useEffect(() => {
    let active = true;
    if (!isValidDate || isFuture) return;

    setHasLoaded(false);
    (async () => {
      await fetchEntryByDate(dateParam);
      if (!active) return;
      // Important : même si aucune entrée n’existe, on autorise l’auto-save après le chargement.
      initialLoadRef.current = false;
      setHasLoaded(true);
    })();

    return () => {
      active = false;
    };
  }, [dateParam, fetchEntryByDate, isValidDate, isFuture]);

  // Set initial content from fetched entry
  useEffect(() => {
    if (currentEntry && initialLoadRef.current) {
      const decoded = decodeJournalContent(currentEntry.content || "");
      const nextHtml = decoded.html || textToMinimalHtml(decoded.text);
      setInitialHtml(nextHtml);
      setHtml(nextHtml);
      setMeta(decoded.meta || defaultMeta);
      setContentText(decoded.text || "");
      setContentEncoded(currentEntry.content || "");
      setMood(currentEntry.mood as Mood | undefined);
      initialLoadRef.current = false;
      setLastSavedAt(currentEntry.updated_at || null);
    }
  }, [currentEntry, defaultMeta]);

  // Reset initial load ref when date changes
  useEffect(() => {
    initialLoadRef.current = true;
    setHasLoaded(false);
    setContentText("");
    setContentEncoded("");
    setHtml("");
    setInitialHtml("");
    setMeta(null);
    setMood(undefined);
    setShowSaved(false);
    setLastSavedAt(null);
  }, [dateParam]);

  // Autosave with debounce
  const handleSave = useCallback(
    async (newContentEncoded: string, newMood?: Mood) => {
      if (isFuture) return;
      
      const result = await saveEntry(dateParam, newContentEncoded, newMood);
      if (result) {
        setShowSaved(true);
        setTimeout(() => setShowSaved(false), 2000);
        setLastSavedAt(result.updated_at || new Date().toISOString());
      }
    },
    [dateParam, saveEntry, isFuture]
  );

  // Autosave on content change
  useEffect(() => {
    if (!hasLoaded || initialLoadRef.current || isFuture) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      handleSave(contentEncoded, mood);
    }, 1000);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [contentEncoded, mood, handleSave, isFuture, hasLoaded]);

  const handleMoodChange = (newMood: string) => {
    setMood(newMood as Mood);
  };

  const wordsCount = useMemo(() => {
    return contentText.split(/\s+/).filter(Boolean).length;
  }, [contentText]);

  const readingTimeMinutes = useMemo(() => {
    if (wordsCount <= 0) return 0;
    return Math.max(1, Math.ceil(wordsCount / 200));
  }, [wordsCount]);

  const isEmpty = !contentText.trim() && !mood;

  const applyTemplate = (templateId: string) => {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return;
    if (contentText.trim().length) {
      const ok = window.confirm("Appliquer ce modèle va remplacer le contenu actuel. Continuer ?");
      if (!ok) return;
    }
    const nextHtml = tpl.html.trim();
    setInitialHtml(nextHtml);
    setHtml(nextHtml);
    setMeta((prev) => prev || defaultMeta);
    // contentText/contentEncoded seront mis à jour par onChange de l’éditeur
  };

  const handleCopy = async () => {
    const text = contentText.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setShowSaved(true);
      setTimeout(() => setShowSaved(false), 1200);
    } catch {
      // fallback silencieux : pas bloquant
    }
  };

  const handleDeleteEntry = async () => {
    if (!currentEntry?.id) {
      // Si aucune entrée n'existe encore, on "efface" juste l'UI.
      setContentText("");
      setContentEncoded("");
      setHtml("");
      setInitialHtml("");
      setMeta(null);
      setMood(undefined);
      return;
    }
    const ok = await deleteEntry(currentEntry.id);
    if (ok) {
      setCurrentEntry(null);
      setContentText("");
      setContentEncoded("");
      setHtml("");
      setInitialHtml("");
      setMeta(null);
      setMood(undefined);
      setLastSavedAt(null);
    }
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
            Tu ne peux pas écrire pour une date future.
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

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
              {lastSavedAt && (
                <div className="text-xs text-kaika-slate-400 mt-1">
                  Dernière sauvegarde :{" "}
                  {new Date(lastSavedAt).toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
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

          <div className="flex flex-wrap items-center gap-2 justify-between sm:justify-end">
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
                  <span className="text-sm">OK</span>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleSave(contentEncoded, mood)}
              loading={saving}
              disabled={!hasLoaded || loading}
            >
              Enregistrer
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              disabled={!contentText.trim()}
            >
              <Copy />
              Copier
            </Button>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={loading || saving}>
                  <Trash2 />
                  Effacer
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Effacer l&apos;entrée ?</DialogTitle>
                  <DialogDescription>
                    Cette action supprimera l&apos;entrée du jour (si elle existe) et videra le contenu affiché.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="secondary">Annuler</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button variant="destructive" onClick={handleDeleteEntry} loading={loading}>
                      Effacer
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Mood selector */}
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <MoodSelector value={mood || ""} onChange={handleMoodChange} />
      </motion.div>

      {/* Error */}
      {error && (
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-red-200/70">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-red-600">Une erreur est survenue</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 flex items-start justify-between gap-3">
              <div className="text-sm text-kaika-slate-600">
                <div>{error}</div>
                {(error.includes("daily_entries") || error.includes("create_daily_entries_table.sql")) && (
                  <div className="mt-2 text-xs text-kaika-slate-500">
                    💡 Astuce : exécutez <code className="bg-kaika-slate-100 px-1 rounded">supabase_migrations/create_daily_entries_table.sql</code> dans Supabase.
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchEntryByDate(dateParam)}
                disabled={loading}
              >
                <RefreshCw />
                Réessayer
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Empty helper */}
      {!loading && hasLoaded && isEmpty && (
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Besoin d&apos;un point de départ ?</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => applyTemplate("3-moments")}
                >
                  3 moments marquants
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => applyTemplate("gratitude")}
                >
                  Gratitude
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => applyTemplate("reflexion")}
                >
                  Réflexion
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => applyTemplate("intention")}
                >
                  Intention
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Editor */}
      <motion.div
        className="relative"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {loading ? (
          <div className="h-[420px] bg-white rounded-2xl border border-white/20 shadow-soft flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-kaika-lavender-400" />
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="p-4">
                <RichJournalEditor
                  initialHtml={initialHtml}
                  initialMeta={meta || defaultMeta}
                  templates={templates}
                  placeholder="Qu’as-tu vécu aujourd’hui ? Qu’est-ce qui t’a marqué ?"
                  onChange={(v) => {
                    setHtml(v.html);
                    setMeta(v.meta);
                    setContentText(v.text);
                    setContentEncoded(
                      encodeJournalContentRich({
                        html: v.html,
                        meta: v.meta || defaultMeta,
                      })
                    );
                  }}
                />
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Word count */}
      <motion.div
        className="mt-4 flex items-center justify-between text-sm text-kaika-slate-400"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <span>
          {wordsCount} mots{readingTimeMinutes > 0 ? ` · ~${readingTimeMinutes} min` : ""}
        </span>
        <span className="text-xs">
          Auto‑save {hasLoaded ? "activé" : "…"}
        </span>
      </motion.div>
    </AnimatedPage>
  );
}

