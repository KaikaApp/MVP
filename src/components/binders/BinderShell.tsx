"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Binder } from "@/lib/types";
import { X, ChevronDown, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { spatialDefault, spatialFast, effectsDefault } from "@/components/m3";
import { BinderCover, OpenHint } from "./binder-cover";

interface BinderShellProps {
  children: React.ReactNode;
  activeBinder: Binder | null;
  tabs: { id: string; label: string; color: string; onClick: () => void; isActive: boolean }[];
}

/**
 * Tons M3 des intercalaires : « Tout » en neutre, puis rotation sur les
 * conteneurs tonals (la couleur hex fournie reste ignorée à l'affichage
 * pour suivre le thème clair / sombre).
 */
const TAB_TONES = [
  { tab: "bg-m3-secondary-container text-m3-on-secondary-container", dot: "bg-m3-secondary" },
  { tab: "bg-m3-tertiary-container text-m3-on-tertiary-container", dot: "bg-m3-tertiary" },
  { tab: "bg-m3-success-container text-m3-on-success-container", dot: "bg-m3-success" },
  { tab: "bg-m3-primary-container text-m3-on-primary-container", dot: "bg-m3-primary" },
];
const NEUTRAL_TONE = { tab: "bg-m3-surface-container-highest text-m3-on-surface-variant", dot: "bg-m3-outline" };
const tabTone = (index: number) => (index === 0 ? NEUTRAL_TONE : TAB_TONES[(index - 1) % TAB_TONES.length]);

const iconBtn =
  "state-layer flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-m3-surface-container-high text-m3-on-surface-variant";

export function BinderShell({ children, activeBinder, tabs }: BinderShellProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [showMobileTabs, setShowMobileTabs] = useState(false);

  // Calculer la hauteur du tab en fonction de la longueur du texte
  const getTabHeight = (label: string, isActive: boolean) => {
    if (!isActive) return 80;
    const baseHeight = 80;
    const charHeight = 7;
    const calculatedHeight = Math.max(baseHeight, label.length * charHeight + 20);
    return Math.min(calculatedHeight, 160);
  };

  // Tab actif pour mobile
  const activeTab = tabs.find(t => t.isActive);

  const activeIndex = tabs.findIndex((t) => t.isActive);

  return (
    <div className="flex min-h-[calc(100vh-6rem)] w-full flex-col gap-2 p-0 sm:min-h-[calc(100vh-8rem)] sm:gap-4 sm:p-2 lg:flex-row">
      {/* Couverture fermée */}
      <AnimatePresence mode="wait">
        {!isOpen && (
          <motion.div
            key="cover"
            initial={{ rotateY: -70, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -70, opacity: 0 }}
            transition={{ rotateY: spatialDefault, opacity: effectsDefault }}
            style={{ transformOrigin: "left center", transformPerspective: 2000 }}
            className="flex flex-1 flex-col items-center justify-center"
          >
            <div className="w-full max-w-md lg:max-w-lg">
              <Link
                href="/binders"
                className="state-layer mb-4 inline-flex h-10 items-center gap-2 rounded-full px-4 type-label-l text-m3-on-surface-variant"
              >
                <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
                Retour aux classeurs
              </Link>
              <motion.button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label={`Ouvrir le classeur ${activeBinder?.name ?? ""}`}
                className="block w-full rounded-[36px] text-left focus-visible:outline-offset-4"
                initial="rest"
                animate="rest"
                whileHover="hover"
                whileTap="press"
              >
                <BinderCover binder={activeBinder} size="hero" footer={<OpenHint />} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Classeur ouvert */}
      <AnimatePresence mode="wait">
        {isOpen && (
          <>
            {/* Page principale */}
            <motion.div
              key="page"
              initial={{ rotateY: 60, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: 60, opacity: 0 }}
              transition={{ rotateY: spatialDefault, opacity: effectsDefault }}
              style={{ transformOrigin: "left center", transformPerspective: 2000 }}
              className="relative flex flex-1 flex-col overflow-hidden rounded-[28px] bg-m3-surface-container-low text-m3-on-surface lg:rounded-r-[12px]"
            >
              {/* Reliure (ombre douce côté gauche) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-4 bg-gradient-to-r from-m3-on-surface/[0.07] to-transparent sm:block"
              />

              {/* En-tête mobile : retour, fermer, sélecteur de chapitre */}
              <div className="sticky top-0 z-20 bg-m3-surface-container-low lg:hidden">
                <div className="flex items-center gap-2 p-3">
                  <Link href="/binders" className={iconBtn} aria-label="Retour aux classeurs" title="Retour aux classeurs">
                    <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className={iconBtn}
                    aria-label="Fermer le classeur"
                    title="Fermer le classeur"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowMobileTabs(!showMobileTabs)}
                    aria-expanded={showMobileTabs}
                    aria-controls="binder-mobile-tabs"
                    className="state-layer ml-auto flex h-10 min-w-0 items-center gap-2 rounded-full bg-m3-secondary-container pl-3 pr-2 text-m3-on-secondary-container"
                  >
                    <span className={cn("h-3 w-3 shrink-0 rounded-full", tabTone(Math.max(activeIndex, 0)).dot)} aria-hidden="true" />
                    <span className="max-w-[140px] truncate type-label-l">{activeTab?.label || "Tout"}</span>
                    <motion.span className="flex" animate={{ rotate: showMobileTabs ? 180 : 0 }} transition={spatialFast}>
                      <ChevronDown className="h-[18px] w-[18px]" aria-hidden="true" />
                    </motion.span>
                  </button>
                </div>

                <AnimatePresence>
                  {showMobileTabs && (
                    <motion.div
                      id="binder-mobile-tabs"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ height: spatialFast, opacity: effectsDefault }}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-wrap gap-2 px-3 pb-3" role="group" aria-label="Chapitres">
                        {tabs.map((tab, index) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              tab.onClick();
                              setShowMobileTabs(false);
                            }}
                            aria-pressed={tab.isActive}
                            className={cn(
                              "state-layer flex h-9 items-center gap-2 border px-4 type-label-l transition-[border-radius] duration-300",
                              tab.isActive
                                ? cn("rounded-[12px] border-transparent", tabTone(index).tab)
                                : "rounded-full border-m3-outline-variant text-m3-on-surface-variant"
                            )}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* En-tête bureau */}
              <div className="hidden items-center gap-2 p-4 pb-0 pl-8 lg:flex">
                <Link href="/binders" className={iconBtn} aria-label="Retour aux classeurs" title="Retour aux classeurs">
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className={iconBtn}
                  aria-label="Fermer le classeur"
                  title="Fermer le classeur"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Contenu défilant */}
              <div className="custom-scrollbar w-full flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 lg:pl-8 lg:pt-4">
                {children}
              </div>
            </motion.div>

            {/* Intercalaires (bureau) */}
            <motion.div
              key="tabs"
              className="hidden flex-col gap-1.5 pt-6 lg:flex"
              role="tablist"
              aria-orientation="vertical"
              aria-label="Chapitres"
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 40, opacity: 0 }}
              transition={{ x: { ...spatialDefault, delay: 0.15 }, opacity: { ...effectsDefault, delay: 0.15 } }}
            >
              {tabs.map((tab, index) => {
                const tabHeight = getTabHeight(tab.label, tab.isActive);
                const tone = tabTone(index);

                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={tab.isActive}
                    onClick={tab.onClick}
                    title={tab.label}
                    initial={{ x: 16, opacity: 0 }}
                    animate={{
                      x: 0,
                      opacity: 1,
                      height: tabHeight,
                      width: tab.isActive ? 60 : 44,
                      marginLeft: tab.isActive ? -8 : 0,
                      borderTopRightRadius: tab.isActive ? 20 : 12,
                      borderBottomRightRadius: tab.isActive ? 20 : 12,
                    }}
                    whileHover={tab.isActive ? undefined : { x: 4 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ ...spatialFast, opacity: { ...effectsDefault, delay: index * 0.04 } }}
                    className={cn(
                      "state-layer relative flex items-center justify-center overflow-hidden",
                      tone.tab,
                      tab.isActive ? "z-20 elev-2" : "z-10 elev-1"
                    )}
                  >
                    <span
                      className="whitespace-nowrap text-center type-label-s uppercase tracking-[0.1em] [writing-mode:vertical-rl]"
                      style={{ maxHeight: tab.isActive ? tabHeight - 16 : 68 }}
                    >
                      <span className="block overflow-hidden text-ellipsis">
                        {tab.isActive ? tab.label : tab.label.length > 10 ? tab.label.slice(0, 9) + "…" : tab.label}
                      </span>
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
