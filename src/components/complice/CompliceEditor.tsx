"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Cloud, Loader2, Smile } from "lucide-react";
import { useCompliceEditor } from "@/lib/stores/complice";
import { MOODS } from "@/lib/types";
import { COMPLICE_MESSAGES, formatDateDisplay } from "@/lib/complice/utils";

interface CompliceEditorProps {
  date?: string;
  className?: string;
}

export function CompliceEditor({ date, className = "" }: CompliceEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const {
    currentEntry,
    draftContent,
    draftMood,
    isSaving,
    lastSavedAt,
    setDraft,
    saveEntry,
    startWriting,
    fetchEntryByDate,
  } = useCompliceEditor();

  const today = date || new Date().toISOString().split("T")[0];

  // Charger l'entrée existante
  useEffect(() => {
    fetchEntryByDate(today);
  }, [today, fetchEntryByDate]);

  // Démarrer le chrono d'écriture au focus
  const handleFocus = useCallback(() => {
    startWriting();
  }, [startWriting]);

  // Sauvegarde automatique
  const scheduleAutoSave = useCallback(() => {
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(async () => {
      if (draftContent.trim()) {
        await saveEntry({
          content: draftContent,
          mood: draftMood || undefined,
        });
      }
    }, 2000); // Sauvegarde après 2s d'inactivité
  }, [draftContent, draftMood, saveEntry]);

  // Gérer le changement de texte
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setDraft(e.target.value, draftMood);
      scheduleAutoSave();
    },
    [setDraft, draftMood, scheduleAutoSave]
  );

  // Gérer le changement de mood
  const handleMoodSelect = useCallback(
    (mood: string) => {
      setDraft(draftContent, mood);
      setShowMoodPicker(false);
      scheduleAutoSave();
    },
    [setDraft, draftContent, scheduleAutoSave]
  );

  // Sauvegarde manuelle (blur ou Cmd+S)
  const handleManualSave = useCallback(async () => {
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }
    if (draftContent.trim()) {
      await saveEntry({
        content: draftContent,
        mood: draftMood || undefined,
      });
    }
  }, [draftContent, draftMood, saveEntry]);

  // Raccourci clavier Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        handleManualSave();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleManualSave]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.max(300, textarea.scrollHeight)}px`;
    }
  }, [draftContent]);

  const selectedMood = MOODS.find((m) => m.value === draftMood);

  return (
    <div className={`relative ${className}`}>
      {/* Header avec date et indicateurs */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-display text-text-primary">
            {formatDateDisplay(today)}
          </h2>
          <p className="text-xs text-text-muted mt-0.5">
            {currentEntry ? "Continuer ton écriture" : "Nouvel écrit"}
          </p>
        </div>

        {/* Indicateur de sauvegarde */}
        <AnimatePresence mode="wait">
          {isSaving ? (
            <motion.div
              key="saving"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 text-xs text-text-muted"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Sauvegarde...</span>
            </motion.div>
          ) : lastSavedAt ? (
            <motion.div
              key="saved"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 text-xs text-emerald-500"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Sauvegardé</span>
            </motion.div>
          ) : (
            <motion.div
              key="cloud"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 text-xs text-text-light"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>Brouillon</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Zone d'écriture */}
      <div className="relative rounded-2xl bg-white/80 backdrop-blur-sm border border-cream-200/50 shadow-soft overflow-hidden">
        {/* Gradient subtil en haut */}
        <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-rose-50/30 to-transparent pointer-events-none" />

        <textarea
          ref={textareaRef}
          value={draftContent}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleManualSave}
          placeholder={COMPLICE_MESSAGES.writingPrompt}
          className="w-full min-h-[300px] p-6 pt-8 bg-transparent resize-none outline-none text-text-primary placeholder:text-text-light/60 leading-relaxed"
          style={{ fontFamily: "var(--font-outfit)" }}
        />

        {/* Barre d'outils en bas */}
        <div className="sticky bottom-0 px-4 py-3 bg-white/90 backdrop-blur-sm border-t border-cream-100">
          <div className="flex items-center justify-between">
            {/* Sélecteur de mood */}
            <div className="relative">
              <button
                onClick={() => setShowMoodPicker(!showMoodPicker)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cream-100 hover:bg-cream-200 transition-colors text-sm"
              >
                {selectedMood ? (
                  <>
                    <span className="mood-emoji">{selectedMood.emoji}</span>
                    <span className="text-text-secondary">{selectedMood.label}</span>
                  </>
                ) : (
                  <>
                    <Smile className="w-4 h-4 text-text-muted" />
                    <span className="text-text-muted">Humeur</span>
                  </>
                )}
              </button>

              <AnimatePresence>
                {showMoodPicker && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute bottom-full left-0 mb-2 p-2 rounded-xl bg-white shadow-premium border border-cream-200 grid grid-cols-5 gap-1 min-w-[220px]"
                  >
                    {MOODS.map((mood) => (
                      <button
                        key={mood.value}
                        onClick={() => handleMoodSelect(mood.value)}
                        className={`p-2 rounded-lg hover:bg-cream-100 transition-colors ${
                          draftMood === mood.value ? "bg-cream-200" : ""
                        }`}
                        title={mood.label}
                      >
                        <span className="mood-emoji text-xl">{mood.emoji}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Compteur de mots */}
            <div className="text-xs text-text-light">
              {draftContent.trim().split(/\s+/).filter(Boolean).length} mots
            </div>
          </div>
        </div>
      </div>

      {/* Message d'encouragement */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-4 text-center text-xs text-text-light"
      >
        Ton contenu est chiffré et reste strictement privé 🔒
      </motion.p>
    </div>
  );
}




