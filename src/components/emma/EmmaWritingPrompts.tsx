"use client";

/**
 * Idées d'écriture proposées par Emma. L'idée choisie passe à l'éditeur de
 * notes par sessionStorage (`emma_writing_prompt`, lu par /notes/new).
 */
import { memo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, PenLine, RefreshCw, X } from "lucide-react";
import { IconButton } from "@/components/m3";
import { Button } from "@/components/m3/ui/button";
import { useEmmaStore } from "@/lib/stores/emma";

export const EMMA_WRITING_PROMPT_KEY = "emma_writing_prompt";
const NEW_NOTE_HREF = "/notes/new";

export const EmmaWritingPrompts = memo(function EmmaWritingPrompts() {
  const router = useRouter();
  const prompts = useEmmaStore((s) => s.writingPrompts);
  const dismissWritingPrompts = useEmmaStore((s) => s.dismissWritingPrompts);
  const showWritingPrompts = useEmmaStore((s) => s.showWritingPrompts);
  const minimize = useEmmaStore((s) => s.minimize);

  const openEditor = useCallback(
    (prompt?: string) => {
      try {
        if (prompt) sessionStorage.setItem(EMMA_WRITING_PROMPT_KEY, prompt);
      } catch {
        // Stockage indisponible : l'éditeur s'ouvre sans idée pré-remplie.
      }
      dismissWritingPrompts();
      minimize();
      router.push(NEW_NOTE_HREF);
    },
    [dismissWritingPrompts, minimize, router]
  );

  if (prompts.length === 0) return null;

  return (
    <div className="flex h-full min-h-0 flex-col bg-m3-surface-container-low">
      <div className="flex items-center justify-between gap-2 bg-m3-surface-container px-3 py-2">
        <div className="flex items-center gap-3 pl-1">
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-m3-primary-container text-m3-on-primary-container"
          >
            <PenLine className="h-5 w-5" />
          </span>
          <div>
            <p id="emma-prompts-title" className="type-title-m text-m3-on-surface">
              Idées d&apos;écriture
            </p>
            <p className="type-body-s text-m3-on-surface-variant">Choisis celle qui te parle</p>
          </div>
        </div>
        <div className="flex">
          <IconButton label="Autres idées" onClick={showWritingPrompts}>
            <RefreshCw className="h-5 w-5" aria-hidden="true" />
          </IconButton>
          <IconButton label="Revenir à la conversation" onClick={dismissWritingPrompts}>
            <X className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      <ul className="flex-1 space-y-2 overflow-y-auto p-4">
        {prompts.map((prompt, index) => (
          <motion.li
            key={prompt}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.06 }}
          >
            <button
              type="button"
              onClick={() => openEditor(prompt)}
              className="state-layer group flex w-full items-start gap-3 rounded-[20px] bg-m3-surface-container p-4 text-left"
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-m3-primary-container type-label-m text-m3-on-primary-container">
                {index + 1}
              </span>
              <span className="flex-1 type-body-m text-m3-on-surface">{prompt}</span>
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-m3-on-surface-variant" aria-hidden="true" />
            </button>
          </motion.li>
        ))}
      </ul>

      <div className="space-y-1 bg-m3-surface-container p-3">
        <Button className="w-full" onClick={() => openEditor()}>
          <PenLine aria-hidden="true" />
          Écrire librement
        </Button>
        <Button variant="ghost" className="w-full" onClick={dismissWritingPrompts}>
          Pas maintenant
        </Button>
      </div>
    </div>
  );
});

export default EmmaWritingPrompts;
