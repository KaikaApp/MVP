"use client";

import { useMemo, useState } from "react";
import { MapPin, Clock3, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { spatialFast, effectsDefault } from "@/components/m3";
import type { StoryMetadata } from "@/lib/story/types";

const EMOTIONS = [
  "Joie",
  "Tristesse",
  "Anxiété",
  "Sérénité",
  "Colère",
  "Honte",
  "Fierté",
  "Amour",
] as const;

export function StoryMetadataBar({
  value,
  onChange,
}: {
  value: StoryMetadata;
  onChange: (patch: Partial<StoryMetadata>) => void;
}) {
  const [editing, setEditing] = useState<keyof StoryMetadata | null>(null);
  const [draft, setDraft] = useState("");

  const chips = useMemo(
    () => [
      {
        key: "location" as const,
        label: "Lieu",
        icon: <MapPin className="h-4 w-4" aria-hidden="true" />,
        placeholder: "Ex. Marseille, chez mes grands-parents…",
        display: value.location,
      },
      {
        key: "time" as const,
        label: "Temps",
        icon: <Clock3 className="h-4 w-4" aria-hidden="true" />,
        placeholder: "Ex. 2007, 12 ans, années 90…",
        display: value.time,
      },
      {
        key: "emotion" as const,
        label: "Émotion",
        icon: <Heart className="h-4 w-4" aria-hidden="true" />,
        placeholder: "Ex. Sérénité…",
        display: value.emotion,
      },
    ],
    [value.emotion, value.location, value.time]
  );

  const startEdit = (key: keyof StoryMetadata) => {
    setEditing(key);
    setDraft(value[key] ?? "");
  };

  const commit = () => {
    if (!editing) return;
    const next = draft.trim();
    onChange({ [editing]: next ? next : undefined });
    setEditing(null);
    setDraft("");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((c) => {
        const isEditing = editing === c.key;
        return (
          <div key={c.key} className="relative">
            {!isEditing ? (
              <motion.button
                type="button"
                onClick={() => startEdit(c.key)}
                className={cn(
                  "state-layer inline-flex h-9 items-center gap-2 border px-3 type-label-l transition-colors",
                  c.display
                    ? "border-transparent bg-m3-on-night/[0.12] text-m3-on-night"
                    : "border-m3-on-night/15 text-m3-on-night"
                )}
                initial={false}
                animate={{ borderRadius: c.display ? 10 : 16 }}
                whileTap={{ scale: 0.96 }}
                transition={spatialFast}
                aria-label={`${c.label} : ${c.display ?? "non renseigné"}`}
                title="Cliquer pour modifier"
              >
                <span className="text-m3-night-variant">{c.icon}</span>
                <span className="text-m3-night-variant">{c.label}</span>
                <span className={cn("max-w-[18ch] truncate", c.display ? "text-m3-on-night" : "text-m3-night-variant/80")}>
                  {c.display ? c.display : "—"}
                </span>
              </motion.button>
            ) : (
              <motion.div
                className="flex h-11 items-center gap-2 rounded-[14px] bg-m3-on-night/[0.08] pl-3 pr-1 shadow-[inset_0_0_0_2px_rgb(var(--m3-on-night)/0.5)]"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ scale: spatialFast, opacity: effectsDefault }}
              >
                <span className="text-m3-night-variant">{c.icon}</span>
                <span className="type-label-l text-m3-night-variant">{c.label}</span>

                {c.key === "emotion" ? (
                  <select
                    className="h-9 cursor-pointer rounded-full bg-transparent px-1 type-body-m text-m3-on-night outline-none [color-scheme:dark]"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    aria-label={c.label}
                  >
                    <option value="" className="bg-m3-night text-m3-on-night">—</option>
                    {EMOTIONS.map((e) => (
                      <option key={e} value={e} className="bg-m3-night text-m3-on-night">
                        {e}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className="w-[24ch] max-w-[60vw] bg-transparent type-body-m text-m3-on-night caret-m3-on-night outline-none placeholder:text-m3-night-variant/70"
                    placeholder={c.placeholder}
                    aria-label={c.label}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commit();
                      if (e.key === "Escape") setEditing(null);
                    }}
                    autoFocus
                  />
                )}

                <button
                  type="button"
                  onClick={commit}
                  className="state-layer h-9 rounded-full bg-m3-on-night px-4 type-label-l text-m3-night"
                >
                  OK
                </button>
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
}
