"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  CalendarCheck,
  MessageCircle,
  NotebookPen,
  User,
  type LucideIcon,
} from "lucide-react";
import { effectsDefault, inViewOnce, spatialDefault } from "./m3";

/*
 * Faux téléphone qui affiche une miniature d'un écran de l'app mobile.
 * Les écrans reprennent la structure des pages Flutter (Kaika/lib/features).
 * Tout est décoratif : le cadre porte aria-hidden.
 */

/** Onglets de la barre du bas de l'app (core/widgets/kaika_bottom_nav_bar.dart). */
const TABS: { icon: LucideIcon; label: string }[] = [
  { icon: CalendarCheck, label: "Aujourd'hui" },
  { icon: NotebookPen, label: "Notes" },
  { icon: MessageCircle, label: "Emma" },
  { icon: BookOpen, label: "Fables" },
  { icon: User, label: "Moi" },
];

export type PhoneTab = 0 | 1 | 2 | 3 | 4;

/**
 * Apparition en cascade des blocs de l'écran.
 * `mount` : au montage (hero) ; sinon à l'entrée dans le viewport.
 */
export function phoneReveal(i: number, mount = false) {
  const delay = (mount ? 0.8 : 0.25) + i * 0.1;
  const transition = { y: { ...spatialDefault, delay }, opacity: { ...effectsDefault, delay } };
  return mount
    ? { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition }
    : {
        initial: { opacity: 0, y: 10 },
        whileInView: { opacity: 1, y: 0 },
        viewport: inViewOnce,
        transition,
      };
}

export function PhoneFrame({
  children,
  tab,
  className = "h-[22rem] w-44 sm:h-96 sm:w-48",
  screenClassName = "px-2.5 pt-9 sm:px-3 sm:pt-10",
  mount = false,
}: {
  children: ReactNode;
  /** Onglet actif de la barre du bas ; absent = pas de barre (écran poussé). */
  tab?: PhoneTab;
  className?: string;
  screenClassName?: string;
  mount?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`shrink-0 rounded-[2.5rem] bg-m3-inverse-surface p-2 elev-4 ${className}`}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[2rem] bg-m3-surface text-left">
        <div className="absolute left-1/2 top-2.5 z-20 h-5 w-16 -translate-x-1/2 rounded-full bg-m3-inverse-surface" />
        <div className={`absolute inset-0 flex flex-col ${screenClassName}`}>{children}</div>
        {tab !== undefined && <PhoneNavBar active={tab} mount={mount} />}
      </div>
    </div>
  );
}

function PhoneNavBar({ active, mount }: { active: PhoneTab; mount: boolean }) {
  return (
    <motion.div
      {...phoneReveal(4, mount)}
      className="absolute inset-x-2 bottom-2 z-10 flex items-center justify-between rounded-full border border-m3-outline-variant bg-m3-surface-container-high px-1.5 py-1 elev-2"
    >
      {TABS.map(({ icon: Icon, label }, i) => (
        <span
          key={label}
          className={
            i === active
              ? "flex h-5 w-7 items-center justify-center rounded-full bg-m3-primary-container text-m3-on-primary-container"
              : "flex h-5 w-5 items-center justify-center text-m3-on-surface-variant"
          }
        >
          <Icon className="h-3 w-3" />
        </span>
      ))}
    </motion.div>
  );
}

/** En-tête d'un écran poussé : flèche retour, titre, action éventuelle. */
export function PhoneAppBar({
  title,
  subtitle,
  trailing,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-m3-surface-container-high">
        <svg viewBox="0 0 24 24" className="h-2.5 w-2.5 text-m3-on-surface" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-semibold leading-tight text-m3-on-surface">{title}</p>
        {subtitle && (
          <p className="truncate text-[6.5px] leading-tight text-m3-on-surface-variant">{subtitle}</p>
        )}
      </div>
      {trailing}
    </div>
  );
}
