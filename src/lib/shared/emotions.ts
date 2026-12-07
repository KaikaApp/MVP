/**
 * Thèmes et émotions communs au web et au mobile (fables.theme,
 * fables.emotion, duo_entries.mood). Les clés sont celles stockées en base.
 */

export const FABLE_THEMES = [
  { key: "souvenir", label: "Souvenir", emoji: "🌸" },
  { key: "reve", label: "Rêve", emoji: "🌙" },
  { key: "rencontre", label: "Rencontre", emoji: "✨" },
  { key: "courage", label: "Courage", emoji: "🔥" },
  { key: "gratitude", label: "Gratitude", emoji: "🌿" },
  { key: "transformation", label: "Transformation", emoji: "🦋" },
  { key: "perte", label: "Perte", emoji: "🕯️" },
  { key: "espoir", label: "Espoir", emoji: "🌅" },
] as const;

export type FableTheme = (typeof FABLE_THEMES)[number]["key"];

export const EMOTIONS = [
  { key: "good", label: "Bien", emoji: "😊" },
  { key: "neutral", label: "Neutre", emoji: "😐" },
  { key: "sad", label: "Triste", emoji: "😔" },
  { key: "stressed", label: "Stressé", emoji: "😡" },
  { key: "inspired", label: "Inspiré", emoji: "😍" },
] as const;

export type EmotionKey = (typeof EMOTIONS)[number]["key"];

export function findTheme(key: string | null | undefined) {
  return FABLE_THEMES.find((t) => t.key === key) ?? null;
}

export function findEmotion(key: string | null | undefined) {
  return EMOTIONS.find((e) => e.key === key) ?? null;
}

export function isFableTheme(value: unknown): value is FableTheme {
  return typeof value === "string" && FABLE_THEMES.some((t) => t.key === value);
}

export function isEmotionKey(value: unknown): value is EmotionKey {
  return typeof value === "string" && EMOTIONS.some((e) => e.key === value);
}
