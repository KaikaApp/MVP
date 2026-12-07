/**
 * Catalogue des questions guidées du récit — copie fidèle de
 * Kaika/lib/features/story/data/story_catalog.dart.
 *
 * **Les identifiants sont un contrat avec la base** (`notes.story_question`) :
 * reformuler un libellé est sans conséquence, changer un `id` détacherait
 * les réponses déjà écrites (sur le web comme sur le mobile).
 */
import { countWords, notePreview, type Note } from "@/lib/notes/model";

export interface StoryQuestion {
  /** Identifiant stable, préfixé par la période : `enfance/premier-souvenir`. */
  id: string;
  label: string;
  /** Une phrase pour amorcer, affichée sous la question. */
  hint: string;
}

export type StoryPeriodId = "enfance" | "adolescence" | "jeune-adulte" | "aujourdhui";

export interface StoryCatalogPeriod {
  id: StoryPeriodId;
  label: string;
  emoji: string;
  questions: StoryQuestion[];
}

export const STORY_CATALOG: StoryCatalogPeriod[] = [
  {
    id: "enfance",
    label: "Enfance",
    emoji: "🧸",
    questions: [
      { id: "enfance/premier-souvenir", label: "Quel est votre tout premier souvenir ?", hint: "Une image, une odeur, une sensation — même floue." },
      { id: "enfance/maison", label: "Où viviez-vous, enfant ?", hint: "Décrivez la pièce où vous vous sentiez le mieux." },
      { id: "enfance/personnes", label: "Qui comptait le plus pour vous ?", hint: "Ce qu'ils vous disaient, ce qu'ils vous ont laissé." },
      { id: "enfance/jeu", label: "À quoi aimiez-vous jouer ?", hint: "Seul ou accompagné, dehors ou à l'abri." },
      { id: "enfance/peur", label: "De quoi aviez-vous peur ?", hint: "Et qu'est-ce qui vous rassurait ?" },
      { id: "enfance/fierte", label: "Un moment où vous vous êtes senti fier", hint: "Même minuscule aux yeux des autres." },
    ],
  },
  {
    id: "adolescence",
    label: "Adolescence",
    emoji: "🎒",
    questions: [
      { id: "adolescence/changement", label: "Qu'est-ce qui a changé en vous à cet âge ?", hint: "Ce que vous avez gardé, ce que vous avez laissé." },
      { id: "adolescence/amitie", label: "Qui était votre confident ?", hint: "Ce que vous pouviez lui dire et à personne d'autre." },
      { id: "adolescence/passion", label: "Qu'est-ce qui vous passionnait ?", hint: "La musique, un lieu, une idée, une personne." },
      { id: "adolescence/difficile", label: "Quel a été le moment le plus difficile ?", hint: "Allez-y à votre rythme. Vous pouvez n'en dire qu'un peu." },
      { id: "adolescence/premiere-fois", label: "Une première fois qui vous a marqué", hint: "Un départ, une rencontre, une découverte." },
      { id: "adolescence/reve", label: "Que vouliez-vous devenir ?", hint: "Et que diriez-vous aujourd'hui à cet adolescent ?" },
    ],
  },
  {
    id: "jeune-adulte",
    label: "Jeune adulte",
    emoji: "🧭",
    questions: [
      { id: "jeune-adulte/depart", label: "Comment avez-vous pris votre envol ?", hint: "Le premier chez-vous, le premier vrai choix." },
      { id: "jeune-adulte/rencontre", label: "Quelle rencontre a changé votre route ?", hint: "Ce qu'elle a ouvert, ce qu'elle a fermé." },
      { id: "jeune-adulte/echec", label: "Un échec qui vous a appris quelque chose", hint: "Ce que vous en avez tiré, avec le recul." },
      { id: "jeune-adulte/travail", label: "Votre rapport au travail à cette époque", hint: "Ce que vous cherchiez vraiment derrière." },
      { id: "jeune-adulte/ville", label: "Un lieu où vous vous êtes senti chez vous", hint: "Ce qui faisait que c'était le bon endroit." },
      { id: "jeune-adulte/tournant", label: "La décision dont vous êtes le plus fier", hint: "Ce qu'elle vous a coûté, ce qu'elle vous a donné." },
    ],
  },
  {
    id: "aujourdhui",
    label: "Aujourd'hui",
    emoji: "💛",
    questions: [
      { id: "aujourdhui/qui-je-suis", label: "Qui êtes-vous devenu ?", hint: "Répondez comme si vous parliez à un ami de longue date." },
      { id: "aujourdhui/gratitude", label: "Pour quoi êtes-vous reconnaissant ?", hint: "Trois choses, même toutes petites." },
      { id: "aujourdhui/poids", label: "Qu'est-ce qui pèse en ce moment ?", hint: "Poser les mots suffit. Rien à résoudre ici." },
      { id: "aujourdhui/joie", label: "Qu'est-ce qui vous fait du bien ?", hint: "Ce vers quoi vous revenez toujours." },
      { id: "aujourdhui/proches", label: "Qui aimeriez-vous remercier ?", hint: "Vous pourrez lui montrer ces lignes, ou les garder." },
      { id: "aujourdhui/demain", label: "À quoi ressemble la suite ?", hint: "Pas un plan — une direction, une envie." },
    ],
  },
];

