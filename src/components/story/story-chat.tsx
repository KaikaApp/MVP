"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StoryMessage } from "@/lib/story/types";

function Bubble({ m }: { m: StoryMessage }) {
  const isBot = m.role === "bot";
  return (
    <div className={cn("flex", isBot ? "justify-start" : "justify-end")}>
      <div
        className={cn(
          "max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isBot
            ? "bg-white/7 border border-white/10 text-white/90"
            : "bg-gradient-to-br from-white/14 to-white/8 border border-white/12 text-white"
        )}
      >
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
    <div className="flex flex-col h-[56vh] sm:h-[62vh]">
      <div
        ref={scrollRef}
        className={cn(
          "flex-1 overflow-y-auto pr-1",
          "space-y-3 rounded-2xl border border-white/10 bg-black/10 p-4"
        )}
        aria-label="Conversation"
      >
        <AnimatePresence initial={false}>
          {rendered.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <Bubble m={m} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-end gap-2">
        <textarea
          className={cn(
            "flex-1 resize-none rounded-2xl border border-white/12 bg-black/20 px-4 py-3",
            "text-sm text-white placeholder:text-white/40 outline-none",
            "focus:border-white/20 focus:bg-black/25 caret-white",
            disabled && "opacity-90"
          )}
          rows={2}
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
        <button
          type="button"
          onClick={() => {
            if (disabled) return;
            const t = text.trim();
            if (!t) return;
            onSend(t);
            setText("");
          }}
          className={cn(
            "h-12 w-12 rounded-2xl flex items-center justify-center",
            "border border-white/12 bg-white/8 hover:bg-white/12 transition-colors",
            "text-white/90"
          )}
          aria-label="Envoyer"
          disabled={disabled}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-2 text-xs text-white/45">
        Entrée = envoyer • Maj+Entrée = nouvelle ligne
      </div>
    </div>
  );
}


