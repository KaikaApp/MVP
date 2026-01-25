// ============================================
// MOTEUR DE DÉCOUVERTE KAIDEX - Kaika
// ============================================
//
// Ce module fournit la logique côté client pour évaluer
// les règles de découverte d'animaux. La logique principale
// est dans la fonction PostgreSQL, mais ce module permet
// de prévisualiser les progrès et d'afficher des indices.
//

import type {
  DiscoveryRule,
  KaidexAnimal,
  UserKaidexStats,
  DiscoveryRuleType,
} from "./types";

// ============================================
// TYPES
// ============================================

export interface RuleProgress {
  rule: DiscoveryRule;
  currentValue: number;
  targetValue: number;
  percentage: number;
  isComplete: boolean;
  description: string;
}

export interface AnimalProgress {
  animal: KaidexAnimal;
  isDiscovered: boolean;
  rules: RuleProgress[];
  closestRule: RuleProgress | null;
  overallProgress: number;
}

// ============================================
// DESCRIPTIONS DES RÈGLES
// ============================================

function getRuleDescription(rule: DiscoveryRule): string {
  switch (rule.type) {
    case "notes_count":
      return `Écrire ${rule.threshold} notes`;
    case "daily_streak":
      return `Écrire ${rule.threshold} jours consécutifs`;
    case "specific_emotion":
      return `Écrire ${rule.threshold} notes avec l'émotion "${rule.emotion}"`;
    case "emotion_streak":
      return `Utiliser la même émotion ${rule.threshold} fois d'affilée`;
    case "milestone":
      switch (rule.milestone) {
        case "first_note":
          return "Écrire votre première note";
        case "first_week":
          return "Utiliser Kaika pendant une semaine";
        case "first_month":
          return "Utiliser Kaika pendant un mois";
        case "first_year":
          return "Utiliser Kaika pendant un an";
        case "hundred_notes":
          return "Atteindre 100 notes";
        case "anniversary":
          return "Célébrer votre anniversaire sur Kaika";
        default:
          return "Atteindre une étape importante";
      }
    default:
      return "Condition mystère";
  }
}

// ============================================
// ÉVALUATION DES RÈGLES
// ============================================

function evaluateRule(
  rule: DiscoveryRule,
  stats: UserKaidexStats
): { currentValue: number; isComplete: boolean } {
  switch (rule.type) {
    case "notes_count":
      return {
        currentValue: stats.total_notes,
        isComplete: stats.total_notes >= rule.threshold,
      };

    case "daily_streak":
      return {
        currentValue: stats.current_streak,
        isComplete: stats.current_streak >= rule.threshold,
      };

    case "specific_emotion":
      const emotionCount = rule.emotion
        ? (stats.emotion_counts[rule.emotion] || 0)
        : 0;
      return {
        currentValue: emotionCount,
        isComplete: emotionCount >= rule.threshold,
      };

    case "milestone":
      return evaluateMilestone(rule, stats);

    default:
      return { currentValue: 0, isComplete: false };
  }
}

function evaluateMilestone(
  rule: DiscoveryRule,
  stats: UserKaidexStats
): { currentValue: number; isComplete: boolean } {
  const now = new Date();
  const firstNote = stats.first_note_at ? new Date(stats.first_note_at) : null;

  if (!firstNote) {
    return { currentValue: 0, isComplete: false };
  }

  const daysSinceFirstNote = Math.floor(
    (now.getTime() - firstNote.getTime()) / (1000 * 60 * 60 * 24)
  );

  switch (rule.milestone) {
    case "first_note":
      return {
        currentValue: stats.total_notes > 0 ? 1 : 0,
        isComplete: stats.total_notes > 0,
      };

    case "first_week":
      return {
        currentValue: Math.min(daysSinceFirstNote, 7),
        isComplete: daysSinceFirstNote >= 7,
      };

    case "first_month":
      return {
        currentValue: Math.min(daysSinceFirstNote, 30),
        isComplete: daysSinceFirstNote >= 30,
      };

    case "first_year":
      return {
        currentValue: Math.min(daysSinceFirstNote, 365),
        isComplete: daysSinceFirstNote >= 365,
      };

    case "hundred_notes":
      return {
        currentValue: Math.min(stats.total_notes, 100),
        isComplete: stats.total_notes >= 100,
      };

    default:
      return { currentValue: 0, isComplete: false };
  }
}

// ============================================
// CALCUL DU PROGRÈS
// ============================================

