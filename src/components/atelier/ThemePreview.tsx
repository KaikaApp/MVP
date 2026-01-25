"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { AtelierItem } from "@/lib/atelier/types";
import { getThemeDefinition, getFrameDefinition, cssVarsToStyle } from "@/lib/atelier/themes";

interface ThemePreviewProps {
  theme?: AtelierItem | null;
  paper?: AtelierItem | null;
  frame?: AtelierItem | null;
  ambiance?: AtelierItem | null;
  className?: string;
  showSampleText?: boolean;
}

export function ThemePreview({
  theme,
  paper,
  frame,
  ambiance,
  className,
  showSampleText = true,
}: ThemePreviewProps) {
  // Construire les classes CSS
  const themeClasses: string[] = [];
  const cssVars: Record<string, string> = {};
  
  // Thème de base
  if (theme?.css_class) {
    themeClasses.push(theme.css_class);
  } else if (theme?.slug) {
    const def = getThemeDefinition(theme.slug);
    if (def) {
      themeClasses.push(def.cssClass);
      Object.assign(cssVars, def.cssVars);
    }
  }
  
  // Papier
  if (paper?.css_class) {
    themeClasses.push(paper.css_class);
  } else if (paper?.slug) {
    const def = getThemeDefinition(paper.slug);
    if (def) {
      themeClasses.push(def.cssClass);
      Object.assign(cssVars, def.cssVars);
    }
  }
  
  // Cadre
  if (frame?.css_class) {
    themeClasses.push(frame.css_class);
  } else if (frame?.slug) {
    const def = getFrameDefinition(frame.slug);
    if (def) {
      themeClasses.push(def.cssClass);
      Object.assign(cssVars, def.cssVars);
    }
  }
  
  // Appliquer les métadonnées
  if (theme?.metadata?.background) {
    cssVars["--journal-bg"] = theme.metadata.background as string;
  }
  if (theme?.metadata?.textColor) {
    cssVars["--journal-text"] = theme.metadata.textColor as string;
  }
  if (paper?.metadata?.background) {
    cssVars["--journal-bg"] = paper.metadata.background as string;
  }
  if (paper?.metadata?.textColor) {
    cssVars["--journal-text"] = paper.metadata.textColor as string;
  }
  
  // Filtre d'ambiance
  const ambianceFilter = ambiance?.metadata?.filter as string | undefined;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "relative rounded-2xl overflow-hidden shadow-premium",
        className
      )}
      style={cssVarsToStyle(cssVars)}
    >
      {/* Conteneur avec les classes de thème */}
      <div
        className={cn(
          "journal-shell",
          ...themeClasses
        )}
        style={ambianceFilter ? { filter: ambianceFilter } : undefined}
      >
        {/* Zone d'écriture simulée */}
        <div
          className="journal-editor-wrap p-6 min-h-[200px]"
          style={{
            backgroundColor: cssVars["--journal-bg"] || "#fefdfb",
            color: cssVars["--journal-text"] || "#3d3028",
          }}
        >
          {showSampleText ? (
            <SampleText />
          ) : (
            <div className="flex items-center justify-center h-full min-h-[150px] text-text-muted">
              <span className="text-sm italic">Aperçu du thème</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Overlay pour l'effet cadre */}
      {frame?.css_class && frame.css_class !== "journal-frame-none" && (
        <div className={cn("absolute inset-0 pointer-events-none", frame.css_class)} />
      )}
    </motion.div>
  );
}

// Texte d'exemple pour l'aperçu
function SampleText() {
  return (
    <div className="space-y-4 font-serif">
      <h2 className="text-xl font-semibold">
        Aperçu de votre journal
      </h2>
      <p className="text-base leading-relaxed">
        Voici à quoi ressemblera votre espace d&apos;écriture avec ce thème. 
        Les couleurs, les textures et l&apos;ambiance générale créent une 
        atmosphère unique pour vos moments d&apos;introspection.
      </p>
      <blockquote className="border-l-4 border-current/20 pl-4 italic opacity-80">
        « L&apos;écriture est un voyage intérieur, un dialogue avec soi-même. »
      </blockquote>
      <ul className="list-disc list-inside space-y-1 text-sm opacity-90">
        <li>Premier élément de liste</li>
        <li>Deuxième élément de liste</li>
        <li>Troisième élément de liste</li>
      </ul>
    </div>
  );
}

// Mini aperçu pour les cartes
export function ThemePreviewMini({
  theme,
  paper,
  frame,
  className,
}: {
  theme?: AtelierItem | null;
  paper?: AtelierItem | null;
  frame?: AtelierItem | null;
  className?: string;
}) {
  const bgColor = 
    paper?.metadata?.background as string ||
    theme?.metadata?.background as string ||
    "#fefdfb";
  
  const textColor = 
    paper?.metadata?.textColor as string ||
    theme?.metadata?.textColor as string ||
    "#3d3028";
  
  const frameColor = frame?.metadata?.borderColor as string;
  
  return (
    <div
      className={cn(
        "rounded-lg overflow-hidden",
        className
      )}
      style={{
        backgroundColor: bgColor,
        border: frameColor ? `2px solid ${frameColor}` : "1px solid rgba(0,0,0,0.1)",
      }}
    >
      <div className="p-3 space-y-1.5">
        <div
          className="h-2 w-3/4 rounded"
          style={{ backgroundColor: `${textColor}30` }}
        />
        <div
          className="h-2 w-full rounded"
          style={{ backgroundColor: `${textColor}20` }}
        />
        <div
          className="h-2 w-1/2 rounded"
          style={{ backgroundColor: `${textColor}20` }}
        />
      </div>
    </div>
  );
}


