import type { StoryMetadata, StoryPeriodFacts } from "@/lib/story/types";

type Extraction = {
  metadataPatch?: Partial<StoryMetadata>;
  factsPatch?: Partial<StoryPeriodFacts>;
};

const EMOTION_KEYWORDS: { key: string; variants: string[] }[] = [
  { key: "Joie", variants: ["joyeux", "joie", "heureux", "heureuse", "content", "contente", "souriant"] },
  { key: "Tristesse", variants: ["triste", "tristesse", "peine", "mélancolie", "mélancolique"] },
  { key: "Anxiété", variants: ["anxieux", "anxieuse", "angoisse", "angoissé", "stress", "stressé", "stressée"] },
  { key: "Colère", variants: ["colère", "furieux", "furieuse", "énervé", "énervée", "rage"] },
  { key: "Honte", variants: ["honte", "honteux", "honteuse", "gêné", "gênée"] },
  { key: "Fierté", variants: ["fier", "fière", "fierté"] },
  { key: "Sérénité", variants: ["serein", "sereine", "sérénité", "calme", "paisible"] },
  { key: "Amour", variants: ["aimé", "aimée", "amour", "tendresse", "attaché", "attachée"] },
];

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();
}

function extractYearOrAge(text: string): string | undefined {
  const year = text.match(/\b(19\d{2}|20\d{2})\b/);
  if (year) return year[1];

  const age = text.match(/\b(j['’]avais|a\s*l['’]?age\s*de|âgé[e]?\s*de)\s*(\d{1,2})\s*ans\b/i);
  if (age) return `${age[2]} ans`;

  const decades = text.match(/\bann[ée]es?\s*(\d{2}|\d{4})\b/i);
  if (decades) return decades[0];

  const school = text.match(/\b(coll[eè]ge|lyc[eé]e|fac|universit[eé])\b/i);
  if (school) return school[1];

  return undefined;
}

function extractLocation(text: string): string | undefined {
  // Heuristique légère : “à X”, “dans X”, “chez X”, “en X”
  const m = text.match(/\b(?:a|à|au|aux|dans|chez|en)\s+([A-ZÀ-ÖØ-Ý][\p{L}'’-]*(?:\s+[A-ZÀ-ÖØ-Ý][\p{L}'’-]*){0,3})/u);
  if (m?.[1]) return m[1].trim();

  // Cas “en Bretagne”, “en Normandie” etc. parfois en minuscules
  const m2 = text.match(/\b(?:en|dans)\s+([a-zà-öø-ý][\p{L}'’-]*(?:\s+[a-zà-öø-ý][\p{L}'’-]*){0,3})/iu);
  if (m2?.[1]) {
    const candidate = m2[1].trim();
    // évite de prendre “en ce moment”, “en fait”… trop bruité
    if (!/^(ce|fait|train|tout|general|général|meme|même)\b/i.test(candidate)) return candidate;
  }

  return undefined;
}

function extractEmotion(text: string): string | undefined {
  const n = normalize(text);
  for (const e of EMOTION_KEYWORDS) {
    for (const v of e.variants) {
      if (n.includes(normalize(v))) return e.key;
    }
  }
  return undefined;
}

/**
 * Extraction volontairement “prudente” :
 * - On renvoie des patches (metadata/facts) à appliquer si pertinent.
 * - On n’écrase pas les valeurs existantes côté UI si déjà renseignées.
 */
export function extractFromUserText(text: string): Extraction {
  const time = extractYearOrAge(text);
  const location = extractLocation(text);
  const emotion = extractEmotion(text);

  const metadataPatch: Partial<StoryMetadata> = {};
  if (location) metadataPatch.location = location;
  if (time) metadataPatch.time = time;
  if (emotion) metadataPatch.emotion = emotion;

  return {
    metadataPatch: Object.keys(metadataPatch).length ? metadataPatch : undefined,
  };
}






