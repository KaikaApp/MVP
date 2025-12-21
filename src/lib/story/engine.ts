import { extractFromUserText } from "@/lib/story/extract";
import { getKeyQuestionsForPeriod, getQuestionsForPeriod } from "@/lib/story/prompts";
import type { StoryMessage, StoryMetadata, StoryPeriod, StoryPeriodFacts, StoryPeriodState, StoryState } from "@/lib/story/types";

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

export function createEmptyPeriodState(): StoryPeriodState {
  return {
    metadata: {},
    facts: {},
    messages: [],
    completedQuestionIds: [],
    pendingQuestionId: undefined,
  };
}

export function createInitialStoryState(): StoryState {
  return {
    activePeriod: "childhood",
    periods: {
      childhood: createEmptyPeriodState(),
      teenage: createEmptyPeriodState(),
      today: createEmptyPeriodState(),
    },
  };
}

export function addBotMessage(state: StoryState, period: StoryPeriod, text: string, questionId?: string): StoryState {
  const msg: StoryMessage = {
    id: uid("m"),
    role: "bot",
    period,
    content: text,
    createdAt: Date.now(),
    questionId,
  };

  const next: StoryState = structuredClone(state);
  next.periods[period].messages.push(msg);
  if (questionId) next.periods[period].pendingQuestionId = questionId;
  return next;
}

export function addUserMessage(state: StoryState, period: StoryPeriod, text: string): StoryState {
  const msg: StoryMessage = {
    id: uid("m"),
    role: "user",
    period,
    content: text,
    createdAt: Date.now(),
  };

  const next: StoryState = structuredClone(state);
  const p = next.periods[period];
  p.messages.push(msg);

  // Si une question était en attente, on la marque comme complétée
  if (p.pendingQuestionId) {
    if (!p.completedQuestionIds.includes(p.pendingQuestionId)) {
      p.completedQuestionIds.push(p.pendingQuestionId);
    }
    // On range certaines réponses “facts” simples par intent (lisibilité synthèse)
    const q = getQuestionsForPeriod(period).find((x) => x.id === p.pendingQuestionId);
    if (q) {
      if (q.intent === "anchor") p.facts.anchor = text;
      if (q.intent === "family") p.facts.familyContext = text;
      if (q.intent === "atmosphere") p.facts.atmosphere = text;
      if (q.intent === "meaning") p.facts.meaning = text;
    }
    p.pendingQuestionId = undefined;
  }

  // Auto-extraction prudente (ne remplace pas ce qui est déjà renseigné)
  const extraction = extractFromUserText(text);
  if (extraction.metadataPatch) {
    p.metadata = {
      ...p.metadata,
      ...Object.fromEntries(
        Object.entries(extraction.metadataPatch).filter(([k, v]) => {
          const key = k as keyof typeof p.metadata;
          return !p.metadata[key] && v;
        })
      ),
    };
  }

  // Auto-valider les questions clés si les infos sont déjà connues (auto-fill ou réponse libre)
  normalizeKeyCompletion(p, period);

  return next;
}

export function updatePeriodMetadata(
  state: StoryState,
  period: StoryPeriod,
  patch: Partial<StoryMetadata>
): StoryState {
  const next: StoryState = structuredClone(state);
  next.periods[period].metadata = { ...next.periods[period].metadata, ...patch };
  normalizeKeyCompletion(next.periods[period], period);
  return next;
}

export function updatePeriodFacts(
  state: StoryState,
  period: StoryPeriod,
  patch: Partial<StoryPeriodFacts>
): StoryState {
  const next: StoryState = structuredClone(state);
  next.periods[period].facts = { ...next.periods[period].facts, ...patch };
  normalizeKeyCompletion(next.periods[period], period);
  return next;
}

function normalizeKeyCompletion(p: StoryPeriodState, period: StoryPeriod) {
  const done = new Set(p.completedQuestionIds);
  const keys = getKeyQuestionsForPeriod(period);

  for (const q of keys) {
    if (q.intent === "location" && p.metadata.location) done.add(q.id);
    if (q.intent === "time" && p.metadata.time) done.add(q.id);
    if (q.intent === "emotion" && p.metadata.emotion) done.add(q.id);
    if (q.intent === "anchor" && p.facts.anchor) done.add(q.id);
    if (q.intent === "family" && p.facts.familyContext) done.add(q.id);
  }

  p.completedQuestionIds = Array.from(done);
}

/**
 * Choisit la prochaine question du bot pour une période donnée.
 * Heuristique volontairement simple :
 * - Priorité aux questions “key” non complétées, dans l’ordre.
 * - Ensuite, quelques relances “deep” (atmosphere/meaning), mais sans forcer.
 */
export function pickNextQuestionId(state: StoryState, period: StoryPeriod): string | undefined {
  const p = state.periods[period];
  const done = new Set(p.completedQuestionIds);

  const key = getKeyQuestionsForPeriod(period);
  const nextKey = key.find((x) => !done.has(x.id));
  if (nextKey) return nextKey.id;

  // Si tout le “key” est fait, on propose 1-2 relances deep si elles ne sont pas faites
  const deep = getQuestionsForPeriod(period).filter((x) => x.kind === "deep");
  const nextDeep = deep.find((x) => !done.has(x.id));
  return nextDeep?.id;
}

export function getQuestionText(period: StoryPeriod, questionId: string): string {
  const q = getQuestionsForPeriod(period).find((x) => x.id === questionId);
  return q?.text ?? "Je t’écoute…";
}

export function isPeriodValidated(state: StoryState, period: StoryPeriod): boolean {
  const p = state.periods[period];
  const keyIds = getKeyQuestionsForPeriod(period).map((x) => x.id);
  return keyIds.every((id) => p.completedQuestionIds.includes(id));
}

export function computeProgress(state: StoryState): { completed: number; total: number; percent: number } {
  const periods: StoryPeriod[] = ["childhood", "teenage", "today"];
  const total = periods.reduce((acc, period) => acc + getKeyQuestionsForPeriod(period).length, 0);
  const completed = periods.reduce((acc, period) => {
    const keyIds = new Set(getKeyQuestionsForPeriod(period).map((x) => x.id));
    const done = state.periods[period].completedQuestionIds.filter((id) => keyIds.has(id)).length;
    return acc + done;
  }, 0);
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, percent };
}

export function maybeAutoAdvancePeriod(state: StoryState, current: StoryPeriod): StoryPeriod | undefined {
  // Si la période est validée, on suggère la suivante. (La UI peut choisir d’appliquer automatiquement.)
  if (!isPeriodValidated(state, current)) return undefined;
  if (current === "childhood") return "teenage";
  if (current === "teenage") return "today";
  return undefined;
}

export function getMissingKeyIntents(state: StoryState, period: StoryPeriod): string[] {
  const p = state.periods[period];
  const missing: string[] = [];

  const has = {
    location: Boolean(p.metadata.location),
    time: Boolean(p.metadata.time),
    emotion: Boolean(p.metadata.emotion),
    anchor: Boolean(p.facts.anchor),
    family: Boolean(p.facts.familyContext),
  };

  // On suit l’ordre “progressif” souhaité
  if (!has.anchor) missing.push("anchor");
  if (!has.location) missing.push("location");
  if (!has.family) missing.push("family");
  if (!has.time) missing.push("time");
  if (!has.emotion) missing.push("emotion");

  return missing;
}