export function calculateRuleProgress(
  rule: DiscoveryRule,
  stats: UserKaidexStats
): RuleProgress {
  const { currentValue, isComplete } = evaluateRule(rule, stats);
  const targetValue = rule.threshold || 1;
  const percentage = Math.min(100, Math.round((currentValue / targetValue) * 100));

  return {
    rule,
    currentValue,
    targetValue,
    percentage,
    isComplete,
    description: getRuleDescription(rule),
  };
}

export function calculateAnimalProgress(
  animal: KaidexAnimal,
  stats: UserKaidexStats | null,
  isDiscovered: boolean
): AnimalProgress {
  if (isDiscovered || !stats) {
    return {
      animal,
      isDiscovered,
      rules: [],
      closestRule: null,
      overallProgress: isDiscovered ? 100 : 0,
    };
  }

  const rules = animal.discovery_rules.map((rule) =>
    calculateRuleProgress(rule, stats)
  );

  // Trouver la règle la plus proche de complétion
  const closestRule = rules.reduce<RuleProgress | null>((closest, current) => {
    if (current.isComplete) return current;
    if (!closest) return current;
    return current.percentage > closest.percentage ? current : closest;
  }, null);

  // Le progrès global est basé sur la règle la plus avancée
  // (car une seule règle suffit pour débloquer)
  const overallProgress = closestRule?.percentage || 0;

  return {
    animal,
    isDiscovered,
    rules,
    closestRule,
    overallProgress,
  };
}

// ============================================
// INDICES DE DÉCOUVERTE
// ============================================

export function getDiscoveryHint(
  animal: KaidexAnimal,
  stats: UserKaidexStats | null
): string {
  if (!stats) {
    return "Commencez à écrire pour découvrir cet animal mystérieux...";
  }

  const progress = calculateAnimalProgress(animal, stats, false);
  const closest = progress.closestRule;

  if (!closest) {
    return "Continuez votre voyage pour découvrir cet animal...";
  }

  // Donner un indice vague selon le type de règle
  switch (closest.rule.type) {
    case "notes_count":
      if (closest.percentage < 30) {
        return "Cet animal attend que vous écriviez davantage...";
      } else if (closest.percentage < 70) {
        return "Vos mots l'attirent petit à petit...";
      } else {
        return "Il est tout proche ! Continuez d'écrire...";
      }

    case "daily_streak":
      if (closest.percentage < 30) {
        return "Cet animal apprécie la régularité...";
      } else if (closest.percentage < 70) {
        return "Votre constance commence à l'intéresser...";
      } else {
        return "Votre fidélité est sur le point de le conquérir...";
      }

    case "specific_emotion":
      const emotion = closest.rule.emotion;
      if (closest.percentage < 50) {
        return `Cet animal est lié à une émotion particulière...`;
      } else {
        return `Il se rapproche... Explorez vos émotions...`;
      }

    case "milestone":
      return "Le temps est son allié... Patientez...";

    default:
      return "Un mystère entoure cet animal...";
  }
}

// ============================================
// UTILITAIRES
// ============================================

export function getNextAnimalsToDiscover(
  animals: KaidexAnimal[],
  discoveredIds: Set<string>,
  stats: UserKaidexStats | null,
  limit: number = 3
): AnimalProgress[] {
  if (!stats) return [];

  const undiscovered = animals.filter((a) => !discoveredIds.has(a.id));
  
  const withProgress = undiscovered.map((animal) =>
    calculateAnimalProgress(animal, stats, false)
  );

  // Trier par progression décroissante
  withProgress.sort((a, b) => b.overallProgress - a.overallProgress);

  return withProgress.slice(0, limit);
}

export function getAnimalsNearCompletion(
  animals: KaidexAnimal[],
  discoveredIds: Set<string>,
  stats: UserKaidexStats | null,
  threshold: number = 80
): AnimalProgress[] {
  if (!stats) return [];

  const undiscovered = animals.filter((a) => !discoveredIds.has(a.id));
  
  return undiscovered
    .map((animal) => calculateAnimalProgress(animal, stats, false))
    .filter((p) => p.overallProgress >= threshold)
    .sort((a, b) => b.overallProgress - a.overallProgress);
}

// ============================================
// FORMATAGE
// ============================================

export function formatProgress(progress: number): string {
  if (progress === 0) return "Non commencé";
  if (progress < 25) return "Début";
  if (progress < 50) return "En cours";
  if (progress < 75) return "Bien avancé";
  if (progress < 100) return "Presque là !";
  return "Complété";
}

export function formatRuleType(type: DiscoveryRuleType): string {
  switch (type) {
    case "notes_count":
      return "Écriture";
    case "daily_streak":
      return "Régularité";
    case "specific_emotion":
      return "Émotion";
    case "emotion_streak":
      return "Constance";
    case "milestone":
      return "Étape";
    default:
      return "Mystère";
  }
}




