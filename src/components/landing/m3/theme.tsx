"use client";

import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun, SunMoon } from "lucide-react";
import { MorphShape } from "./MorphShape";
import { effectsFast, spatialDefault, spatialFast } from "./motion";
import { LANDING_ROOT_ID, THEME_ATTR, THEME_STORAGE_KEY } from "./theme-script";

/**
 * Thème de la landing : « system » par défaut, ou choix explicite clair/sombre
 * mémorisé en localStorage. Le choix est porté par `data-landing-theme` sur le
 * conteneur `.m3` de la landing (tokens.css) : aucun effet sur le reste de l'app.
 */
export type ThemePref = "system" | "light" | "dark";
type Resolved = "light" | "dark";

const STORAGE_KEY = THEME_STORAGE_KEY;
const ATTR = THEME_ATTR;
const VT_ATTR = "data-landing-vt";
/** Synchronise les instances du hook d'une même page (ex. shell + Paramètres). */
const CHANGE_EVENT = "kaika-theme-change";

/** Courbe linear() du spring spatial « slow » M3 (ζ 0.8, k 200). */
const SPATIAL_SLOW_EASING =
  "linear(0, 0.0427, 0.1436, 0.2717, 0.406, 0.5334, 0.6467, 0.7426, 0.8205, 0.8814, 0.9274, 0.9607, 0.9838, 0.999, 1.0082, 1.0131, 1.015, 1.015, 1.0138, 1.012, 1.0099, 1.0079, 1.0061, 1.0045, 1.0032, 1.0022, 1.0014, 1.0008, 1.0004, 1.0001, 1)";

function readPref(): ThemePref {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function applyPref(pref: ThemePref) {
  const root = document.getElementById(LANDING_ROOT_ID);
  if (!root) return;
  if (pref === "system") root.removeAttribute(ATTR);
  else root.setAttribute(ATTR, pref);
}

function storePref(pref: ThemePref) {
  try {
    if (pref === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    /* stockage indisponible : le choix vaut pour la visite en cours */
  }
}

export interface LandingTheme {
  pref: ThemePref;
  resolved: Resolved;
  /** Change le thème ; `origin` = point de départ de la révélation circulaire. */
  setPref: (pref: ThemePref, origin?: { x: number; y: number }) => void;
  /** Bascule visible : vers le thème opposé, ou retour au système s'il coïncide. */
  toggle: (origin?: { x: number; y: number }) => void;
}

export function useLandingTheme(): LandingTheme {
  const [pref, setPrefState] = useState<ThemePref>("system");
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const stored = readPref();
    applyPref(stored);
    setPrefState(stored);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    const onPrefChange = (e: Event) => setPrefState((e as CustomEvent<ThemePref>).detail);
    window.addEventListener(CHANGE_EVENT, onPrefChange);
    return () => {
      mq.removeEventListener("change", onChange);
      window.removeEventListener(CHANGE_EVENT, onPrefChange);
    };
  }, []);

  const systemResolved: Resolved = systemDark ? "dark" : "light";
  const resolved: Resolved = pref === "system" ? systemResolved : pref;

  const setPref = useCallback(
    (next: ThemePref, origin?: { x: number; y: number }) => {
      const nextResolved: Resolved = next === "system" ? systemResolved : next;
      const commit = () => {
        storePref(next);
        applyPref(next);
        flushSync(() => setPrefState(next));
        window.dispatchEvent(new CustomEvent<ThemePref>(CHANGE_EVENT, { detail: next }));
      };

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce || nextResolved === resolved || typeof document.startViewTransition !== "function") {
        commit();
        return;
      }

      const root = document.documentElement;
      root.setAttribute(VT_ATTR, "");
      const transition = document.startViewTransition(commit);
      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? 0;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 850,
              easing: SPATIAL_SLOW_EASING,
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});
      transition.finished.finally(() => root.removeAttribute(VT_ATTR));
    },
    [resolved, systemResolved]
  );

  const toggle = useCallback(
    (origin?: { x: number; y: number }) => {
      const target: Resolved = resolved === "dark" ? "light" : "dark";
      setPref(target === systemResolved ? "system" : target, origin);
    },
    [resolved, systemResolved, setPref]
  );

  return { pref, resolved, setPref, toggle };
}

function centerOf(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/**
 * Bouton icône M3 : le container morphe (Sunny ↔ Cookie 9) et pivote, l'icône
 * s'échange avec rotation + échelle.
 */
export function ThemeToggle({ theme, className = "" }: { theme: LandingTheme; className?: string }) {
  const isDark = theme.resolved === "dark";
  const label = isDark ? "Passer en mode clair" : "Passer en mode sombre";
  return (
    <motion.button
      type="button"
      onClick={(e) => theme.toggle(centerOf(e))}
      className={`relative flex h-12 w-12 items-center justify-center text-m3-on-secondary-container ${className}`}
      aria-label={label}
      title={label}
      whileHover="hover"
      whileTap="press"
      initial={false}
    >
      <motion.span
        className="absolute inset-1"
        variants={{ hover: { scale: 1.08 }, press: { scale: 0.88 } }}
        transition={spatialFast}
      >
        <MorphShape
          shape={isDark ? "cookie9" : "sunny"}
          rotate={isDark ? 180 : 0}
          transition={spatialDefault}
          className="h-full w-full text-m3-secondary-container"
        />
      </motion.span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={isDark ? "moon" : "sun"}
          className="relative flex"
          initial={{ rotate: -120, scale: 0.3, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 120, scale: 0.3, opacity: 0 }}
          transition={{ ...spatialDefault, opacity: effectsFast }}
        >
          {isDark ? (
            <Moon className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Sun className="h-5 w-5" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

const OPTIONS: { value: ThemePref; label: string; icon: typeof Sun }[] = [
  { value: "system", label: "Système", icon: SunMoon },
  { value: "light", label: "Clair", icon: Sun },
  { value: "dark", label: "Sombre", icon: Moon },
];

/**
 * Groupe de boutons connectés M3 Expressive (Système / Clair / Sombre) :
 * l'option active devient une pilule, les autres gardent des coins intérieurs
 * resserrés.
 */
export function ThemeSegmented({ theme }: { theme: LandingTheme }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Thème">
      {OPTIONS.map((opt, i) => {
        const selected = theme.pref === opt.value;
        const first = i === 0;
        const last = i === OPTIONS.length - 1;
        const outer = 20;
        const inner = selected ? 20 : 6;
        const Icon = opt.icon;
        return (
          <motion.button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={(e) => theme.setPref(opt.value, centerOf(e))}
            className={`state-layer flex h-10 flex-1 items-center justify-center gap-1.5 type-label-l ${
              selected
                ? "bg-m3-secondary-container text-m3-on-secondary-container"
                : "bg-m3-surface-container-highest text-m3-on-surface-variant"
            }`}
            initial={false}
            animate={{
              borderTopLeftRadius: first || selected ? outer : inner,
              borderBottomLeftRadius: first || selected ? outer : inner,
              borderTopRightRadius: last || selected ? outer : inner,
              borderBottomRightRadius: last || selected ? outer : inner,
            }}
            whileTap={{ scale: 0.95 }}
            transition={spatialFast}
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            {opt.label}
          </motion.button>
        );
      })}
    </div>
  );
}
