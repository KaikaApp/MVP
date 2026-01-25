import type { StoryPeriod } from "@/lib/story/types";

export type StoryQuestion = {
  id: string;
  period: StoryPeriod;
  text: string;
  /**
   * “key” = compte dans la progression
   * “deep” = relance poétique, non bloquante
   */
  kind: "key" | "deep";
  /**
   * Pour guider le moteur (auto-extraction / rangement).
   */
  intent: "anchor" | "location" | "family" | "time" | "emotion" | "atmosphere" | "meaning";
};

const q = (question: StoryQuestion) => question;

export const STORY_QUESTIONS: StoryQuestion[] = [
  // === ENFANCE ===
  q({
    id: "childhood.anchor",
    period: "childhood",
    kind: "key",
    intent: "anchor",
    text: "Si tu fermes les yeux… quelle est la première image de ton enfance qui vient te retrouver ?",
  }),
  q({
    id: "childhood.location",
    period: "childhood",
    kind: "key",
    intent: "location",
    text: "Où ça se passe, dans ton souvenir ? Un lieu précis, une pièce, une rue…",
  }),
  q({
    id: "childhood.family",
    period: "childhood",
    kind: "key",
    intent: "family",
    text: "Qui était autour de toi à cette époque ? Quel était le climat familial, même en quelques mots ?",
  }),
  q({
    id: "childhood.time",
    period: "childhood",
    kind: "key",
    intent: "time",
    text: "De quelle période parle-t-on… plutôt quelles années, ou quel âge avais-tu ?",
  }),
  q({
    id: "childhood.emotion",
    period: "childhood",
    kind: "key",
    intent: "emotion",
    text: "Et à l’intérieur, qu’est-ce que ça faisait ? Une émotion dominante, même fragile.",
  }),
  q({
    id: "childhood.atmosphere",
    period: "childhood",
    kind: "deep",
    intent: "atmosphere",
    text: "Si tu devais décrire l’atmosphère… c’était plutôt lumineux, dense, calme, instable ?",
  }),
  q({
    id: "childhood.meaning",
    period: "childhood",
    kind: "deep",
    intent: "meaning",
    text: "Qu’est-ce que ce souvenir a laissé en toi, aujourd’hui ? Même une phrase suffit.",
  }),

  // === ADOLESCENCE ===
  q({
    id: "teenage.anchor",
    period: "teenage",
    kind: "key",
    intent: "anchor",
    text: "Quand tu penses à ton adolescence… quel moment te revient en premier, comme une scène ?",
  }),
  q({
    id: "teenage.location",
    period: "teenage",
    kind: "key",
    intent: "location",
    text: "Où étais-tu, dans cette scène ? Un lieu qui te ressemble, ou qui t’a façonné.",
  }),
  q({
    id: "teenage.family",
    period: "teenage",
    kind: "key",
    intent: "family",
    text: "À ce moment-là, quels liens comptaient le plus (famille, amis…) ? Quel était le contexte autour de toi ?",
  }),
  q({
    id: "teenage.time",
    period: "teenage",
    kind: "key",
    intent: "time",
    text: "Tu situerais ça quand… quel âge, quelle époque, quel ‘chapitre’ scolaire ou personnel ?",
  }),
  q({
    id: "teenage.emotion",
    period: "teenage",
    kind: "key",
    intent: "emotion",
    text: "Quelle émotion s’attachait à cette période ? Même contradictoire, c’est ok.",
  }),
  q({
    id: "teenage.atmosphere",
    period: "teenage",
    kind: "deep",
    intent: "atmosphere",
    text: "Si l’adolescence avait une météo… ce serait plutôt orage, brouillard, soleil froid, vent ?",
  }),
  q({
    id: "teenage.meaning",
    period: "teenage",
    kind: "deep",
    intent: "meaning",
    text: "Qu’est-ce que cette période t’a appris sur toi, sans que tu t’en rendes compte sur le moment ?",
  }),

  // === AUJOURD’HUI ===
  q({
    id: "today.anchor",
    period: "today",
    kind: "key",
    intent: "anchor",
    text: "Aujourd’hui… si tu devais choisir une image qui te représente maintenant, ce serait laquelle ?",
  }),
  q({
    id: "today.location",
    period: "today",
    kind: "key",
    intent: "location",
    text: "Dans quel endroit ta vie se déroule en ce moment ? (même si c’est ‘entre deux’)",
  }),
  q({
    id: "today.family",
    period: "today",
    kind: "key",
    intent: "family",
    text: "Quel est ton contexte relationnel aujourd’hui ? Qui te soutient, qui te pèse, qui te manque ?",
  }),
  q({
    id: "today.time",
    period: "today",
    kind: "key",
    intent: "time",
    text: "Si tu devais nommer l’époque de ta vie actuelle… quel mot, quel âge, quel ‘chapitre’ ?",
  }),
  q({
    id: "today.emotion",
    period: "today",
    kind: "key",
    intent: "emotion",
    text: "Quelle émotion traverse le plus tes journées, en ce moment ?",
  }),
  q({
    id: "today.atmosphere",
    period: "today",
    kind: "deep",
    intent: "atmosphere",
    text: "Si ton quotidien avait une musique… ce serait quoi : un rythme, une texture, un silence ?",
  }),
  q({
    id: "today.meaning",
    period: "today",
    kind: "deep",
    intent: "meaning",
    text: "Qu’est-ce que tu veux te souhaiter, pour la suite ? Une direction douce, pas une injonction.",
  }),
];

export function getQuestionsForPeriod(period: StoryPeriod): StoryQuestion[] {
  return STORY_QUESTIONS.filter((x) => x.period === period);
}

export function getKeyQuestionsForPeriod(period: StoryPeriod): StoryQuestion[] {
  return STORY_QUESTIONS.filter((x) => x.period === period && x.kind === "key");
}






