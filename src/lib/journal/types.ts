import type { JournalHeading } from "@/lib/journal/richText";

export type JournalTemplate = {
  id: string;
  label: string;
  html: string;
};

// Thèmes de base + thèmes Atelier
export type JournalThemeId = 
  | "papier-cream" 
  | "papier-rose" 
  | "papier-lilas" 
  | "minimal"
  // Papiers premium de l'Atelier
  | "parchemin-ancien"
  | "kraft-naturel"
  | "floral-subtil"
  | "nocturne-profond"
  | "manuscrit-encre"
  | "neige-douce"
  | "prairie-fleurie"
  | "ciel-etoile"
  // Extensible via slug
  | string;

// Cadres de base + cadres Atelier
export type JournalFrameId = 
  | "none" 
  | "gold" 
  | "rose"
  | "simple-rose"
  | "simple-gold"
  // Cadres premium de l'Atelier
  | "vintage-coins"
  | "art-nouveau"
  | "floral-border"
  // Extensible via slug
  | string;

// Ambiances visuelles de l'Atelier
export type JournalAmbianceId =
  | "sepia-doux"
  | "lumiere-doree"
  | "brume-matinale"
  | "clair-de-lune"
  | "voie-lactee"
  | string;

// Familles de polices disponibles
export type JournalFontFamily = 
  | "sans" 
  | "serif" 
  | "mono" 
  | "cursive"
  | "georgia"
  | "arial"
  | "verdana"
  | "trebuchet";

export type JournalEditorMeta = {
  fontFamily: JournalFontFamily;
  fontSize: number; // px
  lineHeight: number; // 1.2..2.2
  textAlign: "left" | "center" | "right";
  textColor: string; // css color
  highlightColor: string; // css color
  /**
   * Papier PROPRE à la note (`meta.paperThemeId`). Absent : la note suit le
   * papier choisi dans l'Atelier (`user_settings.atelier_paper_theme`).
   */
  themeId?: JournalThemeId;
  frameId: JournalFrameId;
  bookmarks: string[]; // heading ids
  ambience?: {
    enabled: boolean;
    /**
     * Piste d'ambiance : id du catalogue (`rain`, `ocean`…), ou ancien
     * préréglage synthétique du web (`pluie`, `ocean`, `vent`), relu via
     * `ambianceIdFromPreset`.
     */
    preset: string;
    volume: number; // 0..1
  };
  templateId?: string;
  // Éléments de l'Atelier
  ambianceId?: JournalAmbianceId; // Ambiance visuelle active
  activeStickerIds?: string[]; // IDs des stickers actifs dans l'éditeur
  activeTotemId?: string; // ID du totem actif
};

export type JournalEditorValue = {
  html: string;
  text: string;
  headings: JournalHeading[];
  meta: JournalEditorMeta;
};





