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
        className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 z-40 bg-white/80 backdrop-blur-xl border-r border-cream-200"
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-4 h-16 border-b border-cream-200">
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <motion.div
              className="w-10 h-10"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <KaikaLogo size={40} className="rounded-xl shadow-soft" priority />
            </motion.div>
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="text-xl font-serif font-semibold text-text-primary tracking-tight"
                >
                  Kaika
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          
          <motion.button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 rounded-lg hover:bg-cream-100 text-text-muted hover:text-text-primary transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ChevronLeft className={cn(
              "w-4 h-4 transition-transform duration-300",
              sidebarCollapsed && "rotate-180"
            )} />
          </motion.button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  className={cn(
                    "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative",
                    isActive
                      ? "bg-gradient-to-r from-dusty-light/20 to-lilas-200/30 text-dusty-dark"
                      : "text-text-secondary hover:bg-cream-100 hover:text-text-primary"
                  )}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-dusty to-lilas-400 rounded-full"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  
                  <item.icon className={cn(
                    "w-5 h-5 flex-shrink-0",
                    isActive ? "text-dusty" : "text-text-muted group-hover:text-dusty"
                  )} />
                  
                  <AnimatePresence>
                    {!sidebarCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="font-medium text-sm whitespace-nowrap"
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

        {/* Bottom section */}
        <div className="p-3 border-t border-cream-200 space-y-1">
          {bottomNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  className={cn(
                    "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200",
                    isActive
                      ? "bg-cream-100 text-text-primary"
                      : "text-text-muted hover:bg-cream-100 hover:text-text-primary"
                  )}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  <AnimatePresence>
                    {!sidebarCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="font-medium text-sm"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Link>
            );
          })}

          {/* User section */}
          {user && (
            <div className={cn(
              "mt-3 pt-3 border-t border-cream-200",
              sidebarCollapsed ? "px-1" : "px-2"
            )}>
              <div className={cn(
                "flex items-center gap-3 p-2 rounded-xl bg-cream-50",
                !sidebarCollapsed && "pr-3"
              )}>
                {getUserAvatarUrl() ? (
                  <img 
                    src={getUserAvatarUrl()!} 
                    alt="Avatar" 
                    className="w-9 h-9 rounded-lg object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-dusty-light to-lilas-300 flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
                    {getUserInitial()}
                  </div>
                )}
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="flex-1 min-w-0"
                    >
                      <p className="text-sm font-medium text-text-primary truncate">
                        {getUserName()}
                      </p>
                      <p className="text-xs text-text-muted truncate">
                        {user.email}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              <motion.button
                onClick={handleSignOut}
                className={cn(
                  "flex items-center gap-3 w-full mt-2 px-3 py-2.5 rounded-xl text-sm text-rose-600 hover:bg-rose-50 transition-colors",
                  sidebarCollapsed && "justify-center"
                )}
                whileHover={{ x: sidebarCollapsed ? 0 : 4 }}
                whileTap={{ scale: 0.98 }}
              >
                <LogOut className="w-4 h-4 flex-shrink-0" />
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                    >
                      Déconnexion
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          )}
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
              <nav className="p-4 space-y-1">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <div className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                        isActive
                          ? "bg-gradient-to-r from-dusty-light/20 to-lilas-200/30 text-dusty-dark"
                          : "text-text-secondary hover:bg-cream-100"
                      )}>
                        <item.icon className={cn(
                          "w-5 h-5",
                          isActive ? "text-dusty" : "text-text-muted"
                        )} />
                        <span className="font-medium">{item.label}</span>
                      </div>
                    </Link>
                  );
                })}
                
                <div className="border-t border-cream-200 my-3" />
                
                {bottomNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:bg-cream-100 transition-all">
                      <item.icon className="w-5 h-5 text-text-muted" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                  </Link>
                ))}
                
                {user && (
                  <>
                    <div className="border-t border-cream-200 my-3" />
                    <div className="flex items-center gap-3 px-4 py-2">
                      {getUserAvatarUrl() ? (
                        <img 
                          src={getUserAvatarUrl()!} 
                          alt="Avatar" 
                          className="w-9 h-9 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-dusty-light to-lilas-300 flex items-center justify-center text-white font-medium text-sm">
                          {getUserInitial()}
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-medium text-text-primary">
                          {getUserName()}
                        </p>
                        <p className="text-xs text-text-muted">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleSignOut();
                      }}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-rose-600 hover:bg-rose-50 transition-all"
                    >
                      <LogOut className="w-5 h-5" />
                      <span className="font-medium">Déconnexion</span>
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
