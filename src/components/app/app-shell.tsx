"use client";

import { ReactNode, useState, useMemo, useEffect, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence, LayoutGroup, MotionConfig } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/auth";
import { cn } from "@/lib/utils";
import {
  Home,
  LogOut,
  PenLine,
  Menu,
  X,
  CalendarDays,
  FolderOpen,
  Settings,
  ChevronLeft,
  MessageCircle,
  BookOpen,
  Heart,
  HeartHandshake,
  Cat,
  Users,
  Palette,
  NotebookPen,
  Lightbulb,
  BarChart3,
  Crown,
  ShieldCheck,
  MessageCircleHeart,
} from "lucide-react";
import { KaikaLogo } from "@/components/app/kaika-logo";
import { isFeatureEnabled, Feature } from "@/lib/feature-flags";
import { createClient } from "@/lib/supabase/client";
import { useNotesStore } from "@/lib/stores/notes";
import { useBindersStore } from "@/lib/stores/binders";
import { useAvatarUrl } from "@/lib/profile/avatar";
import { UserSettingsSync } from "@/components/app/user-settings-sync";
import {
  M3_ROOT_ID,
  M3_THEME_ATTR,
  M3_THEME_STORAGE_KEY,
  ThemeToggle,
  effectsDefault,
  effectsFast,
  spatialDefault,
  spatialFast,
  useM3Theme,
} from "@/components/m3";

interface AppShellProps {
  children: ReactNode;
}

interface NavItem {
  href: string;
  icon: React.ElementType;
  label: string;
  color: string;
  feature?: Feature;
  /** Réservé aux administrateurs (RPC is_admin). */
  adminOnly?: boolean;
}

interface NavGroup {
  id: string;
  /** Titre affiché au-dessus du groupe (rail déployé et menu mobile). */
  title?: string;
  items: NavItem[];
}

// Tous les items de navigation, groupés, avec leur feature associée
const allNavGroups: NavGroup[] = [
  {
    id: "write",
    items: [
      { href: "/dashboard", icon: Home, label: "Accueil", color: "text-dusty", feature: "dashboard" },
      { href: "/notes", icon: NotebookPen, label: "Mes notes", color: "text-coral-400", feature: "notes" },
      { href: "/daily", icon: CalendarDays, label: "Journal quotidien", color: "text-lilas-500", feature: "daily" },
      { href: "/binders", icon: FolderOpen, label: "Classeurs", color: "text-gold-500", feature: "binders" },
      { href: "/story", icon: MessageCircle, label: "Mode Story", color: "text-plum-500", feature: "story" },
      { href: "/ideas", icon: Lightbulb, label: "Idées d'écriture", color: "text-amber-500", feature: "ideas" },
      { href: "/notes/new", icon: PenLine, label: "Nouvelle note", color: "text-coral-400", feature: "notes" },
    ],
  },
  {
    id: "together",
    title: "Ensemble",
    items: [
      { href: "/fables", icon: BookOpen, label: "Fables", color: "text-coral-400", feature: "fables" },
      { href: "/coedition", icon: Users, label: "Co-édition", color: "text-indigo-500", feature: "coedition" },
      { href: "/complice", icon: Heart, label: "Complice", color: "text-dusty", feature: "complice" },
      { href: "/sos", icon: HeartHandshake, label: "Entraide", color: "text-rose-500", feature: "sos" },
      { href: "/emma", icon: MessageCircleHeart, label: "Emma", color: "text-plum-500", feature: "emma" },
    ],
  },
  {
    id: "universe",
    title: "Mon univers",
    items: [
      { href: "/kaidex", icon: Cat, label: "Kaidex", color: "text-lilas-500", feature: "kaidex" },
      { href: "/atelier", icon: Palette, label: "Atelier", color: "text-amber-500", feature: "atelier" },
      { href: "/recap", icon: BarChart3, label: "Récap", color: "text-lilas-500", feature: "dashboard" },
      { href: "/kaika-plus", icon: Crown, label: "Kaika+", color: "text-gold-500", feature: "premium" },
    ],
  },
  {
    id: "admin",
    title: "Administration",
    items: [
      { href: "/admin/moderation", icon: ShieldCheck, label: "Modération", color: "text-dusty", feature: "admin", adminOnly: true },
      { href: "/admin/utilisateurs", icon: Users, label: "Utilisateurs", color: "text-dusty", feature: "admin", adminOnly: true },
    ],
  },
];

