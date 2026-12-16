/**
 * Catalogue de l'animalerie : le fichier du mobile
 * (Kaika/assets/kaidex/kaidex_animals.json), copié tel quel, et les
 * portraits copiés de Kaika/assets/kaidex/creatures/ vers public/kaidex/.
 */
import raw from "./kaidex_animals.json";
import { parseKaidexCatalog, type KaidexAnimalDef, type KaidexRarity } from "./unlock";

/** Tout le catalogue, créatures masquées comprises (export des données). */
export const KAIDEX_ALL_ANIMALS: KaidexAnimalDef[] = parseKaidexCatalog(raw);

/** Créatures affichées dans l'animalerie. */
export const KAIDEX_ANIMALS: KaidexAnimalDef[] = KAIDEX_ALL_ANIMALS.filter((a) => a.available);

/**
 * Portraits disponibles. Les 4 créatures Kaika+ n'ont pas encore d'image
 * dans le dépôt mobile : elles sont masquées (`"available": false`) jusqu'à
 * l'arrivée de leur portrait.
 */
const PORTRAITS = new Set([
  "abeille", "tortue", "chats-complices", "poussin", "mouton", "dragon-lilas", "lapin",
  "pingouin", "herisson", "dragon-solaire", "lapin-blanc", "chiot", "girafe", "renard",
  "panda", "raton-laveur", "chaton", "papillon-nuage", "narval",
]);

export function kaidexPortraitUrl(slug: string): string | null {
  return PORTRAITS.has(slug) ? `/kaidex/${slug}.png` : null;
}

export function findKaidexAnimal(slug: string): KaidexAnimalDef | null {
  return KAIDEX_ANIMALS.find((a) => a.slug === slug) ?? null;
}

export const RARITY_LABELS: Record<KaidexRarity, string> = {
  common: "Commun",
  rare: "Rare",
  epic: "Épique",
  legendary: "Légendaire",
};

export const RARITY_ORDER: KaidexRarity[] = ["common", "rare", "epic", "legendary"];

/** Libellés des affinités du catalogue (symbolique d'une créature). */
export const AFFINITY_LABELS: Record<string, { label: string; emoji: string }> = {
  joy: { label: "Joie", emoji: "😊" },
  hope: { label: "Espoir", emoji: "🌟" },
  peace: { label: "Paix", emoji: "🕊️" },
  love: { label: "Amour", emoji: "💕" },
  wisdom: { label: "Sagesse", emoji: "🦉" },
  creativity: { label: "Créativité", emoji: "🎨" },
  resilience: { label: "Résilience", emoji: "🌱" },
  mystery: { label: "Mystère", emoji: "🌙" },
  playfulness: { label: "Espièglerie", emoji: "🐿️" },
  courage: { label: "Courage", emoji: "💪" },
  curiosity: { label: "Curiosité", emoji: "🦊" },
  transformation: { label: "Transformation", emoji: "🦋" },
};
