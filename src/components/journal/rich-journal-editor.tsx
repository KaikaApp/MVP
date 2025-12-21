"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  List,
  ListOrdered,
  Link as LinkIcon,
  Music,
  Palette,
  Quote,
  Settings2,
  Video,
  Bookmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  extractHeadingsFromHtml,
  extractPlainTextFromHtml,
  sanitizeJournalHtml,
  youtubeEmbedUrl,
  type JournalHeading,
} from "@/lib/journal/richText";
import type { JournalEditorMeta, JournalEditorValue, JournalTemplate } from "@/lib/journal/types";
import { createAmbienceEngine, stopAmbienceEngine, type AmbienceEngine } from "@/lib/journal/ambience";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const DEFAULT_META: JournalEditorMeta = {
  fontFamily: "sans",
  fontSize: 16,
  lineHeight: 1.7,
  textAlign: "left",
  textColor: "#3d3028",
  highlightColor: "#ffe8db",
  themeId: "papier-cream",
  frameId: "none",
  bookmarks: [],
  ambience: { enabled: false, preset: "pluie", volume: 0.18 },
};

function mapFontSizeToExecCommand(px: number): string {
  // execCommand fontSize: 1..7 (approx)
  if (px <= 12) return "2";
  if (px <= 14) return "3";
  if (px <= 16) return "4";
  if (px <= 18) return "4";
  if (px <= 20) return "5";
  if (px <= 24) return "6";
  return "7";
}

/**
 * Génère la classe CSS du thème de l'éditeur
 * Supporte les thèmes de base et les thèmes de l'Atelier
 */
function themeClass(meta: JournalEditorMeta) {
  const themeId = meta.themeId;
  
  // Thèmes de base
  if (themeId === "minimal") return "journal-theme-minimal";
  if (themeId === "papier-rose") return "journal-theme-paper-rose";
  if (themeId === "papier-lilas") return "journal-theme-paper-lilas";
  if (themeId === "papier-cream") return "journal-theme-paper-cream";
  
  // Thèmes premium de l'Atelier (papiers)
  if (themeId === "parchemin-ancien") return "journal-paper-parchemin";
  if (themeId === "kraft-naturel") return "journal-paper-kraft";
  if (themeId === "floral-subtil") return "journal-paper-floral";
  if (themeId === "nocturne-profond") return "journal-paper-nocturne";
  if (themeId === "manuscrit-encre") return "journal-paper-manuscrit";
  if (themeId === "neige-douce") return "journal-paper-snow";
  if (themeId === "prairie-fleurie") return "journal-paper-meadow";
  if (themeId === "ciel-etoile") return "journal-paper-starry";
  
  // Par défaut
  return "journal-theme-paper-cream";
}

/**
 * Génère la classe CSS du cadre de l'éditeur
 * Supporte les cadres de base et les cadres de l'Atelier
 */
function frameClass(meta: JournalEditorMeta) {
  const frameId = meta.frameId;
  
  // Cadres de base
  if (frameId === "gold" || frameId === "simple-gold") return "journal-frame-gold";
  if (frameId === "rose" || frameId === "simple-rose") return "journal-frame-rose";
  if (frameId === "none") return "journal-frame-none";
  
  // Cadres premium de l'Atelier
  if (frameId === "vintage-coins") return "journal-frame-vintage";
  if (frameId === "art-nouveau") return "journal-frame-art-nouveau";
  if (frameId === "floral-border") return "journal-frame-floral";
  
  // Par défaut
  return "journal-frame-none";
}

/**
 * Génère la classe CSS de l'ambiance visuelle
 */
function ambianceClass(meta: JournalEditorMeta) {
  const ambianceId = (meta as any).ambianceId;
  if (!ambianceId) return "";
  
  if (ambianceId === "sepia-doux") return "journal-ambiance-sepia";
  if (ambianceId === "lumiere-doree") return "journal-ambiance-golden";
  if (ambianceId === "brume-matinale") return "journal-ambiance-mist";
  if (ambianceId === "clair-de-lune") return "journal-ambiance-moonlight";
  if (ambianceId === "voie-lactee") return "journal-ambiance-milkyway";
  
  return "";
}

