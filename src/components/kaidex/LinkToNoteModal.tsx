"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, Check, FileText, Calendar, Loader2, Unlink } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotesStore } from "@/lib/stores/notes";
import { displayTitle, notePreview, type Note } from "@/lib/notes/model";
import { matchesSearch, noteSearchText } from "@/lib/notes/search";
import type { KaidexCreatureState } from "@/lib/kaidex/unlock";
import { KaidexPortrait } from "./KaidexPortrait";
import { RARITY_TONES } from "./rarity-tones";
import { Button } from "@/components/m3/ui/button";
import { Skeleton, spatialFast, effectsDefault } from "@/components/m3";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";

interface LinkToNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** `null` dissocie la note actuelle. */
  onLink: (noteId: string | null) => Promise<boolean>;
  creature: KaidexCreatureState | null;
}

/**
 * « Associer à une note » : une note par créature (comme
 * `associatedNoteId` du mobile), choisie parmi les notes vivantes de la
 * table `notes` (hors corbeille et archives).
 */
export function LinkToNoteModal({ isOpen, onClose, onLink, creature }: LinkToNoteModalProps) {
  const notes = useNotesStore((s) => s.notes);
  const loaded = useNotesStore((s) => s.loaded);
  const fetchAll = useNotesStore((s) => s.fetchAll);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isOpen) void fetchAll();
  }, [isOpen, fetchAll]);

  const candidates = useMemo(() => {
    const live = notes
      .filter((n) => !n.deletedAt && !n.isArchived)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return query.trim() ? live.filter((n) => matchesSearch(noteSearchText(n), query)) : live.slice(0, 60);
  }, [notes, query]);

  const linked = creature?.noteId ? notes.find((n) => n.id === creature.noteId) ?? null : null;

  useEscapeKey(isOpen && !!creature && !busy, onClose);

  if (!creature) return null;
  const tone = RARITY_TONES[creature.animal.rarity];

  const submit = async (noteId: string | null) => {
    setBusy(true);
    const ok = await onLink(noteId);
    setBusy(false);
    if (ok) {
      setSelectedId(null);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={effectsDefault}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40"
            aria-hidden="true"
          />
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="kaidex-link-title"
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ scale: spatialFast, y: spatialFast, opacity: effectsDefault }}
              className="pointer-events-auto flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-[28px] bg-m3-surface-container-high text-m3-on-surface elev-3"
            >
              <div className={cn("px-6 py-5", tone.container, tone.on)}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-[16px] bg-m3-surface/60">
                      <KaidexPortrait animal={creature.animal} className="h-full w-full" emojiClassName="text-3xl" />
                    </div>
                    <div>
                      <h2 id="kaidex-link-title" className="type-title-l">
                        Associer {creature.animal.name}
                      </h2>
                      <p className="type-body-m opacity-80">
                        {linked ? `Liée à « ${displayTitle(linked)} »` : "Choisissez une note"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fermer"
                    className="state-layer flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-4 pb-2">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-m3-on-surface-variant"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    placeholder="Rechercher une note…"
                    aria-label="Rechercher une note"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="h-12 w-full rounded-full bg-m3-surface-container-highest pl-12 pr-4 type-body-l text-m3-on-surface placeholder:text-m3-on-surface-variant/70 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-m3-primary"
                  />
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-2">
                {!loaded ? (
                  <div className="space-y-2" role="status" aria-label="Chargement des notes">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="h-20 rounded-[16px]" />
                    ))}
                  </div>
                ) : candidates.length === 0 ? (
                  <div className="py-12 text-center">
                    <FileText className="mx-auto mb-3 h-12 w-12 text-m3-on-surface-variant" aria-hidden="true" />
                    <p className="type-body-l text-m3-on-surface-variant">
                      {query ? "Aucune note trouvée" : "Vous n'avez pas encore de notes"}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2" role="listbox" aria-label="Notes">
                    {candidates.map((note) => (
                      <NoteItem
                        key={note.id}
                        note={note}
                        current={note.id === creature.noteId}
                        selected={selectedId === note.id}
                        onClick={() => setSelectedId(note.id)}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 p-4 pt-2">
                {creature.noteId && (
                  <Button variant="outline" onClick={() => submit(null)} disabled={busy} className="flex-1">
                    <Unlink aria-hidden="true" />
                    Dissocier
                  </Button>
                )}
                <Button variant="ghost" onClick={onClose} className="flex-1" disabled={busy}>
                  Annuler
                </Button>
                <Button
                  onClick={() => selectedId && submit(selectedId)}
                  disabled={!selectedId || selectedId === creature.noteId || busy}
                  className="flex-1"
                >
                  {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}
                  Associer
                </Button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

function NoteItem({ note, selected, current, onClick }: { note: Note; selected: boolean; current: boolean; onClick: () => void }) {
  const excerpt = notePreview(note.content, 100);
  return (
    <motion.button
      type="button"
      role="option"
      aria-selected={selected}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      transition={spatialFast}
      animate={{ borderRadius: selected ? 24 : 16 }}
      className={cn(
        "state-layer w-full p-4 text-left",
        selected ? "bg-m3-secondary-container text-m3-on-secondary-container" : "bg-m3-surface-container text-m3-on-surface"
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
            selected ? "bg-m3-secondary text-m3-on-secondary" : "bg-m3-surface-container-highest text-m3-on-surface-variant"
          )}
        >
          {selected ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : note.journalDate ? (
            <Calendar className="h-4 w-4" aria-hidden="true" />
          ) : (
            <FileText className="h-4 w-4" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="mb-1 truncate type-title-s">
            {displayTitle(note)}
            {current && <span className="ml-2 type-label-s opacity-70">(liée)</span>}
          </h4>
          {excerpt && <p className="line-clamp-2 type-body-m opacity-80">{excerpt}</p>}
          <p className="mt-1 type-label-s opacity-70">
            {new Date(note.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </div>
    </motion.button>
  );
}
