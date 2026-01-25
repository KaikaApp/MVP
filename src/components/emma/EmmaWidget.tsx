"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useEmmaStore, useEmmaUIState } from "@/lib/stores/emma";
import { EmmaChat } from "./EmmaChat";
import { EmmaExercise } from "./EmmaExercise";
import { EmmaWritingPrompts } from "./EmmaWritingPrompts";

/**
 * Widget flottant Emma
 * Bouton discret en bas à droite qui ouvre le chat Emma
 */
export const EmmaWidget = memo(function EmmaWidget() {
  const uiState = useEmmaUIState();
  const { open, close, minimize, currentExercise, currentWritingPrompts } = useEmmaStore();

  const isOpen = uiState === "open" || uiState === "exercise" || uiState === "writing_prompts";
  const isClosed = uiState === "closed";

  // Ne rien afficher si fermé complètement
  if (isClosed) return null;

  return (
    <>
      {/* Bouton flottant (visible quand minimisé) */}
      <AnimatePresence>
        {uiState === "minimized" && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={open}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-lilas-300 to-dusty shadow-lg flex items-center justify-center group transition-shadow hover:shadow-xl"
            aria-label="Ouvrir Emma"
          >
            {/* Cercle de pulsation subtile */}
            <motion.div
              className="absolute inset-0 rounded-full bg-lilas-200"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 0, 0.5],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            
            {/* Icône papillon stylisée */}
            <span className="text-2xl relative z-10" role="img" aria-hidden="true">
              🦋
            </span>
            
            {/* Indicateur discret "Emma est là" */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="absolute right-full mr-3 px-3 py-1.5 bg-white rounded-full shadow-soft whitespace-nowrap text-sm text-text-secondary opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
            >
              Emma est là
            </motion.div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Panel de chat/exercice/prompts */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-6 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100vh-6rem)] bg-white rounded-2xl shadow-premium overflow-hidden flex flex-col"
          >
            {/* Contenu selon l'état */}
            {uiState === "open" && (
              <EmmaChat onClose={close} onMinimize={minimize} />
            )}
            
            {uiState === "exercise" && currentExercise && (
              <EmmaExercise />
            )}
            
            {uiState === "writing_prompts" && currentWritingPrompts.length > 0 && (
              <EmmaWritingPrompts />
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Overlay discret pour mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={minimize}
            className="fixed inset-0 bg-black/10 backdrop-blur-[2px] z-40 sm:hidden"
          />
        )}
      </AnimatePresence>
    </>
  );
});

export default EmmaWidget;


