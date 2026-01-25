// ============================================
// THÈMES ATELIER - Définitions CSS
// ============================================

import type { AtelierItemMetadata } from "./types";

// === INTERFACE POUR LES DÉFINITIONS DE THÈMES ===
export interface ThemeDefinition {
  slug: string;
  name: string;
  cssClass: string;
  cssVars: Record<string, string>;
  description?: string;
}

// === THÈMES DE BASE ===
export const BASE_THEMES: ThemeDefinition[] = [
  {
    slug: "papier-cream",
    name: "Papier Crème",
    cssClass: "journal-theme-paper-cream",
    cssVars: {
      "--journal-bg": "#fefdfb",
      "--journal-text": "#3d3028",
      "--journal-accent": "#b38b94",
    },
    description: "Le thème classique Kaika, doux et chaleureux",
  },
  {
    slug: "papier-rose",
    name: "Papier Rose",
    cssClass: "journal-theme-paper-rose",
    cssVars: {
      "--journal-bg": "#fff5f6",
      "--journal-text": "#3d3028",
      "--journal-accent": "#f78da1",
    },
    description: "Une touche de douceur rosée",
  },
  {
    slug: "papier-lilas",
    name: "Papier Lilas",
    cssClass: "journal-theme-paper-lilas",
    cssVars: {
      "--journal-bg": "#f8f5ff",
      "--journal-text": "#3d3028",
      "--journal-accent": "#bfa3e6",
    },
    description: "Des teintes lavande apaisantes",
  },
  {
    slug: "minimal",
    name: "Minimal",
    cssClass: "journal-theme-minimal",
    cssVars: {
      "--journal-bg": "#ffffff",
      "--journal-text": "#1a1a1a",
      "--journal-accent": "#6b7280",
    },
    description: "Épuré et moderne",
  },
];

// === PAPIERS PREMIUM ===
export const PREMIUM_PAPERS: ThemeDefinition[] = [
  {
    slug: "parchemin-ancien",
    name: "Parchemin Ancien",
    cssClass: "journal-paper-parchemin",
    cssVars: {
      "--journal-bg": "#f5ebe0",
      "--journal-text": "#3d3028",
      "--journal-texture": "url('/textures/parchment.png')",
      "--journal-texture-opacity": "0.15",
    },
  },
  {
    slug: "kraft-naturel",
    name: "Kraft Naturel",
    cssClass: "journal-paper-kraft",
    cssVars: {
      "--journal-bg": "#e6d5c3",
      "--journal-text": "#2d2013",
      "--journal-warmth": "0.2",
    },
  },
  {
    slug: "floral-subtil",
    name: "Floral Subtil",
    cssClass: "journal-paper-floral",
    cssVars: {
      "--journal-bg": "#fef9f6",
      "--journal-text": "#3d3028",
      "--journal-pattern": "url('/patterns/floral.svg')",
      "--journal-pattern-opacity": "0.08",
    },
  },
  {
    slug: "nocturne-profond",
    name: "Nocturne Profond",
    cssClass: "journal-paper-nocturne",
    cssVars: {
      "--journal-bg": "#1a1a2e",
      "--journal-text": "#e8e8e8",
      "--journal-accent": "#bfa3e6",
    },
  },
  {
    slug: "manuscrit-encre",
    name: "Manuscrit à l'Encre",
    cssClass: "journal-paper-manuscrit",
    cssVars: {
      "--journal-bg": "#fffef5",
      "--journal-text": "#2d2d2d",
      "--journal-line-color": "#d4c4b0",
    },
  },
  {
    slug: "neige-douce",
    name: "Neige Douce",
    cssClass: "journal-paper-snow",
    cssVars: {
      "--journal-bg": "#f8fbff",
      "--journal-text": "#2c3e50",
      "--journal-accent": "#5c9dc0",
    },
  },
  {
    slug: "prairie-fleurie",
    name: "Prairie Fleurie",
    cssClass: "journal-paper-meadow",
    cssVars: {
      "--journal-bg": "#f8fff5",
      "--journal-text": "#2d3b2d",
      "--journal-accent": "#66bb6a",
    },
  },
  {
    slug: "ciel-etoile",
    name: "Ciel Étoilé",
    cssClass: "journal-paper-starry",
    cssVars: {
      "--journal-bg": "#0d1b2a",
      "--journal-text": "#e8e8e8",
      "--journal-accent": "#ffd700",
    },
  },
];

