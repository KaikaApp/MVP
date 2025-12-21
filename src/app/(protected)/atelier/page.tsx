"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { 
  Palette, 
  Sticker, 
  Scroll, 
  Package, 
  Archive,
  Sparkles,
  Crown,
  ChevronRight,
} from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { AtelierNav } from "@/components/atelier/AtelierNav";
import { InventoryPreview } from "@/components/atelier/InventoryGrid";
import { 
  useAtelierStore, 
  useItemsWithOwnership, 
  useAvailablePacks,
  useCollectionStats,
  useAtelierState,
  useAtelierActions,
} from "@/lib/stores/atelier";
import { useAuthStore } from "@/lib/stores/auth";
import { cn } from "@/lib/utils";

const QUICK_ACCESS_ITEMS = [
  {
    href: "/atelier/themes",
    label: "Thèmes",
    description: "Personnalisez l'apparence de votre éditeur",
    icon: Palette,
    gradient: "from-pink-100 to-rose-100",
    iconColor: "text-pink-500",
  },
  {
    href: "/atelier/stickers",
    label: "Stickers",
    description: "Décorez vos écrits avec style",
    icon: Sticker,
    gradient: "from-purple-100 to-violet-100",
    iconColor: "text-purple-500",
  },
  {
    href: "/atelier/totems",
    label: "Totems",
    description: "Symboles personnels et émotionnels",
    icon: Scroll,
    gradient: "from-indigo-100 to-blue-100",
    iconColor: "text-indigo-500",
  },
  {
    href: "/atelier/packs",
    label: "Packs",
    description: "Collections thématiques exclusives",
    icon: Package,
    gradient: "from-amber-100 to-orange-100",
    iconColor: "text-amber-500",
  },
];

export default function AtelierPage() {
  const user = useAuthStore((state) => state.user);
  const { loading, initialized, hasKaikaPlus } = useAtelierState();
  const { initialize } = useAtelierActions();
  const items = useItemsWithOwnership();
  const packs = useAvailablePacks();
  const stats = useCollectionStats();
  
  // Initialiser le store
  useEffect(() => {
    if (user?.id && !initialized) {
      initialize(user.id);
    }
  }, [user?.id, initialized, initialize]);
  
  return (
    <AnimatedPage>
      <AtelierNav />
      
      {/* En-tête */}
      <div className="text-center mb-12">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-kaika-lavender-100 to-kaika-peach-100 mb-6"
        >
          <Sparkles className="w-10 h-10 text-kaika-lavender-500" />
        </motion.div>

        <motion.h1
          className="text-3xl sm:text-4xl font-serif text-text-primary mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          L&apos;Atelier
        </motion.h1>

        <motion.p
          className="text-lg text-text-muted max-w-lg mx-auto"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Personnalisez votre espace d&apos;écriture avec des thèmes, stickers et symboles uniques
        </motion.p>
      </div>
      
      {/* Statistiques de collection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mb-10"
      >
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-gradient-to-br from-cream-50 to-white border border-cream-200 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-text-primary">
              Votre collection
            </h2>
            <Link
              href="/atelier/inventory"
              className="text-sm font-medium text-kaika-lavender-600 hover:text-kaika-lavender-700 transition-colors"
            >
              Voir tout →
            </Link>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Éléments collectés</span>
              <span className="font-semibold text-text-primary">
                {stats.ownedItems} / {stats.totalItems}
              </span>
            </div>
            
            <div className="h-3 bg-cream-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.percentage}%` }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="h-full bg-gradient-to-r from-kaika-lavender-400 to-kaika-peach-400 rounded-full"
              />
            </div>
            
            <div className="text-center">
              <span className="text-2xl font-bold text-kaika-lavender-600">
                {stats.percentage}%
              </span>
              <span className="text-sm text-text-muted ml-2">complété</span>
            </div>
          </div>
          
          {/* Badge Kaika+ */}
          {hasKaikaPlus ? (
            <div className="mt-4 flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200">
              <Crown className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-medium text-amber-700">
                Membre Kaika+
              </span>
            </div>
          ) : (
            <Link
              href="/settings"
              className="mt-4 flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 hover:border-amber-300 transition-colors"
            >
              <Crown className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-medium text-amber-700">
                Débloquer plus avec Kaika+
              </span>
            </Link>
          )}
        </div>
      </motion.div>
      
      {/* Accès rapides */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mb-10"
      >
        <h2 className="text-xl font-serif font-medium text-text-primary mb-6 text-center">
          Explorer
        </h2>
        
        <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
          {QUICK_ACCESS_ITEMS.map((item, index) => (
            <Link key={item.href} href={item.href}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                whileHover={{ y: -4 }}
                className={cn(
                  "group relative p-5 rounded-2xl",
                  "bg-gradient-to-br",
                  item.gradient,
                  "border border-white/50",
                  "shadow-soft hover:shadow-premium",
                  "transition-all duration-300"
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-xl bg-white/80 flex items-center justify-center mb-3",
                  item.iconColor
                )}>
                  <item.icon className="w-6 h-6" />
                </div>
                
                <h3 className="text-base font-semibold text-text-primary mb-1">
                  {item.label}
                </h3>
                
                <p className="text-sm text-text-muted line-clamp-2">
                  {item.description}
                </p>
                
                <ChevronRight className="absolute top-5 right-4 w-5 h-5 text-text-light opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.section>
      
      {/* Packs disponibles */}
      {packs.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mb-10"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-serif font-medium text-text-primary">
              Packs disponibles
            </h2>
            <Link
              href="/atelier/packs"
              className="text-sm font-medium text-kaika-lavender-600 hover:text-kaika-lavender-700 transition-colors"
            >
              Voir tous →
            </Link>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {packs.slice(0, 3).map((pack, index) => (
              <Link key={pack.id} href={`/atelier/packs`}>
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1 + index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className="flex-shrink-0 w-64 p-4 rounded-2xl shadow-soft"
                  style={{
                    background: `linear-gradient(135deg, ${pack.color_primary || "#f8f5ff"} 0%, ${pack.color_secondary || "#fff5f6"} 100%)`,
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="w-5 h-5 text-white/80" />
                    <span className="text-sm font-medium text-white/80">
                      Pack
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white drop-shadow-sm mb-1">
                    {pack.name}
                  </h3>
                  {pack.is_limited_time && (
                    <span className="text-xs text-white/70">
                      Durée limitée
                    </span>
                  )}
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.section>
      )}
      
      {/* Aperçu de l'inventaire */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1 }}
        className="max-w-md mx-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Archive className="w-5 h-5 text-text-muted" />
            <h2 className="text-lg font-medium text-text-primary">
              Récemment acquis
            </h2>
          </div>
        </div>
        
        <div className="p-4 rounded-2xl bg-white border border-cream-200 shadow-soft">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-kaika-lavender-500" />
            </div>
          ) : (
            <InventoryPreview
              items={items}
              maxItems={8}
              onViewAll={() => window.location.href = "/atelier/inventory"}
            />
          )}
        </div>
      </motion.section>
    </AnimatedPage>
  );
}
