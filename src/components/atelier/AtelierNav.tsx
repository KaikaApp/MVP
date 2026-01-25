"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useMemo } from "react";
import { 
  Palette, 
  Scroll, 
  Sticker, 
  Home, 
  Package, 
  Archive,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { isFeatureEnabled, Feature } from "@/lib/feature-flags";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  color: string;
  feature?: Feature;
}

// Tous les items de navigation Atelier avec leur feature associée
const ALL_NAV_ITEMS: NavItem[] = [
  { 
    href: "/atelier", 
    label: "Accueil", 
    icon: Home, 
    color: "text-amber-500",
    feature: "atelier"
  },
  { 
    href: "/atelier/themes", 
    label: "Thèmes", 
    icon: Palette, 
    color: "text-pink-500",
    feature: "atelier_themes"
  },
  { 
    href: "/atelier/stickers", 
    label: "Stickers", 
    icon: Sticker, 
    color: "text-purple-500",
    feature: "atelier_stickers"
  },
  { 
    href: "/atelier/totems", 
    label: "Totems", 
    icon: Scroll, 
    color: "text-indigo-500",
    feature: "atelier_totems"
  },
  { 
    href: "/atelier/packs", 
    label: "Packs", 
    icon: Package, 
    color: "text-blue-500",
    feature: "atelier_packs"
  },
  { 
    href: "/atelier/inventory", 
    label: "Inventaire", 
    icon: Archive, 
    color: "text-teal-500",
    feature: "atelier_inventory"
  },
];

// Filtrer les items selon les features activées
function getFilteredNavItems(): NavItem[] {
  return ALL_NAV_ITEMS.filter(item => {
    if (!item.feature) return true;
    return isFeatureEnabled(item.feature);
  });
}

interface AtelierNavProps {
  showBackButton?: boolean;
}

export function AtelierNav({ showBackButton = true }: AtelierNavProps) {
  const pathname = usePathname();
  
  // Filtrer les items selon le mode (MVP/Full)
  const navItems = useMemo(() => getFilteredNavItems(), []);
  
  return (
    <div className="mb-8">
      {/* Retour au dashboard */}
      {showBackButton && (
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au tableau de bord</span>
        </Link>
      )}
      
      {/* Navigation tabs */}
      <nav className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {navItems.map((item, index) => {
          const isActive = 
            item.href === "/atelier" 
              ? pathname === "/atelier" 
              : pathname.startsWith(item.href);
          
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "relative flex items-center gap-2 px-4 py-2.5 rounded-xl",
                  "font-medium text-sm whitespace-nowrap",
                  "transition-all duration-200",
                  isActive
                    ? "bg-white shadow-soft text-text-primary"
                    : "text-text-muted hover:text-text-primary hover:bg-white/50"
                )}
              >
                <item.icon
                  className={cn(
                    "w-4 h-4 transition-colors",
                    isActive ? item.color : "text-current"
                  )}
                />
                <span>{item.label}</span>
                
                {/* Indicateur actif */}
                {isActive && (
                  <motion.div
                    layoutId="atelier-nav-indicator"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-gradient-to-r from-kaika-lavender-400 to-kaika-peach-400"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

// Version compacte pour mobile
export function AtelierNavCompact() {
  const pathname = usePathname();
  
  // Filtrer les items selon le mode (MVP/Full)
  const navItems = useMemo(() => getFilteredNavItems(), []);
  
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-lg border-t border-cream-200 px-2 py-2 safe-area-pb md:hidden">
      <nav className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = 
            item.href === "/atelier" 
              ? pathname === "/atelier" 
              : pathname.startsWith(item.href);
          
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl",
                  "transition-all duration-200",
                  isActive
                    ? "text-kaika-lavender-600"
                    : "text-text-muted"
                )}
              >
                <item.icon
                  className={cn(
                    "w-5 h-5",
                    isActive && item.color
                  )}
                />
                <span className="text-[10px] font-medium">{item.label}</span>
                
                {isActive && (
                  <motion.div
                    layoutId="atelier-nav-dot"
                    className="absolute -top-1 w-1.5 h-1.5 rounded-full bg-kaika-lavender-500"
                  />
                )}
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}


