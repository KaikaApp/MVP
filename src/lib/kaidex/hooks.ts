// ============================================
// HOOKS KAIDEX - Kaika
// ============================================
//
// Hooks pour l'intégration du Kaidex avec le reste de l'application
//

import { useEffect, useCallback } from "react";
import { useKaidexStore, useKaidexActions } from "@/lib/stores/kaidex";
import type { KaidexAnimal, NoteType, DiscoveryResult } from "./types";

/**
 * Hook pour charger et gérer la collection Kaidex
 */
export function useKaidex() {
  const { fetchCollection, fetchStats, checkDiscoveries } = useKaidexActions();
  const collection = useKaidexStore((s) => s.collection);
  const progress = useKaidexStore((s) => s.progress);
  const loading = useKaidexStore((s) => s.loading);
  const error = useKaidexStore((s) => s.error);

  useEffect(() => {
    if (collection.length === 0) {
      fetchCollection();
      fetchStats();
    }
  }, [collection.length, fetchCollection, fetchStats]);

  return {
    collection,
    progress,
    loading,
    error,
    refresh: fetchCollection,
    checkDiscoveries,
  };
}

/**
 * Hook pour vérifier les découvertes après une action utilisateur
 * À utiliser après la sauvegarde d'une note
 */
export function useKaidexDiscoveryCheck() {
  const { checkDiscoveries, clearRecentDiscoveries } = useKaidexActions();
  const recentDiscoveries = useKaidexStore((s) => s.recentDiscoveries);
  const loadingDiscovery = useKaidexStore((s) => s.loadingDiscovery);

  const triggerCheck = useCallback(async () => {
    const discoveries = await checkDiscoveries();
    return discoveries;
  }, [checkDiscoveries]);

  return {
    triggerCheck,
    recentDiscoveries,
    loadingDiscovery,
    clearDiscoveries: clearRecentDiscoveries,
    hasNewDiscoveries: recentDiscoveries.length > 0,
  };
}

/**
 * Hook pour gérer l'animal lié à une note
 */
export function useNoteAnimal(noteId: string | undefined, noteType: NoteType) {
  const { getNoteAnimal, linkAnimalToNote, unlinkAnimalFromNote } =
    useKaidexActions();

  const loadAnimal = useCallback(async () => {
    if (!noteId) return null;
    return await getNoteAnimal(noteId, noteType);
  }, [noteId, noteType, getNoteAnimal]);

  const linkAnimal = useCallback(
    async (animalId: string) => {
      if (!noteId) return false;
      return await linkAnimalToNote(animalId, noteId, noteType);
    },
    [noteId, noteType, linkAnimalToNote]
  );

  const unlinkAnimal = useCallback(async () => {
    if (!noteId) return false;
    return await unlinkAnimalFromNote(noteId, noteType);
  }, [noteId, noteType, unlinkAnimalFromNote]);

  return {
    loadAnimal,
    linkAnimal,
    unlinkAnimal,
  };
}

/**
 * Hook pour obtenir les animaux découverts
 */
export function useDiscoveredAnimals() {
  const collection = useKaidexStore((s) => s.collection);
  
  return collection
    .filter((item) => item.isDiscovered)
    .map((item) => ({
      ...item.animal,
      discoveredAt: item.discoveredAt,
      timesAssociated: item.timesAssociated,
      isFavorite: item.isFavorite,
    }));
}

/**
 * Hook pour la progression par rareté
 */
export function useKaidexProgressByRarity() {
  const progress = useKaidexStore((s) => s.progress);
  
  if (!progress) return null;
  
  return progress.byRarity;
}

/**
 * Fonction utilitaire pour déclencher une vérification de découverte
 * après une action (sauvegarde de note, etc.)
 */
export async function triggerKaidexCheck(): Promise<DiscoveryResult[]> {
  const store = useKaidexStore.getState();
  return await store.checkDiscoveries();
}

/**
 * Fonction pour obtenir un animal aléatoire parmi les découverts
 * Utile pour les suggestions
 */
export function getRandomDiscoveredAnimal(): KaidexAnimal | null {
  const store = useKaidexStore.getState();
  const discovered = store.collection.filter((item) => item.isDiscovered);
  
  if (discovered.length === 0) return null;
  
  const randomIndex = Math.floor(Math.random() * discovered.length);
  return discovered[randomIndex].animal;
}

/**
 * Fonction pour obtenir le prochain animal proche du déblocage
 */
export function getNextAnimalToDiscover(): KaidexAnimal | null {
  const store = useKaidexStore.getState();
  const undiscovered = store.collection.filter((item) => !item.isDiscovered);
  
  if (undiscovered.length === 0) return null;
  
  // Retourner le premier non découvert (triés par ordre)
  return undiscovered[0].animal;
}




