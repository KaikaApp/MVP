"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, Check, FileText, Calendar, Folder } from "lucide-react";
import { cn } from "@/lib/utils";
import type { KaidexCollectionItem, NoteType } from "@/lib/kaidex/types";
import { RARITY_COLORS } from "@/lib/kaidex/types";
import { createClient } from "@/lib/supabase/client";
import { KaidexCreatureIllustration } from "./KaidexCreatureIllustration";

interface LinkToNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLink: (noteId: string, noteType: NoteType) => Promise<boolean>;
  animal: KaidexCollectionItem | null;
}

interface NoteOption {
  id: string;
  type: NoteType;
  title: string;
  date: string;
  excerpt?: string;
}

export function LinkToNoteModal({
  isOpen,
  onClose,
  onLink,
  animal,
}: LinkToNoteModalProps) {
  const [notes, setNotes] = useState<NoteOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNote, setSelectedNote] = useState<NoteOption | null>(null);
  const [linking, setLinking] = useState(false);

  // Charger les notes
  useEffect(() => {
    if (isOpen) {
      loadNotes();
    }
  }, [isOpen]);

  const loadNotes = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    const allNotes: NoteOption[] = [];

    // Charger les daily entries
    const { data: dailyEntries } = await supabase
      .from("daily_entries")
      .select("id, content, date")
      .eq("user_id", user.id)
      .order("date", { ascending: false })
      .limit(20);

    if (dailyEntries) {
      dailyEntries.forEach((entry) => {
        allNotes.push({
          id: entry.id,
          type: "daily_entry",
          title: `Journal du ${formatDate(entry.date)}`,
          date: entry.date,
          excerpt: truncate(entry.content, 100),
        });
      });
    }

    // Charger les binder notes
    const { data: binderNotes } = await supabase
      .from("binder_notes")
      .select("id, title, content, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (binderNotes) {
      binderNotes.forEach((note) => {
        allNotes.push({
          id: note.id,
          type: "binder_note",
          title: note.title || "Note sans titre",
          date: note.created_at,
          excerpt: truncate(note.content, 100),
        });
      });
    }

    // Charger les journal entries
    const { data: journalEntries } = await supabase
      .from("journal_entries")
      .select("id, title, content, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (journalEntries) {
      journalEntries.forEach((entry) => {
        allNotes.push({
          id: entry.id,
          type: "journal_entry",
          title: entry.title || "Entrée sans titre",
          date: entry.created_at,
          excerpt: truncate(entry.content, 100),
        });
      });
    }

    // Trier par date
    allNotes.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    setNotes(allNotes);
    setLoading(false);
  };

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLink = async () => {
    if (!selectedNote) return;

    setLinking(true);
    const success = await onLink(selectedNote.id, selectedNote.type);
    setLinking(false);

    if (success) {
      onClose();
    }
  };

  if (!animal) return null;

  const colors = RARITY_COLORS[animal.animal.rarity];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25 }}
            className={cn(
              "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
              "w-full max-w-lg max-h-[80vh]",
              "rounded-3xl overflow-hidden",
              "bg-white shadow-premium"
            )}
          >
            {/* Header */}
            <div
              className={cn(
                "px-6 py-5 border-b border-cream-200",
                "bg-gradient-to-r",
                colors.gradient
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden",
                      "bg-white/80"
                    )}
                  >
                    <KaidexCreatureIllustration
                      slug={animal.animal.slug}
                      className="w-9 h-9"
                      showStars={animal.animal.rarity !== "common"}
                    />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg text-text-primary">
                      Associer {animal.animal.name}
                    </h2>
                    <p className="text-sm text-text-muted">
                      Choisissez une note
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-white/50 transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-cream-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Rechercher une note..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={cn(
                    "w-full pl-10 pr-4 py-2.5 rounded-xl",
                    "bg-cream-50 border border-cream-200",
                    "text-text-primary placeholder:text-text-light",
                    "focus:outline-none focus:ring-2 focus:ring-dusty/20 focus:border-dusty-light"
                  )}
                />
              </div>
            </div>

            {/* Notes list */}
            <div className="overflow-y-auto max-h-[50vh] p-4">
              {loading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl bg-cream-50 shimmer h-20"
                    />
                  ))}
                </div>
              ) : filteredNotes.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-text-muted mx-auto mb-3" />
                  <p className="text-text-muted">
                    {searchQuery
                      ? "Aucune note trouvée"
                      : "Vous n'avez pas encore de notes"}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredNotes.map((note) => (
                    <NoteItem
                      key={`${note.type}-${note.id}`}
                      note={note}
                      isSelected={
                        selectedNote?.id === note.id &&
                        selectedNote?.type === note.type
                      }
                      onClick={() => setSelectedNote(note)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-cream-200 bg-cream-50/50">
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 btn-secondary"
                  disabled={linking}
                >
                  Annuler
                </button>
                <button
                  onClick={handleLink}
                  disabled={!selectedNote || linking}
                  className={cn(
                    "flex-1 btn-primary flex items-center justify-center gap-2",
                    (!selectedNote || linking) && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {linking ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Associer
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function NoteItem({
  note,
  isSelected,
  onClick,
}: {
  note: NoteOption;
  isSelected: boolean;
  onClick: () => void;
}) {
  const Icon = getNoteTypeIcon(note.type);

  return (
    <motion.button
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={cn(
        "w-full p-4 rounded-xl text-left transition-all",
        "border",
        isSelected
          ? "bg-dusty-light/20 border-dusty"
          : "bg-white border-cream-200 hover:border-cream-300"
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "p-2 rounded-lg",
            isSelected ? "bg-dusty/10" : "bg-cream-100"
          )}
        >
          <Icon
            className={cn(
              "w-4 h-4",
              isSelected ? "text-dusty" : "text-text-muted"
            )}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h4
              className={cn(
                "font-medium truncate",
                isSelected ? "text-dusty-dark" : "text-text-primary"
              )}
            >
              {note.title}
            </h4>
            {isSelected && (
              <Check className="w-4 h-4 text-dusty flex-shrink-0" />
            )}
          </div>
          {note.excerpt && (
            <p className="text-sm text-text-muted line-clamp-2">
              {note.excerpt}
            </p>
          )}
          <p className="text-xs text-text-light mt-1">
            {formatDate(note.date)}
          </p>
        </div>
      </div>
    </motion.button>
  );
}

function getNoteTypeIcon(type: NoteType) {
  switch (type) {
    case "daily_entry":
      return Calendar;
    case "binder_note":
      return Folder;
    case "journal_entry":
    default:
      return FileText;
  }
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function truncate(text: string, maxLength: number): string {
  if (!text) return "";
  // Nettoyer le HTML/JSON si présent
  const cleanText = text.replace(/<[^>]*>/g, "").replace(/\{.*?\}/g, "");
  if (cleanText.length <= maxLength) return cleanText;
  return cleanText.slice(0, maxLength) + "...";
}




