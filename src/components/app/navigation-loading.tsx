"use client";

import { useEffect, useState, useRef, useContext } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { NavigationLoadingContext } from "@/contexts/navigation-loading-context";
import { KaikaLogo } from "@/components/app/kaika-logo";
import { MorphShape } from "@/components/landing/m3/MorphShape";
import { effectsDefault, spatialDefault, spatialFast } from "@/components/landing/m3/motion";
import { LANDING_ROOT_ID, THEME_ATTR } from "@/components/landing/m3/theme-script";
import type { ShapeName } from "@/components/landing/m3/shapes";

/** Séquence du loading indicator M3 Expressive (formes qui morphent en tournant). */
const LOADING_SHAPES: ShapeName[] = ["cookie9", "pentagon", "pill", "sunny", "cookie4", "gem", "softBurst"];

// Composant interne exporté pour être utilisé dans le wrapper
export function NavigationLoadingInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const context = useContext(NavigationLoadingContext);
  const contextLoading = context?.isLoading ?? false;
  const stopLoading = context?.stopLoading ?? (() => {});
  const [localLoading, setLocalLoading] = useState(false);
  const currentPathRef = useRef(pathname);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  // Affichage différé (150 ms) d'une navigation en cours : partagé pour pouvoir
  // l'annuler si la page change avant que le délai ne soit écoulé.
  const pendingShowRef = useRef<NodeJS.Timeout | null>(null);
  
  // Utiliser le loading du contexte ou local
  const isLoading = contextLoading || localLoading;

  useEffect(() => {
    // Mettre à jour la référence du pathname actuel
    currentPathRef.current = pathname;
    // Navigation terminée avant le délai d'affichage : ne pas afficher le loader
    // (sinon il s'affichait après l'arrêt et restait bloqué jusqu'à la navigation suivante).
    if (pendingShowRef.current) {
      clearTimeout(pendingShowRef.current);
      pendingShowRef.current = null;
    }
  }, [pathname]);

  useEffect(() => {
    // Réinitialiser le loader quand la navigation est terminée
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Fonction pour arrêter le chargement
    const stopLoadingAnimation = () => {
      // Utiliser requestAnimationFrame pour s'assurer que le rendu est terminé
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setLocalLoading(false);
          stopLoading();
        });
      });
    };

    if (typeof window === "undefined") {
      return;
    }

    // Gérer l'arrêt du chargement
    let loadHandler: (() => void) | null = null;

    // Si le document est déjà complètement chargé
    if (document.readyState === "complete") {
      // Attendre un court délai pour laisser le rendu React se terminer
      timeoutRef.current = setTimeout(stopLoadingAnimation, 100);
    } else {
      // Attendre que la page soit complètement chargée
      loadHandler = () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        // Délai pour s'assurer que le rendu est terminé
        timeoutRef.current = setTimeout(stopLoadingAnimation, 100);
      };

      window.addEventListener("load", loadHandler, { once: true });
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (loadHandler) {
        window.removeEventListener("load", loadHandler);
      }
    };
  }, [pathname, searchParams, stopLoading]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkInterval: NodeJS.Timeout | null = null;

    // Intercepter les clics sur les liens Next.js
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest("a[href]") as HTMLAnchorElement;
      
      if (link && link.href) {
        const url = new URL(link.href);
        const currentUrl = new URL(window.location.href);
        
        // Ne pas intercepter les liens externes, les ancres, ou les liens vers la même page
        const isExternal = link.target === "_blank" || 
                          link.rel?.includes("external") ||
                          link.getAttribute("data-external") === "true";
        
        const isSamePage = url.pathname === currentPathRef.current && !url.search;
        const isAnchor = url.hash && url.pathname === currentPathRef.current;
        
        if (
          !isExternal &&
          url.origin === currentUrl.origin &&
          !isAnchor &&
          !isSamePage &&
          !link.hasAttribute("download") &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.shiftKey
        ) {
          // Nettoyer les timeouts précédents
          if (pendingShowRef.current) clearTimeout(pendingShowRef.current);
          if (checkInterval) clearInterval(checkInterval);

          // Délai de 150ms avant d'afficher le loader (pour éviter les flashs sur navigations rapides)
          pendingShowRef.current = setTimeout(() => {
            pendingShowRef.current = null;
            setLocalLoading(true);
          }, 150);
        }
      }
    };

    // Écouter les clics avec capture pour intercepter avant Next.js
    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("click", handleClick, true);
      if (pendingShowRef.current) clearTimeout(pendingShowRef.current);
      if (checkInterval) clearInterval(checkInterval);
    };
  }, []);

  // L'overlay est monté hors de la racine M3 (layout racine) : il reprend le
  // thème actif de l'app (clair / sombre / système) sur son propre conteneur `.m3`.
  const theme =
    isLoading && typeof document !== "undefined"
      ? document.getElementById(LANDING_ROOT_ID)?.getAttribute(THEME_ATTR) ?? undefined
      : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="navigation-loading"
            className="m3 pointer-events-none fixed inset-x-0 top-0 z-[100] flex justify-center px-4 pt-[calc(env(safe-area-inset-top)+4.75rem)] lg:pt-5"
            data-landing-theme={theme}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: effectsDefault }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <motion.div
              role="status"
              aria-live="polite"
              className="flex items-center gap-3 rounded-full bg-m3-surface-container-high py-2 pl-2 pr-5 text-m3-on-surface elev-3"
              initial={{ y: -16, scale: 0.85 }}
              animate={{ y: 0, scale: 1, transition: spatialFast }}
              exit={{ y: -8, scale: 0.92, transition: spatialDefault }}
            >
              {/* Loading indicator M3 Expressive « contenu » : forme qui morphe dans un cercle tonal */}
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-m3-primary-container" aria-hidden="true">
                <MorphShape
                  cycle={LOADING_SHAPES}
                  interval={650}
                  spin={70}
                  transition={spatialDefault}
                  className="h-7 w-7 text-m3-primary"
                />
              </span>
              <KaikaLogo size={20} alt="" className="hidden shrink-0 rounded-[6px] sm:block" />
              <span className="type-label-l">Chargement de la page…</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
