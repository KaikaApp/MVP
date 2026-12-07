"use client";

/**
 * Papier de l'Atelier : `user_settings.atelier_paper_theme` (partagé avec le
 * mobile). Il s'applique à toute note sans papier propre.
 */
import { useCallback } from "react";
import { useUserSettings } from "@/lib/stores/user-settings";
import { usePremium } from "@/lib/shared/use-premium";
import { atelierPaperId, paperById, type PaperTheme } from "./catalog";

export function useAtelierPaper() {
  const { settings, loaded, patch } = useUserSettings();
  const { isPremium, loaded: premiumLoaded } = usePremium();
  const paperId = atelierPaperId(settings.atelier_paper_theme);

  /** `"locked"` si le papier est réservé à Kaika+, `false` si l'écriture échoue. */
  const select = useCallback(
    async (paper: PaperTheme): Promise<true | false | "locked"> => {
      if (paper.isPremium && !isPremium) return "locked";
      return patch({ atelier_paper_theme: paper.id });
    },
    [isPremium, patch]
  );

  return { paperId, paper: paperById(paperId), loaded: loaded && premiumLoaded, isPremium, select };
}
