"use client";

import { memo, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Play, Pause, RotateCcw, Check, Wind, Leaf, MessageCircle } from "lucide-react";
import { useEmmaStore } from "@/lib/stores/emma";
import { EXERCISE_LABELS, EMMA_CONFIG } from "@/lib/emma/types";
import type { ExerciseType } from "@/lib/emma/types";

const EXERCISE_ICONS: Record<ExerciseType, React.ReactNode> = {
  breathing: <Wind className="w-6 h-6" />,
  grounding: <Leaf className="w-6 h-6" />,
  reframing: <MessageCircle className="w-6 h-6" />,
};

/**
 * Composant pour les micro-exercices d'Emma
 * Respiration guidée, grounding sensoriel, recadrage
 */
export const EmmaExercise = memo(function EmmaExercise() {
  const { currentExercise, dismissExercise } = useEmmaStore();
  
  if (!currentExercise) return null;
  
  const exerciseInfo = EXERCISE_LABELS[currentExercise.exercise_type];

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-lilas-50 to-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-cream-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-lilas-100 flex items-center justify-center text-lilas-500">
            {EXERCISE_ICONS[currentExercise.exercise_type]}
          </div>
          <div>
            <p className="font-medium text-text-primary">{exerciseInfo.label}</p>
            <p className="text-xs text-text-muted">{exerciseInfo.description}</p>
          </div>
        </div>
        
        <button
          onClick={dismissExercise}
          className="p-2 rounded-lg hover:bg-cream-100 text-text-muted transition-colors"
          aria-label="Fermer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Contenu selon le type d'exercice */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {currentExercise.exercise_type === "breathing" ? (
          <BreathingExercise instruction={currentExercise.instruction} />
        ) : currentExercise.exercise_type === "grounding" ? (
          <GroundingExercise instruction={currentExercise.instruction} />
        ) : (
          <ReframingExercise instruction={currentExercise.instruction} />
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-cream-200">
        <button
          onClick={dismissExercise}
          className="w-full py-3 px-4 bg-lilas-100 hover:bg-lilas-200 text-lilas-500 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4" />
          <span>Terminé</span>
        </button>
      </div>
    </div>
  );
});

/**
 * Exercice de respiration guidée
 */
const BreathingExercise = memo(function BreathingExercise({ instruction }: { instruction: string }) {
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [isActive, setIsActive] = useState(false);
  const [cycles, setCycles] = useState(0);
  
  const { inhale, hold, exhale } = EMMA_CONFIG.BREATHING_DURATIONS;
  const totalCycleTime = inhale + hold + exhale;

  useEffect(() => {
    if (!isActive) return;
    
    let timer: NodeJS.Timeout;
    
    const runCycle = () => {
      // Inhale
      setPhase("inhale");
      
      timer = setTimeout(() => {
        // Hold
        setPhase("hold");
        
        timer = setTimeout(() => {
          // Exhale
          setPhase("exhale");
          
          timer = setTimeout(() => {
            setCycles(c => c + 1);
            runCycle();
          }, exhale * 1000);
          
        }, hold * 1000);
        
      }, inhale * 1000);
    };
    
    runCycle();
    
    return () => clearTimeout(timer);
  }, [isActive, inhale, hold, exhale]);

  const toggleActive = useCallback(() => {
    setIsActive(prev => !prev);
    if (!isActive) {
      setPhase("inhale");
    }
  }, [isActive]);

  const reset = useCallback(() => {
    setIsActive(false);
    setPhase("inhale");
    setCycles(0);
  }, []);

  const phaseLabels = {
    inhale: "Inspire...",
    hold: "Retiens...",
    exhale: "Expire...",
  };

  const phaseDurations = {
    inhale,
    hold,
    exhale,
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* Instruction */}
      <p className="text-sm text-text-secondary text-center leading-relaxed">
        {instruction}
      </p>
      
      {/* Cercle de respiration animé */}
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Cercle de fond */}
        <div className="absolute inset-0 rounded-full bg-lilas-100" />
        
        {/* Cercle animé */}
        <motion.div
          className="absolute rounded-full bg-gradient-to-br from-lilas-300 to-dusty"
          animate={{
            width: isActive
              ? phase === "inhale" ? 180 : phase === "hold" ? 180 : 100
              : 140,
            height: isActive
              ? phase === "inhale" ? 180 : phase === "hold" ? 180 : 100
              : 140,
          }}
          transition={{
            duration: phaseDurations[phase],
            ease: "easeInOut",
          }}
        />
        
        {/* Texte central */}
        <div className="relative z-10 text-center text-white">
          <AnimatePresence mode="wait">
            <motion.p
              key={isActive ? phase : "ready"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-lg font-medium"
            >
              {isActive ? phaseLabels[phase] : "Prêt ?"}
            </motion.p>
          </AnimatePresence>
          {isActive && (
            <p className="text-sm opacity-80 mt-1">{phaseDurations[phase]}s</p>
          )}
        </div>
      </div>

      {/* Compteur de cycles */}
      <p className="text-sm text-text-muted">
        {cycles > 0 ? `${cycles} cycle${cycles > 1 ? "s" : ""} complété${cycles > 1 ? "s" : ""}` : ""}
      </p>

      {/* Contrôles */}
      <div className="flex items-center gap-3">
        <button
          onClick={reset}
          className="p-3 rounded-full bg-cream-100 hover:bg-cream-200 text-text-muted transition-colors"
          aria-label="Recommencer"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
        
        <motion.button
          onClick={toggleActive}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-soft transition-colors ${
            isActive
              ? "bg-dusty hover:bg-dusty-dark"
              : "bg-lilas-400 hover:bg-lilas-500"
          }`}
          aria-label={isActive ? "Pause" : "Démarrer"}
        >
          {isActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
        </motion.button>
      </div>
    </div>
  );
});

/**
 * Exercice de grounding sensoriel
 */
const GroundingExercise = memo(function GroundingExercise({ instruction }: { instruction: string }) {
  return (
    <div className="flex flex-col items-center gap-6 text-center px-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-20 h-20 rounded-full bg-gradient-to-br from-kaika-mint-200 to-kaika-mint-400 flex items-center justify-center"
      >
        <Leaf className="w-10 h-10 text-white" />
      </motion.div>
      
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-lg text-text-primary leading-relaxed font-medium"
      >
        {instruction}
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-sm text-text-muted space-y-2"
      >
        <p>🖐️ 5 choses que tu vois</p>
        <p>👂 4 choses que tu entends</p>
        <p>✋ 3 choses que tu touches</p>
        <p>👃 2 choses que tu sens</p>
        <p>👅 1 chose que tu goûtes</p>
      </motion.div>
    </div>
  );
});

/**
 * Exercice de recadrage
 */
const ReframingExercise = memo(function ReframingExercise({ instruction }: { instruction: string }) {
  return (
    <div className="flex flex-col items-center gap-6 text-center px-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-20 h-20 rounded-full bg-gradient-to-br from-peach-200 to-coral-300 flex items-center justify-center"
      >
        <MessageCircle className="w-10 h-10 text-white" />
      </motion.div>
      
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-lg text-text-primary leading-relaxed"
      >
        {instruction}
      </motion.p>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-sm text-text-muted italic"
      >
        Prends ton temps pour y réfléchir...
      </motion.p>
    </div>
  );
});

export default EmmaExercise;