export function RichJournalEditor({
  initialHtml,
  initialMeta,
  templates = [],
  placeholder = "Écris ici…",
  onChange,
}: {
  initialHtml?: string;
  initialMeta?: Partial<JournalEditorMeta>;
  templates?: JournalTemplate[];
  placeholder?: string;
  onChange?: (value: JournalEditorValue) => void;
}) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const lastEmittedRef = useRef<string>("");
  const [isFocused, setIsFocused] = useState(false);
  const [isEmpty, setIsEmpty] = useState(true);
  const [meta, setMeta] = useState<JournalEditorMeta>({ ...DEFAULT_META, ...initialMeta });
  const [headings, setHeadings] = useState<JournalHeading[]>([]);
  const ambienceEngineRef = useRef<AmbienceEngine | null>(null);
  const [ambiencePlaying, setAmbiencePlaying] = useState(false);
  const [activeFormats, setActiveFormats] = useState(() => ({
    bold: false,
    italic: false,
    underline: false,
    quote: false,
    ul: false,
    ol: false,
    h1: false,
    h2: false,
    h3: false,
    alignLeft: true,
    alignCenter: false,
    alignRight: false,
    link: false,
  }));
  const rafRef = useRef<number | null>(null);

  const selectionIsInsideEditor = () => {
    const root = editorRef.current;
    if (!root) return false;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return false;
    const node = sel.anchorNode;
    if (!node) return false;
    const element = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
    if (!element) return false;
    return root.contains(element);
  };

  const getSelectionElement = (): HTMLElement | null => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    const node = sel.anchorNode;
    if (!node) return null;
    return (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement) as HTMLElement | null;
  };

  const normalizeFormatBlock = (value: string) => {
    const v = (value || "").toUpperCase().trim();
    // Certains navigateurs renvoient "<H1>" etc.
    return v.replace(/[<>]/g, "");
  };

  const scheduleActiveRefresh = () => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      if (!editorRef.current) return;
      if (!selectionIsInsideEditor()) return;

      // queryCommandState est legacy mais c’est la façon la + simple ici
      // Legacy API (queryCommandState/queryCommandValue) — toujours supportée par les navigateurs
      const bold = document.queryCommandState("bold");
      const italic = document.queryCommandState("italic");
      const underline = document.queryCommandState("underline");
      const ul = document.queryCommandState("insertUnorderedList");
      const ol = document.queryCommandState("insertOrderedList");
      const alignLeft = document.queryCommandState("justifyLeft");
      const alignCenter = document.queryCommandState("justifyCenter");
      const alignRight = document.queryCommandState("justifyRight");
      const formatBlockRaw = document.queryCommandValue("formatBlock") as string;
      const formatBlock = normalizeFormatBlock(formatBlockRaw);

      const el = getSelectionElement();
      const isInLink = !!el?.closest?.("a[href]");

      setActiveFormats({
        bold: !!bold,
        italic: !!italic,
        underline: !!underline,
        ul: !!ul,
        ol: !!ol,
        quote: formatBlock === "BLOCKQUOTE" || !!el?.closest?.("blockquote"),
        h1: formatBlock === "H1" || !!el?.closest?.("h1"),
        h2: formatBlock === "H2" || !!el?.closest?.("h2"),
        h3: formatBlock === "H3" || !!el?.closest?.("h3"),
        alignLeft: !!alignLeft || (!alignCenter && !alignRight),
        alignCenter: !!alignCenter,
        alignRight: !!alignRight,
        link: isInLink,
      });
    });
  };

  const startAmbience = () => {
    const settings = meta.ambience || { enabled: false, preset: "pluie", volume: 0.18 };
    if (!settings.enabled) return;
    if (ambienceEngineRef.current) return;
    ambienceEngineRef.current = createAmbienceEngine({
      enabled: settings.enabled,
      preset: settings.preset,
      volume: settings.volume,
    });
    setAmbiencePlaying(true);
  };

  const stopAmbience = async () => {
    const engine = ambienceEngineRef.current;
    ambienceEngineRef.current = null;
    setAmbiencePlaying(false);
    await stopAmbienceEngine(engine);
  };

  useEffect(() => {
    return () => {
      void stopAmbienceEngine(ambienceEngineRef.current);
      ambienceEngineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!meta.ambience?.enabled && ambiencePlaying) {
      void stopAmbience();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.ambience?.enabled]);

  useEffect(() => {
    // Si on ajuste le preset/volume pendant la lecture, on redémarre pour appliquer
    if (!meta.ambience?.enabled) return;
    if (!ambiencePlaying) return;
    void (async () => {
      await stopAmbience();
      startAmbience();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.ambience?.preset, meta.ambience?.volume]);

  const metaStyle = useMemo(() => {
    const fontFamily = meta.fontFamily === "serif" ? "var(--font-serif-display)" : "var(--font-outfit)";
    return {
      fontFamily,
      fontSize: `${meta.fontSize}px`,
      lineHeight: String(meta.lineHeight),
      textAlign: meta.textAlign as any,
      color: meta.textColor,
    };
  }, [meta.fontFamily, meta.fontSize, meta.lineHeight, meta.textAlign, meta.textColor]);

  const emit = () => {
    const raw = editorRef.current?.innerHTML ?? "";
    const sanitized = sanitizeJournalHtml(raw);
    const text = extractPlainTextFromHtml(sanitized);
    const nextHeadings = extractHeadingsFromHtml(sanitized);
    setHeadings(nextHeadings);
    setIsEmpty(!text.trim());
    onChange?.({
      html: sanitized,
      text,
      headings: nextHeadings,
      meta,
    });
    lastEmittedRef.current = sanitized;
  };

  // Initialiser le contenu une seule fois (et lors d’un changement explicite)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const html = sanitizeJournalHtml(initialHtml || "");
    if (html && el.innerHTML !== html) {
      el.innerHTML = html;
      lastEmittedRef.current = html;
      const h = extractHeadingsFromHtml(html);
      setHeadings(h);
      setIsEmpty(!extractPlainTextFromHtml(html).trim());
      onChange?.({
        html,
        text: extractPlainTextFromHtml(html),
        headings: h,
        meta,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialHtml]);

  // Ré-émettre quand meta change (sans toucher au DOM -> pas de jump curseur)
  useEffect(() => {
    onChange?.({
      html: lastEmittedRef.current,
      text: extractPlainTextFromHtml(lastEmittedRef.current),
      headings,
      meta,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta]);

  // Debounce input: éviter parse DOM à chaque frappe
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    let t: number | undefined;
    const handler = () => {
      // Placeholder UX: mise à jour immédiate de l’état "vide" (sinon on voit le texte après le placeholder)
      const txt = (editorRef.current?.textContent || "").replace(/\u00a0/g, " ").trim();
      setIsEmpty(!txt);

      window.clearTimeout(t);
      t = window.setTimeout(() => emit(), 250);
    };
    el.addEventListener("input", handler);
    return () => {
      el.removeEventListener("input", handler);
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta]);

  // Mettre à jour l’état “boutons actifs” quand la sélection change (clavier/souris)
  useEffect(() => {
    const onSelectionChange = () => scheduleActiveRefresh();
    const onKeyUp = () => scheduleActiveRefresh();
    const onMouseUp = () => scheduleActiveRefresh();
    document.addEventListener("selectionchange", onSelectionChange);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("mouseup", onMouseUp);
    return () => {
      document.removeEventListener("selectionchange", onSelectionChange);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("mouseup", onMouseUp);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exec = (command: string, value?: string) => {
    // execCommand est legacy mais pragmatique pour V1
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    scheduleActiveRefresh();
    emit();
  };

  const insertHtml = (html: string) => {
    // execCommand est legacy mais pragmatique pour V1
    document.execCommand("insertHTML", false, html);
    editorRef.current?.focus();
    scheduleActiveRefresh();
    emit();
  };

  const promptUrl = (label: string) => {
    const url = window.prompt(label);
    return url?.trim() ? url.trim() : null;
  };

  const handleInsertImage = () => {
    const url = promptUrl("URL de l’image (https://...)");
    if (!url) return;
    insertHtml(`<img src="${url}" alt="Image" />`);
  };

  const handleInsertVideo = () => {
    const url = promptUrl("URL de la vidéo (YouTube recommandé)");
    if (!url) return;
    const embed = youtubeEmbedUrl(url);
    if (!embed) {
      window.alert("Vidéo non supportée (pour l’instant : YouTube uniquement).");
      return;
    }
    insertHtml(
      `<div class="journal-embed"><iframe src="${embed}" title="YouTube video" frameborder="0" allowfullscreen></iframe></div>`
    );
  };

  const handleInsertAudio = () => {
    const url = promptUrl("URL de l’audio (https://... .mp3/.m4a/.ogg)");
    if (!url) return;
    insertHtml(`<audio controls src="${url}"></audio>`);
  };

  const handleInsertLink = () => {
    const url = promptUrl("URL du lien (https://...)");
    if (!url) return;
    exec("createLink", url);
  };

  const applyTemplate = (tpl: JournalTemplate) => {
    const ok = window.confirm(
      "Appliquer ce modèle va remplacer le contenu actuel. Continuer ?"
    );
    if (!ok) return;
    const html = sanitizeJournalHtml(tpl.html);
    if (editorRef.current) editorRef.current.innerHTML = html;
    lastEmittedRef.current = html;
    emit();
  };

  const toggleBookmark = (headingId: string) => {
    setMeta((prev) => {
      const set = new Set(prev.bookmarks);
      if (set.has(headingId)) set.delete(headingId);
      else set.add(headingId);
      return { ...prev, bookmarks: Array.from(set) };
    });
  };

  const scrollToHeading = (headingId: string) => {
    const root = editorRef.current;
    if (!root) return;
    const el = root.querySelector<HTMLElement>(`#${CSS.escape(headingId)}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.focus?.();
  };

  const toolbarButton = (
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
    active?: boolean
  ) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      onMouseDown={(e) => e.preventDefault()} // éviter blur sélection
      onClick={onClick}
      className={cn(
        "h-9 w-9 inline-flex items-center justify-center rounded-xl border text-kaika-slate-600 transition-all",
        "bg-white/80 hover:bg-white hover:text-kaika-slate-800 hover:border-kaika-lavender-200",
        active ? "border-kaika-lavender-300 text-kaika-lavender-700 shadow-soft" : "border-kaika-slate-200"
      )}
    >
      {icon}
    </button>
  );

  const editorShellClasses = cn(
    "journal-shell",
    themeClass(meta),
    frameClass(meta),
    ambianceClass(meta)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
      <div className={editorShellClasses}>
        {/* Toolbar */}
        <div className="journal-toolbar">
          <div className="flex flex-wrap items-center gap-2">
            {toolbarButton("Gras", <Bold className="w-4 h-4" />, () => exec("bold"), activeFormats.bold)}
            {toolbarButton(
              "Italique",
              <em className="not-italic"><span className="font-semibold italic">I</span></em>,
              () => exec("italic"),
              activeFormats.italic
            )}
            {toolbarButton("Souligné", <u className="text-sm font-semibold">U</u>, () => exec("underline"), activeFormats.underline)}
            {toolbarButton("Citation", <Quote className="w-4 h-4" />, () => exec("formatBlock", "blockquote"), activeFormats.quote)}
            {toolbarButton("Liste", <List className="w-4 h-4" />, () => exec("insertUnorderedList"), activeFormats.ul)}
            {toolbarButton("Liste numérotée", <ListOrdered className="w-4 h-4" />, () => exec("insertOrderedList"), activeFormats.ol)}
            {toolbarButton("H1", <Heading1 className="w-4 h-4" />, () => exec("formatBlock", "h1"), activeFormats.h1)}
            {toolbarButton("H2", <Heading2 className="w-4 h-4" />, () => exec("formatBlock", "h2"), activeFormats.h2)}
            {toolbarButton("H3", <Heading3 className="w-4 h-4" />, () => exec("formatBlock", "h3"), activeFormats.h3)}
            {toolbarButton("Aligner à gauche", <AlignLeft className="w-4 h-4" />, () => exec("justifyLeft"), activeFormats.alignLeft)}
            {toolbarButton("Centrer", <AlignCenter className="w-4 h-4" />, () => exec("justifyCenter"), activeFormats.alignCenter)}
            {toolbarButton("Aligner à droite", <AlignRight className="w-4 h-4" />, () => exec("justifyRight"), activeFormats.alignRight)}
            {toolbarButton("Lien", <LinkIcon className="w-4 h-4" />, handleInsertLink, activeFormats.link)}
            {toolbarButton("Image", <ImageIcon className="w-4 h-4" />, handleInsertImage)}
            {toolbarButton("Vidéo", <Video className="w-4 h-4" />, handleInsertVideo)}
            {toolbarButton("Audio", <Music className="w-4 h-4" />, handleInsertAudio)}
            {toolbarButton("Effacer le format", <Eraser className="w-4 h-4" />, () => exec("removeFormat"))}
          </div>

          <div className="flex items-center gap-2">
            {templates.length > 0 && (
              <Dialog>
                <DialogTrigger asChild>
                  <Button type="button" variant="outline" size="sm" className="gap-2">
                    <Palette className="w-4 h-4" />
                    Modèles
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Modèles & prompts</DialogTitle>
                    <DialogDescription>
                      Choisis un modèle prêt à l’emploi (remplace le contenu actuel).
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-2">
                    {templates.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyTemplate(tpl)}
                        className="text-left px-4 py-3 rounded-xl border border-kaika-slate-200 hover:border-kaika-lavender-200 hover:bg-kaika-lavender-50 transition-all"
                      >
                        <div className="font-medium text-kaika-slate-800">{tpl.label}</div>
                        <div className="text-xs text-kaika-slate-500 mt-1">Appliquer</div>
                      </button>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            )}

            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="outline" size="sm" className="gap-2">
                  <Settings2 className="w-4 h-4" />
                  Style
                </Button>
              </DialogTrigger>
              <DialogContent
                className={cn(
                  "fixed right-0 top-0 left-auto bottom-0 translate-x-0 translate-y-0",
                  "h-[100dvh] w-[92vw] max-w-sm rounded-none sm:rounded-l-2xl",
                  "flex flex-col overflow-hidden",
                  "data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right"
                )}
              >
                <DialogHeader>
                  <DialogTitle>Tiroir d’édition</DialogTitle>
                  <DialogDescription>
                    Police, taille, couleurs, interligne, alignement, thème…
                  </DialogDescription>
                </DialogHeader>

                <div className="journal-drawer-scroll flex-1 min-h-0 overflow-y-auto pr-1 space-y-5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMeta((p) => ({ ...p, fontFamily: "sans" }))}
                      className={cn(
                        "px-4 py-3 rounded-xl border text-sm transition-all",
                        meta.fontFamily === "sans"
                          ? "border-kaika-lavender-300 bg-kaika-lavender-50"
                          : "border-kaika-slate-200 hover:border-kaika-lavender-200"
                      )}
                    >
                      Sans
                    </button>
                    <button
                      type="button"
                      onClick={() => setMeta((p) => ({ ...p, fontFamily: "serif" }))}
                      className={cn(
                        "px-4 py-3 rounded-xl border text-sm transition-all font-display",
                        meta.fontFamily === "serif"
                          ? "border-kaika-lavender-300 bg-kaika-lavender-50"
                          : "border-kaika-slate-200 hover:border-kaika-lavender-200"
                      )}
                    >
                      Serif
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-kaika-slate-700">Taille</div>
                    <input
                      type="range"
                      min={14}
                      max={22}
                      value={meta.fontSize}
                      onChange={(e) => {
                        const px = Number(e.target.value);
                        setMeta((p) => ({ ...p, fontSize: px }));
                        exec("fontSize", mapFontSizeToExecCommand(px));
                      }}
                    />
                    <div className="text-xs text-kaika-slate-500">{meta.fontSize}px</div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-kaika-slate-700">Interligne</div>
                    <input
                      type="range"
                      min={1.3}
                      max={2.1}
                      step={0.05}
                      value={meta.lineHeight}
                      onChange={(e) => setMeta((p) => ({ ...p, lineHeight: Number(e.target.value) }))}
                    />
                    <div className="text-xs text-kaika-slate-500">{meta.lineHeight.toFixed(2)}</div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-kaika-slate-700">Couleur du texte</div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={meta.textColor}
                        onChange={(e) => {
                          const c = e.target.value;
                          setMeta((p) => ({ ...p, textColor: c }));
                          exec("foreColor", c);
                        }}
                        className="h-10 w-12 rounded-lg border border-kaika-slate-200 bg-white"
                      />
                      <div className="text-xs text-kaika-slate-500">{meta.textColor}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-kaika-slate-700">Surlignage</div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={meta.highlightColor}
                        onChange={(e) => {
                          const c = e.target.value;
                          setMeta((p) => ({ ...p, highlightColor: c }));
                          exec("hiliteColor", c);
                        }}
                        className="h-10 w-12 rounded-lg border border-kaika-slate-200 bg-white"
                      />
                      <div className="text-xs text-kaika-slate-500">{meta.highlightColor}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-kaika-slate-700">Thème</div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "papier-cream", label: "Crème" },
                        { id: "papier-rose", label: "Rose" },
                        { id: "papier-lilas", label: "Lilas" },
                        { id: "minimal", label: "Minimal" },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setMeta((p) => ({ ...p, themeId: t.id as any }))}
                          className={cn(
                            "px-4 py-3 rounded-xl border text-sm transition-all",
                            meta.themeId === t.id
                              ? "border-kaika-lavender-300 bg-kaika-lavender-50"
                              : "border-kaika-slate-200 hover:border-kaika-lavender-200"
                          )}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-kaika-slate-700">Cadre</div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "none", label: "Aucun" },
                        { id: "rose", label: "Rose" },
                        { id: "gold", label: "Doré" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setMeta((p) => ({ ...p, frameId: f.id as any }))}
                          className={cn(
                            "px-3 py-3 rounded-xl border text-sm transition-all",
                            meta.frameId === f.id
                              ? "border-kaika-lavender-300 bg-kaika-lavender-50"
                              : "border-kaika-slate-200 hover:border-kaika-lavender-200"
                          )}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-kaika-slate-700">Stickers</div>
                    <div className="grid grid-cols-6 gap-2">
                      {["🌸", "✨", "🫶", "☕️", "🌙", "🌿", "📌", "💛", "🕯️", "🎀", "🧠", "📝"].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => insertHtml(`<span class="journal-sticker">${s}</span>`)}
                          className="h-10 w-10 rounded-xl border border-kaika-slate-200 hover:border-kaika-lavender-200 hover:bg-kaika-lavender-50 transition-all text-lg mood-emoji"
                          title="Insérer un sticker"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <div className="text-xs text-kaika-slate-500">
                      Astuce : tu peux t’en servir comme “marque-page” visuel dans le texte.
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-kaika-slate-700">Ambiance sonore douce</div>
                        <div className="text-xs text-kaika-slate-500">Optionnelle, activable pour cette note</div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setMeta((p) => ({
                            ...p,
                            ambience: {
                              enabled: !p.ambience?.enabled,
                              preset: p.ambience?.preset || "pluie",
                              volume: p.ambience?.volume ?? 0.18,
                            },
                          }))
                        }
                        className={cn(
                          "h-9 px-4 rounded-xl border text-sm transition-all",
                          meta.ambience?.enabled
                            ? "border-kaika-lavender-300 bg-kaika-lavender-50 text-kaika-lavender-700"
                            : "border-kaika-slate-200 hover:border-kaika-lavender-200 text-kaika-slate-600"
                        )}
                      >
                        {meta.ambience?.enabled ? "Activée" : "Désactivée"}
                      </button>
                    </div>

                    {meta.ambience?.enabled && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: "pluie", label: "Pluie" },
                            { id: "ocean", label: "Océan" },
                            { id: "vent", label: "Vent" },
                          ].map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() =>
                                setMeta((prev) => ({
                                  ...prev,
                                  ambience: {
                                    enabled: true,
                                    preset: p.id as any,
                                    volume: prev.ambience?.volume ?? 0.18,
                                  },
                                }))
                              }
                              className={cn(
                                "px-3 py-3 rounded-xl border text-sm transition-all",
                                meta.ambience?.preset === p.id
                                  ? "border-kaika-lavender-300 bg-kaika-lavender-50"
                                  : "border-kaika-slate-200 hover:border-kaika-lavender-200"
                              )}
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>

                        <div className="space-y-1">
                          <div className="text-sm font-medium text-kaika-slate-700">Volume</div>
                          <input
                            type="range"
                            min={0}
                            max={0.5}
                            step={0.02}
                            value={meta.ambience?.volume ?? 0.18}
                            onChange={(e) =>
                              setMeta((prev) => ({
                                ...prev,
                                ambience: {
                                  enabled: true,
                                  preset: prev.ambience?.preset || "pluie",
                                  volume: Number(e.target.value),
                                },
                              }))
                            }
                          />
                          <div className="text-xs text-kaika-slate-500">
                            {(meta.ambience?.volume ?? 0.18).toFixed(2)}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (ambiencePlaying) void stopAmbience();
                              else startAmbience();
                            }}
                            className="gap-2"
                          >
                            <Music className="w-4 h-4" />
                            {ambiencePlaying ? "Stop" : "Tester"}
                          </Button>
                          <div className="text-xs text-kaika-slate-500">
                            Nécessite une interaction (bouton) pour démarrer.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-kaika-slate-500">
                    Astuce : sur mobile, tu as aussi une barre d’édition collée en bas pendant que tu écris.
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Editor */}
        <div className="journal-editor-wrap">
          <div
            ref={editorRef}
            className={cn("journal-editor", isEmpty && "is-empty")}
            contentEditable
            suppressContentEditableWarning
            style={metaStyle as any}
            data-placeholder={placeholder}
            onFocus={() => {
              setIsFocused(true);
              scheduleActiveRefresh();
              const txt = (editorRef.current?.textContent || "").replace(/\u00a0/g, " ").trim();
              setIsEmpty(!txt);
            }}
            onBlur={() => {
              setIsFocused(false);
              const txt = (editorRef.current?.textContent || "").replace(/\u00a0/g, " ").trim();
              setIsEmpty(!txt);
            }}
          />
        </div>

        {/* Mobile smart bar */}
        <div className={cn("journal-smartbar", isFocused ? "is-visible" : "")}>
          <div className="flex items-center gap-2 overflow-x-auto">
            {toolbarButton("Gras", <Bold className="w-4 h-4" />, () => exec("bold"), activeFormats.bold)}
            {toolbarButton("Italique", <span className="font-semibold italic">I</span>, () => exec("italic"), activeFormats.italic)}
            {toolbarButton("Liste", <List className="w-4 h-4" />, () => exec("insertUnorderedList"), activeFormats.ul)}
            {toolbarButton("Citation", <Quote className="w-4 h-4" />, () => exec("formatBlock", "blockquote"), activeFormats.quote)}
            {toolbarButton("H2", <Heading2 className="w-4 h-4" />, () => exec("formatBlock", "h2"), activeFormats.h2)}
            {toolbarButton("Image", <ImageIcon className="w-4 h-4" />, handleInsertImage)}
          </div>
        </div>
      </div>

      {/* Sommaire / marque-pages */}
      <aside className="hidden lg:block">
        <div className="sticky top-6">
          <div className="bg-white/80 border border-kaika-slate-200 rounded-2xl p-4 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="font-medium text-kaika-slate-800">Sommaire</div>
              <div className="text-xs text-kaika-slate-400">{headings.length}</div>
            </div>

            {headings.length === 0 ? (
              <div className="text-sm text-kaika-slate-500">
                Ajoute des titres (H1/H2/H3) pour créer des chapitres.
              </div>
            ) : (
              <div className="space-y-1">
                {headings.map((h) => {
                  const isBookmarked = meta.bookmarks.includes(h.id);
                  return (
                    <div
                      key={h.id}
                      className={cn(
                        "flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-kaika-lavender-50 transition-all"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => scrollToHeading(h.id)}
                        className={cn(
                          "flex-1 text-left text-sm text-kaika-slate-700",
                          h.level === 2 && "pl-3",
                          h.level === 3 && "pl-6"
                        )}
                      >
                        {h.text}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(h.id)}
                        title={isBookmarked ? "Retirer des marque-pages" : "Ajouter aux marque-pages"}
                        className={cn(
                          "h-8 w-8 rounded-xl border inline-flex items-center justify-center transition-all",
                          isBookmarked
                            ? "border-kaika-lavender-300 bg-kaika-lavender-50 text-kaika-lavender-700"
                            : "border-kaika-slate-200 text-kaika-slate-500 hover:border-kaika-lavender-200"
                        )}
                      >
                        {isBookmarked ? <Bookmark className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}


