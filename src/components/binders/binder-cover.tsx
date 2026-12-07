"use client";

/**
 * Couverture de classeur Material 3 Expressive (présentation uniquement).
 * Les couleurs enregistrées (`lavender`, `peach`, `mint`, `slate`) sont
 * traduites en rôles de couleur M3 pour suivre le thème clair / sombre.
 */
import { motion } from "framer-motion";
import { BookOpen, FileText } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Binder } from "@/lib/types";
import { spatialDefault, spatialFast } from "@/components/landing/m3/motion";

export type BinderTone = {
  /** Fond + couleur de texte de la couverture */
  cover: string;
  /** Pastille du sélecteur de couleur */
  swatch: string;
  /** Nom lisible (aria) */
  label: string;
};

export const BINDER_TONES: Record<string, BinderTone> = {
  lavender: {
    cover: "bg-m3-secondary-container text-m3-on-secondary-container",
    swatch: "bg-m3-secondary-container",
    label: "Lavande",
  },
  peach: {
    cover: "bg-m3-tertiary-container text-m3-on-tertiary-container",
    swatch: "bg-m3-tertiary-container",
    label: "Pêche",
  },
  mint: {
    cover: "bg-m3-success-container text-m3-on-success-container",
    swatch: "bg-m3-success-container",
    label: "Menthe",
  },
  slate: {
    cover: "bg-m3-surface-container-highest text-m3-on-surface-variant",
    swatch: "bg-m3-surface-container-highest",
    label: "Ardoise",
  },
};

export function binderTone(color?: string | null): BinderTone {
  return BINDER_TONES[color || "lavender"] || BINDER_TONES.lavender;
}

type CoverBinder = Pick<
  Binder,
  "name" | "description" | "icon" | "icon_image" | "cover_image" | "color"
>;

/**
 * Couverture « livre » : coins larges qui se resserrent au survol, reliure à
 * droite, médaillon d'icône qui morphe (carré arrondi → cercle).
 * Pilotée par les variantes du parent : `rest` / `hover` / `press`.
 */
