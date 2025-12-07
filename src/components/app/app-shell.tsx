"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/auth";
import { cn } from "@/lib/utils";
import { 
  Home, 
  LogOut, 
  PenLine, 
  Sparkles,
  Menu,
  X,
  CalendarDays,
  FolderOpen,
  Settings,
  ChevronDown,
} from "lucide-react";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";

interface AppShellProps {
  children: ReactNode;
}

const navItems = [
  { href: "/dashboard", icon: Home, label: "Accueil" },
  { href: "/daily", icon: CalendarDays, label: "Journal" },
  { href: "/binders", icon: FolderOpen, label: "Classeurs" },
  { href: "/journal/new", icon: PenLine, label: "Nouvelle entrée" },
];

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    await signOut();
    router.push("/auth/login");
  };

  const getUserInitial = () => {
    if (user?.user_metadata?.full_name) {
      return user.user_metadata.full_name[0].toUpperCase();
    }
    return user?.email?.[0]?.toUpperCase() || "?";
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/dashboard" className="flex items-center gap-2 group">
              <motion.div
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-kaika-lavender-400 via-kaika-peach-300 to-kaika-mint-400 flex items-center justify-center shadow-soft"
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Sparkles className="w-5 h-5 text-white" />
              </motion.div>
              <span className="text-xl font-semibold text-kaika-slate-800 tracking-tight">
                Kaika
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-kaika-lavender-100 text-kaika-lavender-700"
                        : "text-kaika-slate-600 hover:bg-kaika-slate-100 hover:text-kaika-slate-800"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* User Menu */}
            <div className="flex items-center gap-3">
              {user && (
                <>
                  {/* Desktop: User Menu with Dropdown */}
                  <div className="relative hidden sm:block">
                    <motion.button
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="flex items-center gap-2 p-1.5 pr-3 rounded-xl hover:bg-kaika-slate-100 transition-all"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-kaika-lavender-300 to-kaika-peach-300 flex items-center justify-center text-white font-medium text-sm">
                        {getUserInitial()}
                      </div>
                      <ChevronDown className={cn(
                        "w-4 h-4 text-kaika-slate-500 transition-transform",
                        userMenuOpen && "rotate-180"
                      )} />
                    </motion.button>

                    {/* User Dropdown Menu */}
                    <AnimatePresence>
                      {userMenuOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setUserMenuOpen(false)}
                          />
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            transition={{ duration: 0.15 }}
                            className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-lg border border-kaika-slate-100 overflow-hidden z-20"
                          >
                            {/* User Info */}
                            <div className="px-4 py-3 border-b border-kaika-slate-100">
                              <p className="text-sm font-medium text-kaika-slate-800 truncate">
                                {user.user_metadata?.full_name || "Utilisateur"}
                              </p>
                              <p className="text-xs text-kaika-slate-500 truncate">
                                {user.email}
                              </p>
                            </div>

                            {/* Menu Items */}
                            <div className="p-2">
                              <Link
                                href="/settings"
                                onClick={() => setUserMenuOpen(false)}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-kaika-slate-700 hover:bg-kaika-slate-50 transition-colors"
                              >
                                <Settings className="w-4 h-4 text-kaika-slate-500" />
                                Paramètres
                              </Link>
                              <button
                                onClick={handleSignOut}
                                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-colors"
                              >
                                <LogOut className="w-4 h-4" />
                                Déconnexion
                              </button>
                            </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl text-kaika-slate-600 hover:bg-kaika-slate-100"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/20 bg-white/95 backdrop-blur-lg"
          >
            <div className="px-4 py-3 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                      isActive
                        ? "bg-kaika-lavender-100 text-kaika-lavender-700"
                        : "text-kaika-slate-600 hover:bg-kaika-slate-100"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                );
              })}
              {user && (
                <>
                  <div className="border-t border-kaika-slate-100 my-2" />
                  <div className="px-4 py-2 text-sm text-kaika-slate-500">
                    {user.email}
                  </div>
                  <Link
                    href="/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-kaika-slate-600 hover:bg-kaika-slate-100 transition-all"
                  >
                    <Settings className="w-5 h-5" />
                    Paramètres
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleSignOut();
                    }}
                    className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all"
                  >
                    <LogOut className="w-5 h-5" />
                    Déconnexion
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </header>

      {/* Main Content */}
      <main className="pt-16 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {children}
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
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-lavender-400 via-kaika-peach-300 to-kaika-mint-400 flex items-center justify-center shadow-soft"
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <Sparkles className="w-6 h-6 text-white" />
          </motion.div>
          <span className="text-2xl font-semibold text-kaika-slate-800 tracking-tight">
            Kaika
          </span>
        </Link>
      </div>
    </header>
  );
}

