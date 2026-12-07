"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, LayoutGroup, motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, Menu, X } from "lucide-react";
import { KaikaLogo } from "@/components/app/kaika-logo";
import { Button } from "../m3/Button";
import { WavyProgress } from "../m3/WavyProgress";
import { effectsDefault, effectsFast, spatialDefault, spatialFast } from "../m3/motion";
import { ThemeSegmented, ThemeToggle, useLandingTheme } from "../m3/theme";
import { AccountSlot, MobileAccountSection } from "./AccountMenu";

export interface HeaderSection {
  id: string;
  label: string;
}

interface SiteHeaderProps {
  /** Ancres de sections (landing). Sans sections : pas de menu mobile. */
  sections?: HeaderSection[];
  activeSection?: string | null;
  /** Défilement vers une section (gère le reduced motion côté page). */
  onSectionClick?: (id: string) => void;
  onLogoClick?: () => void;
  /** Bouton retour (pages du footer). */
  back?: { href: string; label: string };
}

/** Distance minimale avant de pouvoir masquer la barre en descendant. */
const HIDE_AFTER = 160;
/** Ignore les micro-mouvements (inertie trackpad). */
const SCROLL_DELTA = 6;

/**
 * Barre de navigation flottante M3 Expressive partagée par la landing et les
 * pages publiques :
 * - transparente en haut de page, puis pilule surface-container compactée ;
 * - masquée quand on descend, réaffichée dès qu'on remonte (jamais masquée si
 *   le focus clavier ou un menu est dedans) ;
 * - indicateur de section actif partagé (desktop) + rappel de la section sous
 *   le logo sur mobile ;
 * - emplacement compte : Connexion / Commencer, ou Mon espace + menu avatar.
 */
