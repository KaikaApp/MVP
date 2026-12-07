/**
 * Détection de détresse côté client (même liste que
 * lib/features/emma/.../emma_crisis_detector.dart) et numéros d'aide.
 * La détection n'est qu'un filet : elle ne bloque jamais l'écriture, elle
 * propose de l'aide humaine.
 */

const CRISIS_KEYWORDS = [
  "suicide",
  "suicider",
  "me tuer",
  "m'entuer",
  "en finir",
  "ne plus vivre",
  "pas envie de vivre",
  "plus envie de vivre",
  "envie de mourir",
  "veux mourir",
  "veux plus vivre",
  " mourir",
  "me faire du mal",
  "automutilation",
  "me mutiler",
  "me couper",
  "overdose",
  "scarification",
  "plus la force",
  "plus de raison",
  "disparaitre",
];

/** Minuscules, accents retirés, apostrophes typographiques normalisées. */
export function normalizeForCrisis(text: string): string {
  return ` ${text}`
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/** Vrai si le texte contient un signal de détresse. */
export function detectCrisis(text: string | null | undefined): boolean {
  if (!text || !text.trim()) return false;
  const normalized = normalizeForCrisis(text);
  return CRISIS_KEYWORDS.some((k) => normalized.includes(k));
}

export interface HelpLine {
  number: string;
  /** Numéro composable (lien tel:). */
  dial: string;
  label: string;
  description: string;
}

/** Numéros d'urgence (emergency_numbers.dart). */
export const EMERGENCY_NUMBERS: HelpLine[] = [
  {
    number: "3114",
    dial: "3114",
    label: "Prévention du suicide",
    description: "24 h/24, gratuit",
  },
  { number: "15", dial: "15", label: "SAMU", description: "Urgence médicale" },
  {
    number: "112",
    dial: "112",
    label: "Urgences européennes",
    description: "Depuis n'importe quel téléphone",
  },
  {
    number: "119",
    dial: "119",
    label: "Enfance en danger",
    description: "24 h/24, gratuit",
  },
];

/** Lignes d'écoute (sos_page.dart). */
export const LISTENING_LINES: HelpLine[] = [
  {
    number: "3114",
    dial: "3114",
    label: "Prévention du suicide",
    description: "24h/24, 7j/7, gratuit",
  },
  {
    number: "0 800 235 236",
    dial: "0800235236",
    label: "Fil Santé Jeunes",
    description: "Anonyme et gratuit",
  },
  {
    number: "09 72 39 40 50",
    dial: "0972394050",
    label: "SOS Amitié",
    description: "24h/24, 7j/7",
  },
  {
    number: "01 45 39 40 00",
    dial: "0145394000",
    label: "Suicide Écoute",
    description: "24h/24, 7j/7",
  },
];