export function BinderCover({
  binder,
  size = "card",
  notesCount,
  footer,
  iconOnly = false,
  className,
}: {
  binder: CoverBinder | null;
  size?: "card" | "hero";
  notesCount?: number;
  footer?: ReactNode;
  /** N'affiche que le médaillon (aperçu d'état vide) */
  iconOnly?: boolean;
  className?: string;
}) {
  const tone = binderTone(binder?.color);
  const hasImage = !!binder?.cover_image;
  const hero = size === "hero";

  return (
    <motion.div
      className={cn("relative", className)}
      style={{ transformPerspective: 1200, transformOrigin: "left center" }}
      variants={{
        rest: { y: 0, rotateY: 0, scale: 1, transition: spatialDefault },
        hover: { y: -6, rotateY: -8, scale: 1.01, transition: spatialFast },
        press: { y: -2, rotateY: -4, scale: 0.97, transition: spatialFast },
      }}
    >
      <motion.div
        className={cn(
          "relative flex aspect-[3/4] flex-col items-center justify-center overflow-hidden",
          hasImage ? "bg-m3-surface-container-highest text-white" : tone.cover,
        )}
        variants={{
          rest: {
            borderRadius: hero ? 36 : 28,
            boxShadow:
              "0 1px 3px rgb(var(--m3-shadow) / 0.16), 0 2px 8px rgb(var(--m3-shadow) / 0.08)",
            transition: spatialDefault,
          },
          hover: {
            borderRadius: hero ? 28 : 20,
            boxShadow:
              "0 6px 12px rgb(var(--m3-shadow) / 0.16), 0 12px 32px rgb(var(--m3-shadow) / 0.14)",
            transition: spatialFast,
          },
          press: {
            borderRadius: hero ? 24 : 16,
            boxShadow:
              "0 1px 3px rgb(var(--m3-shadow) / 0.16), 0 2px 8px rgb(var(--m3-shadow) / 0.08)",
            transition: spatialFast,
          },
        }}
      >
        {hasImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={binder!.cover_image!}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <>
            {/* Double filet décoratif */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute rounded-[20px] border border-current opacity-[0.14]",
                hero ? "inset-6 sm:inset-9" : "inset-3 sm:inset-4",
              )}
            />
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute rounded-[16px] border border-current opacity-[0.07]",
                hero ? "inset-8 sm:inset-11" : "inset-4 sm:inset-5",
              )}
            />
          </>
        )}

        <div
          className={cn(
            "relative z-10 flex flex-col items-center text-center",
            hero ? "px-8 sm:px-12" : "h-full w-full justify-center p-4 sm:p-6",
            hasImage &&
              hero &&
              "rounded-[28px] bg-black/35 py-8 backdrop-blur-sm",
            hasImage && !hero && "bg-black/25",
          )}
        >
          {/* Médaillon d'icône : morphe vers un cercle au survol */}
          <motion.div
            className={cn(
              "flex items-center justify-center overflow-hidden",
              hero
                ? "mb-5 h-20 w-20 sm:mb-6 sm:h-24 sm:w-24"
                : "mb-3 h-14 w-14 sm:mb-4 sm:h-16 sm:w-16",
              hasImage ? "bg-white/90 text-black" : "bg-m3-surface/45",
            )}
            variants={{
              rest: {
                borderRadius: hero ? 28 : 20,
                rotate: 0,
                transition: spatialDefault,
              },
              hover: { borderRadius: 999, rotate: -6, transition: spatialFast },
              press: { borderRadius: 999, rotate: 0, transition: spatialFast },
            }}
          >
            {binder?.icon_image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={binder.icon_image}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <span
                className={
                  hero ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"
                }
                aria-hidden="true"
              >
                {binder?.icon || (hero ? "📚" : "📁")}
              </span>
            )}
          </motion.div>

          {!iconOnly && (
            <>
              <h3
                className={cn(
                  "line-clamp-2",
                  hero
                    ? "mb-2 type-headline-m sm:mb-3"
                    : "mb-1 type-title-m sm:mb-2",
                  hasImage && "text-white drop-shadow-md",
                )}
              >
                {binder?.name || "Mon Classeur"}
              </h3>

              {binder?.description && (
                <p
                  className={cn(
                    "line-clamp-2 italic opacity-75",
                    hero
                      ? "max-w-xs type-body-m"
                      : "hidden type-body-s sm:block",
                    hasImage && "text-white/90",
                  )}
                >
                  {binder.description}
                </p>
              )}

              <div
                aria-hidden="true"
                className={cn(
                  "mx-auto h-px rounded-full bg-current opacity-25",
                  hero ? "mt-6 w-20 sm:mt-8" : "mt-3 w-12 sm:mt-4",
                  hasImage && "bg-white/60",
                )}
              />
            </>
          )}

          {typeof notesCount === "number" && (
            <div
              className={cn(
                "absolute bottom-3 left-0 right-0 flex items-center justify-center gap-1.5 opacity-80 sm:bottom-4",
                hasImage && "text-white",
              )}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="type-label-m">
                {notesCount} {notesCount === 1 ? "note" : "notes"}
              </span>
            </div>
          )}
        </div>

        {footer && (
          <div
            className={cn(
              "absolute bottom-8 z-10 sm:bottom-10",
              hasImage && "text-white",
            )}
          >
            {footer}
          </div>
        )}
      </motion.div>

      {/* Reliure */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute bottom-3 right-0 top-3 rounded-r-[16px]",
          hero ? "w-4 sm:w-5" : "w-2 sm:w-3",
          hasImage ? "bg-black/20" : "bg-current opacity-[0.12]",
          !hasImage && tone.cover.split(" ").find((c) => c.startsWith("text-")),
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute bottom-3 top-3 w-px bg-white/50",
          hero ? "right-4 sm:right-5" : "right-2 sm:right-3",
        )}
      />
    </motion.div>
  );
}

/** Indication « Ouvrir » qui respire doucement (coupée en reduced motion). */
export function OpenHint() {
  return (
    <motion.span
      className="flex items-center gap-2 type-label-l uppercase tracking-[0.12em] opacity-80"
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
    >
      <BookOpen className="h-5 w-5" aria-hidden="true" />
      Ouvrir
    </motion.span>
  );
}
