"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Image as ImageIcon,
  List,
  ListOrdered,
  Link as LinkIcon,
  Music,
  Quote,
  Settings2,
  Clock,
  Flame,
  PenLine,
  Target,
  ChevronDown,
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

// Options de polices façon Gmail
const FONT_OPTIONS = [
  { id: "sans", label: "Sans Serif", fontFamily: "var(--font-outfit), system-ui, sans-serif" },
  { id: "serif", label: "Serif", fontFamily: "var(--font-serif-display), Georgia, serif" },
  { id: "mono", label: "Monospace", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" },
  { id: "cursive", label: "Cursive", fontFamily: "'Comic Sans MS', cursive" },
  { id: "georgia", label: "Georgia", fontFamily: "Georgia, 'Times New Roman', serif" },
  { id: "arial", label: "Arial", fontFamily: "Arial, Helvetica, sans-serif" },
  { id: "verdana", label: "Verdana", fontFamily: "Verdana, Geneva, sans-serif" },
  { id: "trebuchet", label: "Trebuchet", fontFamily: "'Trebuchet MS', sans-serif" },
] as const;

// Options de tailles façon Gmail
const SIZE_OPTIONS = [
  { id: "xs", label: "Très petit", size: 12 },
  { id: "sm", label: "Petit", size: 14 },
  { id: "md", label: "Normal", size: 16 },
  { id: "lg", label: "Grand", size: 18 },
  { id: "xl", label: "Très grand", size: 22 },
  { id: "xxl", label: "Énorme", size: 26 },
] as const;

function mapFontSizeToExecCommand(px: number): string {
  if (px <= 12) return "2";
  if (px <= 14) return "3";
  if (px <= 16) return "4";
  if (px <= 18) return "4";
  if (px <= 20) return "5";
  if (px <= 24) return "6";
  return "7";
}

function themeClass(meta: JournalEditorMeta) {
  const themeId = meta.themeId;
  if (themeId === "minimal") return "journal-theme-minimal";
  if (themeId === "papier-rose") return "journal-theme-paper-rose";
  if (themeId === "papier-lilas") return "journal-theme-paper-lilas";
  if (themeId === "papier-cream") return "journal-theme-paper-cream";
  if (themeId === "parchemin-ancien") return "journal-paper-parchemin";
  if (themeId === "kraft-naturel") return "journal-paper-kraft";
  if (themeId === "floral-subtil") return "journal-paper-floral";
  if (themeId === "nocturne-profond") return "journal-paper-nocturne";
  if (themeId === "manuscrit-encre") return "journal-paper-manuscrit";
  if (themeId === "neige-douce") return "journal-paper-snow";
  if (themeId === "prairie-fleurie") return "journal-paper-meadow";
  if (themeId === "ciel-etoile") return "journal-paper-starry";
  return "journal-theme-paper-cream";
}

function frameClass(meta: JournalEditorMeta) {
  const frameId = meta.frameId;
  if (frameId === "gold" || frameId === "simple-gold") return "journal-frame-gold";
  if (frameId === "rose" || frameId === "simple-rose") return "journal-frame-rose";
  if (frameId === "none") return "journal-frame-none";
  if (frameId === "vintage-coins") return "journal-frame-vintage";
  if (frameId === "art-nouveau") return "journal-frame-art-nouveau";
  if (frameId === "floral-border") return "journal-frame-floral";
  return "journal-frame-none";
}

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

// Hook pour compter les mots
function useWordCount(text: string) {
  return useMemo(() => {
    if (!text.trim()) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  }, [text]);
}

// Hook pour le temps d'écriture
function useWritingTime(isActive: boolean) {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const minutes = Math.floor(seconds / 60);
  return { seconds, minutes };
}

export function RichJournalEditor({
  initialHtml,
  initialMeta,
  templates = [],
  placeholder = "Écris ici…",
  onChange,
  streak = 0,
  dailyGoal = 100,
}: {
  initialHtml?: string;
  initialMeta?: Partial<JournalEditorMeta>;
  templates?: JournalTemplate[];
  placeholder?: string;
  onChange?: (value: JournalEditorValue) => void;
  streak?: number;
  dailyGoal?: number;
}) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const lastEmittedRef = useRef<string>("");
  const [isFocused, setIsFocused] = useState(false);
  const [isEmpty, setIsEmpty] = useState(true);
  const [meta, setMeta] = useState<JournalEditorMeta>({ ...DEFAULT_META, ...initialMeta });
  const [headings, setHeadings] = useState<JournalHeading[]>([]);
  const ambienceEngineRef = useRef<AmbienceEngine | null>(null);
  const [ambiencePlaying, setAmbiencePlaying] = useState(false);
  const [currentText, setCurrentText] = useState("");
  
  // Floating toolbar
  const [showFloatingToolbar, setShowFloatingToolbar] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState({ top: 0, left: 0 });
  const floatingToolbarRef = useRef<HTMLDivElement>(null);
  
  
  // Dropdowns de formatage (style Gmail)
  const [showFontMenu, setShowFontMenu] = useState(false);
  const [showSizeMenu, setShowSizeMenu] = useState(false);
  const fontMenuRef = useRef<HTMLDivElement>(null);
  const sizeMenuRef = useRef<HTMLDivElement>(null);
  
  // Stats
  const wordCount = useWordCount(currentText);
  const { minutes } = useWritingTime(isFocused);
  const progress = Math.min((wordCount / dailyGoal) * 100, 100);
  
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

  // Fermer les menus de formatage en cliquant à l'extérieur
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (fontMenuRef.current && !fontMenuRef.current.contains(e.target as Node)) {
        setShowFontMenu(false);
      }
      if (sizeMenuRef.current && !sizeMenuRef.current.contains(e.target as Node)) {
        setShowSizeMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
    return v.replace(/[<>]/g, "");
  };

  // Position de la toolbar flottante
  const updateFloatingToolbarPosition = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      setShowFloatingToolbar(false);
      return;
    }
    
    if (!selectionIsInsideEditor()) {
      setShowFloatingToolbar(false);
      return;
    }

    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const editorRect = editorRef.current?.getBoundingClientRect();
    
    if (!editorRect) return;
    
    // Position au-dessus de la sélection
    const top = rect.top - editorRect.top - 50;
    const left = rect.left - editorRect.left + (rect.width / 2) - 100;
    
    setToolbarPosition({
      top: Math.max(0, top),
      left: Math.max(0, Math.min(left, editorRect.width - 200)),
    });
    setShowFloatingToolbar(true);
  }, []);

  const scheduleActiveRefresh = () => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      if (!editorRef.current) return;
      if (!selectionIsInsideEditor()) {
        setShowFloatingToolbar(false);
        return;
      }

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
      
      updateFloatingToolbarPosition();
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
  }, [meta.ambience?.enabled]);

  useEffect(() => {
    if (!meta.ambience?.enabled) return;
    if (!ambiencePlaying) return;
    void (async () => {
      await stopAmbience();
      startAmbience();
    })();
  }, [meta.ambience?.preset, meta.ambience?.volume]);

  const metaStyle = useMemo(() => {
    const fontOption = FONT_OPTIONS.find((f) => f.id === meta.fontFamily);
    const fontFamily = fontOption?.fontFamily || "var(--font-outfit), system-ui, sans-serif";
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
    setCurrentText(text);
    onChange?.({
      html: sanitized,
      text,
      headings: nextHeadings,
      meta,
    });
    lastEmittedRef.current = sanitized;
  };

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const html = sanitizeJournalHtml(initialHtml || "");
    if (html && el.innerHTML !== html) {
      el.innerHTML = html;
      lastEmittedRef.current = html;
      const h = extractHeadingsFromHtml(html);
      const text = extractPlainTextFromHtml(html);
      setHeadings(h);
      setIsEmpty(!text.trim());
      setCurrentText(text);
      onChange?.({
        html,
        text,
        headings: h,
        meta,
      });
    }
  }, [initialHtml]);

  useEffect(() => {
    onChange?.({
      html: lastEmittedRef.current,
      text: extractPlainTextFromHtml(lastEmittedRef.current),
      headings,
      meta,
    });
  }, [meta]);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    let t: number | undefined;
    const handler = () => {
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
  }, [meta]);

  useEffect(() => {
    const onSelectionChange = () => scheduleActiveRefresh();
    const onKeyUp = () => scheduleActiveRefresh();
    const onMouseUp = () => {
      setTimeout(() => scheduleActiveRefresh(), 10);
    };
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
  }, []);

  const exec = (command: string, value?: string) => {
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    scheduleActiveRefresh();
    emit();
  };

  const insertHtml = (html: string) => {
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
    const url = promptUrl("URL de l'image (https://...)");
    if (!url) return;
    insertHtml(`<img src="${url}" alt="Image" />`);
  };

  const handleInsertVideo = () => {
    const url = promptUrl("URL de la vidéo (YouTube recommandé)");
    if (!url) return;
    const embed = youtubeEmbedUrl(url);
    if (!embed) {
      window.alert("Vidéo non supportée (pour l'instant : YouTube uniquement).");
      return;
    }
    insertHtml(
      `<div class="journal-embed"><iframe src="${embed}" title="YouTube video" frameborder="0" allowfullscreen></iframe></div>`
    );
  };

  const handleInsertAudio = () => {
    const url = promptUrl("URL de l'audio (https://... .mp3/.m4a/.ogg)");
    if (!url) return;
    insertHtml(`<audio controls src="${url}"></audio>`);
  };

  const handleInsertLink = () => {
    const url = promptUrl("URL du lien (https://...)");
    if (!url) return;
    exec("createLink", url);
  };

  // Bouton de toolbar flottante (compact)
  const floatingButton = (
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
    active?: boolean
  ) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "h-8 w-8 inline-flex items-center justify-center rounded-lg transition-all",
        "hover:bg-white/30",
        active ? "bg-white/40 text-kaika-lavender-700" : "text-white/90"
      )}
    >
      {icon}
    </button>
  );

  // Bouton de toolbar standard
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
      onMouseDown={(e) => e.preventDefault()}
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
    <div className="relative">
      <div className={editorShellClasses}>
        {/* Barre de formatage unifiée */}
        <div className="relative z-20 flex items-center justify-between gap-2 px-3 py-2.5 border-b border-kaika-slate-100 bg-white/80">
          {/* Groupe gauche : formatage */}
          <div className="flex items-center gap-1.5">
            {/* Sélecteur de police */}
            <div className="relative" ref={fontMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setShowFontMenu(!showFontMenu);
                  setShowSizeMenu(false);
                }}
                className={cn(
                  "h-8 px-2.5 flex items-center gap-1.5 rounded-lg text-sm transition-all",
                  "border border-kaika-slate-200 bg-white hover:bg-kaika-slate-50 hover:border-kaika-slate-300",
                  "text-kaika-slate-700"
                )}
              >
                <span className="truncate text-xs font-medium max-w-[80px]">
                  {FONT_OPTIONS.find((f) => f.id === meta.fontFamily)?.label || "Sans Serif"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-kaika-slate-400 shrink-0" />
              </button>
              {showFontMenu && (
                <div className="absolute top-full left-0 mt-1 z-[100] bg-white rounded-xl shadow-lg border border-kaika-slate-200 py-1 min-w-[150px]">
                  {FONT_OPTIONS.map((font) => (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => {
                        setMeta((p) => ({ ...p, fontFamily: font.id }));
                        setShowFontMenu(false);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 text-sm hover:bg-kaika-lavender-50 transition-colors",
                        meta.fontFamily === font.id && "bg-kaika-lavender-50 text-kaika-lavender-700"
                      )}
                      style={{ fontFamily: font.fontFamily }}
                    >
                      {font.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sélecteur de taille */}
            <div className="relative" ref={sizeMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setShowSizeMenu(!showSizeMenu);
                  setShowFontMenu(false);
                }}
                className={cn(
                  "h-8 px-2.5 flex items-center gap-1.5 rounded-lg text-sm transition-all",
                  "border border-kaika-slate-200 bg-white hover:bg-kaika-slate-50 hover:border-kaika-slate-300",
                  "text-kaika-slate-700"
                )}
              >
                <span className="truncate text-xs font-medium">
                  {SIZE_OPTIONS.find((s) => s.size === meta.fontSize)?.label || "Normal"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-kaika-slate-400 shrink-0" />
              </button>
              {showSizeMenu && (
                <div className="absolute top-full left-0 mt-1 z-[100] bg-white rounded-xl shadow-lg border border-kaika-slate-200 py-1 min-w-[120px]">
                  {SIZE_OPTIONS.map((size) => (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => {
                        setMeta((p) => ({ ...p, fontSize: size.size }));
                        exec("fontSize", mapFontSizeToExecCommand(size.size));
                        setShowSizeMenu(false);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 text-sm hover:bg-kaika-lavender-50 transition-colors",
                        meta.fontSize === size.size && "bg-kaika-lavender-50 text-kaika-lavender-700"
                      )}
                    >
                      {size.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Séparateur */}
            <div className="w-px h-5 bg-kaika-slate-200 mx-0.5" />

            {/* Boutons de formatage inline */}
            {toolbarButton("Gras", <Bold className="w-4 h-4" />, () => exec("bold"), activeFormats.bold)}
            {toolbarButton("Italique", <span className="font-semibold italic text-sm">I</span>, () => exec("italic"), activeFormats.italic)}
            {toolbarButton("Souligné", <span className="text-sm font-semibold underline">U</span>, () => exec("underline"), activeFormats.underline)}
            
            {/* Séparateur - visible sur écrans moyens+ */}
            <div className="w-px h-5 bg-kaika-slate-200 mx-0.5 hidden md:block" />
            
            {/* Alignement - visible sur écrans moyens+ */}
            <div className="hidden md:flex items-center gap-0.5">
              {toolbarButton("Aligner à gauche", <AlignLeft className="w-4 h-4" />, () => exec("justifyLeft"), activeFormats.alignLeft)}
              {toolbarButton("Centrer", <AlignCenter className="w-4 h-4" />, () => exec("justifyCenter"), activeFormats.alignCenter)}
              {toolbarButton("Aligner à droite", <AlignRight className="w-4 h-4" />, () => exec("justifyRight"), activeFormats.alignRight)}
            </div>
            
            {/* Séparateur - visible sur grands écrans */}
            <div className="w-px h-5 bg-kaika-slate-200 mx-0.5 hidden lg:block" />
            
            {/* Listes - visible sur grands écrans */}
            <div className="hidden lg:flex items-center gap-0.5">
              {toolbarButton("Liste à puces", <List className="w-4 h-4" />, () => exec("insertUnorderedList"), activeFormats.ul)}
              {toolbarButton("Liste numérotée", <ListOrdered className="w-4 h-4" />, () => exec("insertOrderedList"), activeFormats.ol)}
            </div>
          </div>

          {/* Groupe droite : Style settings */}
          <div className="flex items-center shrink-0">
            {/* Style settings */}
            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="ghost" size="sm" className="h-8 px-2 gap-1.5">
                  <Settings2 className="w-4 h-4" />
                  <span className="hidden sm:inline text-xs">Style</span>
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
                  <DialogTitle>Tiroir d'édition</DialogTitle>
                  <DialogDescription>
                    Police, taille, couleurs, interligne, alignement, thème…
                  </DialogDescription>
                </DialogHeader>

                <div className="journal-drawer-scroll flex-1 min-h-0 overflow-y-auto pr-1 space-y-5">
                  {/* Police */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-kaika-slate-700">Police</div>
                    <div className="grid grid-cols-2 gap-2">
                      {FONT_OPTIONS.map((font) => (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() => setMeta((p) => ({ ...p, fontFamily: font.id }))}
                          className={cn(
                            "px-3 py-2.5 rounded-xl border text-sm transition-all truncate",
                            meta.fontFamily === font.id
                              ? "border-kaika-lavender-300 bg-kaika-lavender-50"
                              : "border-kaika-slate-200 hover:border-kaika-lavender-200"
                          )}
                          style={{ fontFamily: font.fontFamily }}
                        >
                          {font.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Taille */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-kaika-slate-700">Taille</div>
                    <div className="grid grid-cols-3 gap-2">
                      {SIZE_OPTIONS.map((size) => (
                        <button
                          key={size.id}
                          type="button"
                          onClick={() => {
                            setMeta((p) => ({ ...p, fontSize: size.size }));
                            exec("fontSize", mapFontSizeToExecCommand(size.size));
                          }}
                          className={cn(
                            "px-3 py-2.5 rounded-xl border text-sm transition-all",
                            meta.fontSize === size.size
                              ? "border-kaika-lavender-300 bg-kaika-lavender-50"
                              : "border-kaika-slate-200 hover:border-kaika-lavender-200"
                          )}
                        >
                          {size.label}
                        </button>
                      ))}
                    </div>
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
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Editor */}
        <div className="journal-editor-wrap relative">
          {/* Floating Toolbar */}
          <AnimatePresence>
            {showFloatingToolbar && (
              <motion.div
                ref={floatingToolbarRef}
                initial={{ opacity: 0, scale: 0.9, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 5 }}
                transition={{ duration: 0.15 }}
                className="absolute z-50 pointer-events-auto"
                style={{
                  top: toolbarPosition.top,
                  left: toolbarPosition.left,
                }}
                onMouseDown={(e) => e.preventDefault()}
              >
                <div className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-gradient-to-r from-kaika-slate-800 to-kaika-slate-700 shadow-xl backdrop-blur-sm border border-white/10">
                  {floatingButton("Gras", <Bold className="w-4 h-4" />, () => exec("bold"), activeFormats.bold)}
                  {floatingButton("Italique", <span className="font-semibold italic text-sm">I</span>, () => exec("italic"), activeFormats.italic)}
                  {floatingButton("Souligné", <span className="text-sm font-semibold underline">U</span>, () => exec("underline"), activeFormats.underline)}
                  <div className="w-px h-5 bg-white/20 mx-1" />
                  {floatingButton("H2", <Heading2 className="w-4 h-4" />, () => exec("formatBlock", "h2"), activeFormats.h2)}
                  {floatingButton("Citation", <Quote className="w-4 h-4" />, () => exec("formatBlock", "blockquote"), activeFormats.quote)}
                  {floatingButton("Liste", <List className="w-4 h-4" />, () => exec("insertUnorderedList"), activeFormats.ul)}
                  <div className="w-px h-5 bg-white/20 mx-1" />
                  {floatingButton("Lien", <LinkIcon className="w-4 h-4" />, handleInsertLink, activeFormats.link)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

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
              setTimeout(() => setShowFloatingToolbar(false), 200);
              const txt = (editorRef.current?.textContent || "").replace(/\u00a0/g, " ").trim();
              setIsEmpty(!txt);
            }}
          />
        </div>

        {/* Stats Bar */}
        <div className="flex items-center justify-between gap-4 px-4 py-3 border-t border-kaika-slate-100 bg-white/50">
          <div className="flex items-center gap-4 text-sm text-kaika-slate-500">
            <div className="flex items-center gap-1.5">
              <PenLine className="w-4 h-4" />
              <span>{wordCount} mots</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>{minutes} min</span>
            </div>
            {streak > 0 && (
              <div className="flex items-center gap-1.5 text-amber-600">
                <Flame className="w-4 h-4" />
                <span>{streak}j</span>
              </div>
            )}
          </div>
          
          {/* Progress indicator */}
          <div className="flex items-center gap-2">
            <div className="relative h-2 w-24 rounded-full bg-kaika-slate-100 overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  background: progress >= 100 
                    ? "linear-gradient(90deg, #34d399, #10b981)" 
                    : "linear-gradient(90deg, hsl(var(--dusty-rose-light)), hsl(var(--lilas-400)))",
                }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
            {progress >= 100 ? (
              <Target className="w-4 h-4 text-emerald-500" />
            ) : (
              <span className="text-xs text-kaika-slate-400">{Math.round(progress)}%</span>
            )}
          </div>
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
    </div>
  );
}