export function SiteHeader({ sections = [], activeSection = null, onSectionClick, onLogoClick, back }: SiteHeaderProps) {
  const theme = useLandingTheme();
  const hasMenu = sections.length > 0;
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pendingSection = useRef<string | null>(null);
  /** Pendant un défilement lancé par la nav, on ne masque pas la barre. */
  const holding = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 380, damping: 0.8 * 2 * Math.sqrt(380) });

  // Compaction + masquage directionnel (listener passif, mises à jour par seuils).
  useEffect(() => {
    let lastY = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const delta = y - lastY;
      if (Math.abs(delta) < SCROLL_DELTA && y > 0) return;
      if (y <= HIDE_AFTER || delta < 0) setHidden(false);
      else if (delta > 0 && !holding.current) setHidden(true);
      lastY = y;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Menu mobile : Échap ferme et rend le focus ; passage en desktop ferme.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [menuOpen]);

  const goToSection = (id: string) => {
    if (holding.current) clearTimeout(holding.current);
    holding.current = setTimeout(() => (holding.current = null), 1200);
    setHidden(false);
    onSectionClick?.(id);
  };

  const onSectionLink = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!onSectionClick) return;
    e.preventDefault();
    if (menuOpen) {
      // Le repli animé du menu annulerait un scroll fluide lancé en même temps.
      pendingSection.current = id;
      setMenuOpen(false);
      return;
    }
    goToSection(id);
  };

  const flushPendingSection = () => {
    const id = pendingSection.current;
    pendingSection.current = null;
    if (id) goToSection(id);
  };

  const floating = scrolled || menuOpen;
  const isHidden = hidden && !menuOpen && !focusWithin;
  const activeLabel = sections.find((s) => s.id === activeSection)?.label;

  return (
    <>
      {/* Voile derrière le menu mobile ouvert : un appui ferme le menu. */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="scrim"
            className="fixed inset-0 z-40 lg:hidden"
            style={{ backgroundColor: "rgb(var(--m3-shadow) / 0.32)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={effectsDefault}
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <motion.header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-4 sm:pt-3"
        initial={false}
        animate={{ y: isHidden ? "-120%" : "0%" }}
        transition={spatialDefault}
        // Seul un focus clavier garde la barre affichée (un clic souris laisse le
        // focus sur le lien cliqué, ce qui bloquerait le masquage).
        onFocus={(e) => setFocusWithin(e.target.matches(":focus-visible"))}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
        }}
      >
        <a
          href="#contenu"
          className="sr-only rounded-full bg-m3-primary px-5 py-3 type-label-l text-m3-on-primary focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10"
        >
          Aller au contenu
        </a>

        <div className="relative mx-auto max-w-6xl">
          {/* Fond : transparent en haut de page, pilule flottante ensuite. */}
          <motion.div
            className="absolute inset-0 bg-m3-surface-container/90 backdrop-blur-xl elev-2"
            initial={false}
            animate={{ opacity: floating ? 1 : 0, borderRadius: floating ? 28 : 0 }}
            transition={{ opacity: effectsDefault, borderRadius: spatialDefault }}
          />

          <div
            className={`relative flex items-center gap-2 px-2 transition-[padding] duration-300 sm:gap-3 sm:px-4 ${
              scrolled ? "py-1.5" : "py-2.5"
            }`}
            style={{ transitionTimingFunction: "var(--m3-ease-spatial-default)" }}
          >
            <Link
              href="/"
              className="group flex min-w-0 shrink-0 items-center gap-2.5 rounded-full pr-2"
              onClick={onLogoClick}
              aria-label="Kaika, accueil"
            >
              <motion.span
                className="block h-10 w-10 shrink-0"
                whileHover={{ rotate: -10, scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                transition={spatialFast}
              >
                <KaikaLogo size={40} className="rounded-m3-l" priority />
              </motion.span>
              <span className="flex min-w-0 flex-col">
                <span className="font-serif text-xl leading-6 tracking-tight text-m3-on-surface">Kaika</span>
                {/* Rappel de la section en cours (mobile / tablette). */}
                <AnimatePresence mode="popLayout" initial={false}>
                  {hasMenu && scrolled && activeLabel && (
                    <motion.span
                      key={activeLabel}
                      className="truncate type-label-m leading-4 text-m3-primary lg:hidden"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ y: spatialFast, opacity: effectsFast }}
                      aria-hidden="true"
                    >
                      {activeLabel}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </Link>

            {/* Navigation desktop : indicateur partagé qui glisse d'une ancre à l'autre. */}
            <div className="flex min-w-0 flex-1 justify-center">
              {hasMenu && (
                <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Sections de la page">
                  <LayoutGroup id="site-nav">
                    {sections.map((item) => {
                      const isActive = activeSection === item.id;
                      return (
                        <a
                          key={item.id}
                          href={`#${item.id}`}
                          onClick={(e) => onSectionLink(e, item.id)}
                          className={`state-layer relative flex h-10 items-center rounded-full px-4 type-label-l transition-colors duration-200 ${
                            isActive
                              ? "font-semibold text-m3-on-secondary-container"
                              : "text-m3-on-surface-variant hover:text-m3-on-surface"
                          }`}
                          aria-current={isActive ? "location" : undefined}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="site-nav-indicator"
                              className="absolute inset-0 -z-10 rounded-full bg-m3-secondary-container"
                              transition={spatialDefault}
                            />
                          )}
                          {item.label}
                        </a>
                      );
                    })}
                  </LayoutGroup>
                </nav>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
              <ThemeToggle theme={theme} />
              {back && (
                <Button href={back.href} variant="text" size="s" icon={ArrowLeft} className="px-3 sm:px-4">
                  {back.label}
                </Button>
              )}
              <AccountSlot />

              {hasMenu && (
                <motion.button
                  ref={menuButtonRef}
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="state-layer relative flex h-12 w-12 items-center justify-center text-m3-on-surface lg:hidden"
                  aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                  aria-expanded={menuOpen}
                  aria-controls="site-mobile-menu"
                  initial={false}
                  animate={{ borderRadius: menuOpen ? 16 : 24 }}
                  whileTap={{ scale: 0.9 }}
                  transition={spatialFast}
                  style={{ borderRadius: 24 }}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={menuOpen ? "close" : "open"}
                      initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                      animate={{ rotate: 0, scale: 1, opacity: 1 }}
                      exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                      transition={{ ...spatialFast, opacity: effectsFast }}
                      className="flex"
                    >
                      {menuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              )}
            </div>
          </div>

          {/* Progression de lecture */}
          <motion.div
            className="pointer-events-none relative -mt-1.5 px-6"
            initial={false}
            animate={{ opacity: scrolled && !menuOpen ? 1 : 0 }}
            transition={effectsDefault}
            aria-hidden="true"
          >
            <WavyProgress progress={progress} className="h-4 w-full" trackClassName="stroke-m3-outline-variant/50" />
          </motion.div>

          {/* Menu mobile */}
          {hasMenu && (
            <AnimatePresence initial={false} onExitComplete={flushPendingSection}>
              {menuOpen && (
                <motion.div
                  id="site-mobile-menu"
                  className="relative overflow-hidden lg:hidden"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0, transition: { height: effectsDefault, opacity: effectsFast } }}
                  transition={{ height: spatialDefault, opacity: effectsDefault }}
                >
                  <motion.div
                    className="max-h-[calc(100dvh-6rem)] space-y-1 overflow-y-auto px-3 pb-4 pt-1"
                    initial="hidden"
                    animate="show"
                    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
                  >
                    <nav aria-label="Sections de la page">
                      {sections.map((item) => {
                        const isActive = activeSection === item.id;
                        return (
                          <motion.a
                            key={item.id}
                            href={`#${item.id}`}
                            onClick={(e) => onSectionLink(e, item.id)}
                            aria-current={isActive ? "location" : undefined}
                            variants={{
                              hidden: { opacity: 0, x: -16 },
                              show: { opacity: 1, x: 0, transition: { x: spatialFast, opacity: effectsFast } },
                            }}
                            className={`state-layer mb-1 flex h-14 w-full items-center justify-between rounded-m3-l px-4 type-title-m ${
                              isActive
                                ? "bg-m3-secondary-container text-m3-on-secondary-container"
                                : "text-m3-on-surface"
                            }`}
                          >
                            {item.label}
                            {isActive && <span className="h-2 w-2 rounded-full bg-m3-primary" aria-hidden="true" />}
                          </motion.a>
                        );
                      })}
                    </nav>
                    <motion.div
                      className="px-1 pt-3"
                      variants={{
                        hidden: { opacity: 0, y: 12 },
                        show: { opacity: 1, y: 0, transition: { y: spatialFast, opacity: effectsFast } },
                      }}
                    >
                      <p className="type-label-m mb-2 px-1 text-m3-on-surface-variant">Thème</p>
                      <ThemeSegmented theme={theme} />
                    </motion.div>
                    <motion.div
                      className="pt-4"
                      variants={{
                        hidden: { opacity: 0, y: 12 },
                        show: { opacity: 1, y: 0, transition: { y: spatialFast, opacity: effectsFast } },
                      }}
                    >
                      <MobileAccountSection onNavigate={() => setMenuOpen(false)} />
                    </motion.div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </motion.header>
    </>
  );
}
