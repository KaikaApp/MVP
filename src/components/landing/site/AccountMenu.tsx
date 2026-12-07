"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, LogIn, LogOut, Settings, type LucideIcon } from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth";
import { Button } from "../m3/Button";
import { effectsFast, spatialFast } from "../m3/motion";
import { useSessionStatus, userDisplay, type SessionStatus } from "./session";

/* ------------------------------------------------------------------ */
/* Avatar                                                              */
/* ------------------------------------------------------------------ */

function Avatar({ url, initial, size = 40 }: { url: string | null; initial: string; size?: number }) {
  const style = { width: size, height: size };
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt=""
        referrerPolicy="no-referrer"
        style={style}
        className="shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span
      style={style}
      className="flex shrink-0 items-center justify-center rounded-full bg-m3-tertiary-container type-title-m text-m3-on-tertiary-container"
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Menu du compte (avatar)                                             */
/* ------------------------------------------------------------------ */

const MENU_LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/settings", label: "Paramètres", icon: Settings },
];

const menuItemClass =
  "state-layer flex h-12 w-full items-center gap-3 rounded-m3-m px-3 text-left type-label-l text-m3-on-surface outline-none focus-visible:outline-none focus-visible:bg-m3-on-surface/10";

/**
 * Bouton avatar + menu M3 (surface container, coins 16 px) : Tableau de bord,
 * Paramètres, Déconnexion. Clavier : flèches, Début/Fin, Échap (rend le focus
 * au bouton), Tab ferme le menu ; clic extérieur ferme aussi.
 */
