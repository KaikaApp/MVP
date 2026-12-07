/**
 * Catalogue de l'Atelier, aligné sur le mobile :
 *   - Kaika/lib/features/atelier/data/paper_theme.dart   (9 papiers, 3 gratuits)
 *   - Kaika/lib/features/atelier/data/atelier_pack.dart  (3 packs)
 *   - Kaika/lib/features/atelier/data/sticker_catalog.dart (8 stickers)
 *
 * Le mobile n'a pas d'inventaire : les éléments gratuits sont disponibles
 * pour tous, les éléments premium exigent Kaika+ (`user_entitlements`).
 *
 * ── Correspondance des papiers (web ⇄ mobile) ─────────────────────────────
 *
 *   Le papier choisi dans l'Atelier est enregistré dans `user_settings`, clé
 *   `atelier_paper_theme` (id mobile). Il s'applique à toute note qui n'a pas
 *   son propre `content_rich.meta.paperThemeId`.
 *
 *   Ids communs (on écrit TOUJOURS l'id mobile) :
 *     creme        ⇐ ancien web « papier-cream »  (relu comme « suit l'Atelier »)
 *     rose_poudre  ⇐ ancien web « papier-rose »
 *     lavande      ⇐ ancien web « papier-lilas »
 *     nuit, brume, mousse, ambre, encre, minuit : ajoutés au web, mêmes ids.
 *
 *   Papiers propres au web (conservés, ids inchangés) : minimal,
 *   parchemin-ancien, kraft-naturel, floral-subtil, nocturne-profond,
 *   manuscrit-encre, neige-douce, prairie-fleurie, ciel-etoile.
 *   Le mobile ne les connaît pas : `_knownPaper` renvoie null et la note y
 *   suit le papier de l'Atelier. Réciproquement, un id inconnu du web
 *   (papier mobile futur) retombe ici sur le papier de l'Atelier.
 *
 *   « papier-cream » était le papier par défaut que l'ancien éditeur web
 *   écrivait sur TOUTES les notes : il est relu comme « pas de papier propre »,
 *   sinon chaque note web ignorerait le choix fait dans l'Atelier.
 *
 * Module PUR (testé par `npm test`) : aucune dépendance d'exécution.
 */

export interface PaperTheme {
  id: string;
  label: string;
  isPremium: boolean;
  /** Couleur d'aperçu (pastille de l'Atelier). */
  swatch: string;
  /** Papier sombre : texte clair. */
  isDark: boolean;
  /** Classe CSS appliquée au cadre de l'éditeur (globals.css). */
  className: string;
  /** Existe aussi sur le mobile (même id). */
  shared: boolean;
  description?: string;
}

/** Les 9 papiers du mobile, dans l'ordre de `PaperTheme.values`. */
export const MOBILE_PAPERS: PaperTheme[] = [
  { id: "creme", label: "Crème", isPremium: false, swatch: "#FFFFFF", isDark: false, className: "journal-theme-paper-cream", shared: true },
  { id: "rose_poudre", label: "Rose poudré", isPremium: false, swatch: "#FFECF0", isDark: false, className: "journal-theme-paper-rose", shared: true },
  { id: "lavande", label: "Lavande", isPremium: false, swatch: "#F7EDFF", isDark: false, className: "journal-theme-paper-lilas", shared: true },
  { id: "nuit", label: "Nuit", isPremium: true, swatch: "#261D1F", isDark: true, className: "journal-paper-nuit", shared: true },
  { id: "brume", label: "Brume", isPremium: true, swatch: "#EFF3F6", isDark: false, className: "journal-paper-brume", shared: true },
  { id: "mousse", label: "Mousse", isPremium: true, swatch: "#EDF5EE", isDark: false, className: "journal-paper-mousse", shared: true },
  { id: "ambre", label: "Ambre", isPremium: true, swatch: "#FBF1E4", isDark: false, className: "journal-paper-ambre", shared: true },
  { id: "encre", label: "Encre", isPremium: true, swatch: "#1B2030", isDark: true, className: "journal-paper-encre", shared: true },
  { id: "minuit", label: "Minuit", isPremium: true, swatch: "#15161F", isDark: true, className: "journal-paper-minuit", shared: true },
];

/**
 * Papiers propres au web, conservés (aucune régression). Le minimal était
 * gratuit ; les autres étaient réservés à Kaika+ dans l'ancien Atelier.
 */
