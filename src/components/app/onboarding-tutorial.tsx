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
  Sparkles,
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

interface TutorialStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    title: "Bienvenue sur Kaika ! ✨",
    description:
      "Kaika est ton journal personnel pour capturer tes pensées, tes émotions et tes moments précieux. Commençons par découvrir les fonctionnalités principales.",
    icon: <Sparkles className="w-12 h-12" />,
    gradient: "from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400",
  },
  {
    title: "Nouvelle entrée",
    description:
      "Clique sur 'Nouvelle entrée' pour créer une entrée de journal. Tu peux écrire librement, ajouter ton humeur du jour et organiser tes pensées.",
    icon: <Sparkles className="w-12 h-12" />,
    gradient: "from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400",
  },
  {
    title: "Journal quotidien",
    description:
      "Le journal quotidien te permet de suivre tes journées au fil du temps. Une entrée par jour pour garder une trace de ton parcours.",
    icon: <CalendarDays className="w-12 h-12" />,
    gradient: "from-kaika-lavender-200 to-kaika-lavender-400",
  },
  {
    title: "Mes classeurs",
    description:
      "Organise tes entrées dans des classeurs thématiques. Crée des collections pour différents sujets ou périodes de ta vie.",
    icon: <FolderOpen className="w-12 h-12" />,
    gradient: "from-kaika-peach-200 to-kaika-peach-400",
  },
  {
    title: "Ton parcours",
    description:
      "Suis tes statistiques : nombre d'entrées écrites, humeur dominante, et bientôt ton streak quotidien pour rester motivé(e) !",
    icon: <Heart className="w-12 h-12" />,
    gradient: "from-kaika-mint-200 to-kaika-mint-400",
  },
  {
    title: "Paramètres",
    description:
      "Personnalise ton expérience dans les paramètres. Gère ton profil, tes préférences et tes données.",
    icon: <Settings className="w-12 h-12" />,
    gradient: "from-kaika-slate-200 to-kaika-slate-400",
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
      <DialogContent className="max-w-2xl p-0 overflow-hidden">
        <div className={`bg-gradient-to-br ${currentStepData.gradient} p-8 text-white`}>
          <DialogHeader className="space-y-4">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center text-center space-y-4"
            >
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                {currentStepData.icon}
              </div>
              <DialogTitle className="text-2xl sm:text-3xl font-bold text-white">
                {currentStepData.title}
              </DialogTitle>
              <DialogDescription className="text-white/90 text-base sm:text-lg max-w-md">
                {currentStepData.description}
              </DialogDescription>
            </motion.div>
          </DialogHeader>
        </div>

        {/* Progress indicators */}
        <div className="px-8 py-4 bg-white border-b border-kaika-slate-100">
          <div className="flex items-center justify-center gap-2">
            {tutorialSteps.map((_, index) => (
              <motion.div
                key={index}
                className={`h-2 rounded-full transition-all ${
                  index === currentStep
                    ? "bg-kaika-lavender-500 w-8"
                    : index < currentStep
                    ? "bg-kaika-lavender-300 w-2"
                    : "bg-kaika-slate-200 w-2"
                }`}
                initial={false}
                animate={{
                  width: index === currentStep ? 32 : index < currentStep ? 8 : 8,
                }}
              />
            ))}
          </div>
          <p className="text-center text-sm text-kaika-slate-500 mt-2">
            Étape {currentStep + 1} sur {tutorialSteps.length}
          </p>
        </div>

        {/* Navigation buttons */}
        <div className="px-8 py-6 bg-white flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={handleSkip}
            className="text-kaika-slate-500 hover:text-kaika-slate-700"
          >
            Passer
          </Button>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={isFirstStep}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Précédent
            </Button>
            <Button
              onClick={handleNext}
              className="flex items-center gap-2 bg-gradient-to-r from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 text-white hover:opacity-90"
            >
              {isLastStep ? "Commencer" : "Suivant"}
              {!isLastStep && <ChevronRight className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}



