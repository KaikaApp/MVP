/**
 * Ambiances sonores, alignées sur le mobile :
 *   - Kaika/lib/features/ambiances/data/ambiance_catalog.dart (8 pistes, mêmes ids)
 *   - Kaika/lib/features/ambiances/presentation/providers/ambiance_player_provider.dart
 *     (fondus, courbe, minuteur)
 *
 * Les fichiers sont copiés de Kaika/assets/sounds/ vers public/sounds/.
 * Licences : le README du dépôt mobile n'admet que des pistes CC0 ou licence
 * Pixabay (sans attribution) mais ne consigne pas la source de chaque piste.
 *
 * Module PUR (testé par `npm test`) : aucune dépendance d'exécution.
 */

export interface SoundAmbiance {
  id: string;
  name: string;
  /** Emoji d'illustration (le mobile utilise une icône Material). */
  emoji: string;
  /** Chemin public du fichier. */
  src: string;
  isPremium: boolean;
  description: string;
}

export const AMBIANCES: SoundAmbiance[] = [
  { id: "rain", name: "Pluie douce", emoji: "🌧️", src: "/sounds/rain.mp3", isPremium: false, description: "Une pluie fine pour s'apaiser" },
  { id: "fireplace", name: "Feu de cheminée", emoji: "🔥", src: "/sounds/fireplace.mp3", isPremium: false, description: "Crépitements chaleureux" },
  { id: "forest", name: "Forêt", emoji: "🌲", src: "/sounds/forest.mp3", isPremium: false, description: "Oiseaux et feuillage" },
  // -------- Kaika+ --------
  { id: "ocean", name: "Vagues océan", emoji: "🌊", src: "/sounds/ocean.flac", isPremium: true, description: "Roulement de vagues lentes" },
  { id: "cafe", name: "Café parisien", emoji: "☕", src: "/sounds/cafe.flac", isPremium: true, description: "Brouhaha doux et tasses" },
  { id: "mountain_wind", name: "Vent en montagne", emoji: "🏔️", src: "/sounds/mountain_wind.flac", isPremium: true, description: "Souffle aérien des cimes" },
  { id: "starry_night", name: "Nuit étoilée", emoji: "🌌", src: "/sounds/starry_night.flac", isPremium: true, description: "Grillons et brise nocturne" },
  { id: "old_library", name: "Bibliothèque ancienne", emoji: "📚", src: "/sounds/old_library.flac", isPremium: true, description: "Pages tournées et silence feutré" },
];

export const FREE_AMBIANCES = AMBIANCES.filter((a) => !a.isPremium);
export const PREMIUM_AMBIANCES = AMBIANCES.filter((a) => a.isPremium);

export function findAmbiance(id: string | null | undefined): SoundAmbiance | null {
  if (!id) return null;
  return AMBIANCES.find((a) => a.id === id) ?? null;
}

/** Réglages par défaut du mobile (`ambiance_settings_provider.dart`). */
export const DEFAULT_AMBIANCE_VOLUME = 0.5;
export const DEFAULT_AMBIANCE_AUTOPLAY = false;

/** Durées des fondus (ms), identiques au mobile. */
export const FADE_IN_MS = 1200;
export const FADE_OUT_MS = 600;
export const SLEEP_FADE_MS = 4000;
export const SWITCH_FADE_MS = 350;
export const FADE_STEP_MS = 40;

/** Minuteur d'arrêt : 15 min, 30 min, 1 h. */
export const SLEEP_TIMER_CHOICES: { label: string; minutes: number }[] = [
  { label: "15 min", minutes: 15 },
  { label: "30 min", minutes: 30 },
  { label: "1 h", minutes: 60 },
];

/**
 * Position du fondu à l'instant t ∈ [0, 1] (`fadeCurve` du mobile) :
 * progression en puissance plutôt que linéaire, l'oreille entendant les
 * premiers décibels bien plus que les derniers.
 */
export function fadeCurve(from: number, to: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const eased = to > from ? c * c : 1 - (1 - c) * (1 - c);
  return from + (to - from) * eased;
}

/** Préréglages de l'ancien éditeur web (bruit synthétique) → piste réelle. */
const LEGACY_PRESETS: Record<string, string> = {
  pluie: "rain",
  ocean: "ocean",
  vent: "mountain_wind",
};

/** Préréglage synthétique utilisé en repli pour une piste (son le plus proche). */
const SYNTHETIC_FALLBACK: Record<string, "pluie" | "ocean" | "vent"> = {
  rain: "pluie",
  fireplace: "pluie",
  forest: "vent",
  ocean: "ocean",
  cafe: "pluie",
  mountain_wind: "vent",
  starry_night: "vent",
  old_library: "pluie",
};

/** Id de piste pour une valeur de `meta.ambience.preset` (ancienne ou nouvelle). */
export function ambianceIdFromPreset(preset: string | null | undefined): string | null {
  if (!preset) return null;
  if (findAmbiance(preset)) return preset;
  return LEGACY_PRESETS[preset] ?? null;
}

export function syntheticPresetFor(id: string): "pluie" | "ocean" | "vent" {
  return SYNTHETIC_FALLBACK[id] ?? "pluie";
}

/** Texte « Arrêt dans N min » (barre de lecture du mobile). */
export function sleepTimerLabel(remainingMs: number): string {
  const minutes = Math.ceil(remainingMs / 60_000);
  return minutes <= 1 ? "S'arrête bientôt" : `Arrêt dans ${minutes} min`;
}
