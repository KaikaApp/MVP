"use client";

import { memo, useCallback } from "react";
import { motion } from "framer-motion";
import { X, PenLine, ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEmmaStore } from "@/lib/stores/emma";

/**
 * Suggestions d'écriture personnalisées par Emma
 * Avec lien direct vers le journal
 */
export const EmmaWritingPrompts = memo(function EmmaWritingPrompts() {
  const router = useRouter();
  const { currentWritingPrompts, dismissWritingPrompts, minimize } = useEmmaStore();

  const handleSelectPrompt = useCallback((prompt: string) => {
    // Stocker le prompt dans sessionStorage pour le pré-remplir dans le journal
    sessionStorage.setItem("emma_writing_prompt", prompt);
    
    // Minimiser Emma et naviguer vers le journal
    minimize();
    router.push("/journal/new");
  }, [minimize, router]);

  if (currentWritingPrompts.length === 0) return null;

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-peach-100/50 to-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-cream-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-peach-100 flex items-center justify-center text-coral-400">
            <PenLine className="w-5 h-5" />
          </div>
          <div>
            <p className="font-medium text-text-primary">Idées d&apos;écriture</p>
            <p className="text-xs text-text-muted">Choisis celle qui te parle</p>
          </div>
        </div>
        
        <button
          onClick={dismissWritingPrompts}
          className="p-2 rounded-lg hover:bg-cream-100 text-text-muted transition-colors"
          aria-label="Fermer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Liste des prompts */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-text-secondary mb-4 flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-gold-400" />
          Voici quelques pistes pour toi...
        </motion.p>
        
        {currentWritingPrompts.map((prompt, index) => (
          <motion.button
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => handleSelectPrompt(prompt)}
            className="w-full text-left p-4 bg-white rounded-xl border border-cream-200 hover:border-dusty hover:shadow-soft group transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-peach-100 text-coral-400 flex items-center justify-center flex-shrink-0 text-xs font-medium">
                {index + 1}
              </div>
              <p className="text-sm text-text-primary leading-relaxed flex-1">
                {prompt}
              </p>
              <ArrowRight className="w-4 h-4 text-text-light group-hover:text-dusty group-hover:translate-x-1 transition-all flex-shrink-0 mt-0.5" />
            </div>
          </motion.button>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-cream-200 space-y-2">
        <button
          onClick={() => {
            minimize();
            router.push("/journal/new");
          }}
          className="w-full py-3 px-4 bg-gradient-to-r from-dusty to-plum-400 hover:from-dusty-dark hover:to-plum-500 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 shadow-soft"
        >
          <PenLine className="w-4 h-4" />
          <span>Écrire librement</span>
        </button>
        
        <button
          onClick={dismissWritingPrompts}
          className="w-full py-2 text-sm text-text-muted hover:text-text-secondary transition-colors"
        >
          Pas maintenant
        </button>
      </div>
    </div>
  );
});

export default EmmaWritingPrompts;

