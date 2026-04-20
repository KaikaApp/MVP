"use client";

import { ReactNode, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
} from "lucide-react";
import { KaikaLogo } from "@/components/app/kaika-logo";
import { isFeatureEnabled, Feature, isMvpMode } from "@/lib/feature-flags";

interface AppShellProps {
  children: ReactNode;
}

interface NavItem {
  href: string;
  icon: React.ElementType;
  label: string;
  color: string;
  feature?: Feature;
}

// Tous les items de navigation avec leur feature associée
const allNavItems: NavItem[] = [
  { href: "/dashboard", icon: Home, label: "Accueil", color: "text-dusty", feature: "dashboard" },
  { href: "/daily", icon: CalendarDays, label: "Journal quotidien", color: "text-lilas-500", feature: "daily" },
  { href: "/binders", icon: FolderOpen, label: "Classeurs", color: "text-gold-500", feature: "binders" },
  { href: "/complice", icon: Heart, label: "Complice", color: "text-dusty", feature: "complice" },
  { href: "/coedition", icon: Users, label: "Co-édition", color: "text-indigo-500", feature: "coedition" },
  { href: "/sos", icon: HeartHandshake, label: "Entraide", color: "text-rose-500", feature: "sos" },
  { href: "/fables", icon: BookOpen, label: "Fables", color: "text-coral-400", feature: "fables" },
  { href: "/kaidex", icon: Cat, label: "Kaidex", color: "text-lilas-500", feature: "kaidex" },
  { href: "/story", icon: MessageCircle, label: "Mode Story", color: "text-plum-500", feature: "story" },
  { href: "/atelier", icon: Palette, label: "Atelier", color: "text-amber-500", feature: "atelier" },
  { href: "/journal/new", icon: PenLine, label: "Nouvelle entrée", color: "text-coral-400", feature: "journal" },
];

// Filtrer les items selon les features activées
function getFilteredNavItems(): NavItem[] {
  return allNavItems.filter(item => {
    if (!item.feature) return true;
    return isFeatureEnabled(item.feature);
  });
}

const bottomNavItems = [
  { href: "/settings", icon: Settings, label: "Paramètres" },
];

