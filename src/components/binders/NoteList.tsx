"use client";

import { Search, Filter, Star, Archive, Calendar, Tag, Smile, Check } from "lucide-react";
import { useBindersStore, useBindersActions } from "@/lib/stores/binders";
import { Input } from "@/components/m3/ui/input";
import { spatialFast, effectsDefault } from "@/components/m3";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import type { BinderNote } from "@/lib/types";
import { NOTE_EMOTIONS, emotionInfo } from "@/lib/notes/model";

export function NoteListFilters() {
  const { searchQuery, filters } = useBindersStore();
  const { setSearchQuery, setFilters } = useBindersActions();

  return (
    <div className="space-y-4 mb-6">
      {/* Barre de Recherche */}
      <div className="relative">
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher dans mes écrits..."
          aria-label="Rechercher dans mes écrits"
          icon={<Search className="h-5 w-5" aria-hidden="true" />}
          className="h-12 rounded-full border-transparent bg-m3-surface-container-high hover:border-transparent"
        />
      </div>

      {/* Filtres Rapides */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtres">
        <FilterButton 
          active={filters.isFavorite === true}
          onClick={() => setFilters({ isFavorite: filters.isFavorite === true ? null : true })}
          icon={<Star className="w-3.5 h-3.5" />}
          label="Favoris"
        />
        <FilterButton 
          active={filters.isArchived === true}
          onClick={() => setFilters({ isArchived: !filters.isArchived })}
          icon={<Archive className="w-3.5 h-3.5" />}
          label="Archives"
        />
        
        <div className="mx-1 h-5 w-px bg-m3-outline-variant" aria-hidden="true" />

        {/* Émotions (les 5 humeurs communes au web et au mobile) */}
        {NOTE_EMOTIONS.map(mood => (
          <button
            key={mood.value}
            type="button"
            aria-pressed={filters.emotions.includes(mood.value)}
            onClick={() => {
              const newEmotions = filters.emotions.includes(mood.value)
                ? filters.emotions.filter(e => e !== mood.value)
                : [...filters.emotions, mood.value];
              setFilters({ emotions: newEmotions });
            }}
            className={cn(
              "state-layer flex h-8 items-center gap-1.5 border px-3 type-label-l transition-[border-radius,background-color,color] duration-300",
              filters.emotions.includes(mood.value)
                ? "rounded-[10px] border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
                : "rounded-full border-m3-outline-variant text-m3-on-surface-variant"
            )}
          >
            <span aria-hidden="true">{mood.emoji}</span>
            <span>{mood.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function FilterButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "state-layer flex h-8 items-center gap-1.5 border px-3 type-label-l transition-[border-radius,background-color,color] duration-300",
        active
          ? "rounded-[10px] border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
          : "rounded-full border-m3-outline-variant text-m3-on-surface-variant"
      )}
    >
      <motion.span
        className="flex"
        key={active ? "on" : "off"}
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ scale: spatialFast, opacity: effectsDefault }}
        aria-hidden="true"
      >
        {active ? <Check className="h-3.5 w-3.5" /> : icon}
      </motion.span>
      {label}
    </button>
  );
}

export function NoteCard({ note, onClick }: { note: BinderNote; onClick: () => void }) {
  return (
    <motion.button
      layout
      type="button"
      onClick={onClick}
      className="state-layer group relative w-full overflow-hidden bg-m3-surface-container p-4 text-left text-m3-on-surface"
      initial={{ borderRadius: 20 }}
      animate={{ borderRadius: 20 }}
      whileHover={{ y: -3, borderRadius: 28 }}
      whileTap={{ scale: 0.98, borderRadius: 16 }}
      transition={spatialFast}
    >
      {/* Accent de couleur sur le bord */}
      <div
        aria-hidden="true"
        className="absolute bottom-3 left-0 top-3 w-1 origin-center scale-y-0 rounded-r-full bg-m3-primary transition-transform duration-300 group-hover:scale-y-100"
      />

      <div className="mb-2 flex items-start justify-between gap-2 pr-9">
        <h4 className="line-clamp-1 type-title-m">{note.title || "Sans titre"}</h4>
        {note.is_favorite && (
          <Star className="h-4 w-4 shrink-0 fill-m3-tertiary text-m3-tertiary" aria-label="Favori" />
        )}
      </div>

      <p className="mb-3 line-clamp-2 type-body-m text-m3-on-surface-variant">{note.content}</p>

      <div className="flex items-center justify-between">
        <span className="type-label-s uppercase tracking-wider text-m3-on-surface-variant">
          {new Date(note.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
        </span>
        
        <div className="flex gap-1">
          {note.emotions?.map((e: string) => {
            const info = emotionInfo(e);
            return info ? (
              <span key={e} className="text-sm" role="img" aria-label={info.label}>{info.emoji}</span>
            ) : null;
          })}
        </div>
      </div>
    </motion.button>
  );
}




