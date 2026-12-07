"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useNotesStore } from "@/lib/stores/notes";
import { EmotionSelector } from "@/components/notes/emotion-selector";
import { DEFAULT_EDITOR_META, buildRichWrite, resolveRichContent } from "@/lib/notes/rich";
import { isValidDayKey, localDayKey, shiftDayKey, type Note, type NoteEmotion } from "@/lib/notes/model";
import {
  createJournalNote,
  fetchJournalNote,
  trashJournalNote,
  updateNote,
  type NotePatch,
} from "@/lib/notes/repository";
import { AnimatedPage } from "@/components/app/animated-page";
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
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/m3/ui/card";
import { enterUp, spatialFast, effectsDefault } from "@/components/m3";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/m3/ui/dialog";
import { RichJournalEditor } from "@/components/journal/rich-journal-editor";
import type { JournalEditorMeta, JournalEditorValue, JournalTemplate } from "@/lib/journal/types";

function capitalizeFirstLetter(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function DailyEntryPage() {
  const params = useParams();
  const dateParam = params.date as string;
  const router = useRouter();
  const upsertLocal = useNotesStore((s) => s.upsertLocal);

  // Jour local courant, fixé au montage (pas d'horloge lue pendant le rendu).
  const [today] = useState(() => localDayKey());
  const isValidDate = isValidDayKey(dateParam);
  const isFuture = isValidDate && dateParam > today;
  const dateObj = useMemo(() => new Date(dateParam + "T12:00:00"), [dateParam]);

  const [note, setNote] = useState<Note | null>(null);
  const [initial, setInitial] = useState<{ html: string; meta: Partial<JournalEditorMeta> } | null>(null);
  const [emotion, setEmotion] = useState<NoteEmotion | null>(null);
  const [contentText, setContentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSaved, setShowSaved] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Références lues par l'enregistrement différé
  const ownerRef = useRef<string | null>(null);
  const noteRef = useRef<Note | null>(null);
  const editorRef = useRef<{ html: string; meta: JournalEditorMeta } | null>(null);
  const baselineRef = useRef<{ html: string; meta: string } | null>(null);
  const emotionRef = useRef<NoteEmotion | null>(null);
  const contentDirtyRef = useRef(false);
  const dirtyRef = useRef(false);
  const savingRef = useRef(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushRef = useRef<() => Promise<void>>(async () => undefined);
  // Jour affiché : un enregistrement terminé après un changement de jour ne doit pas l'écraser.
  const shownDayRef = useRef(dateParam);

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

  // Chargement de la note du jour
  useEffect(() => {
    if (!isValidDate || isFuture) return;
    let active = true;
    shownDayRef.current = dateParam;
    noteRef.current = null;
    editorRef.current = null;
    baselineRef.current = null;
    contentDirtyRef.current = false;
    dirtyRef.current = false;
    setLoading(true);
    setError(null);
    setInitial(null);
    setNote(null);
    setEmotion(null);
    emotionRef.current = null;
    setContentText("");
    setShowSaved(false);
    setLastSavedAt(null);
    (async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getUser();
        if (!active) return;
        if (!data.user) {
          setError("Non authentifié");
          setLoading(false);
          return;
        }
        ownerRef.current = data.user.id;
        const found = await fetchJournalNote(supabase, data.user.id, dateParam);
        if (!active) return;
        noteRef.current = found;
        setNote(found);
        if (found) {
          const resolved = resolveRichContent(found);
          setInitial({ html: resolved.html, meta: resolved.meta });
          setEmotion(found.emotion);
          emotionRef.current = found.emotion;
          setContentText(found.content);
          setLastSavedAt(found.updatedAt);
        } else {
          setInitial({ html: "", meta: DEFAULT_EDITOR_META });
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Chargement impossible");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
      // Dernier enregistrement en changeant de jour.
      if (dirtyRef.current) void flushRef.current();
    };
  }, [dateParam, isValidDate, isFuture, reloadKey]);

  // Enregistrement (création de la note du jour au premier mot)
  const flush = useCallback(async () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }
    if (!dirtyRef.current || savingRef.current || isFuture) return;
    const ownerId = ownerRef.current;
    if (!ownerId) return;
    const editor = editorRef.current;
    const current = noteRef.current;
    const contentDirty = contentDirtyRef.current;
    const write = editor
      ? buildRichWrite({
          html: editor.html,
          meta: editor.meta,
          previousMeta: current?.contentRich?.meta ?? null,
        })
      : null;

    // Rien à créer tant que le jour est vide.
    if (!current && !(write?.content.trim()) && !emotionRef.current) {
      dirtyRef.current = false;
      return;
    }

    savingRef.current = true;
    dirtyRef.current = false;
    contentDirtyRef.current = false;
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      let saved: Note;
      if (!current) {
        saved = await createJournalNote(supabase, {
          ownerId,
          journalDate: dateParam,
          title: "",
          content: write?.content ?? "",
          contentRich: write?.content_rich ?? null,
          emotion: emotionRef.current,
        });
        // Une note du jour existait déjà (autre appareil) : on y écrit.
        if (saved.content !== (write?.content ?? "") && write) {
          saved = await updateNote(supabase, saved.id, {
            content: write.content,
            contentRich: write.content_rich,
            emotion: emotionRef.current,
          });
        }
      } else {
        const patch: NotePatch = { emotion: emotionRef.current };
        if (contentDirty && write) {
          patch.content = write.content;
          patch.contentRich = write.content_rich;
        }
        saved = await updateNote(supabase, current.id, patch);
      }
      upsertLocal(saved);
      if (shownDayRef.current !== dateParam) return;
      noteRef.current = saved;
      setNote(saved);
      setLastSavedAt(saved.updatedAt);
      setShowSaved(true);
      setTimeout(() => setShowSaved(false), 2000);
    } catch (e) {
      dirtyRef.current = true;
      if (contentDirty) contentDirtyRef.current = true;
      setError(e instanceof Error ? e.message : "Enregistrement impossible");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [dateParam, isFuture, upsertLocal]);

  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  const scheduleSave = useCallback(() => {
    dirtyRef.current = true;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => void flushRef.current(), 1000);
  }, []);

  const onEditorChange = useCallback(
    (v: JournalEditorValue) => {
      editorRef.current = { html: v.html, meta: v.meta };
      setContentText(v.text);
      const metaKey = JSON.stringify(v.meta);
      if (!baselineRef.current) {
        baselineRef.current = { html: v.html, meta: metaKey };
        return;
      }
      if (v.html === baselineRef.current.html && metaKey === baselineRef.current.meta) return;
      baselineRef.current = { html: v.html, meta: metaKey };
      contentDirtyRef.current = true;
      scheduleSave();
    },
    [scheduleSave]
  );

  const onEmotionChange = (next: NoteEmotion | null) => {
    setEmotion(next);
    emotionRef.current = next;
    scheduleSave();
  };

  const wordsCount = useMemo(() => {
    return contentText.split(/\s+/).filter(Boolean).length;
  }, [contentText]);

  const readingTimeMinutes = useMemo(() => {
    if (wordsCount <= 0) return 0;
    return Math.max(1, Math.ceil(wordsCount / 200));
  }, [wordsCount]);

  const handleSave = () => {
    dirtyRef.current = true;
    void flush();
  };

  const handleCopy = async () => {
    const text = contentText.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Texte copié.");
    } catch {
      // fallback silencieux : pas bloquant
    }
  };

  // « Effacer » : la note va à la corbeille (récupérable) et libère le jour.
  const handleDeleteEntry = async () => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    dirtyRef.current = false;
    const current = noteRef.current;
    if (current) {
      try {
        await trashJournalNote(createClient(), current);
        await useNotesStore.getState().fetchAll(true);
        toast.success("Entrée déplacée dans la corbeille de « Mes notes ».");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Suppression impossible");
        return;
      }
    }
    setReloadKey((k) => k + 1);
  };

  // Navigation
  const navigateToDate = (offset: number) => {
    const next = shiftDayKey(dateParam, offset);
    if (next <= today) router.push(`/daily/${next}`);
  };

  const canGoNext = dateParam < today;

  if (!isValidDate) {
    return (
      <AnimatedPage>
        <div className="py-12 text-center">
          <p className="type-body-l text-m3-on-surface-variant">Date invalide</p>
        </div>
      </AnimatedPage>
    );
  }

  if (isFuture) {
    return (
      <AnimatedPage>
        <div className="flex flex-col items-center py-12 text-center">
          <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-m3-surface-container-high text-m3-on-surface-variant">
            <CalendarDays className="h-8 w-8" aria-hidden="true" />
          </span>
          <p className="type-body-l text-m3-on-surface-variant">
            Tu ne peux pas écrire pour une date future.
          </p>
          <Button variant="secondary" className="mt-5" onClick={() => router.push(`/daily/${today}`)}>
            Aller à aujourd&apos;hui
          </Button>
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      {/* En-tête */}
      <motion.div className="mb-6" {...enterUp(0.05, 16)}>
        <button
          type="button"
          onClick={() => router.push("/daily")}
          className="state-layer group -ml-2 mb-4 inline-flex h-10 items-center gap-2 rounded-full pl-2 pr-4 type-label-l text-m3-on-surface-variant"
        >
          <ArrowLeft className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-x-0.5" aria-hidden="true" />
          <span>Retour au calendrier</span>
        </button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <motion.button
              type="button"
              onClick={() => navigateToDate(-1)}
              aria-label="Jour précédent"
              className="state-layer flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-m3-surface-container-high text-m3-on-surface-variant"
              whileTap={{ scale: 0.88, x: -2 }}
              transition={spatialFast}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </motion.button>
            <div className="min-w-0 text-center sm:text-left">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.h1
                  key={dateParam}
                  className="type-headline-m text-m3-on-surface"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ y: spatialFast, opacity: effectsDefault }}
                >
                  {formattedDate}
                </motion.h1>
              </AnimatePresence>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                {dateParam === today && (
                  <span className="inline-flex h-6 items-center rounded-full bg-m3-primary-container px-2.5 type-label-m text-m3-on-primary-container">
                    Aujourd&apos;hui
                  </span>
                )}
                {lastSavedAt && (
                  <span className="type-body-s text-m3-on-surface-variant">
                    Dernière sauvegarde :{" "}
                    {new Date(lastSavedAt).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                )}
              </div>
            </div>
            <motion.button
              type="button"
              onClick={() => navigateToDate(1)}
              disabled={!canGoNext}
              aria-label="Jour suivant"
              className="state-layer flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-m3-surface-container-high text-m3-on-surface-variant disabled:cursor-not-allowed disabled:opacity-[0.38]"
              whileTap={canGoNext ? { scale: 0.88, x: 2 } : undefined}
              transition={spatialFast}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </motion.button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            {/* Indicateur de sauvegarde */}
            <div aria-live="polite" className="min-w-0">
              <AnimatePresence mode="wait">
                {saving ? (
                  <motion.div
                    key="saving"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={spatialFast}
                    className="flex items-center gap-2 type-label-l text-m3-on-surface-variant"
                  >
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Enregistrement...</span>
                  </motion.div>
                ) : showSaved ? (
                  <motion.div
                    key="saved"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={spatialFast}
                    className="flex h-8 items-center gap-1.5 rounded-full bg-m3-success-container px-3 type-label-l text-m3-on-success-container"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>OK</span>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleSave}
              loading={saving}
              disabled={loading}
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
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={loading || saving}
                  className="bg-m3-error-container text-m3-on-error-container"
                >
                  <Trash2 />
                  Effacer
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Effacer l&apos;entrée ?</DialogTitle>
                  <DialogDescription>
                    L&apos;entrée du jour sera déplacée dans la corbeille de « Mes notes » (récupérable), et la
                    journée redeviendra vierge.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="ghost">Annuler</Button>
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
      </motion.div>

      {/* Erreur */}
      {error && (
        <motion.div className="mb-6" {...enterUp(0, 10)}>
          <Card className="bg-m3-error-container text-m3-on-error-container" role="alert">
            <CardHeader className="pb-3">
              <CardTitle className="text-m3-on-error-container">Une erreur est survenue</CardTitle>
            </CardHeader>
            <CardContent className="flex items-start justify-between gap-3 pt-0">
              <div className="type-body-m">
                <div>{error}</div>

              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReloadKey((k) => k + 1)}
                disabled={loading}
                className="border-m3-on-error-container/30 text-m3-on-error-container"
              >
                <RefreshCw />
                Réessayer
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Éditeur */}
      <motion.div className="relative" {...enterUp(0.18)}>
        {loading || !initial ? (
          <div className="flex h-[420px] items-center justify-center rounded-[28px] bg-m3-surface-container-low" role="status" aria-label="Chargement">
            <Loader2 className="h-6 w-6 animate-spin text-m3-primary" aria-hidden="true" />
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="space-y-6 p-2 sm:p-4">
                <div className="px-2 pt-2">
                  <EmotionSelector value={emotion} onChange={onEmotionChange} label="Humeur du jour" />
                </div>
                <RichJournalEditor
                  key={`${dateParam}-${reloadKey}`}
                  initialHtml={initial.html}
                  initialMeta={initial.meta}
                  templates={templates}
                  placeholder="Qu’as-tu vécu aujourd’hui ? Qu’est-ce qui t’a marqué ?"
                  onChange={onEditorChange}
                />
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Compteur de mots */}
      <motion.div
        className="mt-4 flex items-center justify-between px-2 type-body-s text-m3-on-surface-variant"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <span>
          {wordsCount} mots{readingTimeMinutes > 0 ? ` · ~${readingTimeMinutes} min` : ""}
        </span>
        <span className="inline-flex items-center gap-3">
          {note && (
            <Link href={`/notes/${note.id}`} className="inline-flex items-center gap-1 underline-offset-2 hover:underline">
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Voir dans Mes notes
            </Link>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className={!loading ? "h-1.5 w-1.5 rounded-full bg-m3-success" : "h-1.5 w-1.5 rounded-full bg-m3-outline"} aria-hidden="true" />
            Auto‑save {!loading ? "activé" : "…"}
          </span>
        </span>
      </motion.div>
    </AnimatedPage>
  );
}
