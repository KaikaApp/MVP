"use client";

/**
 * Mode Story : le récit de vie guidé, commun au web et au mobile.
 *
 * 24 questions réparties en 4 périodes (catalogue `src/lib/story/catalog.ts`,
 * identifiants identiques au mobile). Chaque réponse est une note
 * (`notes.story_question`) : ouvrir une question crée sa note et l'ouvre dans
 * l'éditeur, comme sur le mobile. La progression compte les réponses non
 * vides ; « Continuer » mène à la prochaine question sans réponse.
 *
 * L'ancien mode conversationnel (réponses gardées en mémoire, perdues au
 * rechargement) est remplacé ; on en garde l'arbre de vie, les repères
 * (lieu, époque, émotion — enregistrés avec la réponse) et les relances
 * d'Emma via `/api/story/gemini`.
 */
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  BookOpenText,
  Check,
  ChevronDown,
  Copy,
  FileDown,
  FileText,
  Loader2,
  PenLine,
  MessageCircleQuestion,
} from "lucide-react";
import { MorphShape, enterUp, spatialFast, type ShapeName } from "@/components/m3";
import { Button } from "@/components/m3/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/m3/ui/dialog";
import { useShouldReduceAnimations } from "@/lib/hooks/use-reduced-motion";
import { createClient } from "@/lib/supabase/client";
import { useNotesStore } from "@/lib/stores/notes";
import { StoryProgressBar } from "@/components/story/story-progress";
import { StoryMetadataBar } from "@/components/story/story-metadata";
import { StoryTree } from "@/components/story/story-tree";
import type { StoryMetadata } from "@/lib/story/types";
import {
  STORY_CATALOG,
  computeStoryProgress,
  isAnswered,
  nextUnansweredQuestion,
  storyAnswersFromNotes,
  storyChapters,
  storyPeriodOf,
  type StoryAnswer,
  type StoryPeriodId,
  type StoryQuestion,
} from "@/lib/story/catalog";
import { fetchNote, openOrCreateStoryAnswer, updateNote } from "@/lib/notes/repository";
import { downloadBlob, escapeHtml, printHtmlDocument } from "@/lib/notes/export";
import { emotionInfo, type ContentRichV1 } from "@/lib/notes/model";
import { cn } from "@/lib/utils";

/** Séquences des formes décoratives du fond (lentes, très discrètes). */
const DECOR_A: ShapeName[] = ["cookie12", "flower", "cookie9"];
const DECOR_B: ShapeName[] = ["puffy", "cookie7", "clover8"];

function readStoryMetadata(rich: ContentRichV1 | null | undefined): StoryMetadata {
  const raw = rich?.meta?.storyMetadata;
  if (!raw || typeof raw !== "object") return {};
  const m = raw as Record<string, unknown>;
  return {
    location: typeof m.location === "string" ? m.location : undefined,
    time: typeof m.time === "string" ? m.time : undefined,
    emotion: typeof m.emotion === "string" ? m.emotion : undefined,
  };
}

