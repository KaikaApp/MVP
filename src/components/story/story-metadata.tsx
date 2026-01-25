"use client";

import { useMemo, useState } from "react";
import { MapPin, Clock3, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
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
        icon: <MapPin className="w-4 h-4" />,
        placeholder: "Ex. Marseille, chez mes grands-parents…",
        display: value.location,
      },
      {
        key: "time" as const,
        label: "Temps",
        icon: <Clock3 className="w-4 h-4" />,
        placeholder: "Ex. 2007, 12 ans, années 90…",
        display: value.time,
      },
      {
        key: "emotion" as const,
        label: "Émotion",
        icon: <Heart className="w-4 h-4" />,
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
              <button
                type="button"
                onClick={() => startEdit(c.key)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm",
                  "border border-white/10 bg-white/5 hover:bg-white/10 transition-colors",
                  "text-white/85"
                )}
                aria-label={`${c.label} : ${c.display ?? "non renseigné"}`}
                title="Cliquer pour modifier"
              >
                <span className="text-white/60">{c.icon}</span>
                <span className="text-white/60">{c.label}</span>
                <span className={cn("max-w-[18ch] truncate", c.display ? "text-white" : "text-white/55")}>
                  {c.display ? c.display : "—"}
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-kaika-slate-900/40 px-3 py-2">
                <span className="text-white/60">{c.icon}</span>
                <span className="text-white/60 text-sm">{c.label}</span>

                {c.key === "emotion" ? (
                  <select
                    className="bg-transparent text-white text-sm outline-none"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  >
                    <option value="">—</option>
                    {EMOTIONS.map((e) => (
                      <option key={e} value={e} className="text-kaika-slate-900">
                        {e}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className="bg-transparent text-white text-sm outline-none placeholder:text-white/40 w-[24ch] max-w-[60vw]"
                    placeholder={c.placeholder}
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
                  className="text-xs text-white/70 hover:text-white"
                >
                  OK
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}






