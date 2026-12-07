"use client";

/**
 * Éditeur d'une note (`public.notes`), création et modification.
 *
 * - texte riche via `RichJournalEditor` (polices, papiers, cadres, modèles,
 *   ambiance) : `content` reçoit le texte brut, `content_rich` le HTML
 *   sanitisé + la méta (contrat commun web / mobile) ;
 * - humeur (5 émotions), tags, classeur, favori, pièces jointes ;
 * - enregistrement automatique (1,2 s après la dernière modification) ;
 * - pré-remplissage : `?idea=` (idées d'écriture), `?ritual=` (rituel du
 *   jour), `?binder=` (classeur), prompt d'Emma (`sessionStorage`).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { AlertCircle, ArchiveRestore, Check, CloudOff, Loader2, Star, Trash2, CalendarDays, BookOpenText } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/m3/ui/button";
import { Card, CardContent } from "@/components/m3/ui/card";
import { PageHeader, Skeleton, enterUp } from "@/components/m3";
import { AnimatedPage } from "@/components/app/animated-page";
import { RichJournalEditor } from "@/components/journal/rich-journal-editor";
import type { JournalEditorMeta, JournalEditorValue } from "@/lib/journal/types";
import { useNotesStore } from "@/lib/stores/notes";
import { useRitualsStore } from "@/lib/stores/rituals";
import { EmotionSelector } from "@/components/notes/emotion-selector";
import { TagsInput } from "@/components/notes/tags-input";
import { BinderSelect } from "@/components/notes/binder-picker";
import { NoteMediaPanel, legacyMediaFromMeta, type LegacyMedia } from "@/components/notes/note-media-panel";
import { NOTE_TEMPLATES } from "@/lib/notes/templates";
import { escapeHtml } from "@/lib/notes/export";
import { DEFAULT_EDITOR_META, buildRichWrite, htmlToPlain, resolveRichContent } from "@/lib/notes/rich";
import { removeMediaFiles } from "@/lib/notes/media";
import { computeWritingStats } from "@/lib/notes/stats";
import { writingIdeaByIndex } from "@/lib/notes/ideas";
import {
  displayTitle,
  newNoteId,
  type Note,
  type NoteEmotion,
  type NoteMediaItem,
} from "@/lib/notes/model";
import { fetchNote, insertNote, restoreNote, updateNote, type NotePatch } from "@/lib/notes/repository";
import { cn } from "@/lib/utils";

const AUTOSAVE_DELAY = 1200;

type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error";

interface InitialContent {
  html: string;
  meta: Partial<JournalEditorMeta>;
}

interface Snapshot {
  title: string;
  emotion: NoteEmotion | null;
  tags: string[];
  binderId: string | null;
  media: NoteMediaItem[];
  isFavorite: boolean;
}

function storagePaths(items: NoteMediaItem[]): string[] {
  return items.map((m) => m.storagePath).filter((p): p is string => !!p);
}

export function NoteEditor({ noteId }: { noteId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const upsertLocal = useNotesStore((s) => s.upsertLocal);
  const allNotes = useNotesStore((s) => s.notes);
  const fetchAllNotes = useNotesStore((s) => s.fetchAll);
  const markRitualUsed = useRitualsStore((s) => s.markRitualUsed);

  const isNew = !noteId;
  const [phase, setPhase] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [initial, setInitial] = useState<InitialContent | null>(null);
  const [staleFormatting, setStaleFormatting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [id, setId] = useState<string | null>(noteId ?? null);
  const [persisted, setPersisted] = useState(!isNew);
  const [journalDate, setJournalDate] = useState<string | null>(null);
  const [storyQuestion, setStoryQuestion] = useState<string | null>(null);
  const [deletedAt, setDeletedAt] = useState<string | null>(null);
  const [legacy, setLegacy] = useState<LegacyMedia[]>([]);
  const [ritualId, setRitualId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [emotion, setEmotion] = useState<NoteEmotion | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [binderId, setBinderId] = useState<string | null>(null);
  const [media, setMedia] = useState<NoteMediaItem[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);

  const [status, setStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [knownTags, setKnownTags] = useState<string[]>([]);

  /* ---------------- Références pour l'enregistrement asynchrone ---------------- */
  const snapRef = useRef<Snapshot>({ title: "", emotion: null, tags: [], binderId: null, media: [], isFavorite: false });
  const idRef = useRef<string | null>(noteId ?? null);
  const userIdRef = useRef<string | null>(null);
  const persistedRef = useRef(!isNew);
  const ritualRef = useRef<string | null>(null);
  const editorValueRef = useRef<{ html: string; meta: JournalEditorMeta } | null>(null);
  const baselineRef = useRef<{ html: string; meta: string } | null>(null);
  const rawMetaRef = useRef<Record<string, unknown> | null>(null);
  const savedMediaRef = useRef<string[]>([]);
  const changeVersionRef = useRef(0);
  const savedVersionRef = useRef(0);
  const contentVersionRef = useRef(0);
  const savedContentVersionRef = useRef(0);
  const savingRef = useRef(false);
  const pendingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const saveNowRef = useRef<() => Promise<void>>(async () => undefined);

  useEffect(() => {
    snapRef.current = { title, emotion, tags, binderId, media, isFavorite };
  });

  /* --------------------------------- Chargement -------------------------------- */
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id ?? null;
      if (cancelled) return;
      userIdRef.current = uid;
      setUserId(uid);
      if (!uid) {
        setPhase("error");
        setLoadError("Connecte-toi pour écrire.");
        return;
      }

      if (noteId) {
        try {
          const note = await fetchNote(supabase, noteId);
          if (cancelled) return;
          if (!note) {
            setPhase("missing");
            return;
          }
          applyLoadedNote(note);
          setPhase("ready");
        } catch (e) {
          if (cancelled) return;
          setLoadError(e instanceof Error ? e.message : "Chargement impossible");
          setPhase("error");
        }
        return;
      }

      // Nouvelle note : identifiant fixé dès maintenant (chemins des pièces jointes).
      const freshId = newNoteId();
      idRef.current = freshId;
      setId(freshId);

      const binder = searchParams.get("binder");
      if (binder) setBinderId(binder);

      let html = "";
      const ideaParam = searchParams.get("idea");
      const ritualParam = searchParams.get("ritual");
      let emmaPrompt: string | null = null;
      try {
        emmaPrompt = sessionStorage.getItem("emma_writing_prompt");
        if (emmaPrompt) sessionStorage.removeItem("emma_writing_prompt");
      } catch {
        emmaPrompt = null;
      }
      const promptParam = searchParams.get("prompt");

      if (ideaParam !== null && /^\d+$/.test(ideaParam)) {
        const idea = writingIdeaByIndex(Number(ideaParam));
        if (idea) html = `<h2>${escapeHtml(idea.text)}</h2><p></p>`;
      } else if (ritualParam) {
        const { data: ritual } = await supabase
          .from("writing_rituals")
          .select("id,content,emoji")
          .eq("id", ritualParam)
          .maybeSingle();
        if (cancelled) return;
        if (ritual) {
          const r = ritual as { id: string; content: string; emoji: string | null };
          html = `<h2>${escapeHtml(`${r.emoji ? `${r.emoji} ` : ""}${r.content}`)}</h2><p></p>`;
          ritualRef.current = r.id;
          setRitualId(r.id);
        }
      } else if (emmaPrompt || promptParam) {
        html = `<blockquote><p>${escapeHtml((emmaPrompt || promptParam || "").slice(0, 2000))}</p></blockquote><p></p>`;
      }

      setInitial({ html, meta: {} });
      setPhase("ready");
    };

    const applyLoadedNote = (note: Note) => {
      const resolved = resolveRichContent(note);
      rawMetaRef.current = resolved.rawMeta;
      savedMediaRef.current = storagePaths(note.media);
      setInitial({ html: resolved.html, meta: resolved.meta });
      setStaleFormatting(resolved.stale);
      setLegacy(legacyMediaFromMeta(resolved.rawMeta));
      setTitle(note.title);
      setEmotion(note.emotion);
      setTags(note.tags);
      setBinderId(note.binderId);
      setMedia(note.media);
      setIsFavorite(note.isFavorite);
      setJournalDate(note.journalDate);
      setStoryQuestion(note.storyQuestion);
      setDeletedAt(note.deletedAt);
      setSavedAt(note.updatedAt);
    };

    void load();
    return () => {
      cancelled = true;
    };
    // Les paramètres d'URL ne servent qu'au premier chargement.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteId]);

  // Série en cours et tags connus (pour l'éditeur et les suggestions).
  useEffect(() => {
    void fetchAllNotes();
  }, [fetchAllNotes]);
  useEffect(() => {
    setStreak(computeWritingStats(allNotes, new Date()).currentStreak);
    const counts = new Map<string, number>();
    for (const n of allNotes) {
      if (n.deletedAt) continue;
      for (const t of n.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    setKnownTags(
      Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([t]) => t)
        .slice(0, 30)
    );
  }, [allNotes]);

  /* -------------------------------- Enregistrement ------------------------------ */
  const saveNow = useCallback(async () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const currentId = idRef.current;
    const ownerId = userIdRef.current;
    if (!currentId || !ownerId) return;
    if (changeVersionRef.current === savedVersionRef.current) return;
    if (savingRef.current) {
      pendingRef.current = true;
      return;
    }

    const snap = snapRef.current;
    const editor = editorValueRef.current;
    const version = changeVersionRef.current;
    const contentVersion = contentVersionRef.current;
    const contentDirty = contentVersion !== savedContentVersionRef.current;
    const html = editor?.html ?? "";

    if (!persistedRef.current) {
      // Un brouillon vide n'est pas créé.
      const hasText = htmlToPlain(html).trim().length > 0;
      if (!snap.title.trim() && !hasText && snap.media.length === 0) return;
    }

    savingRef.current = true;
    setStatus("saving");
    setSaveError(null);
    const supabase = createClient();
    let failed = false;
    try {
      let saved: Note;
      if (!persistedRef.current) {
        const write = buildRichWrite({ html, meta: editor?.meta ?? DEFAULT_EDITOR_META, previousMeta: null });
        saved = await insertNote(supabase, {
          id: currentId,
          ownerId,
          title: snap.title.trim(),
          content: write.content,
          contentRich: write.content_rich,
          tags: snap.tags,
          emotion: snap.emotion,
          binderId: snap.binderId,
          media: snap.media,
          isFavorite: snap.isFavorite,
        });
        persistedRef.current = true;
        setPersisted(true);
        // L'adresse devient celle de la note, sans recharger l'éditeur.
        window.history.replaceState(null, "", `/notes/${currentId}/edit`);
        if (ritualRef.current) {
          void markRitualUsed(ritualRef.current, true, currentId);
          ritualRef.current = null;
        }
      } else {
        const patch: NotePatch = {
          title: snap.title.trim(),
          tags: snap.tags,
          emotion: snap.emotion,
          binderId: snap.binderId,
          media: snap.media,
          isFavorite: snap.isFavorite,
        };
        if (contentDirty && editor) {
          const write = buildRichWrite({ html: editor.html, meta: editor.meta, previousMeta: rawMetaRef.current });
          patch.content = write.content;
          patch.contentRich = write.content_rich;
        }
        saved = await updateNote(supabase, currentId, patch);
      }

      if (saved.contentRich) rawMetaRef.current = saved.contentRich.meta ?? rawMetaRef.current;
      savedVersionRef.current = version;
      savedContentVersionRef.current = contentVersion;

      // Fichiers retirés de la note : effacés du stockage une fois l'enregistrement confirmé.
      const keep = new Set(storagePaths(saved.media));
      const removed = savedMediaRef.current.filter((p) => !keep.has(p));
      savedMediaRef.current = Array.from(keep);
      if (removed.length) void removeMediaFiles(supabase, removed);

      upsertLocal(saved);
      setSavedAt(saved.updatedAt);
      setStaleFormatting(false);
      setStatus(changeVersionRef.current === version ? "saved" : "dirty");
    } catch (e) {
      failed = true;
      setStatus("error");
      setSaveError(e instanceof Error ? e.message : "Enregistrement impossible");
    } finally {
      savingRef.current = false;
      const behind = changeVersionRef.current !== savedVersionRef.current;
      // Des modifications sont arrivées pendant l'envoi : on relance (sauf après un échec,
      // pour ne pas boucler ; la prochaine frappe ou « Terminer » réessaiera).
      if ((pendingRef.current || behind) && !failed && behind) {
        timerRef.current = window.setTimeout(() => void saveNowRef.current(), AUTOSAVE_DELAY);
      }
      pendingRef.current = false;
    }
  }, [markRitualUsed, upsertLocal]);

  useEffect(() => {
    saveNowRef.current = saveNow;
  }, [saveNow]);

  const markChanged = useCallback((content = false) => {
    changeVersionRef.current += 1;
    if (content) contentVersionRef.current += 1;
    setStatus("dirty");
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => void saveNowRef.current(), AUTOSAVE_DELAY);
  }, []);

  // Dernier enregistrement en quittant l'écran, et alerte si la page se ferme.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (changeVersionRef.current !== savedVersionRef.current || savingRef.current) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      if (changeVersionRef.current !== savedVersionRef.current) void saveNowRef.current();
    };
  }, []);

  const onEditorChange = useCallback(
    (value: JournalEditorValue) => {
      editorValueRef.current = { html: value.html, meta: value.meta };
      const metaKey = JSON.stringify(value.meta);
      // La première émission (montage) sert de référence : ouvrir une note ne la modifie pas.
      if (!baselineRef.current) {
        baselineRef.current = { html: value.html, meta: metaKey };
        return;
      }
      if (value.html === baselineRef.current.html && metaKey === baselineRef.current.meta) return;
      baselineRef.current = { html: value.html, meta: metaKey };
      markChanged(true);
    },
    [markChanged]
  );

  const update = <K extends keyof Snapshot>(setter: (v: Snapshot[K]) => void) => (value: Snapshot[K]) => {
    setter(value);
    markChanged(false);
  };

  const finish = async () => {
    await saveNowRef.current();
    if (persistedRef.current && idRef.current) router.push(`/notes/${idRef.current}`);
    else router.push("/notes");
  };

  const moveToTrash = async () => {
    if (!idRef.current || !persistedRef.current) {
      router.push("/notes");
      return;
    }
    await saveNowRef.current();
    await useNotesStore.getState().trash(idRef.current);
    toast.success("Note mise à la corbeille.");
    router.push("/notes");
  };

  const restore = async () => {
    if (!idRef.current) return;
    try {
      const restored = await restoreNote(createClient(), idRef.current);
      upsertLocal(restored);
      setDeletedAt(null);
      toast.success("Note restaurée.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Restauration impossible");
    }
  };

  /* ----------------------------------- Rendu ----------------------------------- */
  if (phase === "loading") {
    return (
      <AnimatedPage>
        <div className="space-y-6" role="status" aria-label="Chargement de la note">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </AnimatedPage>
    );
  }

  if (phase === "missing" || phase === "error") {
    return (
      <AnimatedPage>
        <div className="py-16 text-center">
          <h2 className="mb-2 type-headline-s text-m3-on-surface">
            {phase === "missing" ? "Note introuvable" : "Impossible d'ouvrir la note"}
          </h2>
          <p className="mb-6 type-body-l text-m3-on-surface-variant">
            {phase === "missing" ? "Cette note n'existe pas ou a été supprimée définitivement." : loadError}
          </p>
          <Button variant="outline" asChild>
            <Link href="/notes">Retour à mes notes</Link>
          </Button>
        </div>
      </AnimatedPage>
    );
  }

  const backHref = persisted && id ? `/notes/${id}` : "/notes";
  const headerTitle = isNew && !persisted ? "Nouvelle note" : "Modifier la note";

  return (
    <AnimatedPage>
      <PageHeader
        backHref={backHref}
        backLabel={persisted ? "Retour à la note" : "Retour à mes notes"}
        title={headerTitle}
        subtitle={<SaveIndicator status={status} savedAt={savedAt} error={saveError} />}
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => update<"isFavorite">(setIsFavorite)(!isFavorite)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
              title={isFavorite ? "Retirer des favoris" : "Favori"}
            >
              <Star className={cn("h-5 w-5", isFavorite && "fill-m3-tertiary text-m3-tertiary")} aria-hidden="true" />
            </Button>
            {persisted && !deletedAt && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => void moveToTrash()}
                className="text-m3-error hover:text-m3-error"
                aria-label="Mettre à la corbeille"
                title="Mettre à la corbeille"
              >
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </Button>
            )}
            <Button type="button" variant="premium" onClick={() => void finish()} loading={status === "saving"}>
              <Check className="h-4 w-4" aria-hidden="true" />
              Terminer
            </Button>
          </>
        }
      />

      {deletedAt && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-[20px] bg-m3-error-container p-4 text-m3-on-error-container" role="status">
          <Trash2 className="h-5 w-5" aria-hidden="true" />
          <p className="flex-1 type-body-m">Cette note est dans la corbeille.</p>
          <Button size="sm" variant="secondary" onClick={() => void restore()}>
            <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
            Restaurer
          </Button>
        </div>
      )}

      {staleFormatting && (
        <div className="mb-4 flex items-start gap-3 rounded-[20px] bg-m3-surface-container-high p-4 type-body-m text-m3-on-surface-variant" role="note">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Le texte a été modifié sur un autre appareil : sa mise en forme (titres, gras…) n&apos;a pas pu être conservée.
        </div>
      )}

      {(journalDate || storyQuestion) && (
        <div className="mb-4 flex flex-wrap gap-2">
          {journalDate && (
            <Link
              href={`/daily/${journalDate}`}
              className="state-layer inline-flex h-8 items-center gap-1.5 rounded-full bg-m3-secondary-container px-3 type-label-l text-m3-on-secondary-container"
            >
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Journal du {journalDate.split("-").reverse().join("/")}
            </Link>
          )}
          {storyQuestion && (
            <Link
              href="/story"
              className="state-layer inline-flex h-8 items-center gap-1.5 rounded-full bg-m3-tertiary-container px-3 type-label-l text-m3-on-tertiary-container"
            >
              <BookOpenText className="h-4 w-4" aria-hidden="true" />
              Mon récit
            </Link>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
        <motion.div {...enterUp(0.1)}>
          <Card>
            <CardContent className="space-y-7 p-4 pt-6 sm:p-6">
              <input
                type="text"
                value={title}
                onChange={(e) => update<"title">(setTitle)(e.target.value)}
                aria-label="Titre de la note"
                placeholder={journalDate ? displayTitle({ title: "", journalDate }) : "Titre (optionnel)"}
                className="w-full border-0 border-b-2 border-transparent bg-transparent pb-1 type-headline-m text-m3-on-surface placeholder:text-m3-on-surface-variant/50 focus:border-m3-primary focus:outline-none"
                maxLength={200}
              />

              <EmotionSelector value={emotion} onChange={update<"emotion">(setEmotion)} />

              {initial && (
                <RichJournalEditor
                  key={id ?? "draft"}
                  initialHtml={initial.html}
                  initialMeta={initial.meta}
                  templates={NOTE_TEMPLATES}
                  streak={streak}
                  placeholder="Qu'est-ce qui te traverse l'esprit aujourd'hui ? Tes pensées, émotions, réflexions…"
                  onChange={onEditorChange}
                />
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.aside className="space-y-6" {...enterUp(0.18)}>
          <Card>
            <CardContent className="space-y-6 p-4 pt-6 sm:p-6">
              <TagsInput value={tags} onChange={update<"tags">(setTags)} suggestions={knownTags} />
              <BinderSelect value={binderId} onChange={update<"binderId">(setBinderId)} />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 pt-6 sm:p-6">
              <NoteMediaPanel
                items={media}
                onChange={update<"media">(setMedia)}
                userId={userId}
                noteId={id}
                legacy={legacy}
              />
            </CardContent>
          </Card>
          {ritualId && !persisted && (
            <p className="px-2 type-body-s text-m3-on-surface-variant">
              Le rituel du jour sera marqué comme accompli à l&apos;enregistrement.
            </p>
          )}
        </motion.aside>
      </div>
    </AnimatedPage>
  );
}

function SaveIndicator({ status, savedAt, error }: { status: SaveStatus; savedAt: string | null; error: string | null }) {
  if (status === "saving") {
    return (
      <span className="inline-flex items-center gap-1.5 type-label-l" role="status">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Enregistrement…
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 type-label-l text-m3-error" role="alert">
        <CloudOff className="h-4 w-4" aria-hidden="true" />
        Non enregistré{error ? ` : ${error}` : ""}
      </span>
    );
  }
  if (status === "dirty") {
    return <span className="type-label-l">Modifications en cours…</span>;
  }
  if (savedAt) {
    const time = new Date(savedAt);
    const label = isNaN(time.getTime())
      ? ""
      : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(time);
    return (
      <span className="inline-flex items-center gap-1.5 type-label-l" role="status">
        <Check className="h-4 w-4" aria-hidden="true" />
        Enregistré {label && `· ${label}`}
      </span>
    );
  }
  return <span className="type-label-l">Enregistrement automatique</span>;
}