export const WEB_PAPERS: PaperTheme[] = [
  { id: "minimal", label: "Minimal", isPremium: false, swatch: "#FFFFFF", isDark: false, className: "journal-theme-minimal", shared: false, description: "Épuré et moderne" },
  { id: "parchemin-ancien", label: "Parchemin ancien", isPremium: true, swatch: "#EBDCC8", isDark: false, className: "journal-paper-parchemin", shared: false, description: "Papier vieilli, comme un manuscrit d'autrefois" },
  { id: "kraft-naturel", label: "Kraft naturel", isPremium: true, swatch: "#D9C3A5", isDark: false, className: "journal-paper-kraft", shared: false, description: "Papier kraft aux tons chauds" },
  { id: "floral-subtil", label: "Floral subtil", isPremium: true, swatch: "#FEF9F6", isDark: false, className: "journal-paper-floral", shared: false, description: "Délicats motifs floraux en filigrane" },
  { id: "nocturne-profond", label: "Nocturne profond", isPremium: true, swatch: "#1A1A2E", isDark: true, className: "journal-paper-nocturne", shared: false, description: "Un fond sombre pour écrire sous les étoiles" },
  { id: "manuscrit-encre", label: "Manuscrit à l'encre", isPremium: true, swatch: "#FBF7F0", isDark: false, className: "journal-paper-manuscrit", shared: false, description: "Lignes fines comme dans un carnet ancien" },
  { id: "neige-douce", label: "Neige douce", isPremium: true, swatch: "#F8FBFF", isDark: false, className: "journal-paper-snow", shared: false, description: "Un blanc cristallin de première neige" },
  { id: "prairie-fleurie", label: "Prairie fleurie", isPremium: true, swatch: "#F8FFF5", isDark: false, className: "journal-paper-meadow", shared: false, description: "Des fleurs sauvages parsemées" },
  { id: "ciel-etoile", label: "Ciel étoilé", isPremium: true, swatch: "#0D1B2A", isDark: true, className: "journal-paper-starry", shared: false, description: "Un ciel nocturne parsemé d'étoiles" },
];

export const ALL_PAPERS: PaperTheme[] = [...MOBILE_PAPERS, ...WEB_PAPERS];

export const DEFAULT_PAPER_ID = "creme";

/** Anciens ids du web → id commun. `null` = « pas de papier propre ». */
const LEGACY_PAPER_IDS: Record<string, string | null> = {
  "papier-cream": null,
  "papier-rose": "rose_poudre",
  "papier-lilas": "lavande",
};

/**
 * Papier PROPRE à une note (`meta.paperThemeId`), ou `undefined` si la note
 * suit le papier de l'Atelier (absent, ancien défaut, ou id inconnu).
 */
export function notePaperId(raw: unknown): string | undefined {
  if (typeof raw !== "string" || !raw) return undefined;
  if (raw in LEGACY_PAPER_IDS) return LEGACY_PAPER_IDS[raw] ?? undefined;
  return ALL_PAPERS.some((p) => p.id === raw) ? raw : undefined;
}

/**
 * Valeur à ÉCRIRE dans `meta.paperThemeId` pour un choix de l'éditeur :
 * ancien id web traduit, id inconnu conservé tel quel (papier d'un client
 * plus récent : on ne l'efface pas en réenregistrant), `undefined` si la
 * note suit le papier de l'Atelier.
 */
export function canonicalPaperId(raw: unknown): string | undefined {
  if (typeof raw !== "string" || !raw) return undefined;
  if (raw in LEGACY_PAPER_IDS) return LEGACY_PAPER_IDS[raw] ?? undefined;
  return raw;
}

/** Papier de l'Atelier (`atelier_paper_theme`) : id connu, sinon le défaut (`PaperTheme.fromId`). */
export function atelierPaperId(raw: unknown): string {
  if (typeof raw !== "string" || !raw) return DEFAULT_PAPER_ID;
  const mapped = raw in LEGACY_PAPER_IDS ? LEGACY_PAPER_IDS[raw] ?? DEFAULT_PAPER_ID : raw;
  return ALL_PAPERS.some((p) => p.id === mapped) ? mapped : DEFAULT_PAPER_ID;
}

export function paperById(id: string | null | undefined): PaperTheme {
  return ALL_PAPERS.find((p) => p.id === id) ?? MOBILE_PAPERS[0];
}

/** Papier affiché : celui de la note, sinon celui de l'Atelier (`_effectivePaper`). */
export function effectivePaper(noteOwn: string | null | undefined, atelier: string | null | undefined): PaperTheme {
  return paperById(notePaperId(noteOwn) ?? atelierPaperId(atelier));
}

/* ------------------------------------------------------------------ */
/* Stickers                                                            */
/* ------------------------------------------------------------------ */

export interface Sticker {
  emoji: string;
  label: string;
  isPremium: boolean;
}

/** `stickerCatalog` du mobile (un sticker = un emoji inséré dans le texte). */
export const STICKERS: Sticker[] = [
  { emoji: "✨", label: "Étincelle", isPremium: false },
  { emoji: "🌸", label: "Fleur", isPremium: false },
  { emoji: "💜", label: "Cœur", isPremium: false },
  { emoji: "🦋", label: "Papillon", isPremium: false },
  { emoji: "🌙", label: "Lune", isPremium: true },
  { emoji: "🔮", label: "Boule de cristal", isPremium: true },
  { emoji: "🌺", label: "Hibiscus", isPremium: true },
  { emoji: "🍃", label: "Feuilles", isPremium: true },
];

/* ------------------------------------------------------------------ */
/* Packs                                                               */
/* ------------------------------------------------------------------ */

