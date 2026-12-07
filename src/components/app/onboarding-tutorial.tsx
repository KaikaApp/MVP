"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Sparkles,
  PenLine,
  Sun,
  Layers3,
  TrendingUp,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { KaikaLogo } from "@/components/app/kaika-logo";

interface TutorialStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  accentColor: string;
  particleColor: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    title: "Bienvenue sur Kaika !",
    description:
      "Kaika est ton journal personnel pour capturer tes pensées, tes émotions et tes moments précieux. Commençons par découvrir les fonctionnalités principales.",
    icon: <KaikaLogo size={32} className="rounded-xl" />,
    iconBg: "bg-gradient-to-br from-violet-100 to-fuchsia-100",
    accentColor: "text-violet-600",
    particleColor: "bg-violet-400",
  },
  {
    title: "Nouvelle entrée",
    description:
      "Clique sur 'Nouvelle entrée' pour créer une entrée de journal. Tu peux écrire librement, ajouter ton humeur du jour et organiser tes pensées.",
    icon: <PenLine className="w-8 h-8" strokeWidth={1.8} />,
    iconBg: "bg-gradient-to-br from-amber-50 to-orange-100",
    accentColor: "text-amber-600",
    particleColor: "bg-amber-400",
  },
  {
    title: "Journal quotidien",
    description:
      "Le journal quotidien te permet de suivre tes journées au fil du temps. Une entrée par jour pour garder une trace de ton parcours.",
    icon: <Sun className="w-8 h-8" strokeWidth={1.8} />,
    iconBg: "bg-gradient-to-br from-sky-50 to-cyan-100",
    accentColor: "text-sky-600",
    particleColor: "bg-sky-400",
  },
  {
    title: "Mes classeurs",
    description:
      "Organise tes entrées dans des classeurs thématiques. Crée des collections pour différents sujets ou périodes de ta vie.",
    icon: <Layers3 className="w-8 h-8" strokeWidth={1.8} />,
    iconBg: "bg-gradient-to-br from-emerald-50 to-teal-100",
    accentColor: "text-emerald-600",
    particleColor: "bg-emerald-400",
  },
  {
    title: "Ton parcours",
    description:
      "Suis tes statistiques : nombre d'entrées écrites, humeur dominante, et bientôt ton streak quotidien pour rester motivé(e) !",
    icon: <TrendingUp className="w-8 h-8" strokeWidth={1.8} />,
    iconBg: "bg-gradient-to-br from-rose-50 to-pink-100",
    accentColor: "text-rose-500",
    particleColor: "bg-rose-400",
  },
  {
    title: "Paramètres",
    description:
      "Personnalise ton expérience dans les paramètres. Gère ton profil, tes préférences et tes données.",
    icon: <SlidersHorizontal className="w-8 h-8" strokeWidth={1.8} />,
    iconBg: "bg-gradient-to-br from-slate-100 to-stone-200",
    accentColor: "text-slate-600",
    particleColor: "bg-slate-400",
  },
];

interface OnboardingTutorialProps {
  open: boolean;
  onClose: () => void;
}

const particlePaths = [
  { from: [24, 40], to: [76, 20], duration: 3.2 },
  { from: [64, 71], to: [19, 44], duration: 4.1 },
  { from: [43, 26], to: [27, 86], duration: 3.8 },
  { from: [77, 52], to: [61, 13], duration: 4.6 },
  { from: [32, 77], to: [82, 65], duration: 4.4 },
  { from: [58, 34], to: [46, 74], duration: 3.5 },
];

