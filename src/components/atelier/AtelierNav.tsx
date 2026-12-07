"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Palette, Sticker, Home, Package, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { spatialFast, spatialDefault, effectsDefault } from "@/components/m3";
import { isFeatureEnabled, type Feature } from "@/lib/feature-flags";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  feature?: Feature;
}

/**
 * Sections de l'Atelier. L'inventaire et les totems ont disparu : le mobile
 * n'a pas d'inventaire (le gratuit est à tous, le reste est Kaika+), et le
 * totem se déduit de l'animalerie (/kaidex).
 */
const NAV_ITEMS: NavItem[] = [
  { href: "/atelier", label: "Accueil", icon: Home, feature: "atelier" },
  { href: "/atelier/themes", label: "Papiers", icon: Palette, feature: "atelier_themes" },
  { href: "/atelier/stickers", label: "Stickers", icon: Sticker, feature: "atelier_stickers" },
  { href: "/atelier/packs", label: "Packs", icon: Package, feature: "atelier_packs" },
];

export function AtelierNav({ showBackButton = true }: { showBackButton?: boolean }) {
  const pathname = usePathname();
  const items = NAV_ITEMS.filter((i) => !i.feature || isFeatureEnabled(i.feature));

  return (
    <div className="mb-8">
      {showBackButton && (
        <Link
          href="/dashboard"
          className="state-layer -ml-2 mb-4 inline-flex h-10 items-center gap-2 rounded-full px-3 type-label-l text-m3-on-surface-variant"
        >
          <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Retour au tableau de bord</span>
        </Link>
      )}
      <nav aria-label="Sections de l'Atelier" className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-2 scrollbar-hide">
        {items.map((item, index) => {
          const active = item.href === "/atelier" ? pathname === "/atelier" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className="shrink-0 rounded-full">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ y: { ...spatialFast, delay: index * 0.04 }, opacity: { ...effectsDefault, delay: index * 0.04 } }}
                className={cn(
                  "state-layer relative flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 type-label-l transition-colors duration-200",
                  active ? "text-m3-on-secondary-container" : "border border-m3-outline-variant text-m3-on-surface-variant"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="atelier-nav-indicator"
                    className="absolute inset-0 -z-10 rounded-full bg-m3-secondary-container"
                    transition={spatialDefault}
                  />
                )}
                <item.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                <span>{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
