export type StoryPeriod = "childhood" | "teenage" | "today";

export type StoryRole = "bot" | "user";

export type StoryMetadata = {
  location?: string;
  time?: string;
  emotion?: string;
};

export type StoryMessage = {
  id: string;
  role: StoryRole;
  period: StoryPeriod;
  content: string;
  createdAt: number;
  /**
   * Si le message du bot est une question “structurante”,
   * on garde son identifiant pour la progression.
   */
  questionId?: string;
};

export type StoryPeriodFacts = {
  // Une “image-ancre” / souvenir central pour la période
  anchor?: string;
  // Contexte familial (non-tag, mais utile pour la synthèse)
  familyContext?: string;
  // Un détail sensoriel / atmosphère
  atmosphere?: string;
  // Une phrase de sens / ce que ça a laissé
  meaning?: string;
};

export type StoryPeriodState = {
  metadata: StoryMetadata;
  facts: StoryPeriodFacts;
  messages: StoryMessage[];

  /**
   * Questions clés déjà “répondues” (par id).
   * Sert au calcul de progression + validation de période.
   */
  completedQuestionIds: string[];

  /**
   * Question en attente : la prochaine réponse utilisateur “validera”
   * cette question.
   */
  pendingQuestionId?: string;
};

export type StoryState = {
  activePeriod: StoryPeriod;
  periods: Record<StoryPeriod, StoryPeriodState>;
};

export const STORY_PERIODS: { id: StoryPeriod; label: string; short: string }[] = [
  { id: "childhood", label: "Enfance", short: "Enfance" },
  { id: "teenage", label: "Adolescence", short: "Adolescence" },
  { id: "today", label: "Aujourd’hui", short: "Aujourd’hui" },
];