function FloatingParticles({ color }: { color: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {particlePaths.map(({ from, to, duration }, i) => (
        <motion.div
          key={i}
          className={`absolute w-2 h-2 rounded-full ${color} opacity-30`}
          initial={{
            x: `${from[0]}%`,
            y: `${from[1]}%`,
            scale: 0,
          }}
          animate={{
            x: `${to[0]}%`,
            y: `${to[1]}%`,
            scale: [0, 1, 0.6, 1, 0],
            opacity: [0, 0.3, 0.15, 0.3, 0],
          }}
          transition={{
            duration,
            repeat: Infinity,
            delay: i * 0.4,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export function OnboardingTutorial({ open, onClose }: OnboardingTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    if (open) {
      setCurrentStep(0);
      setDirection(1);
    }
  }, [open]);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setDirection(1);
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await supabase.auth.updateUser({
          data: {
            ...user.user_metadata,
            onboarding_completed: true,
            onboarding_completed_at: new Date().toISOString(),
          },
        });
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde du tutoriel:", error);
    }

    onClose();
  };

  const currentStepData = tutorialSteps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === tutorialSteps.length - 1;

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 80 : -80,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -80 : 80,
      opacity: 0,
      scale: 0.95,
    }),
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleComplete()}>
      <DialogContent className="max-w-lg p-0 overflow-hidden border-0 shadow-2xl [&>button]:hidden">
        {/* Header */}
        <div className="relative px-8 pt-10 pb-8 bg-gradient-to-b from-stone-50 to-white">
          <FloatingParticles color={currentStepData.particleColor} />

          {/* Bouton fermer */}
          <motion.button
            onClick={handleComplete}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-stone-100 hover:bg-stone-200 transition-colors"
            aria-label="Fermer"
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
          >
            <X className="w-4 h-4 text-stone-500" />
          </motion.button>

          <DialogHeader className="space-y-5">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentStep}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                className="flex flex-col items-center text-center space-y-5"
              >
                {/* Icône animée */}
                <motion.div
                  className={`relative p-5 rounded-2xl ${currentStepData.iconBg}`}
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                    delay: 0.1,
                  }}
                >
                  <motion.div
                    className={currentStepData.accentColor}
                    animate={{ y: [0, -3, 0] }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    {currentStepData.icon}
                  </motion.div>

                  {/* Ring pulse */}
                  <motion.div
                    className={`absolute inset-0 rounded-2xl ${currentStepData.iconBg} opacity-50`}
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                </motion.div>

                <div className="space-y-3">
                  <DialogTitle className="!text-2xl !font-semibold !text-stone-800 !tracking-tight">
                    <motion.span
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15, duration: 0.3 }}
                    >
                      {currentStepData.title}
                    </motion.span>
                  </DialogTitle>
                  <DialogDescription className="!text-stone-500 !text-base !leading-relaxed max-w-sm mx-auto">
                    <motion.span
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25, duration: 0.3 }}
                      className="block"
                    >
                      {currentStepData.description}
                    </motion.span>
                  </DialogDescription>
                </div>
              </motion.div>
            </AnimatePresence>
          </DialogHeader>
        </div>

        {/* Progress indicators */}
        <div className="px-8 py-5 bg-white border-t border-stone-100">
          <div className="flex items-center justify-center gap-1.5">
            {tutorialSteps.map((_, index) => (
              <motion.div
                key={index}
                className={`h-1.5 rounded-full ${
                  index === currentStep
                    ? "bg-stone-800"
                    : index < currentStep
                    ? "bg-stone-400"
                    : "bg-stone-200"
                }`}
                initial={false}
                animate={{
                  width: index === currentStep ? 24 : 6,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              />
            ))}
          </div>
          <p className="text-center text-xs text-stone-400 mt-3 font-medium tracking-wide uppercase">
            Étape {currentStep + 1} sur {tutorialSteps.length}
          </p>
        </div>

        {/* Navigation */}
        <div className="px-8 py-5 bg-white border-t border-stone-100 flex items-center justify-between">
          <motion.button
            onClick={handleComplete}
            className="text-sm text-stone-400 hover:text-stone-600 transition-colors font-medium"
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            Passer
          </motion.button>

          <div className="flex items-center gap-2">
            <AnimatePresence>
              {!isFirstStep && (
                <motion.button
                  onClick={handlePrevious}
                  className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-stone-600 hover:text-stone-800 hover:bg-stone-50 rounded-full transition-colors border border-stone-200"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  whileHover={{ x: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Précédent
                </motion.button>
              )}
            </AnimatePresence>
            <motion.button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-stone-800 hover:bg-stone-700 rounded-full shadow-sm"
              whileHover={{ x: 2, scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              layout
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={isLastStep ? "start" : "next"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center gap-1.5"
                >
                  {isLastStep ? (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Commencer
                    </>
                  ) : (
                    <>
                      Suivant
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}