// Filtrer les items selon les features activées (et le rôle admin)
function getFilteredNavGroups(isAdmin: boolean): NavGroup[] {
  return allNavGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.adminOnly && !isAdmin) return false;
        if (!item.feature) return true;
        return isFeatureEnabled(item.feature);
      }),
    }))
    .filter((group) => group.items.length > 0);
}

const bottomNavItems = [
  { href: "/settings", icon: Settings, label: "Paramètres" },
];

function isNavItemActive(pathname: string, href: string) {
  if (pathname === href) return true;
  if (href === "/dashboard") return false;
  // « Nouvelle note » a sa propre entrée : « Mes notes » ne s'allume pas dessus.
  if (href === "/notes" && pathname === "/notes/new") return false;
  return pathname.startsWith(`${href}/`);
}

/**
 * Pages déjà passées en Material 3 Expressive. Les autres gardent leur
 * habillage d'origine (classe `m3-legacy`) le temps de la migration.
 */
const M3_ROUTES = ["/dashboard", "/notes", "/ideas", "/u", "/daily", "/journal", "/binders", "/kaidex", "/atelier", "/settings", "/story", "/fables", "/complice", "/coedition", "/sos", "/emma", "/admin", "/recap", "/album", "/mot-du-jour", "/kaika-plus"];

function isM3Route(pathname: string) {
  return M3_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

const RAIL_EXPANDED = 280;
const RAIL_COLLAPSED = 80;

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* ------------------------------------------------------------------ */
/* Élément de navigation : pilule active partagée (layoutId) qui glisse */
/* d'un lien à l'autre, state layer au survol, icône qui rebondit.      */
/* ------------------------------------------------------------------ */

function NavEntry({
  href,
  icon: Icon,
  label,
  active,
  collapsed = false,
  indicatorId,
  onNavigate,
  large = false,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  active: boolean;
  collapsed?: boolean;
  indicatorId: string;
  onNavigate?: () => void;
  large?: boolean;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        "state-layer relative flex items-center rounded-full",
        large ? "h-14 gap-4 px-5" : "h-12 gap-3 px-4",
        collapsed && "justify-center px-0",
        active
          ? "text-m3-on-secondary-container"
          : "text-m3-on-surface-variant hover:text-m3-on-surface"
      )}
    >
      {active && (
        <motion.span
          layoutId={indicatorId}
          className="absolute inset-0 -z-10 rounded-full bg-m3-secondary-container"
          transition={spatialDefault}
          aria-hidden="true"
        />
      )}
      <motion.span
        key={active ? "on" : "off"}
        className="flex shrink-0"
        initial={active ? { scale: 0.6, rotate: -12 } : false}
        animate={{ scale: 1, rotate: 0 }}
        transition={spatialFast}
      >
        <Icon
          strokeWidth={active ? 2.2 : 1.8}
          className={large ? "h-6 w-6" : "h-[1.3rem] w-[1.3rem]"}
          aria-hidden="true"
        />
      </motion.span>
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0, transition: { ...effectsDefault, delay: 0.08 } }}
            exit={{ opacity: 0, x: -6, transition: effectsFast }}
            className={cn(
              "min-w-0 truncate whitespace-nowrap",
              large ? "type-title-m" : "type-label-l",
              active ? "font-semibold" : "font-medium"
            )}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