export interface AtelierPack {
  id: string;
  label: string;
  description: string;
  emoji: string;
  paperIds: string[];
  /** Emojis assortis, insérables comme les autres stickers. */
  stickers: string[];
}

/** `AtelierPack.values` du mobile. */
export const ATELIER_PACKS: AtelierPack[] = [
  {
    id: "essentiel",
    label: "L'essentiel",
    description: "Les papiers d'origine, toujours disponibles",
    emoji: "📄",
    paperIds: ["creme", "rose_poudre", "lavande"],
    stickers: ["🌸", "✨", "🌿"],
  },
  {
    id: "saisons",
    label: "Saisons",
    description: "Écrire au rythme de l'année",
    emoji: "🍂",
    paperIds: ["brume", "mousse", "ambre"],
    stickers: ["🍂", "🌷", "☀️", "❄️"],
  },
  {
    id: "nuit-etoilee",
    label: "Nuit étoilée",
    description: "Pour écrire quand tout le monde dort",
    emoji: "🌙",
    paperIds: ["nuit", "encre", "minuit"],
    stickers: ["🌙", "⭐", "🌌", "🕯️"],
  },
];

/** Un pack est premium dès qu'il contient un papier premium (déduit, comme le mobile). */
export function packIsPremium(pack: AtelierPack): boolean {
  return pack.paperIds.some((id) => paperById(id).isPremium);
}

export function packForPaper(paperId: string): AtelierPack | null {
  return ATELIER_PACKS.find((p) => p.paperIds.includes(paperId)) ?? null;
}

/**
 * Stickers de l'éditeur web, sans doublon : le catalogue mobile, puis les
 * stickers des packs (premium si leur pack l'est), puis les stickers que
 * l'ancien éditeur web proposait librement et qui n'existent pas ailleurs
 * (conservés gratuits : aucune régression).
 */
const WEB_LEGACY_STICKERS: Sticker[] = [
  { emoji: "🫶", label: "Mains en cœur", isPremium: false },
  { emoji: "☕️", label: "Café", isPremium: false },
  { emoji: "📌", label: "Punaise", isPremium: false },
  { emoji: "💛", label: "Cœur jaune", isPremium: false },
  { emoji: "🎀", label: "Ruban", isPremium: false },
  { emoji: "🧠", label: "Idée", isPremium: false },
  { emoji: "📝", label: "Mémo", isPremium: false },
];

export interface StickerGroup {
  id: string;
  label: string;
  stickers: Sticker[];
}

export function editorStickerGroups(): StickerGroup[] {
  const seen = new Set<string>();
  const take = (list: Sticker[]) =>
    list.filter((s) => {
      if (seen.has(s.emoji)) return false;
      seen.add(s.emoji);
      return true;
    });
  const groups: StickerGroup[] = [{ id: "catalogue", label: "Stickers", stickers: take(STICKERS) }];
  for (const pack of ATELIER_PACKS) {
    const premium = packIsPremium(pack);
    const stickers = take(pack.stickers.map((emoji) => ({ emoji, label: pack.label, isPremium: premium })));
    if (stickers.length) groups.push({ id: pack.id, label: `${pack.emoji} ${pack.label}`, stickers });
  }
  const legacy = take(WEB_LEGACY_STICKERS);
  if (legacy.length) groups.push({ id: "web", label: "Classiques", stickers: legacy });
  return groups;
}

/** Vrai si cet emoji est réservé à Kaika+ (catalogue ou pack premium). */
export function stickerIsPremium(emoji: string): boolean {
  for (const group of editorStickerGroups()) {
    const s = group.stickers.find((x) => x.emoji === emoji);
    if (s) return s.isPremium;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Cadres et ambiances visuelles (propres au web)                      */
/* ------------------------------------------------------------------ */

export interface WebDecoration {
  id: string;
  label: string;
  isPremium: boolean;
}

/** Cadres de l'éditeur web (le mobile n'en a pas ; `meta.frame` est ignoré là-bas). */
export const FRAMES: WebDecoration[] = [
  { id: "none", label: "Aucun", isPremium: false },
  { id: "rose", label: "Rose", isPremium: false },
  { id: "gold", label: "Doré", isPremium: false },
  { id: "vintage-coins", label: "Coins vintage", isPremium: true },
  { id: "art-nouveau", label: "Art nouveau", isPremium: true },
  { id: "floral-border", label: "Bordure florale", isPremium: true },
];

/** Ambiances visuelles (`meta.ambianceId`), propres au web, réservées à Kaika+. */
export const VISUAL_AMBIANCES: WebDecoration[] = [
  { id: "sepia-doux", label: "Sépia doux", isPremium: true },
  { id: "lumiere-doree", label: "Lumière dorée", isPremium: true },
  { id: "brume-matinale", label: "Brume matinale", isPremium: true },
  { id: "clair-de-lune", label: "Clair de lune", isPremium: true },
  { id: "voie-lactee", label: "Voie lactée", isPremium: true },
];
