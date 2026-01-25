"use client";

import { Search, Filter, Star, Archive, Calendar, Tag, Smile } from "lucide-react";
import { useBindersStore, useBindersActions } from "@/lib/stores/binders";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { MOODS } from "@/lib/types";

export function NoteListFilters() {
  const { searchQuery, filters } = useBindersStore();
  const { setSearchQuery, setFilters } = useBindersActions();

  return (
    <div className="space-y-4 mb-6">
      {/* Barre de Recherche */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher dans mes écrits..."
          className="pl-10 bg-zinc-50 dark:bg-zinc-800/50 border-none rounded-xl focus-visible:ring-kaika-lavender-400"
        />
      </div>

      {/* Filtres Rapides */}
      <div className="flex flex-wrap items-center gap-2">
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
        
        <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-700 mx-1" />

        {/* Émotions */}
        {MOODS.slice(0, 5).map(mood => (
          <button
            key={mood.value}
            onClick={() => {
              const newEmotions = filters.emotions.includes(mood.value)
                ? filters.emotions.filter(e => e !== mood.value)
                : [...filters.emotions, mood.value];
              setFilters({ emotions: newEmotions });
            }}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs transition-all border",
              filters.emotions.includes(mood.value)
                ? "bg-kaika-lavender-50 border-kaika-lavender-200 text-kaika-lavender-600"
                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-300"
            )}
          >
            <span>{mood.emoji}</span>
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
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all border",
        active
          ? "bg-kaika-lavender-600 border-kaika-lavender-600 text-white shadow-sm"
          : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-300"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

export function NoteCard({ note, onClick }: { note: any; onClick: () => void }) {
  return (
    <motion.button
      layout
      onClick={onClick}
      className="w-full text-left p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all group relative overflow-hidden"
      whileHover={{ y: -2 }}
    >
      {/* Accent de couleur sur le bord */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-kaika-lavender-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-semibold text-zinc-800 dark:text-zinc-200 line-clamp-1">{note.title}</h4>
        {note.is_favorite && <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />}
      </div>
      
      <p className="text-sm text-zinc-500 line-clamp-2 mb-3">{note.content}</p>
      
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-zinc-400 uppercase tracking-wider">
          {new Date(note.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
        </span>
        
        <div className="flex gap-1">
          {note.emotions?.map((e: string) => (
            <span key={e} className="text-xs">{MOODS.find(m => m.value === e)?.emoji}</span>
          ))}
        </div>
      </div>
    </motion.button>
  );
}