// === CADRES ===
export const FRAME_DEFINITIONS: ThemeDefinition[] = [
  {
    slug: "none",
    name: "Sans Cadre",
    cssClass: "journal-frame-none",
    cssVars: {},
  },
  {
    slug: "simple-rose",
    name: "Cadre Rose",
    cssClass: "journal-frame-rose",
    cssVars: {
      "--journal-frame-color": "#fdd5dc",
      "--journal-frame-width": "2px",
    },
  },
  {
    slug: "simple-gold",
    name: "Cadre Doré",
    cssClass: "journal-frame-gold",
    cssVars: {
      "--journal-frame-color": "#d4b06c",
      "--journal-frame-width": "2px",
    },
  },
  {
    slug: "vintage-coins",
    name: "Coins Vintage",
    cssClass: "journal-frame-vintage",
    cssVars: {
      "--journal-frame-style": "vintage",
    },
  },
  {
    slug: "art-nouveau",
    name: "Art Nouveau",
    cssClass: "journal-frame-art-nouveau",
    cssVars: {
      "--journal-frame-color": "#b38b94",
      "--journal-frame-pattern": "art-nouveau",
    },
  },
  {
    slug: "floral-border",
    name: "Bordure Florale",
    cssClass: "journal-frame-floral",
    cssVars: {
      "--journal-frame-pattern": "floral-border",
    },
  },
];

// === AMBIANCES ===
export const AMBIANCE_DEFINITIONS: ThemeDefinition[] = [
  {
    slug: "sepia-doux",
    name: "Sépia Doux",
    cssClass: "journal-ambiance-sepia",
    cssVars: {
      "--journal-filter": "sepia(0.15)",
    },
  },
  {
    slug: "lumiere-doree",
    name: "Lumière Dorée",
    cssClass: "journal-ambiance-golden",
    cssVars: {
      "--journal-filter": "contrast(1.05) saturate(1.1)",
      "--journal-warmth": "0.15",
    },
  },
  {
    slug: "brume-matinale",
    name: "Brume Matinale",
    cssClass: "journal-ambiance-mist",
    cssVars: {
      "--journal-filter": "brightness(1.02) contrast(0.95)",
    },
  },
  {
    slug: "clair-de-lune",
    name: "Clair de Lune",
    cssClass: "journal-ambiance-moonlight",
    cssVars: {
      "--journal-filter": "saturate(0.9) hue-rotate(10deg)",
    },
  },
  {
    slug: "voie-lactee",
    name: "Voie Lactée",
    cssClass: "journal-ambiance-milkyway",
    cssVars: {
      "--journal-filter": "saturate(0.8) contrast(1.1)",
    },
  },
];

// === HELPERS ===

/**
 * Récupère la définition d'un thème par son slug
 */
export function getThemeDefinition(slug: string): ThemeDefinition | undefined {
  return [...BASE_THEMES, ...PREMIUM_PAPERS].find(t => t.slug === slug);
}

/**
 * Récupère la définition d'un cadre par son slug
 */
export function getFrameDefinition(slug: string): ThemeDefinition | undefined {
  return FRAME_DEFINITIONS.find(f => f.slug === slug);
}

/**
 * Récupère la définition d'une ambiance par son slug
 */
export function getAmbianceDefinition(slug: string): ThemeDefinition | undefined {
  return AMBIANCE_DEFINITIONS.find(a => a.slug === slug);
}

/**
 * Génère les classes CSS à partir des items actifs
 */
export function getActiveThemeClasses(
  themeSlug?: string,
  paperSlug?: string,
  frameSlug?: string,
  ambianceSlug?: string
): string {
  const classes: string[] = [];
  
  if (themeSlug) {
    const theme = getThemeDefinition(themeSlug);
    if (theme) classes.push(theme.cssClass);
  }
  
  if (paperSlug) {
    const paper = getThemeDefinition(paperSlug);
    if (paper) classes.push(paper.cssClass);
  }
  
  if (frameSlug) {
    const frame = getFrameDefinition(frameSlug);
    if (frame) classes.push(frame.cssClass);
  }
  
  if (ambianceSlug) {
    const ambiance = getAmbianceDefinition(ambianceSlug);
    if (ambiance) classes.push(ambiance.cssClass);
  }
  
  return classes.join(" ");
}

/**
 * Génère les variables CSS inline à partir des métadonnées d'un item
 */
export function getItemCSSVariables(metadata: AtelierItemMetadata): Record<string, string> {
  const vars: Record<string, string> = {};
  
  if (metadata.background) {
    vars["--journal-bg"] = metadata.background;
  }
  if (metadata.textColor) {
    vars["--journal-text"] = metadata.textColor;
  }
  if (metadata.borderColor) {
    vars["--journal-frame-color"] = metadata.borderColor;
  }
  if (metadata.borderWidth) {
    vars["--journal-frame-width"] = `${metadata.borderWidth}px`;
  }
  if (metadata.filter) {
    vars["--journal-filter"] = metadata.filter;
  }
  if (metadata.opacity !== undefined) {
    vars["--journal-texture-opacity"] = String(metadata.opacity);
  }
  
  return vars;
}

/**
 * Convertit un objet de variables CSS en style inline
 */
export function cssVarsToStyle(vars: Record<string, string>): React.CSSProperties {
  const style: Record<string, string> = {};
  for (const [key, value] of Object.entries(vars)) {
    style[key] = value;
  }
  return style as React.CSSProperties;
}


