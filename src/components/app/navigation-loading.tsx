"use client";

import { useEffect, useState, useRef, useContext } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { NavigationLoadingContext } from "@/contexts/navigation-loading-context";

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
  
  // Utiliser le loading du contexte ou local
  const isLoading = contextLoading || localLoading;

  useEffect(() => {
    // Mettre à jour la référence du pathname actuel
    currentPathRef.current = pathname;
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

    let loadingTimeout: NodeJS.Timeout | null = null;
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
          if (loadingTimeout) clearTimeout(loadingTimeout);
          if (checkInterval) clearInterval(checkInterval);

          // Délai de 150ms avant d'afficher le loader (pour éviter les flashs sur navigations rapides)
          loadingTimeout = setTimeout(() => {
            setLocalLoading(true);
          }, 150);
        }
      }
    };

    // Écouter les clics avec capture pour intercepter avant Next.js
    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("click", handleClick, true);
      if (loadingTimeout) clearTimeout(loadingTimeout);
      if (checkInterval) clearInterval(checkInterval);
    };
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-sm"
          aria-live="polite"
          aria-label="Chargement de la page"
        >
          <motion.div
            className="flex flex-col items-center gap-4"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Logo animé */}
            <motion.div
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-kaika-lavender-400 via-kaika-peach-300 to-kaika-mint-400 flex items-center justify-center shadow-kaika"
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Sparkles className="w-8 h-8 text-white" />
            </motion.div>

            {/* Barre de progression */}
            <div className="w-48 h-1 bg-kaika-slate-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400"
                initial={{ width: "0%" }}
                animate={{
                  width: ["0%", "70%", "100%"],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>

            {/* Texte de chargement */}
            <motion.p
              className="text-sm text-kaika-slate-600 font-medium"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              Chargement...
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
