/**
 * Mise en forme partagée : `notes.content_rich` (v1).
 *
 *   {"v":1,"format":"html","html":"…","plain":"…","meta":{…}}
 *
 * - `content` (texte brut) fait foi ; on écrit toujours `plain === content`.
 * - À la lecture, `html` n'est utilisé que si `plain === content` : sinon le
 *   texte a été modifié ailleurs (mobile) et la mise en forme est périmée.
 * - `meta` porte la présentation. Clés du contrat : `paperThemeId`,
 *   `fontFamily`, `fontSize`, `lineHeight`, `textAlign`, `textColor`, `frame`,
 *   `ambianceId`, `legacyMood`. Les clés propres au web (surlignage, signets,
 *   ambiance sonore de l'éditeur…) sont conservées à côté ; un client qui ne
 *   les connaît pas les ignore.
 */
import type { CSSProperties } from "react";
import { sanitizeJournalHtml } from "@/lib/journal/richText";
import { textToMinimalHtml } from "@/lib/journal/codec";
import type { JournalEditorMeta } from "@/lib/journal/types";
import type { ContentRichV1, Note } from "@/lib/notes/model";
import { canonicalPaperId, effectivePaper } from "@/lib/atelier/catalog";

export const DEFAULT_EDITOR_META: JournalEditorMeta = {
  fontFamily: "sans",
  fontSize: 16,
  lineHeight: 1.7,
  textAlign: "left",
  textColor: "#3d3028",
  highlightColor: "#ffe8db",
  // Pas de papier propre : la note suit le papier de l'Atelier.
  frameId: "none",
  bookmarks: [],
  ambience: { enabled: false, preset: "rain", volume: 0.5 },
};

