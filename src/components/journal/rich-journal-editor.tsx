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
  Crown,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/m3/ui/button";
import { cn } from "@/lib/utils";
import {
  extractHeadingsFromHtml,
  extractPlainTextFromHtml,
  sanitizeJournalHtml,
  youtubeEmbedUrl,
  type JournalHeading,
} from "@/lib/journal/richText";
import type { JournalEditorMeta, JournalEditorValue, JournalTemplate } from "@/lib/journal/types";
import {
  FRAMES,
  MOBILE_PAPERS,
  VISUAL_AMBIANCES,
  WEB_PAPERS,
  atelierPaperId,
  editorStickerGroups,
  effectivePaper,
  notePaperId,
  paperById,
} from "@/lib/atelier/catalog";
import { AMBIANCES, ambianceIdFromPreset, findAmbiance } from "@/lib/ambiance/catalog";
import { canPlayAmbiance, useAmbiancePlayer } from "@/lib/ambiance/player";
import { useAmbiancePrefs } from "@/lib/ambiance/prefs";
import { usePremium } from "@/lib/shared/use-premium";
import { useUserSettings } from "@/lib/stores/user-settings";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/m3/ui/dialog";

const DEFAULT_META: JournalEditorMeta = {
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

/** Groupes de stickers (catalogue mobile, packs, classiques du web). */
const STICKER_GROUPS = editorStickerGroups();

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

/**
 * Sur un papier sombre, la couleur de texte PAR DÉFAUT (brun foncé) serait
 * illisible : on l'éclaircit à l'affichage, sans toucher à la méta.
 */
function readableTextColor(color: string, paperIsDark: boolean) {
  return paperIsDark && color.toLowerCase() === DEFAULT_META.textColor ? "#efe7e2" : color;
}

/** Papier affiché : celui de la note, sinon celui de l'Atelier. */
function themeClass(meta: JournalEditorMeta, atelierPaper: string | undefined) {
  return effectivePaper(meta.themeId, atelierPaper).className;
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

function EditorToolbarButton({
  label,
  children,
  onClick,
  active,
  compact = false,
}: {
  label: string;
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "state-layer inline-flex items-center justify-center transition-[border-radius,background-color,color] duration-300",
        compact ? "h-9 w-9" : "h-10 w-10 shrink-0",
        active
          ? compact
            ? "rounded-[12px] bg-m3-inverse-primary text-m3-inverse-surface"
            : "rounded-[12px] bg-m3-secondary-container text-m3-on-secondary-container"
          : compact
            ? "rounded-full text-m3-inverse-on-surface"
            : "rounded-full text-m3-on-surface-variant hover:text-m3-on-surface"
      )}
    >
      {children}
    </button>
  );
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
  const router = useRouter();
  const { isPremium } = usePremium();
  const { settings: syncedSettings, loaded: settingsLoaded } = useUserSettings();
  const atelierPaper = syncedSettings.atelier_paper_theme;
  const ambiancePrefs = useAmbiancePrefs();
  const playerId = useAmbiancePlayer((s) => s.currentId);
  const playerPlaying = useAmbiancePlayer((s) => s.playing);
  const playerVolume = useAmbiancePlayer((s) => s.volume);
  const playerOrigin = useAmbiancePlayer((s) => s.origin);
  const noteTrackId = ambianceIdFromPreset(meta.ambience?.preset) ?? "rain";
  const ambiencePlaying = playerPlaying && playerId === noteTrackId;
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

  /** Signale qu'un élément est réservé à Kaika+ (même message que le mobile). */
  const premiumToast = (label: string) =>
    toast(`« ${label} » sera disponible avec Kaika+.`, {
      action: { label: "Découvrir", onClick: () => router.push("/kaika-plus") },
    });

  /**
   * Lance l'ambiance de la note dans le lecteur global (piste réelle, ou
   * bruit doux de repli si la piste est réservée à Kaika+ : une note
   * ancienne garde son ambiance).
   */
  const startAmbience = async (trackId: string = noteTrackId) => {
    const allowed = canPlayAmbiance(trackId, isPremium);
    if (!allowed) toast("Piste Kaika+ : un son doux la remplace pour cette note.");
    const result = await useAmbiancePlayer.getState().play(trackId, { origin: "editor", synthetic: !allowed });
    if (result === "blocked") toast.error("Le navigateur a bloqué le son. Réessayez.");
  };

  const stopAmbience = async () => {
    await useAmbiancePlayer.getState().stop();
  };

  // Lecture automatique à l'ouverture (« Lancer dans l'éditeur », réglage
  // partagé avec le mobile) : l'ambiance de la note, sinon celle choisie
  // dans l'Atelier. L'ambiance continue ensuite d'une page à l'autre.
  const autoplayDone = useRef(false);
  useEffect(() => {
    if (autoplayDone.current || !settingsLoaded) return;
    autoplayDone.current = true;
    if (!ambiancePrefs.autoplay || useAmbiancePlayer.getState().playing) return;
    const own = meta.ambience?.enabled ? noteTrackId : null;
    const id = own ?? ambiancePrefs.selectedId;
    if (!id) return;
    const allowed = canPlayAmbiance(id, isPremium);
    if (!allowed && !own) return;
    void useAmbiancePlayer.getState().play(id, { origin: "editor", synthetic: !allowed });
  }, [settingsLoaded, ambiancePrefs.autoplay, ambiancePrefs.selectedId, meta.ambience?.enabled, noteTrackId, isPremium]);

  // Désactiver l'ambiance de la note arrête la lecture qu'elle avait lancée.
  useEffect(() => {
    if (!meta.ambience?.enabled && playerOrigin === "editor" && playerPlaying) void stopAmbience();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.ambience?.enabled]);

  const metaStyle = useMemo(() => {
    const fontOption = FONT_OPTIONS.find((f) => f.id === meta.fontFamily);
    const fontFamily = fontOption?.fontFamily || "var(--font-outfit), system-ui, sans-serif";
    return {
      fontFamily,
      fontSize: `${meta.fontSize}px`,
      lineHeight: String(meta.lineHeight),
      textAlign: meta.textAlign as any,
      color: readableTextColor(meta.textColor, effectivePaper(meta.themeId, atelierPaper).isDark),
    };
  }, [meta.fontFamily, meta.fontSize, meta.lineHeight, meta.textAlign, meta.textColor, meta.themeId, atelierPaper]);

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

  const editorShellClasses = cn(
    "journal-shell",
    themeClass(meta, atelierPaper),
    frameClass(meta),
    ambianceClass(meta)
  );

  return (
    <div className="relative">
      <div className={editorShellClasses}>
        {/* Barre de formatage unifiée */}
        <div className="relative z-20 flex items-center justify-between gap-2 px-2 py-2 border-b border-m3-outline-variant bg-m3-surface-container-high text-m3-on-surface">
          {/* Groupe gauche : formatage */}
          <div className="flex min-w-0 items-center gap-1">
            {/* Sélecteur de police */}
            <div className="relative" ref={fontMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setShowFontMenu(!showFontMenu);
                  setShowSizeMenu(false);
                }}
                className={cn(
                  "state-layer h-9 pl-3 pr-2 flex items-center gap-1 rounded-full type-label-m",
                  "bg-m3-surface-container-highest text-m3-on-surface"
                )}
              >
                <span className="truncate max-w-[80px]">
                  {FONT_OPTIONS.find((f) => f.id === meta.fontFamily)?.label || "Sans Serif"}
                </span>
                <ChevronDown className="w-4 h-4 text-m3-on-surface-variant shrink-0" aria-hidden="true" />
              </button>
              {showFontMenu && (
                <div className="m3-menu absolute top-full left-0 mt-2 z-[100] overflow-hidden rounded-[16px] bg-m3-surface-container py-2 min-w-[150px] text-m3-on-surface elev-2" role="menu">
                  {FONT_OPTIONS.map((font) => (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => {
                        setMeta((p) => ({ ...p, fontFamily: font.id }));
                        setShowFontMenu(false);
                      }}
                      className={cn(
                        "state-layer flex h-10 w-full items-center px-4 text-left type-body-m",
                        meta.fontFamily === font.id && "bg-m3-secondary-container text-m3-on-secondary-container"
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
                  "state-layer h-9 pl-3 pr-2 flex items-center gap-1 rounded-full type-label-m",
                  "bg-m3-surface-container-highest text-m3-on-surface"
                )}
              >
                <span className="truncate">
                  {SIZE_OPTIONS.find((s) => s.size === meta.fontSize)?.label || "Normal"}
                </span>
                <ChevronDown className="w-4 h-4 text-m3-on-surface-variant shrink-0" aria-hidden="true" />
              </button>
              {showSizeMenu && (
                <div className="m3-menu absolute top-full left-0 mt-2 z-[100] overflow-hidden rounded-[16px] bg-m3-surface-container py-2 min-w-[120px] text-m3-on-surface elev-2" role="menu">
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
                        "state-layer flex h-10 w-full items-center px-4 text-left type-body-m",
                        meta.fontSize === size.size && "bg-m3-secondary-container text-m3-on-secondary-container"
                      )}
                    >
                      {size.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Séparateur */}
            <div className="w-px h-6 bg-m3-outline-variant mx-1" aria-hidden="true" />

            {/* Boutons de formatage inline */}
            <EditorToolbarButton label="Gras" onClick={() => exec("bold")} active={activeFormats.bold}>
              <Bold className="w-4 h-4" />
            </EditorToolbarButton>
            <EditorToolbarButton label="Italique" onClick={() => exec("italic")} active={activeFormats.italic}>
              <span className="font-semibold italic text-sm">I</span>
            </EditorToolbarButton>
            <EditorToolbarButton label="Souligné" onClick={() => exec("underline")} active={activeFormats.underline}>
              <span className="text-sm font-semibold underline">U</span>
            </EditorToolbarButton>
            
            {/* Séparateur - visible sur écrans moyens+ */}
            <div className="w-px h-6 bg-m3-outline-variant mx-1 hidden md:block" aria-hidden="true" />
            
            {/* Alignement - visible sur écrans moyens+ */}
            <div className="hidden md:flex items-center gap-0.5">
              <EditorToolbarButton label="Aligner à gauche" onClick={() => exec("justifyLeft")} active={activeFormats.alignLeft}>
                <AlignLeft className="w-4 h-4" />
              </EditorToolbarButton>
              <EditorToolbarButton label="Centrer" onClick={() => exec("justifyCenter")} active={activeFormats.alignCenter}>
                <AlignCenter className="w-4 h-4" />
              </EditorToolbarButton>
              <EditorToolbarButton label="Aligner à droite" onClick={() => exec("justifyRight")} active={activeFormats.alignRight}>
                <AlignRight className="w-4 h-4" />
              </EditorToolbarButton>
            </div>
            
            {/* Séparateur - visible sur grands écrans */}
            <div className="w-px h-6 bg-m3-outline-variant mx-1 hidden lg:block" aria-hidden="true" />
            
            {/* Listes - visible sur grands écrans */}
            <div className="hidden lg:flex items-center gap-0.5">
              <EditorToolbarButton label="Liste à puces" onClick={() => exec("insertUnorderedList")} active={activeFormats.ul}>
                <List className="w-4 h-4" />
              </EditorToolbarButton>
              <EditorToolbarButton label="Liste numérotée" onClick={() => exec("insertOrderedList")} active={activeFormats.ol}>
                <ListOrdered className="w-4 h-4" />
              </EditorToolbarButton>
            </div>
          </div>

          {/* Groupe droite : Style settings */}
          <div className="flex items-center shrink-0">
            {/* Style settings */}
            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="secondary" size="sm" className="h-9 px-3 gap-1.5">
                  <Settings2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Style</span>
                </Button>
              </DialogTrigger>
              <DialogContent
                className={cn(
                  "m3-sheet fixed right-0 top-0 left-auto bottom-0 translate-x-0 translate-y-0",
                  "h-[100dvh] max-h-[100dvh] w-[92vw] max-w-sm rounded-none sm:rounded-l-[28px] bg-m3-surface-container-low",
                  "flex flex-col overflow-hidden"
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
                    <div className="type-title-s text-m3-on-surface">Police</div>
                    <div className="grid grid-cols-2 gap-2">
                      {FONT_OPTIONS.map((font) => (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() => setMeta((p) => ({ ...p, fontFamily: font.id }))}
                          className={cn(
                            "px-3 py-2.5 m3-chip-opt state-layer rounded-[12px] border type-label-l truncate",
                            meta.fontFamily === font.id
                              ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container rounded-[20px]"
                              : "border-m3-outline-variant text-m3-on-surface hover:border-m3-outline"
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
                    <div className="type-title-s text-m3-on-surface">Taille</div>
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
                            "px-3 py-2.5 m3-chip-opt state-layer rounded-[12px] border type-label-l",
                            meta.fontSize === size.size
                              ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container rounded-[20px]"
                              : "border-m3-outline-variant text-m3-on-surface hover:border-m3-outline"
                          )}
                        >
                          {size.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="type-title-s text-m3-on-surface">Interligne</div>
                    <input
                      type="range"
                      min={1.3}
                      max={2.1}
                      step={0.05}
                      value={meta.lineHeight}
                      onChange={(e) => setMeta((p) => ({ ...p, lineHeight: Number(e.target.value) }))}
                      className="m3-slider w-full"
                      aria-label="Interligne"
                    />
                    <div className="type-body-s text-m3-on-surface-variant">{meta.lineHeight.toFixed(2)}</div>
                  </div>

                  <div className="space-y-2">
                    <div className="type-title-s text-m3-on-surface">Couleur du texte</div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={meta.textColor}
                        onChange={(e) => {
                          const c = e.target.value;
                          setMeta((p) => ({ ...p, textColor: c }));
                          exec("foreColor", c);
                        }}
                        className="h-10 w-12 cursor-pointer rounded-[12px] border border-m3-outline-variant bg-m3-surface-container-lowest p-1"
                      />
                      <div className="type-body-s text-m3-on-surface-variant">{meta.textColor}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="type-title-s text-m3-on-surface">Surlignage</div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={meta.highlightColor}
                        onChange={(e) => {
                          const c = e.target.value;
                          setMeta((p) => ({ ...p, highlightColor: c }));
                          exec("hiliteColor", c);
                        }}
                        className="h-10 w-12 cursor-pointer rounded-[12px] border border-m3-outline-variant bg-m3-surface-container-lowest p-1"
                      />
                      <div className="type-body-s text-m3-on-surface-variant">{meta.highlightColor}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="type-title-s text-m3-on-surface">Papier</div>
                    <button
                      type="button"
                      onClick={() => setMeta((p) => ({ ...p, themeId: undefined }))}
                      aria-pressed={!notePaperId(meta.themeId)}
                      className={cn(
                        "flex w-full items-center gap-3 px-4 py-3 m3-chip-opt state-layer rounded-[12px] border text-left type-label-l",
                        !notePaperId(meta.themeId)
                          ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container rounded-[20px]"
                          : "border-m3-outline-variant text-m3-on-surface hover:border-m3-outline"
                      )}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-full border border-m3-outline-variant"
                        style={{ background: paperById(atelierPaperId(atelierPaper)).swatch }}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        Papier de l&apos;Atelier
                        <span className="block type-body-s opacity-80">{paperById(atelierPaperId(atelierPaper)).label}</span>
                      </span>
                    </button>
                    {[
                      { title: "Papiers Kaika", list: MOBILE_PAPERS },
                      { title: "Papiers du web", list: WEB_PAPERS },
                    ].map((group) => (
                      <div key={group.title} className="space-y-1.5 pt-1">
                        <div className="type-label-m text-m3-on-surface-variant">{group.title}</div>
                        <div className="grid grid-cols-2 gap-2">
                          {group.list.map((t) => {
                            const locked = t.isPremium && !isPremium;
                            const selected = notePaperId(meta.themeId) === t.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => (locked ? premiumToast(t.label) : setMeta((p) => ({ ...p, themeId: t.id })))}
                                className={cn(
                                  "flex items-center gap-2 px-3 py-2.5 m3-chip-opt state-layer rounded-[12px] border text-left type-label-l",
                                  selected
                                    ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container rounded-[20px]"
                                    : "border-m3-outline-variant text-m3-on-surface hover:border-m3-outline",
                                  locked && "opacity-70"
                                )}
                              >
                                <span
                                  className="h-5 w-5 shrink-0 rounded-full border border-m3-outline-variant"
                                  style={{ background: t.swatch }}
                                  aria-hidden="true"
                                />
                                <span className="min-w-0 flex-1 truncate">{t.label}</span>
                                {locked && <Crown className="h-3.5 w-3.5 shrink-0" aria-label="Kaika+" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="type-title-s text-m3-on-surface">Cadre</div>
                    <div className="grid grid-cols-3 gap-2">
                      {FRAMES.map((f) => {
                        const locked = f.isPremium && !isPremium;
                        const selected = (meta.frameId || "none") === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => (locked ? premiumToast(f.label) : setMeta((p) => ({ ...p, frameId: f.id })))}
                            className={cn(
                              "flex items-center justify-center gap-1 px-2 py-3 m3-chip-opt state-layer rounded-[12px] border type-label-l",
                              selected
                                ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container rounded-[20px]"
                                : "border-m3-outline-variant text-m3-on-surface hover:border-m3-outline",
                              locked && "opacity-70"
                            )}
                          >
                            <span className="truncate">{f.label}</span>
                            {locked && <Crown className="h-3.5 w-3.5 shrink-0" aria-label="Kaika+" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="type-title-s text-m3-on-surface">Ambiance visuelle</div>
                    <div className="grid grid-cols-2 gap-2">
                      {[{ id: "", label: "Aucune", isPremium: false }, ...VISUAL_AMBIANCES].map((a) => {
                        const locked = a.isPremium && !isPremium;
                        const selected = (meta.ambianceId ?? "") === a.id;
                        return (
                          <button
                            key={a.id || "none"}
                            type="button"
                            aria-pressed={selected}
                            onClick={() =>
                              locked ? premiumToast(a.label) : setMeta((p) => ({ ...p, ambianceId: a.id || undefined }))
                            }
                            className={cn(
                              "flex items-center justify-center gap-1 px-2 py-2.5 m3-chip-opt state-layer rounded-[12px] border type-label-l",
                              selected
                                ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container rounded-[20px]"
                                : "border-m3-outline-variant text-m3-on-surface hover:border-m3-outline",
                              locked && "opacity-70"
                            )}
                          >
                            <span className="truncate">{a.label}</span>
                            {locked && <Crown className="h-3.5 w-3.5 shrink-0" aria-label="Kaika+" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="type-title-s text-m3-on-surface">Stickers</div>
                    {STICKER_GROUPS.map((group) => (
                      <div key={group.id} className="space-y-1.5">
                        <div className="type-label-m text-m3-on-surface-variant">{group.label}</div>
                        <div className="grid grid-cols-6 gap-2">
                          {group.stickers.map((s) => {
                            const locked = s.isPremium && !isPremium;
                            return (
                              <button
                                key={s.emoji}
                                type="button"
                                onClick={() =>
                                  locked ? premiumToast(s.label) : insertHtml(`<span class="journal-sticker">${s.emoji}</span>`)
                                }
                                className={cn(
                                  "relative m3-chip-opt state-layer h-11 w-11 rounded-[14px] bg-m3-surface-container-high text-lg mood-emoji",
                                  locked && "opacity-50"
                                )}
                                title={locked ? `${s.label} (Kaika+)` : `Insérer : ${s.label}`}
                                aria-label={locked ? `${s.label}, réservé à Kaika+` : `Insérer le sticker ${s.label}`}
                              >
                                {s.emoji}
                                {locked && (
                                  <Crown className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 text-m3-tertiary" aria-hidden="true" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="type-title-s text-m3-on-surface">Ambiance sonore</div>
                        <div className="type-body-s text-m3-on-surface-variant">
                          Celle de cette note ; elle continue quand vous changez de page.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setMeta((p) => ({
                            ...p,
                            ambience: {
                              enabled: !p.ambience?.enabled,
                              preset: ambianceIdFromPreset(p.ambience?.preset) ?? ambiancePrefs.selectedId ?? "rain",
                              volume: p.ambience?.volume ?? playerVolume,
                            },
                          }))
                        }
                        className={cn(
                          "m3-chip-opt state-layer h-9 shrink-0 px-4 rounded-full border type-label-l",
                          meta.ambience?.enabled
                            ? "border-transparent bg-m3-primary text-m3-on-primary"
                            : "border-m3-outline-variant text-m3-on-surface-variant"
                        )}
                      >
                        {meta.ambience?.enabled ? "Activée" : "Désactivée"}
                      </button>
                    </div>

                    {meta.ambience?.enabled && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          {AMBIANCES.map((a) => {
                            const locked = a.isPremium && !isPremium;
                            const selected = noteTrackId === a.id;
                            return (
                              <button
                                key={a.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => {
                                  if (locked) {
                                    premiumToast(a.name);
                                    return;
                                  }
                                  setMeta((prev) => ({
                                    ...prev,
                                    ambience: { enabled: true, preset: a.id, volume: prev.ambience?.volume ?? playerVolume },
                                  }));
                                  if (playerPlaying) void startAmbience(a.id);
                                }}
                                className={cn(
                                  "flex items-center gap-2 px-3 py-2.5 m3-chip-opt state-layer rounded-[12px] border text-left type-label-l",
                                  selected
                                    ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container rounded-[20px]"
                                    : "border-m3-outline-variant text-m3-on-surface hover:border-m3-outline",
                                  locked && "opacity-70"
                                )}
                              >
                                <span aria-hidden="true">{a.emoji}</span>
                                <span className="min-w-0 flex-1 truncate">{a.name}</span>
                                {locked && <Crown className="h-3.5 w-3.5 shrink-0" aria-label="Kaika+" />}
                              </button>
                            );
                          })}
                        </div>

                        <div className="space-y-1">
                          <div className="type-title-s text-m3-on-surface">Volume</div>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.01}
                            value={playerVolume}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              ambiancePrefs.setVolume(v);
                              setMeta((prev) => ({
                                ...prev,
                                ambience: { enabled: true, preset: prev.ambience?.preset || "rain", volume: v },
                              }));
                            }}
                            className="m3-slider w-full"
                            aria-label="Volume"
                          />
                          <div className="type-body-s text-m3-on-surface-variant">{Math.round(playerVolume * 100)} %</div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (ambiencePlaying) void stopAmbience();
                              else void startAmbience();
                            }}
                            className="gap-2"
                          >
                            <Music className="w-4 h-4" />
                            {ambiencePlaying ? "Arrêter" : `Écouter ${findAmbiance(noteTrackId)?.name ?? ""}`}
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
                initial={{ opacity: 0, scale: 0.85, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 4 }}
                transition={{ type: "spring", stiffness: 800, damping: 0.6 * 2 * Math.sqrt(800), opacity: { duration: 0.12 } }}
                className="absolute z-50 pointer-events-auto"
                style={{
                  top: toolbarPosition.top,
                  left: toolbarPosition.left,
                }}
                onMouseDown={(e) => e.preventDefault()}
              >
                <div className="flex items-center gap-0.5 rounded-full bg-m3-inverse-surface px-1.5 py-1 elev-3">
                  <EditorToolbarButton label="Gras" onClick={() => exec("bold")} compact active={activeFormats.bold}>
                    <Bold className="w-4 h-4" />
                  </EditorToolbarButton>
                  <EditorToolbarButton label="Italique" onClick={() => exec("italic")} compact active={activeFormats.italic}>
                    <span className="font-semibold italic text-sm">I</span>
                  </EditorToolbarButton>
                  <EditorToolbarButton label="Souligné" onClick={() => exec("underline")} compact active={activeFormats.underline}>
                    <span className="text-sm font-semibold underline">U</span>
                  </EditorToolbarButton>
                  <div className="w-px h-5 bg-m3-inverse-on-surface/25 mx-1" aria-hidden="true" />
                  <EditorToolbarButton label="H2" onClick={() => exec("formatBlock", "h2")} compact active={activeFormats.h2}>
                    <Heading2 className="w-4 h-4" />
                  </EditorToolbarButton>
                  <EditorToolbarButton label="Citation" onClick={() => exec("formatBlock", "blockquote")} compact active={activeFormats.quote}>
                    <Quote className="w-4 h-4" />
                  </EditorToolbarButton>
                  <EditorToolbarButton label="Liste" onClick={() => exec("insertUnorderedList")} compact active={activeFormats.ul}>
                    <List className="w-4 h-4" />
                  </EditorToolbarButton>
                  <div className="w-px h-5 bg-m3-inverse-on-surface/25 mx-1" aria-hidden="true" />
                  <EditorToolbarButton label="Lien" onClick={handleInsertLink} compact active={activeFormats.link}>
                    <LinkIcon className="w-4 h-4" />
                  </EditorToolbarButton>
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
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-t border-m3-outline-variant bg-m3-surface-container-high text-m3-on-surface-variant">
          <div className="flex items-center gap-4 type-label-l">
            <div className="flex items-center gap-1.5">
              <PenLine className="w-4 h-4" />
              <span>{wordCount} mots</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>{minutes} min</span>
            </div>
            {streak > 0 && (
              <div className="flex items-center gap-1.5 text-m3-tertiary">
                <Flame className="w-4 h-4" />
                <span>{streak}j</span>
              </div>
            )}
          </div>
          
          {/* Progress indicator */}
          <div className="flex items-center gap-2">
            <div
              className="relative h-1.5 w-24 rounded-full bg-m3-secondary-container overflow-hidden"
              role="progressbar"
              aria-label="Objectif d'écriture"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(Math.min(100, progress))}
            >
              <motion.div
                className={cn("absolute inset-y-0 left-0 w-full origin-left rounded-full", progress >= 100 ? "bg-m3-success" : "bg-m3-primary")}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: Math.min(100, progress) / 100 }}
                transition={{ type: "spring", stiffness: 200, damping: 0.8 * 2 * Math.sqrt(200) }}
              />
            </div>
            {progress >= 100 ? (
              <Target className="w-4 h-4 text-m3-success" aria-label="Objectif atteint" />
            ) : (
              <span className="type-label-m tabular-nums">{Math.round(progress)}%</span>
            )}
          </div>
        </div>

        {/* Mobile smart bar */}
        <div className={cn("journal-smartbar", isFocused ? "is-visible" : "")}>
          <div className="flex items-center gap-2 overflow-x-auto">
            <EditorToolbarButton label="Gras" onClick={() => exec("bold")} active={activeFormats.bold}>
              <Bold className="w-4 h-4" />
            </EditorToolbarButton>
            <EditorToolbarButton label="Italique" onClick={() => exec("italic")} active={activeFormats.italic}>
              <span className="font-semibold italic">I</span>
            </EditorToolbarButton>
            <EditorToolbarButton label="Liste" onClick={() => exec("insertUnorderedList")} active={activeFormats.ul}>
              <List className="w-4 h-4" />
            </EditorToolbarButton>
            <EditorToolbarButton label="Citation" onClick={() => exec("formatBlock", "blockquote")} active={activeFormats.quote}>
              <Quote className="w-4 h-4" />
            </EditorToolbarButton>
            <EditorToolbarButton label="H2" onClick={() => exec("formatBlock", "h2")} active={activeFormats.h2}>
              <Heading2 className="w-4 h-4" />
            </EditorToolbarButton>
            <EditorToolbarButton label="Image" onClick={handleInsertImage}>
              <ImageIcon className="w-4 h-4" />
            </EditorToolbarButton>
          </div>
        </div>
      </div>
    </div>
  );
}
