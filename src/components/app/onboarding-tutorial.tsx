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
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  FolderOpen,
  BookOpen,
  Heart,
  Settings,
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
}

const tutorialSteps: TutorialStep[] = [
  {
    title: "Bienvenue sur Kaika ! ✨",
    description:
      "Kaika est ton journal personnel pour capturer tes pensées, tes émotions et tes moments précieux. Commençons par découvrir les fonctionnalités principales.",
    icon: <KaikaLogo size={32} className="rounded-xl" />,
    iconBg: "bg-violet-100",
    accentColor: "text-violet-600",
  },
  {
    title: "Nouvelle entrée",
    description:
      "Clique sur 'Nouvelle entrée' pour créer une entrée de journal. Tu peux écrire librement, ajouter ton humeur du jour et organiser tes pensées.",
    icon: <BookOpen className="w-8 h-8" />,
    iconBg: "bg-amber-50",
    accentColor: "text-amber-600",
  },
  {
    title: "Journal quotidien",
    description:
      "Le journal quotidien te permet de suivre tes journées au fil du temps. Une entrée par jour pour garder une trace de ton parcours.",
    icon: <CalendarDays className="w-8 h-8" />,
    iconBg: "bg-sky-50",
    accentColor: "text-sky-600",
  },
  {
    title: "Mes classeurs",
    description:
      "Organise tes entrées dans des classeurs thématiques. Crée des collections pour différents sujets ou périodes de ta vie.",
    icon: <FolderOpen className="w-8 h-8" />,
    iconBg: "bg-emerald-50",
    accentColor: "text-emerald-600",
  },
  {
    title: "Ton parcours",
    description:
      "Suis tes statistiques : nombre d'entrées écrites, humeur dominante, et bientôt ton streak quotidien pour rester motivé(e) !",
    icon: <Heart className="w-8 h-8" />,
    iconBg: "bg-rose-50",
    accentColor: "text-rose-500",
  },
  {
    title: "Paramètres",
    description:
      "Personnalise ton expérience dans les paramètres. Gère ton profil, tes préférences et tes données.",
    icon: <Settings className="w-8 h-8" />,
    iconBg: "bg-slate-100",
    accentColor: "text-slate-600",
  },
];

interface OnboardingTutorialProps {
  open: boolean;
  onClose: () => void;
}

export function OnboardingTutorial({ open, onClose }: OnboardingTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);

  // Réinitialiser à la première étape quand le tutoriel s'ouvre
  useEffect(() => {
    if (open) {
      setCurrentStep(0);
    }
  }, [open]);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    // Sauvegarder que l'utilisateur a vu le tutoriel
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

  const handleSkip = () => {
    handleComplete();
  };

  const currentStepData = tutorialSteps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === tutorialSteps.length - 1;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleComplete()}>
      <DialogContent className="max-w-lg p-0 overflow-hidden border-0 shadow-2xl [&>button]:hidden">
        {/* Header avec design épuré */}
        <div className="relative px-8 pt-10 pb-8 bg-gradient-to-b from-stone-50 to-white">
          {/* Bouton fermer */}
          <button
            onClick={handleComplete}
            className="absolute top-4 right-4 p-2 rounded-full bg-stone-100 hover:bg-stone-200 transition-colors"
            aria-label="Fermer"
          >
            <X className="w-4 h-4 text-stone-500" />
          </button>
          
          <DialogHeader className="space-y-5">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex flex-col items-center text-center space-y-5"
            >
              {/* Icône avec fond subtil */}
              <div className={`p-5 rounded-2xl ${currentStepData.iconBg}`}>
                <div className={currentStepData.accentColor}>
                  {currentStepData.icon}
                </div>
              </div>
              
              <div className="space-y-3">
                <DialogTitle className="!text-2xl !font-semibold !text-stone-800 !tracking-tight">
                  {currentStepData.title}
                </DialogTitle>
                <DialogDescription className="!text-stone-500 !text-base !leading-relaxed max-w-sm mx-auto">
                  {currentStepData.description}
                </DialogDescription>
              </div>
            </motion.div>
          </DialogHeader>
        </div>

        {/* Progress indicators - style minimaliste */}
        <div className="px-8 py-5 bg-white border-t border-stone-100">
          <div className="flex items-center justify-center gap-1.5">
            {tutorialSteps.map((_, index) => (
              <motion.div
                key={index}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === currentStep
                    ? "bg-stone-800 w-6"
                    : index < currentStep
                    ? "bg-stone-400 w-1.5"
                    : "bg-stone-200 w-1.5"
                }`}
                initial={false}
                animate={{
                  width: index === currentStep ? 24 : 6,
                }}
              />
            ))}
          </div>
          <p className="text-center text-xs text-stone-400 mt-3 font-medium tracking-wide uppercase">
            Étape {currentStep + 1} sur {tutorialSteps.length}
          </p>
        </div>

        {/* Navigation buttons - design raffiné */}
        <div className="px-8 py-5 bg-white border-t border-stone-100 flex items-center justify-between">
          <button
            onClick={handleSkip}
            className="text-sm text-stone-400 hover:text-stone-600 transition-colors font-medium"
          >
            Passer
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevious}
              disabled={isFirstStep}
              className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-stone-600 hover:text-stone-800 hover:bg-stone-50 rounded-full transition-all disabled:opacity-40 disabled:cursor-not-allowed border border-stone-200"
            >
              <ChevronLeft className="w-4 h-4" />
              Précédent
            </button>
            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-stone-800 hover:bg-stone-700 rounded-full transition-all shadow-sm"
            >
              {isLastStep ? "Commencer" : "Suivant"}
              {!isLastStep && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}