const BLOCK_TAGS = new Set(["p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "li", "ul", "ol", "hr", "section", "article"]);

/**
 * Texte brut d'un HTML d'éditeur, en gardant les retours à la ligne des
 * blocs (paragraphes, titres, listes). `textContent` les écrasait, si bien que
 * le mobile aurait reçu un seul paragraphe.
 */
export function htmlToPlain(html: string): string {
  if (!html?.trim()) return "";

  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    // Même logique que `private.html_to_plain` côté SQL.
    return html
      .replace(/<\s*(br|\/p|\/div|\/h[1-6]|\/li|\/blockquote)\s*\/?\s*>/gi, "\n")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, "&")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  const doc = new DOMParser().parseFromString(html, "text/html");
  let out = "";

  const ensureBreak = () => {
    if (out && !out.endsWith("\n")) out += "\n";
  };

  const walk = (node: Node, listContext: { ordered: boolean; index: number } | null) => {
    if (node.nodeType === Node.TEXT_NODE) {
      out += (node.textContent || "").replace(/ /g, " ").replace(/[ \t\r\n]+/g, " ");
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === "br") {
      out += "\n";
      return;
    }
    if (tag === "script" || tag === "style") return;

    const isBlock = BLOCK_TAGS.has(tag);
    if (isBlock) ensureBreak();

    let ctx = listContext;
    if (tag === "ul" || tag === "ol") ctx = { ordered: tag === "ol", index: 0 };
    if (tag === "li" && ctx) {
      ctx.index += 1;
      out += ctx.ordered ? `${ctx.index}. ` : "• ";
    }

    el.childNodes.forEach((child) => walk(child, ctx));

    if (isBlock) {
      // Les paragraphes et titres sont séparés par une ligne vide, les
      // éléments de liste par un simple retour.
      if (tag === "li") ensureBreak();
      else if (tag !== "ul" && tag !== "ol") {
        ensureBreak();
        out += "\n";
      } else {
        ensureBreak();
      }
    }
  };

  doc.body.childNodes.forEach((child) => walk(child, null));

  return out
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, "").replace(/^[ \t]+/g, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Méta de l'éditeur web → méta du contrat (clés communes + extras web). */
export function editorMetaToRichMeta(
  meta: JournalEditorMeta,
  previous?: Record<string, unknown> | null
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  // On garde ce qu'un autre client a pu poser (legacyMood, legacyMedia…).
  if (previous) {
    for (const [k, v] of Object.entries(previous)) {
      if (k === "themeId" || k === "frameId") continue; // anciennes clés web, remplacées ci-dessous
      out[k] = v;
    }
  }
  // Le papier n'est écrit que si la note en a un à elle ; sinon elle suit
  // l'Atelier (et le mobile fait de même : `_effectivePaper`).
  const ownPaper = canonicalPaperId(meta.themeId);
  if (ownPaper) out.paperThemeId = ownPaper;
  else delete out.paperThemeId;

  // Présentation : on n'écrit que ce qui a été choisi pour cette note. Une
  // valeur par défaut du web écrite telle quelle serait prise par le mobile
  // pour un choix explicite (ex. texte brun foncé sur un papier sombre).
  // Une clé déjà présente (posée par un autre client) est conservée.
  const setPresentation = (key: string, value: unknown, fallback: unknown) => {
    const isDefault = JSON.stringify(value) === JSON.stringify(fallback);
    if (value === undefined || (isDefault && !(previous && key in previous))) delete out[key];
    else out[key] = value;
  };
  setPresentation("fontFamily", meta.fontFamily, DEFAULT_EDITOR_META.fontFamily);
  setPresentation("fontSize", meta.fontSize, DEFAULT_EDITOR_META.fontSize);
  setPresentation("lineHeight", meta.lineHeight, DEFAULT_EDITOR_META.lineHeight);
  setPresentation("textAlign", meta.textAlign, DEFAULT_EDITOR_META.textAlign);
  setPresentation("textColor", meta.textColor, DEFAULT_EDITOR_META.textColor);
  setPresentation("frame", meta.frameId, DEFAULT_EDITOR_META.frameId);
  setPresentation("highlightColor", meta.highlightColor, DEFAULT_EDITOR_META.highlightColor);
  setPresentation("bookmarks", meta.bookmarks ?? [], DEFAULT_EDITOR_META.bookmarks);
  setPresentation("ambience", meta.ambience, DEFAULT_EDITOR_META.ambience);
  if (meta.ambianceId) out.ambianceId = meta.ambianceId;
  else delete out.ambianceId;
  if (meta.templateId) out.templateId = meta.templateId;
  if (meta.activeStickerIds) out.activeStickerIds = meta.activeStickerIds;
  if (meta.activeTotemId) out.activeTotemId = meta.activeTotemId;
  return out;
}

/** Méta du contrat (ou ancienne méta web reprise par la migration) → éditeur. */
export function richMetaToEditorMeta(meta: Record<string, unknown> | null | undefined): JournalEditorMeta {
  const m = meta ?? {};
  const str = (k: string) => (typeof m[k] === "string" ? (m[k] as string) : undefined);
  const num = (k: string) => (typeof m[k] === "number" ? (m[k] as number) : undefined);
  const align = str("textAlign");
  const out: JournalEditorMeta = {
    ...DEFAULT_EDITOR_META,
    fontFamily: (str("fontFamily") as JournalEditorMeta["fontFamily"]) ?? DEFAULT_EDITOR_META.fontFamily,
    fontSize: num("fontSize") ?? DEFAULT_EDITOR_META.fontSize,
    lineHeight: num("lineHeight") ?? DEFAULT_EDITOR_META.lineHeight,
    textAlign: align === "center" || align === "right" ? align : "left",
    textColor: str("textColor") ?? DEFAULT_EDITOR_META.textColor,
    highlightColor: str("highlightColor") ?? DEFAULT_EDITOR_META.highlightColor,
    themeId: canonicalPaperId(str("paperThemeId") ?? str("themeId")),
    frameId: str("frame") ?? str("frameId") ?? DEFAULT_EDITOR_META.frameId,
    bookmarks: Array.isArray(m.bookmarks) ? (m.bookmarks as unknown[]).map(String) : [],
  };
  const amb = m.ambience as JournalEditorMeta["ambience"] | undefined;
  if (amb && typeof amb === "object" && typeof amb.enabled === "boolean") out.ambience = amb;
  if (str("ambianceId")) out.ambianceId = str("ambianceId");
  if (str("templateId")) out.templateId = str("templateId");
  if (Array.isArray(m.activeStickerIds)) out.activeStickerIds = (m.activeStickerIds as unknown[]).map(String);
  if (str("activeTotemId")) out.activeTotemId = str("activeTotemId");
  return out;
}

/**
 * Construit le couple `content` / `content_rich` à écrire à partir de la
 * sortie de l'éditeur riche. `plain` vaut exactement `content`.
 */
export function buildRichWrite(input: {
  html: string;
  meta: JournalEditorMeta;
  previousMeta?: Record<string, unknown> | null;
}): { content: string; content_rich: ContentRichV1 | null } {
  const html = sanitizeJournalHtml(input.html || "");
  const plain = htmlToPlain(html);
  if (!html && !plain) {
    return {
      content: "",
      content_rich: { v: 1, format: "plain", plain: "", meta: editorMetaToRichMeta(input.meta, input.previousMeta) },
    };
  }
  return {
    content: plain,
    content_rich: {
      v: 1,
      format: "html",
      html,
      plain,
      meta: editorMetaToRichMeta(input.meta, input.previousMeta),
    },
  };
}

/** Écriture de texte brut (Story, imports) avec une méta facultative. */
export function buildPlainWrite(
  content: string,
  meta?: Record<string, unknown> | null
): { content: string; content_rich: ContentRichV1 | null } {
  if (!meta || Object.keys(meta).length === 0) return { content, content_rich: null };
  return { content, content_rich: { v: 1, format: "plain", plain: content, meta } };
}

export interface ResolvedRichContent {
  /** HTML à afficher / éditer (toujours renseigné, au pire depuis `content`). */
  html: string;
  /** Présentation (papier, police…) à appliquer. */
  meta: JournalEditorMeta;
  /** Méta brute stockée, à reporter lors de la prochaine écriture. */
  rawMeta: Record<string, unknown> | null;
  /** La mise en forme stockée ne correspond plus au texte (modifié ailleurs). */
  stale: boolean;
}

/** Applique la règle du contrat : `html` seulement si `plain === content`. */
export function resolveRichContent(note: Pick<Note, "content" | "contentRich">): ResolvedRichContent {
  const rich = note.contentRich ?? null;
  const content = note.content ?? "";
  const rawMeta = rich?.meta ?? null;
  const meta = richMetaToEditorMeta(rawMeta);
  if (rich && rich.format === "html" && typeof rich.html === "string" && rich.plain === content) {
    return { html: sanitizeJournalHtml(rich.html), meta, rawMeta, stale: false };
  }
  return {
    html: textToMinimalHtml(content),
    meta,
    rawMeta,
    stale: !!rich && rich.format === "html" && rich.plain !== content,
  };
}

/**
 * Classes CSS du papier, du cadre et de l'ambiance visuelle (mêmes que
 * l'éditeur). Le papier est celui de la note, sinon celui de l'Atelier
 * (`atelierPaper`), sinon « Crème » ; un id inconnu suit l'Atelier.
 */
export function paperClasses(
  meta: Pick<JournalEditorMeta, "themeId" | "frameId" | "ambianceId">,
  atelierPaper?: string | null
): string {
  const theme = effectivePaper(meta.themeId, atelierPaper).className;
  const frame = (() => {
    switch (meta.frameId) {
      case "gold":
      case "simple-gold":
        return "journal-frame-gold";
      case "rose":
      case "simple-rose":
        return "journal-frame-rose";
      case "vintage-coins":
        return "journal-frame-vintage";
      case "art-nouveau":
        return "journal-frame-art-nouveau";
      case "floral-border":
        return "journal-frame-floral";
      default:
        return "journal-frame-none";
    }
  })();
  const ambiance = (() => {
    switch (meta.ambianceId) {
      case "sepia-doux":
        return "journal-ambiance-sepia";
      case "lumiere-doree":
        return "journal-ambiance-golden";
      case "brume-matinale":
        return "journal-ambiance-mist";
      case "clair-de-lune":
        return "journal-ambiance-moonlight";
      case "voie-lactee":
        return "journal-ambiance-milkyway";
      default:
        return "";
    }
  })();
  return ["journal-shell", theme, frame, ambiance].filter(Boolean).join(" ");
}

/** Style de texte (police, taille…) tiré de la méta, pour la lecture. */
export function metaTextStyle(meta: JournalEditorMeta, atelierPaper?: string | null): CSSProperties {
  const fonts: Record<string, string> = {
    sans: "var(--font-outfit), system-ui, sans-serif",
    serif: "var(--font-serif-display), Georgia, serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
    cursive: "'Comic Sans MS', cursive",
    georgia: "Georgia, 'Times New Roman', serif",
    arial: "Arial, Helvetica, sans-serif",
    verdana: "Verdana, Geneva, sans-serif",
    trebuchet: "'Trebuchet MS', sans-serif",
  };
  return {
    fontFamily: fonts[meta.fontFamily] ?? fonts.sans,
    fontSize: `${meta.fontSize}px`,
    lineHeight: String(meta.lineHeight),
    textAlign: meta.textAlign,
    // Couleur par défaut éclaircie sur un papier sombre (lisibilité).
    color:
      effectivePaper(meta.themeId, atelierPaper).isDark && meta.textColor.toLowerCase() === DEFAULT_EDITOR_META.textColor
        ? "#efe7e2"
        : meta.textColor,
  };
}
