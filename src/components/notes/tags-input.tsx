"use client";

import { useState } from "react";
import { Hash, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Saisie de tags : Entrée ou virgule pour valider, Retour arrière pour retirer. */
export function TagsInput({
  value,
  onChange,
  className,
  suggestions = [],
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  className?: string;
  /** Tags déjà utilisés ailleurs, proposés en complément. */
  suggestions?: string[];
}) {
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const tag = raw.trim().replace(/^#/, "").slice(0, 40);
    if (!tag) return;
    if (value.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    onChange([...value, tag]);
  };

  const commit = () => {
    draft.split(",").forEach(add);
    setDraft("");
  };

  const remaining = suggestions
    .filter((s) => !value.some((t) => t.toLowerCase() === s.toLowerCase()))
    .filter((s) => !draft || s.toLowerCase().includes(draft.toLowerCase()))
    .slice(0, 6);

  return (
    <div className={cn("space-y-2", className)}>
      <label htmlFor="note-tags-input" className="block type-label-l text-m3-on-surface-variant">
        Tags
      </label>
      <div className="flex min-h-12 flex-wrap items-center gap-2 rounded-[16px] border border-m3-outline-variant px-3 py-2 focus-within:border-m3-primary">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-m3-secondary-container pl-2.5 pr-1 type-label-l text-m3-on-secondary-container"
          >
            #{tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="state-layer flex h-6 w-6 items-center justify-center rounded-full"
              aria-label={`Retirer le tag ${tag}`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </span>
        ))}
        <div className="flex min-w-[8rem] flex-1 items-center gap-1">
          <Hash className="h-4 w-4 text-m3-on-surface-variant" aria-hidden="true" />
          <input
            id="note-tags-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                commit();
              } else if (e.key === "Backspace" && !draft && value.length) {
                onChange(value.slice(0, -1));
              }
            }}
            onBlur={commit}
            placeholder={value.length ? "" : "Ajouter un tag…"}
            className="h-8 w-full bg-transparent type-body-m text-m3-on-surface outline-none placeholder:text-m3-on-surface-variant/70"
          />
        </div>
      </div>
      {remaining.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Tags déjà utilisés">
          {remaining.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="state-layer h-7 rounded-full border border-m3-outline-variant px-2.5 type-label-m text-m3-on-surface-variant"
            >
              #{s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