export const STORY_QUESTIONS: StoryQuestion[] = STORY_CATALOG.flatMap((p) => p.questions);

export const STORY_TOTAL = STORY_QUESTIONS.length;

export function storyQuestionById(id: string): StoryQuestion | null {
  return STORY_QUESTIONS.find((q) => q.id === id) ?? null;
}

export function storyPeriodOf(questionId: string): StoryCatalogPeriod | null {
  const periodId = questionId.split("/")[0];
  return STORY_CATALOG.find((p) => p.id === periodId) ?? null;
}

/** Ce que l'on sait d'une réponse (comme `StoryAnswerSummary` du mobile). */
export interface StoryAnswer {
  noteId: string;
  questionId: string;
  wordCount: number;
  preview: string;
  emotion: string | null;
  updatedAt: string;
  note: Note;
}

/** Une question ouverte mais laissée vide ne compte pas comme répondue. */
export function isAnswered(answer: StoryAnswer | undefined): boolean {
  return !!answer && answer.wordCount > 0;
}

export function storyAnswersFromNotes(notes: Note[]): Record<string, StoryAnswer> {
  const out: Record<string, StoryAnswer> = {};
  for (const n of notes) {
    if (!n.storyQuestion || n.deletedAt) continue;
    out[n.storyQuestion] = {
      noteId: n.id,
      questionId: n.storyQuestion,
      wordCount: countWords(n.content),
      preview: notePreview(n.content, 160),
      emotion: n.emotion,
      updatedAt: n.updatedAt,
      note: n,
    };
  }
  return out;
}

export interface StoryProgressInfo {
  answered: number;
  total: number;
  percent: number;
  byPeriod: Record<string, number>;
  isComplete: boolean;
}

/** Le catalogue fait autorité sur le dénominateur (même règle que le mobile). */
export function computeStoryProgress(answers: Record<string, StoryAnswer>): StoryProgressInfo {
  const byPeriod: Record<string, number> = {};
  let answered = 0;
  for (const period of STORY_CATALOG) {
    const count = period.questions.filter((q) => isAnswered(answers[q.id])).length;
    byPeriod[period.id] = count;
    answered += count;
  }
  const percent = STORY_TOTAL === 0 ? 0 : Math.round((answered / STORY_TOTAL) * 100);
  return { answered, total: STORY_TOTAL, percent, byPeriod, isComplete: STORY_TOTAL > 0 && answered === STORY_TOTAL };
}

/** Prochaine question sans réponse, dans l'ordre du récit (bouton « Continuer »). */
export function nextUnansweredQuestion(answers: Record<string, StoryAnswer>): StoryQuestion | null {
  return STORY_QUESTIONS.find((q) => !isAnswered(answers[q.id])) ?? null;
}

/** Chapitres prêts pour l'export : une période = un chapitre, réponses non vides seulement. */
export function storyChapters(answers: Record<string, StoryAnswer>) {
  return STORY_CATALOG.map((period) => ({
    title: period.label,
    entries: period.questions
      .filter((q) => isAnswered(answers[q.id]))
      .map((q) => ({ question: q.label, answer: answers[q.id].note.content.trim() })),
  })).filter((c) => c.entries.length > 0);
}