function AccountMenuButton() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const { name, initial, avatarUrl, email } = userDisplay(user);
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const items = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  // Clic / appui en dehors du menu : fermeture sans voler le focus.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open, close]);

  // À l'ouverture, focus sur le premier élément du menu.
  useEffect(() => {
    if (open) requestAnimationFrame(() => items()[0]?.focus());
  }, [open]);

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const focusAt = (i: number) => list[(i + list.length) % list.length]?.focus();
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focusAt(index + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        focusAt(index - 1);
        break;
      case "Home":
        e.preventDefault();
        focusAt(0);
        break;
      case "End":
        e.preventDefault();
        focusAt(list.length - 1);
        break;
      case "Escape":
        e.preventDefault();
        close(true);
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  const onButtonKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
      close(true);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <motion.button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onButtonKeyDown}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Compte de ${name}`}
        title={name}
        className="relative flex h-12 w-12 items-center justify-center rounded-full"
        style={{ borderRadius: 9999 }}
        whileTap={{ scale: 0.92 }}
        transition={spatialFast}
      >
        <span
          className={`flex rounded-full ring-offset-2 ring-offset-m3-surface transition-shadow duration-200 ${
            open ? "ring-2 ring-m3-primary" : "ring-0"
          }`}
        >
          <Avatar url={avatarUrl} initial={initial} />
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label="Menu du compte"
            onKeyDown={onMenuKeyDown}
            className="absolute right-0 top-full z-10 mt-2 w-72 origin-top-right rounded-m3-l bg-m3-surface-container p-2 elev-3"
            initial={{ opacity: 0, scale: 0.9, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4, transition: { ...effectsFast } }}
            transition={{ scale: spatialFast, y: spatialFast, opacity: effectsFast }}
          >
            <div className="mb-1 flex items-center gap-3 rounded-m3-m bg-m3-surface-container-highest p-3">
              <Avatar url={avatarUrl} initial={initial} size={44} />
              <div className="min-w-0">
                <p className="truncate type-title-s text-m3-on-surface">{name}</p>
                {email && <p className="truncate type-body-s text-m3-on-surface-variant">{email}</p>}
              </div>
            </div>
            {MENU_LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                tabIndex={-1}
                className={menuItemClass}
                onClick={() => setOpen(false)}
              >
                <Icon className="h-5 w-5 text-m3-on-surface-variant" aria-hidden="true" />
                {label}
              </Link>
            ))}
            <div className="mx-3 my-1 h-px bg-m3-outline-variant" role="separator" />
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={handleSignOut}
              disabled={signingOut}
              className={`${menuItemClass} disabled:opacity-60`}
            >
              <LogOut className="h-5 w-5 text-m3-on-surface-variant" aria-hidden="true" />
              {signingOut ? "Déconnexion..." : "Déconnexion"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Emplacement compte de la barre                                      */
/* ------------------------------------------------------------------ */

/**
 * Les deux variantes (connecté / déconnecté) sont empilées dans la même cellule
 * de grille : la cellule prend la largeur de la plus grande, donc aucun saut de
 * mise en page quand la session est connue. Tant qu'elle ne l'est pas, les deux
 * restent invisibles (et inertes) sous un placeholder neutre de même taille.
 */
export function AccountSlot() {
  const status = useSessionStatus();
  const visible = (s: SessionStatus) => status === s;
  const layer = (s: SessionStatus) =>
    `flex items-center justify-end gap-2 [grid-area:1/1] transition-opacity duration-200 ${
      visible(s) ? "opacity-100" : "pointer-events-none invisible opacity-0"
    }`;

  return (
    <div className="grid items-center" aria-busy={status === "pending" || undefined}>
      <div className={layer("signed-out")} inert={!visible("signed-out")} aria-hidden={!visible("signed-out")}>
        <Link
          href="/auth/login"
          aria-label="Connexion"
          title="Connexion"
          className="state-layer flex h-12 w-12 items-center justify-center rounded-full text-m3-primary sm:hidden"
        >
          <LogIn className="h-5 w-5" aria-hidden="true" />
        </Link>
        <Button href="/auth/login" variant="text" size="s" className="hidden sm:inline-flex">
          Connexion
        </Button>
        <Button href="/auth/register" size="s" className="hidden sm:inline-flex">
          Commencer
        </Button>
      </div>

      <div className={layer("signed-in")} inert={!visible("signed-in")} aria-hidden={!visible("signed-in")}>
        <Button href="/dashboard" variant="tonal" size="s" icon={LayoutDashboard} className="hidden sm:inline-flex">
          Mon espace
        </Button>
        {status === "signed-in" ? <AccountMenuButton /> : <span className="h-12 w-12" />}
      </div>

      <AnimatePresence>
        {status === "pending" && (
          <motion.span
            key="placeholder"
            className="flex h-10 items-center justify-end self-center [grid-area:1/1]"
            initial={false}
            exit={{ opacity: 0 }}
            transition={effectsFast}
            aria-hidden="true"
          >
            <span className="h-10 w-10 animate-pulse rounded-full bg-m3-surface-container-highest sm:w-full" />
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section compte du menu mobile                                       */
/* ------------------------------------------------------------------ */

export function MobileAccountSection({ onNavigate }: { onNavigate?: () => void }) {
  const status = useSessionStatus();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const [signingOut, setSigningOut] = useState(false);
  const { name, initial, avatarUrl, email } = userDisplay(user);

  if (status === "pending") {
    return <div className="h-14 animate-pulse rounded-m3-l bg-m3-surface-container-highest" aria-hidden="true" />;
  }

  if (status === "signed-out") {
    return (
      <div className="grid grid-cols-2 gap-2">
        <Button href="/auth/login" variant="outlined" size="m" className="w-full">
          Connexion
        </Button>
        <Button href="/auth/register" size="m" className="w-full">
          Commencer
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-m3-l bg-m3-surface-container-highest p-2">
      <div className="flex items-center gap-3 p-2">
        <Avatar url={avatarUrl} initial={initial} size={44} />
        <div className="min-w-0 flex-1">
          <p className="truncate type-title-s text-m3-on-surface">{name}</p>
          {email && <p className="truncate type-body-s text-m3-on-surface-variant">{email}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 p-1">
        <Button href="/dashboard" size="m" icon={LayoutDashboard} className="w-full">
          Mon espace
        </Button>
        <Button href="/settings" variant="outlined" size="m" icon={Settings} className="w-full">
          Paramètres
        </Button>
      </div>
      <button
        type="button"
        onClick={async () => {
          setSigningOut(true);
          try {
            await signOut();
          } finally {
            setSigningOut(false);
            onNavigate?.();
          }
        }}
        disabled={signingOut}
        className="state-layer mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-full type-label-l text-m3-on-surface-variant disabled:opacity-60"
      >
        <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
        {signingOut ? "Déconnexion..." : "Déconnexion"}
      </button>
    </div>
  );
}
