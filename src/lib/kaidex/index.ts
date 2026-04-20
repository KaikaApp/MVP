// ============================================
// KAIDEX MODULE - Kaika
// ============================================

// Types
export * from "./types";

// Données des animaux
export { KAIDEX_ANIMALS_SEED, KAIDEX_STATS } from "./animals-data";
export { kaidexSlugFromAnimalName } from "./kaidex-slug-from-name";

// Moteur de découverte
export {
  calculateRuleProgress,
  calculateAnimalProgress,
  getDiscoveryHint,
  getNextAnimalsToDiscover,
  getAnimalsNearCompletion,
  formatProgress,
  formatRuleType,
} from "./discovery-engine";

// Hooks
export {
  useKaidex,
  useKaidexDiscoveryCheck,
  useNoteAnimal,
  useDiscoveredAnimals,
  useKaidexProgressByRarity,
  triggerKaidexCheck,
  getRandomDiscoveredAnimal,
  getNextAnimalToDiscover,
} from "./hooks";