function isNavItemActive(pathname: string, href: string) {
  if (pathname === href) return true;
  if (href === "/dashboard") return false;
  return pathname.startsWith(href);
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Filtrer les items de navigation selon le mode (MVP/Full)
  const navItems = useMemo(() => getFilteredNavItems(), []);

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

  const getUserAvatarUrl = () => {
    return user?.user_metadata?.avatar_url || null;
  };

  const getUserName = () => {
    if (user?.user_metadata?.full_name) {
      return user.user_metadata.full_name;
    }
    if (user?.user_metadata?.name) {
      return user.user_metadata.name;
    }
    return user?.email?.split("@")[0] || "Utilisateur";
  };

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 80 : 280 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 z-40 bg-cream-50/90 backdrop-blur-xl border-r border-cream-200/80 shadow-[2px_0_24px_-8px_rgba(61,48,40,0.08)]"
      >
        {/* Logo */}
        <div className="flex items-center justify-between gap-2 px-3 h-[4.25rem] shrink-0 border-b border-cream-200/90 bg-white/40 backdrop-blur-sm">
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <motion.div
              className="w-10 h-10 shrink-0"
              whileHover={{ scale: 1.04, rotate: 4 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
            >
              <KaikaLogo size={40} className="rounded-xl shadow-soft ring-1 ring-cream-200/80" priority />
            </motion.div>
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2 }}
                  className="text-xl font-serif font-semibold text-text-primary tracking-tight truncate"
                >
                  Kaika
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          
          <motion.button
            type="button"
            aria-label={sidebarCollapsed ? "Développer le menu" : "Réduire le menu"}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 rounded-xl hover:bg-cream-100/90 text-text-muted hover:text-text-primary transition-colors duration-200 shrink-0"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
          >
            <ChevronLeft
              strokeWidth={1.75}
              className={cn(
                "w-4 h-4 transition-transform duration-300 ease-out",
                sidebarCollapsed && "rotate-180"
              )}
            />
          </motion.button>
        </div>

        <div className="flex flex-1 flex-col min-h-0">
          {/* Navigation — hauteur contenu ; le spacer pousse le pied vers le bas */}
          <nav
            className="shrink-0 px-2.5 py-3 space-y-0.5 overflow-y-auto overscroll-contain max-h-[min(60vh,calc(100dvh-13rem))]"
            aria-label="Navigation principale"
          >
            {navItems.map((item) => {
              const isActive = isNavItemActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty/25 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50"
                >
                  <motion.div
                    className={cn(
                      "relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-[background-color,box-shadow,color,transform] duration-200 ease-out group/nav",
                      isActive
                        ? "bg-white text-text-primary shadow-sm ring-1 ring-lilas-200/50"
                        : "text-text-secondary hover:bg-white/70 hover:text-text-primary hover:shadow-sm"
                    )}
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    {isActive && (
                      <span
                        className="absolute left-0 top-1/2 -translate-y-1/2 h-[60%] w-[3px] rounded-full bg-gradient-to-b from-dusty to-lilas-400"
                        aria-hidden
                      />
                    )}
                    <item.icon
                      strokeWidth={1.65}
                      className={cn(
                        "w-[1.15rem] h-[1.15rem] shrink-0 transition-colors duration-200",
                        isActive
                          ? "text-dusty"
                          : "text-text-muted group-hover/nav:text-dusty"
                      )}
                    />
                    <AnimatePresence>
                      {!sidebarCollapsed && (
                        <motion.span
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -6 }}
                          transition={{ duration: 0.15 }}
                          className="text-[13px] font-medium tracking-wide text-left leading-snug min-w-0"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </Link>
              );
            })}
          </nav>

          <div className="flex-1 min-h-2" aria-hidden />

          {/* Bottom section */}
          <div className="shrink-0 px-2.5 pb-3 pt-2 border-t border-cream-200/90 bg-white/30 backdrop-blur-sm space-y-1">
            {bottomNavItems.map((item) => {
              const isActive = isNavItemActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty/25 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50"
                >
                  <motion.div
                    className={cn(
                      "relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-[background-color,box-shadow,color,transform] duration-200 ease-out group/nav",
                      isActive
                        ? "bg-white text-text-primary shadow-sm ring-1 ring-cream-300/80"
                        : "text-text-muted hover:bg-white/70 hover:text-text-primary hover:shadow-sm"
                    )}
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    {isActive && (
                      <span
                        className="absolute left-0 top-1/2 -translate-y-1/2 h-[55%] w-[3px] rounded-full bg-dusty/80"
                        aria-hidden
                      />
                    )}
                    <item.icon
                      strokeWidth={1.65}
                      className="w-[1.15rem] h-[1.15rem] shrink-0 text-text-muted group-hover/nav:text-dusty"
                    />
                    <AnimatePresence>
                      {!sidebarCollapsed && (
                        <motion.span
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -6 }}
                          className="text-[13px] font-medium tracking-wide"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </Link>
              );
            })}

            {user && (
              <div
                className={cn(
                  "mt-2 pt-2 border-t border-cream-200/80",
                  sidebarCollapsed ? "px-0.5" : ""
                )}
              >
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border border-cream-200/70 bg-white/80 p-2.5 shadow-sm",
                    !sidebarCollapsed && "pr-3"
                  )}
                >
                  {getUserAvatarUrl() ? (
                    <img
                      src={getUserAvatarUrl()!}
                      alt=""
                      className="w-10 h-10 rounded-xl object-cover shrink-0 ring-1 ring-cream-200/80"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-dusty to-lilas-400 flex items-center justify-center text-white font-semibold text-sm shrink-0 shadow-sm ring-1 ring-white/40">
                      {getUserInitial()}
                    </div>
                  )}
                  <AnimatePresence>
                    {!sidebarCollapsed && (
                      <motion.div
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        className="flex-1 min-w-0"
                      >
                        <p className="text-sm font-semibold text-text-primary leading-tight truncate">
                          {getUserName()}
                        </p>
                        <p
                          className="mt-0.5 text-[11px] leading-snug text-text-muted line-clamp-2 break-all"
                          title={user.email ?? undefined}
                        >
                          {user.email}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <motion.button
                  type="button"
                  onClick={handleSignOut}
                  className={cn(
                    "group/signout mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-text-secondary transition-colors duration-200 hover:bg-rose-50/90 hover:text-rose-700",
                    sidebarCollapsed && "justify-center px-2"
                  )}
                  whileHover={{ x: sidebarCollapsed ? 0 : 2 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <LogOut
                    strokeWidth={1.65}
                    className="h-[1.05rem] w-[1.05rem] shrink-0 text-text-muted transition-colors duration-200 group-hover/signout:text-rose-600"
                    aria-hidden
                  />
                  <AnimatePresence>
                    {!sidebarCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        className="text-left"
                      >
                        Déconnexion
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 glass border-b border-cream-200">
        <div className="flex items-center justify-between px-4 h-16">
          <Link href="/dashboard" className="flex items-center gap-2">
            <KaikaLogo size={36} className="rounded-xl shadow-soft" priority />
            <span className="text-xl font-serif font-semibold text-text-primary">
              Kaika
            </span>
          </Link>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-text-secondary hover:bg-cream-100 transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-cream-200 bg-white/95 backdrop-blur-xl overflow-hidden"
            >
              <nav className="p-4 space-y-0.5" aria-label="Navigation principale">
                {navItems.map((item) => {
                  const isActive = isNavItemActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty/25 focus-visible:ring-offset-2"
                    >
                      <div
                        className={cn(
                          "relative flex items-center gap-3 rounded-xl px-4 py-3 transition-[background-color,box-shadow] duration-200",
                          isActive
                            ? "bg-white text-text-primary shadow-sm ring-1 ring-lilas-200/50"
                            : "text-text-secondary hover:bg-cream-100/90"
                        )}
                      >
                        {isActive && (
                          <span
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-[55%] w-[3px] rounded-full bg-gradient-to-b from-dusty to-lilas-400"
                            aria-hidden
                          />
                        )}
                        <item.icon
                          strokeWidth={1.65}
                          className={cn(
                            "w-5 h-5 shrink-0",
                            isActive ? "text-dusty" : "text-text-muted"
                          )}
                        />
                        <span className="text-[15px] font-medium tracking-wide">{item.label}</span>
                      </div>
                    </Link>
                  );
                })}
                
                <div className="border-t border-cream-200/90 my-3" />
                
                {bottomNavItems.map((item) => {
                  const isActive = isNavItemActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty/25 focus-visible:ring-offset-2"
                    >
                      <div
                        className={cn(
                          "relative flex items-center gap-3 rounded-xl px-4 py-3 transition-[background-color,box-shadow] duration-200",
                          isActive
                            ? "bg-white shadow-sm ring-1 ring-cream-300/80 text-text-primary"
                            : "text-text-secondary hover:bg-cream-100/90"
                        )}
                      >
                        {isActive && (
                          <span
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-[50%] w-[3px] rounded-full bg-dusty/80"
                            aria-hidden
                          />
                        )}
                        <item.icon
                          strokeWidth={1.65}
                          className="w-5 h-5 shrink-0 text-text-muted"
                        />
                        <span className="text-[15px] font-medium tracking-wide">{item.label}</span>
                      </div>
                    </Link>
                  );
                })}
                
                {user && (
                  <>
                    <div className="border-t border-cream-200/90 my-3" />
                    <div className="flex items-start gap-3 rounded-2xl border border-cream-200/70 bg-cream-50/80 px-3 py-3">
                      {getUserAvatarUrl() ? (
                        <img 
                          src={getUserAvatarUrl()!} 
                          alt="" 
                          className="w-10 h-10 rounded-xl object-cover shrink-0 ring-1 ring-cream-200/80"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-dusty to-lilas-400 flex items-center justify-center text-white font-semibold text-sm shrink-0 shadow-sm">
                          {getUserInitial()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary leading-tight truncate">
                          {getUserName()}
                        </p>
                        <p
                          className="mt-1 text-[11px] leading-snug text-text-muted line-clamp-2 break-all"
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
                      className="group/signout mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-text-secondary transition-colors duration-200 hover:bg-rose-50/90 hover:text-rose-700"
                    >
                      <LogOut
                        strokeWidth={1.65}
                        className="h-5 w-5 shrink-0 text-text-muted transition-colors group-hover/signout:text-rose-600"
                        aria-hidden
                      />
                      <span className="text-[15px] font-medium">Déconnexion</span>
                    </button>
                  </>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className={cn(
        "flex-1 min-h-screen transition-all duration-300",
        "lg:ml-[280px]",
        sidebarCollapsed && "lg:ml-[80px]"
      )}>
        {/* Add padding for mobile header */}
        <div className="pt-16 lg:pt-0 min-h-screen">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
            {children}
          </div>
        </div>
      </main>
    </div>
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