function Avatar({
  url,
  initial,
  className,
}: {
  url: string | null;
  initial: string;
  className?: string;
}) {
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt=""
        referrerPolicy="no-referrer"
        className={cn("h-10 w-10 shrink-0 rounded-full object-cover", className)}
      />
    );
  }
  return (
    <div
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-m3-tertiary-container type-title-m text-m3-on-tertiary-container",
        className
      )}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const theme = useM3Theme();

  const userId = user?.id ?? null;
  const [adminFor, setAdminFor] = useState<string | null>(null);
  const isAdmin = !!userId && adminFor === userId;

  // Filtrer les items de navigation selon le mode (MVP/Full) et le rôle
  const navGroups = useMemo(() => getFilteredNavGroups(isAdmin), [isAdmin]);

  // Changement de compte (ou déconnexion) : on vide les caches de notes et
  // de classeurs pour ne jamais montrer les écrits du compte précédent.
  const previousUserRef = useRef<string | null>(null);
  useEffect(() => {
    const previous = previousUserRef.current;
    previousUserRef.current = userId;
    if (previous && previous !== userId) {
      useNotesStore.getState().reset();
      useBindersStore.getState().reset();
    }
  }, [userId]);

  // Entrées « Administration » : seulement si la RPC is_admin() répond vrai.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.resolve(createClient().rpc("is_admin"))
      .then(({ data, error }) => {
        if (!cancelled && !error && data === true) setAdminFor(userId);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [userId]);
  const legacy = !isM3Route(pathname);

  // Thème mémorisé appliqué avant la peinture, y compris après une navigation
  // côté client depuis la landing (le script anti-flash ne rejoue pas).
  useIsoLayoutEffect(() => {
    try {
      const pref = localStorage.getItem(M3_THEME_STORAGE_KEY);
      const root = document.getElementById(M3_ROOT_ID);
      if (root && (pref === "light" || pref === "dark")) root.setAttribute(M3_THEME_ATTR, pref);
    } catch {
      /* stockage indisponible */
    }
  }, []);

  // Barre supérieure mobile : passe en surface-container dès que le contenu défile dessous.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Échap ferme le menu mobile.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/auth/login");
  };

  const getUserInitial = () => {
    if (user?.user_metadata?.first_name) {
      return user.user_metadata.first_name[0].toUpperCase();
    }
    if (user?.user_metadata?.full_name) {
      return user.user_metadata.full_name[0].toUpperCase();
    }
    return user?.email?.[0]?.toUpperCase() || "?";
  };

  // Avatar privé (`avatars:{chemin}`, comme le mobile) résolu en URL signée.
  const avatarSrc = useAvatarUrl(user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null);

  const getUserName = () => {
    if (user?.user_metadata?.full_name) {
      return user.user_metadata.full_name;
    }
    if (user?.user_metadata?.name) {
      return user.user_metadata.name;
    }
    return user?.email?.split("@")[0] || "Utilisateur";
  };

  const collapsed = sidebarCollapsed;

  return (
    <MotionConfig reducedMotion="user">
      <UserSettingsSync userId={userId} />
      <div className="flex min-h-screen bg-m3-surface">
        {/* ============================================================ */}
        {/* Desktop : rail de navigation M3 Expressive (étendu / réduit) */}
        {/* ============================================================ */}
        <motion.aside
          initial={false}
          animate={{ width: collapsed ? RAIL_COLLAPSED : RAIL_EXPANDED }}
          transition={spatialDefault}
          className="fixed bottom-0 left-0 top-0 z-40 hidden flex-col bg-m3-surface-container-low lg:flex"
        >
          {/* Poignée réduire / développer, à cheval sur le bord du rail */}
          <motion.button
            type="button"
            aria-label={collapsed ? "Développer le menu" : "Réduire le menu"}
            aria-expanded={!collapsed}
            title={collapsed ? "Développer le menu" : "Réduire le menu"}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="absolute -right-4 top-[1.6rem] z-10 flex h-8 w-8 items-center justify-center rounded-full border border-m3-outline-variant bg-m3-surface-container-highest text-m3-on-surface-variant elev-1 transition-colors hover:text-m3-on-surface"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.88 }}
            transition={spatialFast}
          >
            <motion.span
              className="flex"
              animate={{ rotate: collapsed ? 180 : 0 }}
              transition={spatialDefault}
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </motion.span>
          </motion.button>

          {/* Logo + bascule de thème */}
          <div
            className={cn(
              "flex h-[5rem] shrink-0 items-center gap-2",
              collapsed ? "justify-center px-0" : "justify-between pl-5 pr-7"
            )}
          >
            <Link
              href="/dashboard"
              className="group/logo flex min-w-0 items-center gap-3 rounded-full"
              aria-label="Kaika, accueil"
            >
              <motion.span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-m3-surface-container-lowest elev-1"
                whileHover={{ rotate: -8, scale: 1.06, borderRadius: 22 }}
                whileTap={{ scale: 0.92 }}
                transition={spatialFast}
              >
                <KaikaLogo size={30} priority />
              </motion.span>
              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0, transition: { ...effectsDefault, delay: 0.08 } }}
                    exit={{ opacity: 0, x: -6, transition: effectsFast }}
                    className="type-headline-s whitespace-nowrap text-m3-on-surface"
                  >
                    Kaika
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
            {!collapsed && <ThemeToggle theme={theme} />}
          </div>

          <LayoutGroup id="rail">
            <div className="flex min-h-0 flex-1 flex-col">
              {/* Navigation principale */}
              <nav
                className="max-h-[min(62vh,calc(100dvh-15rem))] shrink-0 space-y-1 overflow-y-auto overscroll-contain px-3 py-2"
                aria-label="Navigation principale"
              >
                {navGroups.map((group, index) => (
                  <div key={group.id} role="group" aria-label={group.title} className="space-y-1">
                    {index > 0 &&
                      (collapsed || !group.title ? (
                        <div className="mx-4 my-2 h-px bg-m3-outline-variant" aria-hidden="true" />
                      ) : (
                        <p className="px-4 pb-1 pt-3 type-label-m text-m3-on-surface-variant">{group.title}</p>
                      ))}
                    {group.items.map((item) => (
                      <NavEntry
                        key={item.href}
                        href={item.href}
                        icon={item.icon}
                        label={item.label}
                        active={isNavItemActive(pathname, item.href)}
                        collapsed={collapsed}
                        indicatorId="rail-indicator"
                      />
                    ))}
                  </div>
                ))}
              </nav>

              <div className="min-h-2 flex-1" aria-hidden="true" />

              {/* Pied du rail */}
              <div className="shrink-0 space-y-1 px-3 pb-4 pt-2">
                {collapsed && (
                  <div className="flex justify-center pb-1">
                    <ThemeToggle theme={theme} />
                  </div>
                )}

                {bottomNavItems.map((item) => (
                  <NavEntry
                    key={item.href}
                    href={item.href}
                    icon={item.icon}
                    label={item.label}
                    active={isNavItemActive(pathname, item.href)}
                    collapsed={collapsed}
                    indicatorId="rail-indicator"
                  />
                ))}

                {user && (
                  <>
                    <div
                      className={cn(
                        "mt-2 flex items-center gap-3 rounded-[24px] bg-m3-surface-container-high p-2",
                        !collapsed && "pr-3",
                        collapsed && "justify-center bg-transparent p-0 py-1"
                      )}
                      title={collapsed ? `${getUserName()} · ${user.email ?? ""}` : undefined}
                    >
                      <Avatar url={avatarSrc} initial={getUserInitial()} />
                      <AnimatePresence initial={false}>
                        {!collapsed && (
                          <motion.div
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0, transition: { ...effectsDefault, delay: 0.08 } }}
                            exit={{ opacity: 0, x: -6, transition: effectsFast }}
                            className="min-w-0 flex-1"
                          >
                            <p className="truncate type-title-s text-m3-on-surface">{getUserName()}</p>
                            <p
                              className="mt-0.5 line-clamp-2 break-all type-body-s text-m3-on-surface-variant"
                              title={user.email ?? undefined}
                            >
                              {user.email}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <button
                      type="button"
                      onClick={handleSignOut}
                      aria-label={collapsed ? "Déconnexion" : undefined}
                      title={collapsed ? "Déconnexion" : undefined}
                      className={cn(
                        "state-layer group/signout flex h-12 w-full items-center gap-3 rounded-full px-4 text-m3-on-surface-variant transition-colors duration-200 hover:text-m3-error",
                        collapsed && "justify-center px-0"
                      )}
                    >
                      <LogOut
                        strokeWidth={1.8}
                        className="h-[1.2rem] w-[1.2rem] shrink-0 transition-transform duration-300 group-hover/signout:translate-x-0.5"
                        aria-hidden="true"
                      />
                      <AnimatePresence initial={false}>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0, transition: { ...effectsDefault, delay: 0.08 } }}
                            exit={{ opacity: 0, x: -6, transition: effectsFast }}
                            className="whitespace-nowrap type-label-l"
                          >
                            Déconnexion
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </>
                )}
              </div>
            </div>
          </LayoutGroup>
        </motion.aside>

        {/* ============================================================ */}
        {/* Mobile : barre d'application supérieure + menu déroulant      */}
        {/* ============================================================ */}
        <header
          className={cn(
            "fixed left-0 right-0 top-0 z-50 transition-colors duration-200 lg:hidden",
            scrolled || mobileMenuOpen ? "bg-m3-surface-container" : "bg-m3-surface"
          )}
        >
          <div className="flex h-16 items-center justify-between pl-4 pr-2">
            <Link href="/dashboard" className="flex items-center gap-2.5 rounded-full" aria-label="Kaika, accueil">
              <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-m3-surface-container-lowest elev-1">
                <KaikaLogo size={28} priority />
              </span>
              <span className="type-headline-s text-m3-on-surface">Kaika</span>
            </Link>

            <div className="flex items-center gap-1">
              <ThemeToggle theme={theme} />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="kaika-mobile-menu"
                className="state-layer relative flex h-12 w-12 items-center justify-center rounded-full text-m3-on-surface-variant"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={mobileMenuOpen ? "close" : "open"}
                    className="flex"
                    initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                    transition={{ ...spatialFast, opacity: effectsFast }}
                  >
                    {mobileMenuOpen ? (
                      <X className="h-6 w-6" aria-hidden="true" />
                    ) : (
                      <Menu className="h-6 w-6" aria-hidden="true" />
                    )}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </div>
        </header>

        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Voile */}
              <motion.div
                key="scrim"
                className="fixed inset-0 top-16 z-40 bg-black/40 lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={effectsDefault}
                onClick={() => setMobileMenuOpen(false)}
                aria-hidden="true"
              />
              <motion.div
                key="sheet"
                id="kaika-mobile-menu"
                className="fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain rounded-b-[28px] bg-m3-surface-container elev-3 lg:hidden"
                initial={{ clipPath: "inset(0% 0% 100% 0% round 0px 0px 28px 28px)" }}
                animate={{ clipPath: "inset(0% 0% 0% 0% round 0px 0px 28px 28px)" }}
                exit={{ clipPath: "inset(0% 0% 100% 0% round 0px 0px 28px 28px)" }}
                transition={spatialDefault}
              >
                <LayoutGroup id="sheet">
                  <motion.nav
                    className="space-y-1 p-3 pb-5"
                    aria-label="Navigation principale"
                    initial="hidden"
                    animate="show"
                    variants={{ show: { transition: { staggerChildren: 0.025, delayChildren: 0.04 } } }}
                  >
                    {navGroups.map((group, index) => (
                      <div key={group.id} role="group" aria-label={group.title} className="space-y-1">
                        {index > 0 && group.title && (
                          <motion.p
                            className="px-5 pb-1 pt-3 type-label-l text-m3-on-surface-variant"
                            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: effectsDefault } }}
                          >
                            {group.title}
                          </motion.p>
                        )}
                        {group.items.map((item) => (
                          <motion.div
                            key={item.href}
                            variants={{
                              hidden: { opacity: 0, y: -10 },
                              show: { opacity: 1, y: 0, transition: { y: spatialDefault, opacity: effectsDefault } },
                            }}
                          >
                            <NavEntry
                              href={item.href}
                              icon={item.icon}
                              label={item.label}
                              active={isNavItemActive(pathname, item.href)}
                              indicatorId="sheet-indicator"
                              onNavigate={() => setMobileMenuOpen(false)}
                              large
                            />
                          </motion.div>
                        ))}
                      </div>
                    ))}

                    <div className="mx-4 my-3 h-px bg-m3-outline-variant" aria-hidden="true" />

                    {bottomNavItems.map((item) => (
                      <motion.div
                        key={item.href}
                        variants={{
                          hidden: { opacity: 0, y: -10 },
                          show: { opacity: 1, y: 0, transition: { y: spatialDefault, opacity: effectsDefault } },
                        }}
                      >
                        <NavEntry
                          href={item.href}
                          icon={item.icon}
                          label={item.label}
                          active={isNavItemActive(pathname, item.href)}
                          indicatorId="sheet-indicator"
                          onNavigate={() => setMobileMenuOpen(false)}
                          large
                        />
                      </motion.div>
                    ))}

                    {user && (
                      <motion.div
                        variants={{
                          hidden: { opacity: 0, y: -10 },
                          show: { opacity: 1, y: 0, transition: { y: spatialDefault, opacity: effectsDefault } },
                        }}
                      >
                        <div className="mx-1 mt-3 flex items-start gap-3 rounded-[24px] bg-m3-surface-container-high p-3">
                          <Avatar url={avatarSrc} initial={getUserInitial()} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate type-title-s text-m3-on-surface">{getUserName()}</p>
                            <p
                              className="mt-0.5 line-clamp-2 break-all type-body-s text-m3-on-surface-variant"
                              title={user.email ?? undefined}
                            >
                              {user.email}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            handleSignOut();
                          }}
                          className="state-layer mt-1 flex h-14 w-full items-center gap-4 rounded-full px-5 text-left text-m3-on-surface-variant transition-colors duration-200 hover:text-m3-error"
                        >
                          <LogOut strokeWidth={1.8} className="h-6 w-6 shrink-0" aria-hidden="true" />
                          <span className="type-title-m font-medium">Déconnexion</span>
                        </button>
                      </motion.div>
                    )}
                  </motion.nav>
                </LayoutGroup>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ============================================================ */}
        {/* Contenu                                                       */}
        {/* ============================================================ */}
        <main
          id="contenu"
          tabIndex={-1}
          className={cn(
            "m3-rail-offset min-h-screen min-w-0 flex-1",
            collapsed ? "lg:ml-[80px]" : "lg:ml-[280px]"
          )}
        >
          {/* Marge haute pour la barre mobile */}
          <div className={cn("min-h-screen pt-16 lg:pt-0", legacy && "m3-legacy")}>
            <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}

// Simple header for auth pages
export function AuthHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="max-w-md mx-auto px-4 py-6">
        <Link href="/" className="flex items-center justify-center gap-2">
          <motion.div
            className="w-10 h-10"
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <KaikaLogo size={40} className="rounded-xl shadow-soft" priority />
          </motion.div>
          <span className="text-2xl font-serif font-semibold text-text-primary tracking-tight">
            Kaika
          </span>
        </Link>
      </div>
    </header>
  );
}