export default function StoryMode() {
  const router = useRouter();
  const reduceAnimations = useShouldReduceAnimations();
  const notes = useNotesStore((s) => s.notes);
  const loaded = useNotesStore((s) => s.loaded);
  const fetchAll = useNotesStore((s) => s.fetchAll);
  const upsertLocal = useNotesStore((s) => s.upsertLocal);

  const [activePeriod, setActivePeriod] = useState<StoryPeriodId | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    void fetchAll(true);
  }, [fetchAll]);

  const answers = useMemo(() => storyAnswersFromNotes(notes), [notes]);
  const progress = useMemo(() => computeStoryProgress(answers), [answers]);
  const next = useMemo(() => nextUnansweredQuestion(answers), [answers]);

  // Période ouverte par défaut : celle de la prochaine question à écrire.
  const shownPeriod: StoryPeriodId =
    activePeriod ?? (next ? storyPeriodOf(next.id)?.id : undefined) ?? STORY_CATALOG[0].id;
  const period = STORY_CATALOG.find((p) => p.id === shownPeriod) ?? STORY_CATALOG[0];

  const ratioByPeriod = useMemo(() => {
    const out: Record<string, number> = {};
    for (const p of STORY_CATALOG) out[p.id] = (progress.byPeriod[p.id] ?? 0) / p.questions.length;
    return out;
  }, [progress]);

  const openQuestion = async (question: StoryQuestion) => {
    setOpening(question.id);
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error("Connecte-toi pour écrire ton récit.");
      const note = await openOrCreateStoryAnswer(supabase, data.user.id, question);
      upsertLocal(note);
      router.push(`/notes/${note.id}/edit`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Impossible d'ouvrir la question");
      setOpening(null);
    }
  };

  const chapters = useMemo(() => storyChapters(answers), [answers]);

  const exportPdf = () => {
    const body = chapters
      .map(
        (c) =>
          `<section class="chapter"><h2>${escapeHtml(c.title)}</h2>${c.entries
            .map(
              (e) =>
                `<h3>${escapeHtml(e.question)}</h3>${e.answer
                  .split(/\n{2,}/)
                  .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
                  .join("")}`
            )
            .join("")}</section>`
      )
      .join("\n");
    printHtmlDocument({ title: "Mon histoire", bodyHtml: body });
  };

  const exportTxt = () => {
    const text = [
      "Mon histoire",
      "",
      ...chapters.flatMap((c) => [
        c.title.toUpperCase(),
        "",
        ...c.entries.flatMap((e) => [e.question, "", e.answer, ""]),
        "",
      ]),
    ].join("\n");
    downloadBlob(`mon-histoire-${new Date().toISOString().slice(0, 10)}.txt`, text, "text/plain;charset=utf-8");
  };

  return (
    <div className="relative">
      <motion.section
        {...enterUp(0.05, 16)}
        aria-labelledby="story-title"
        className="relative overflow-hidden rounded-[28px] bg-m3-night text-m3-on-night elev-2"
      >
        {/* Formes très discrètes */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <MorphShape
            cycle={DECOR_A}
            interval={7000}
            spin={20}
            className="absolute -right-24 -top-32 h-[420px] w-[420px]"
            pathClassName="fill-m3-on-night/[0.045]"
          />
          <MorphShape
            cycle={DECOR_B}
            interval={8000}
            spin={-15}
            className="absolute -bottom-40 -left-28 h-[420px] w-[420px]"
            pathClassName="fill-m3-night-variant/[0.05]"
          />
        </div>

        {/* En-tête */}
        <div className="relative px-5 pt-6 sm:px-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <MorphShape shape="cookie9" className="h-14 w-14 shrink-0 text-m3-on-night" pathClassName="fill-m3-on-night/10">
                <BookOpenText className="h-6 w-6" aria-hidden="true" />
              </MorphShape>
              <div>
                <h1 id="story-title" className="type-headline-l text-m3-on-night">
                  Mon histoire
                </h1>
                <p className="type-body-m text-m3-night-variant">
                  24 questions, quatre saisons de vie. Écris à ton rythme — tout est enregistré.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExportOpen(true)}
              className="border-m3-on-night/20 text-m3-on-night hover:bg-m3-on-night/5"
            >
              <FileText aria-hidden="true" />
              Exporter
            </Button>
          </div>

          <div className="mt-6">
            <StoryProgressBar
              percent={progress.percent}
              label={
                progress.isComplete
                  ? "Ton histoire est complète"
                  : `${progress.answered} question${progress.answered > 1 ? "s" : ""} sur ${progress.total}`
              }
            />
          </div>

          {/* Périodes */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Périodes de vie">
            {STORY_CATALOG.map((p) => {
              const active = p.id === shownPeriod;
              const done = progress.byPeriod[p.id] ?? 0;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActivePeriod(p.id);
                    setExpanded(null);
                  }}
                  className={cn(
                    "state-layer flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 type-label-l transition-colors",
                    active
                      ? "border-transparent bg-m3-on-night text-m3-night"
                      : "border-m3-on-night/20 text-m3-on-night"
                  )}
                >
                  <span aria-hidden="true">{p.emoji}</span>
                  {p.label}
                  <span className="tabular-nums opacity-70">
                    {done}/{p.questions.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Corps */}
        <div className="relative px-5 pb-24 pt-6 sm:px-7 sm:pb-8">
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_340px]">
            <div className="min-w-0 space-y-3">
              {!loaded && (
                <div className="flex items-center gap-2 type-body-m text-m3-night-variant" role="status">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Chargement de ton récit…
                </div>
              )}
              <AnimatePresence mode="popLayout" initial={false}>
                {period.questions.map((q, i) => (
                  <motion.div
                    key={q.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0, transition: { ...spatialFast, delay: i * 0.03 } }}
                    exit={{ opacity: 0 }}
                  >
                    <QuestionCard
                      question={q}
                      periodId={period.id}
                      answer={answers[q.id]}
                      isNext={next?.id === q.id}
                      expanded={expanded === q.id}
                      onToggle={() => setExpanded(expanded === q.id ? null : q.id)}
                      onOpen={() => void openQuestion(q)}
                      opening={opening === q.id}
                      onNoteUpdated={upsertLocal}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="hidden lg:block">
              <StoryTree activePeriod={shownPeriod} reduceAnimations={reduceAnimations} progressByBranch={ratioByPeriod} />
              <p className="mt-3 type-body-m text-m3-night-variant">
                {progress.answered === 0
                  ? "Ton arbre de vie n'attend que toi : chaque réponse fait grandir une branche."
                  : "Chaque branche est une période de ta vie ; ses feuilles s'allument à mesure que tu écris."}
              </p>
            </div>
          </div>
        </div>

        {/* Continuer */}
        {next && (
          <div className="pointer-events-none absolute bottom-5 right-5 sm:bottom-6 sm:right-7">
            <motion.button
              type="button"
              onClick={() => void openQuestion(next)}
              disabled={opening !== null}
              className="m3-fab pointer-events-auto flex h-14 items-center gap-2 bg-m3-tertiary-container px-5 type-title-s text-m3-on-tertiary-container disabled:opacity-60"
              whileTap={{ scale: 0.96 }}
              transition={spatialFast}
              title={next.label}
            >
              {opening === next.id ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <PenLine className="h-5 w-5" aria-hidden="true" />
              )}
              Continuer
            </motion.button>
          </div>
        )}
      </motion.section>

      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Exporter mon histoire</DialogTitle>
            <DialogDescription>
              {chapters.length === 0
                ? "Réponds à au moins une question pour exporter ton histoire."
                : `Un chapitre par période (${chapters.length}), avec tes ${progress.answered} réponse${progress.answered > 1 ? "s" : ""}.`}
            </DialogDescription>
          </DialogHeader>
          {chapters.length > 0 && (
            <ul className="space-y-1 type-body-m text-m3-on-surface-variant">
              {chapters.map((c) => (
                <li key={c.title} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-m3-primary" aria-hidden="true" />
                  {c.title} · {c.entries.length} réponse{c.entries.length > 1 ? "s" : ""}
                </li>
              ))}
            </ul>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setExportOpen(false)}>
              Fermer
            </Button>
            <Button variant="outline" onClick={exportTxt} disabled={chapters.length === 0}>
              <FileText aria-hidden="true" />
              TXT
            </Button>
            <Button onClick={exportPdf} disabled={chapters.length === 0}>
              <FileDown aria-hidden="true" />
              PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function QuestionCard({
  question,
  periodId,
  answer,
  isNext,
  expanded,
  onToggle,
  onOpen,
  opening,
  onNoteUpdated,
}: {
  question: StoryQuestion;
  periodId: StoryPeriodId;
  answer: StoryAnswer | undefined;
  isNext: boolean;
  expanded: boolean;
  onToggle: () => void;
  onOpen: () => void;
  opening: boolean;
  onNoteUpdated: (note: StoryAnswer["note"]) => void;
}) {
  const answered = isAnswered(answer);
  const started = !!answer && !answered;
  const emo = emotionInfo(answer?.emotion);
  const [metadata, setMetadata] = useState<StoryMetadata | null>(null);
  const [savingMeta, setSavingMeta] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);

  // Repères (lieu, époque, émotion) : lus dans la note complète à l'ouverture du détail.
  useEffect(() => {
    if (!expanded || !answer || metadata) return;
    let cancelled = false;
    fetchNote(createClient(), answer.noteId)
      .then((n) => {
        if (!cancelled) setMetadata(readStoryMetadata(n?.contentRich));
      })
      .catch(() => {
        if (!cancelled) setMetadata({});
      });
    return () => {
      cancelled = true;
    };
  }, [expanded, answer, metadata]);

  const saveMetadata = async (patch: Partial<StoryMetadata>) => {
    if (!answer) return;
    const nextMeta = { ...(metadata ?? {}), ...patch };
    setMetadata(nextMeta);
    setSavingMeta(true);
    try {
      const supabase = createClient();
      const full = await fetchNote(supabase, answer.noteId);
      if (!full) throw new Error("Réponse introuvable");
      const rich = full.contentRich;
      const storyMetadata = Object.fromEntries(Object.entries(nextMeta).filter(([, v]) => !!v));
      // Le texte ne change pas : on garde la mise en forme existante et on y range les repères.
      const contentRich: ContentRichV1 =
        rich && rich.plain === full.content
          ? { ...rich, meta: { ...(rich.meta ?? {}), storyMetadata } }
          : { v: 1, format: "plain", plain: full.content, meta: { ...(rich?.meta ?? {}), storyMetadata } };
      const updated = await updateNote(supabase, answer.noteId, { contentRich });
      onNoteUpdated(updated);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Enregistrement impossible");
    } finally {
      setSavingMeta(false);
    }
  };

  const askEmma = async () => {
    if (!answer) return;
    setAsking(true);
    setSuggestion(null);
    try {
      const res = await fetch("/api/story/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          period: periodId,
          metadata: metadata ?? {},
          history: [
            { role: "bot", content: question.label },
            { role: "user", content: answer.note.content.slice(0, 800) },
          ],
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { question?: string; error?: string };
      if (!res.ok || !data.question) throw new Error(data.error || "Emma n'est pas disponible pour le moment.");
      setSuggestion(data.question);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Emma n'est pas disponible pour le moment.");
    } finally {
      setAsking(false);
    }
  };

  return (
    <div
      className={cn(
        "rounded-[24px] border transition-colors",
        isNext ? "border-m3-on-night/40 bg-m3-on-night/[0.08]" : "border-m3-on-night/10 bg-m3-on-night/[0.04]"
      )}
    >
      <div className="flex items-start gap-3 p-4">
        <span
          className={cn(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
            answered ? "border-transparent bg-m3-on-night text-m3-night" : "border-m3-on-night/30 text-m3-on-night/70"
          )}
          aria-hidden="true"
        >
          {answered ? <Check className="h-4 w-4" /> : started ? <PenLine className="h-3.5 w-3.5" /> : null}
        </span>
        <div className="min-w-0 flex-1">
          <p className="type-title-m text-m3-on-night">{question.label}</p>
          {answered && answer ? (
            <p className="mt-1 line-clamp-2 type-body-m text-m3-night-variant">{answer.preview}</p>
          ) : (
            <p className="mt-1 type-body-m italic text-m3-night-variant">{question.hint}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2 type-label-m text-m3-night-variant">
            {answered && answer && (
              <span>
                {answer.wordCount} mot{answer.wordCount > 1 ? "s" : ""}
              </span>
            )}
            {started && <span>Commencée</span>}
            {isNext && !answered && <span className="text-m3-on-night">Prochaine question</span>}
            {emo && (
              <span>
                {emo.emoji} {emo.label}
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            size="sm"
            onClick={onOpen}
            disabled={opening}
            className="bg-m3-on-night text-m3-night hover:bg-m3-on-night/90"
          >
            {opening ? <Loader2 className="animate-spin" aria-hidden="true" /> : <PenLine aria-hidden="true" />}
            {answered ? "Reprendre" : "Écrire"}
          </Button>
          {answer && (
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={expanded}
              aria-label={expanded ? "Masquer les repères" : "Repères et relance d'Emma"}
              className="state-layer flex h-9 w-9 items-center justify-center rounded-full text-m3-on-night"
            >
              <ChevronDown className={cn("h-5 w-5 transition-transform", expanded && "rotate-180")} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && answer && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={spatialFast}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-m3-on-night/10 p-4">
              <div>
                <p className="mb-2 flex items-center gap-2 type-label-l text-m3-night-variant">
                  Repères
                  {savingMeta && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-label="Enregistrement" />}
                </p>
                {metadata ? (
                  <StoryMetadataBar value={metadata} onChange={(patch) => void saveMetadata(patch)} />
                ) : (
                  <Loader2 className="h-4 w-4 animate-spin text-m3-night-variant" aria-hidden="true" />
                )}
              </div>
              {answered && (
                <div className="space-y-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void askEmma()}
                    disabled={asking}
                    className="border-m3-on-night/20 text-m3-on-night hover:bg-m3-on-night/5"
                  >
                    {asking ? <Loader2 className="animate-spin" aria-hidden="true" /> : <MessageCircleQuestion aria-hidden="true" />}
                    Une question pour aller plus loin
                  </Button>
                  {suggestion && (
                    <div className="flex items-start gap-2 rounded-[16px] bg-m3-on-night/[0.08] p-3 type-body-m text-m3-on-night">
                      <MessageCircleQuestion className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <p className="flex-1">{suggestion}</p>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(suggestion).then(() => toast.success("Relance copiée."));
                        }}
                        className="state-layer flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                        aria-label="Copier la relance"
                      >
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
