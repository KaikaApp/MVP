"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Cloud, Loader2, Lock, Smile } from "lucide-react";
import { spatialFast, effectsDefault } from "@/components/m3";
import { cn } from "@/lib/utils";
import { useCompliceEditor, useCompliceStore } from "@/lib/stores/complice";
import { EMOTIONS } from "@/lib/shared/emotions";
import { localDay } from "@/lib/shared/local-day";

// Humeurs communes avec le mobile (duo_entries.mood).
const MOODS = EMOTIONS.map((e) => ({ value: e.key, label: e.label, emoji: e.emoji }));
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

  const today = date || localDay();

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
      // Lecture au moment de la sauvegarde : la closure du minuteur date de
      // la frappe précédente et perdrait le dernier caractère.
      const { draftContent: content, draftMood: mood } = useCompliceStore.getState();
      if (content.trim()) {
        await saveEntry({
          content,
          mood: mood || undefined,
        });
      }
    }, 2000); // Sauvegarde après 2s d'inactivité
  }, [saveEntry]);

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
    <div className={cn("relative", className)}>
      {/* Header avec date et indicateurs */}
      <div className="mb-4 flex items-center justify-between gap-3 px-1">
        <div>
          <h1 className="type-headline-s text-m3-on-surface">
            {formatDateDisplay(today)}
          </h1>
          <p className="mt-0.5 type-body-m text-m3-on-surface-variant">
            {currentEntry ? "Continuer ton écriture" : "Nouvel écrit"}
          </p>
        </div>

        {/* Indicateur de sauvegarde */}
        <div aria-live="polite">
          <AnimatePresence mode="wait">
            {isSaving ? (
              <motion.div
                key="saving"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={effectsDefault}
                className="flex h-8 items-center gap-1.5 rounded-full bg-m3-surface-container-high px-3 type-label-m text-m3-on-surface-variant"
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Sauvegarde...</span>
              </motion.div>
            ) : lastSavedAt ? (
              <motion.div
                key="saved"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={effectsDefault}
                className="flex h-8 items-center gap-1.5 rounded-full bg-m3-success-container px-3 type-label-m text-m3-on-success-container"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sauvegardé</span>
              </motion.div>
            ) : (
              <motion.div
                key="cloud"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={effectsDefault}
                className="flex h-8 items-center gap-1.5 rounded-full bg-m3-surface-container-high px-3 type-label-m text-m3-on-surface-variant"
              >
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Brouillon</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Zone d'écriture */}
      <div className="relative rounded-[28px] bg-m3-surface-container-lowest text-m3-on-surface elev-1 transition-shadow duration-300 focus-within:ring-2 focus-within:ring-m3-primary/40">
        <textarea
          ref={textareaRef}
          value={draftContent}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleManualSave}
          placeholder={COMPLICE_MESSAGES.writingPrompt}
          aria-label="Ton écrit du jour"
          className="min-h-[300px] w-full resize-none rounded-t-[28px] bg-transparent p-6 pt-8 type-body-l text-m3-on-surface outline-none placeholder:text-m3-on-surface-variant/70 sm:px-8"
          style={{ fontFamily: "var(--font-outfit)" }}
        />

        {/* Barre d'outils en bas */}
        <div className="sticky bottom-0 rounded-b-[28px] border-t border-m3-outline-variant/60 bg-m3-surface-container-low/95 px-3 py-2 backdrop-blur-sm sm:px-4">
          <div className="flex items-center justify-between gap-3">
            {/* Sélecteur de mood */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowMoodPicker(!showMoodPicker)}
                aria-haspopup="true"
                aria-expanded={showMoodPicker}
                className={cn(
                  "state-layer flex h-10 items-center gap-2 border px-4 type-label-l transition-[border-radius,background-color] duration-300",
                  selectedMood
                    ? "rounded-[10px] border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
                    : "rounded-[16px] border-m3-outline-variant text-m3-on-surface-variant"
                )}
              >
                {selectedMood ? (
                  <>
                    <span className="mood-emoji" aria-hidden="true">{selectedMood.emoji}</span>
                    <span>{selectedMood.label}</span>
                  </>
                ) : (
                  <>
                    <Smile className="h-[18px] w-[18px]" aria-hidden="true" />
                    <span>Humeur</span>
                  </>
                )}
              </button>

              <AnimatePresence>
                {showMoodPicker && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.96 }}
                    transition={{ y: spatialFast, scale: spatialFast, opacity: effectsDefault }}
                    style={{ transformOrigin: "bottom left" }}
                    role="group"
                    aria-label="Choisir une humeur"
                    className="absolute bottom-full left-0 z-20 mb-2 grid min-w-[240px] grid-cols-5 gap-1 rounded-[20px] bg-m3-surface-container p-2 elev-2"
                  >
                    {MOODS.map((mood) => {
                      const selected = draftMood === mood.value;
                      return (
                        <motion.button
                          type="button"
                          key={mood.value}
                          onClick={() => handleMoodSelect(mood.value)}
                          aria-pressed={selected}
                          aria-label={mood.label}
                          className={cn(
                            "state-layer flex h-11 w-11 items-center justify-center",
                            selected && "bg-m3-secondary-container"
                          )}
                          animate={{ borderRadius: selected ? 14 : 22 }}
                          whileTap={{ scale: 0.9 }}
                          transition={spatialFast}
                          title={mood.label}
                        >
                          <span className="mood-emoji text-xl" aria-hidden="true">{mood.emoji}</span>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Compteur de mots */}
            <div className="type-label-m tabular-nums text-m3-on-surface-variant">
              {draftContent.trim().split(/\s+/).filter(Boolean).length} mots
            </div>
          </div>
        </div>
      </div>

      {/* Message d'encouragement */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ ...effectsDefault, delay: 1 }}
        className="mt-4 flex items-center justify-center gap-1.5 text-center type-body-s text-m3-on-surface-variant"
      >
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        Ton complice ne lira ton texte qu&apos;après avoir écrit le sien aujourd&apos;hui
      </motion.p>
    </div>
  );
}
