"use client";

/**
 * Widget flottant Emma : bouton discret en bas à droite qui ouvre le chat,
 * les exercices et les idées d'écriture. Masqué sur /emma, qui affiche déjà
 * la conversation en plein écran.
 */
import { memo } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEmmaStore, useEmmaUIState } from "@/lib/stores/emma";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { spatialFast } from "@/components/landing/m3/motion";
import { EmmaChat } from "./EmmaChat";
import { EmmaExercise } from "./EmmaExercise";
import { EmmaWritingPrompts } from "./EmmaWritingPrompts";

export const EmmaWidget = memo(function EmmaWidget() {
  const pathname = usePathname();
  const uiState = useEmmaUIState();
  const open = useEmmaStore((s) => s.open);
  const close = useEmmaStore((s) => s.close);
  const minimize = useEmmaStore((s) => s.minimize);
  const exercise = useEmmaStore((s) => s.exercise);
  const writingPrompts = useEmmaStore((s) => s.writingPrompts);
  const reduced = useReducedMotion();

  const onEmmaPage = pathname === "/emma" || pathname?.startsWith("/emma/");
  const isOpen = !onEmmaPage && (uiState === "open" || uiState === "exercise" || uiState === "writing_prompts");

  // Échap réduit le panneau, comme un clic sur le voile
  useEscapeKey(isOpen, minimize);

  if (uiState === "closed" || onEmmaPage) return null;

  return (
    <>
      <AnimatePresence>
        {uiState === "minimized" && (
          <motion.button
            type="button"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={reduced ? undefined : { scale: 1.05 }}
            whileTap={reduced ? undefined : { scale: 0.95 }}
            transition={spatialFast}
            onClick={open}
            className="group fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-[18px] bg-m3-tertiary-container text-m3-on-tertiary-container elev-3"
            aria-label="Ouvrir Emma"
          >
            <span className="text-2xl" aria-hidden="true">
              🦋
            </span>
            <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full bg-m3-inverse-surface px-3 py-1.5 type-label-m text-m3-inverse-on-surface opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              Emma est là
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Emma"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={reduced ? { duration: 0 } : spatialFast}
            className="fixed bottom-6 right-6 z-50 flex h-[560px] max-h-[calc(100dvh-6rem)] w-[380px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[28px] bg-m3-surface-container-low elev-3"
          >
            {uiState === "open" && <EmmaChat variant="widget" onClose={close} onMinimize={minimize} />}
            {uiState === "exercise" && exercise && <EmmaExercise />}
            {uiState === "writing_prompts" && writingPrompts.length > 0 && <EmmaWritingPrompts />}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voile discret sur mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={minimize}
            className="fixed inset-0 z-40 bg-black/20 sm:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </>
  );
});

export default EmmaWidget;
