"use client";

import { useEffect, useState } from "react";

/**
 * Hook pour détecter si l'utilisateur préfère les mouvements réduits
 * Utile pour désactiver les animations sur mobile ou pour les utilisateurs sensibles
 * 
 * Note: Retourne toujours false au premier rendu pour éviter les erreurs d'hydratation
 */
export function useReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Retourne toujours false jusqu'à ce que le composant soit monté pour éviter les erreurs d'hydratation
  return mounted ? prefersReducedMotion : false;
}

/**
 * Hook pour détecter si l'appareil est mobile (basé sur la largeur d'écran)
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return isMobile;
}

/**
 * Hook combiné pour décider si on doit réduire les animations
 */
export function useShouldReduceAnimations(): boolean {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  
  // Réduire les animations si l'utilisateur le préfère OU sur mobile
  return prefersReducedMotion || isMobile;
}


