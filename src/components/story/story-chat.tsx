"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { spatialFast, effectsDefault } from "@/components/m3";
import type { StoryMessage } from "@/lib/story/types";

function Bubble({ m }: { m: StoryMessage }) {
  const isBot = m.role === "bot";
  return (
    <div className={cn("flex", isBot ? "justify-start" : "justify-end")}>
      <div
        className={cn(
          "max-w-[78%] px-4 py-3 type-body-m",
          isBot
            ? "rounded-[20px] rounded-bl-[6px] bg-m3-on-night/[0.08] text-m3-on-night"
            : "rounded-[20px] rounded-br-[6px] bg-m3-on-night text-m3-night"
        )}
      >
        <span className="sr-only">{isBot ? "Kaika : " : "Toi : "}</span>
        {m.content}
      </div>
    </div>
  );
}

export function StoryChat({
  messages,
  onSend,
  disabled,
}: {
  messages: StoryMessage[];
  onSend: (text: string) => void;
  disabled?: boolean;
}) {
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const rendered = useMemo(() => messages.slice().sort((a, b) => a.createdAt - b.createdAt), [messages]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [rendered.length]);

  return (
    <div className="flex h-[56vh] flex-col sm:h-[62vh]">
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto rounded-[24px] bg-black/15 p-4 pr-3"
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        tabIndex={0}
      >
        <AnimatePresence initial={false}>
          {rendered.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ y: spatialFast, scale: spatialFast, opacity: effectsDefault }}
              style={{ transformOrigin: m.role === "bot" ? "bottom left" : "bottom right" }}
            >
              <Bubble m={m} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-end gap-2">
        <textarea
          className={cn(
            "flex-1 resize-none rounded-[24px] bg-m3-on-night/[0.06] px-4 py-3",
            "type-body-m text-m3-on-night caret-m3-on-night outline-none placeholder:text-m3-night-variant/70",
            "transition-shadow focus:shadow-[inset_0_0_0_2px_rgb(var(--m3-on-night)/0.6)]",
            disabled && "opacity-90"
          )}
          rows={2}
          aria-label="Ta réponse"
          aria-describedby="story-chat-hint"
          placeholder="Écris comme si tu déposais une pierre dans l’eau…"
          value={text}
          // On laisse toujours l’utilisateur taper, même si le bot est en train de générer.
          // On bloque seulement l’envoi (bouton / Entrée) pendant ce temps.
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (disabled) return;
              const t = text.trim();
              if (!t) return;
              onSend(t);
              setText("");
            }
          }}
        />
        <motion.button
          type="button"
          onClick={() => {
            if (disabled) return;
            const t = text.trim();
            if (!t) return;
            onSend(t);
            setText("");
          }}
          className="state-layer flex h-14 w-14 shrink-0 items-center justify-center bg-m3-on-night text-m3-night disabled:opacity-50"
          initial={{ borderRadius: 18 }}
          whileHover={{ borderRadius: 28 }}
          whileTap={{ borderRadius: 12, scale: 0.94 }}
          transition={spatialFast}
          aria-label="Envoyer"
          title="Envoyer"
          disabled={disabled}
        >
          <Send className="h-5 w-5" aria-hidden="true" />
        </motion.button>
      </div>

      <div id="story-chat-hint" className="mt-2 type-label-s text-m3-night-variant">
        Entrée = envoyer • Maj+Entrée = nouvelle ligne
      </div>
    </div>
  );
}
