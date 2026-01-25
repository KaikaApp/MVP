"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Binder } from "@/lib/types";
import { BookOpen, X, ChevronDown, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface BinderShellProps {
  children: React.ReactNode;
  activeBinder: Binder | null;
  tabs: { id: string; label: string; color: string; onClick: () => void; isActive: boolean }[];
}

// Couleurs de couverture ultra-douces et élégantes
const coverColors: Record<string, { bg: string; spine: string; bgHex: string; accent: string; textColor: string }> = {
  lavender: {
    bg: "from-[#EDE8F5] via-[#E5DFF0] to-[#DDD6EB]",
    spine: "from-[#D5CCE6] to-[#C9BED9]",
    bgHex: "#E5DFF0",
    accent: "#A594C0",
    textColor: "#6B5A8E",
  },
  peach: {
    bg: "from-[#F9F3EE] via-[#F5EDE6] to-[#F0E6DC]",
    spine: "from-[#EBDDD0] to-[#E0D0C0]",
    bgHex: "#F5EDE6",
    accent: "#C4A68A",
    textColor: "#8B7355",
  },
  mint: {
    bg: "from-[#EDF5F2] via-[#E5F0EC] to-[#DCEAE4]",
    spine: "from-[#D0E4DB] to-[#C4D9CE]",
    bgHex: "#E5F0EC",
    accent: "#8BB5A0",
    textColor: "#5A8570",
  },
  slate: {
    bg: "from-[#F2F3F5] via-[#EBEDF0] to-[#E4E6EA]",
    spine: "from-[#DCDEE2] to-[#D0D2D8]",
    bgHex: "#EBEDF0",
    accent: "#9499A3",
    textColor: "#5A5F6A",
  },
};

export function BinderShell({ children, activeBinder, tabs }: BinderShellProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [showMobileTabs, setShowMobileTabs] = useState(false);

  // Récupérer les couleurs de couverture basées sur la couleur du binder
  const binderColor = activeBinder?.color || "lavender";
  const colors = coverColors[binderColor] || coverColors.lavender;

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

  return (
    <div 
      className="flex flex-col lg:flex-row min-h-[calc(100vh-6rem)] sm:min-h-[calc(100vh-8rem)] w-full gap-2 sm:gap-4 p-2 sm:p-4" 
      style={{ perspective: "2000px" }}
    >
      {/* Couverture fermée du classeur - Proportions de livre */}
      <AnimatePresence mode="wait">
        {!isOpen && (
          <motion.div
            initial={{ rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -90, opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{ transformOrigin: "right center" }}
            className="flex-1 flex items-center justify-center"
          >
            {/* Conteneur centré avec proportions de livre */}
            <div className="relative w-full max-w-md lg:max-w-lg aspect-[3/4] cursor-pointer group" onClick={() => setIsOpen(true)}>
              {/* Bouton retour */}
              <Link
                href="/binders"
                onClick={(e) => e.stopPropagation()}
                className="absolute -top-12 left-0 flex items-center gap-2 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors z-10"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm">Retour aux classeurs</span>
              </Link>

              {/* Couverture principale - Style carnet élégant */}
              <div 
                className={cn(
                  "h-full w-full rounded-2xl sm:rounded-3xl flex flex-col items-center justify-center",
                  "shadow-[0_8px_40px_-8px_rgba(0,0,0,0.12)] relative overflow-hidden",
                  !activeBinder?.cover_image && `bg-gradient-to-br ${colors.bg}`
                )}
              >
                {/* Image de couverture personnalisée */}
                {activeBinder?.cover_image ? (
                  <img
                    src={activeBinder.cover_image}
                    alt={activeBinder.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <>
                    {/* Texture de lin subtile */}
                    <div className="absolute inset-0 opacity-[0.02]" 
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.5' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                      }}
                    />

                    {/* Bordure décorative élégante */}
                    <div 
                      className="absolute inset-5 sm:inset-8 rounded-xl pointer-events-none"
                      style={{ border: `1px solid ${colors.accent}20` }}
                    />
                    <div 
                      className="absolute inset-7 sm:inset-10 rounded-lg pointer-events-none"
                      style={{ border: `1px solid ${colors.accent}10` }}
                    />
                  </>
                )}

                {/* Contenu de la couverture */}
                <div className={cn(
                  "relative z-10 text-center px-8 sm:px-12",
                  activeBinder?.cover_image && "bg-black/30 py-8 rounded-2xl backdrop-blur-sm"
                )}>
                  {/* Icône dans un cercle doux */}
                  <div 
                    className={cn(
                      "w-20 h-20 sm:w-24 sm:h-24 rounded-3xl flex items-center justify-center mb-5 sm:mb-6 mx-auto shadow-sm overflow-hidden",
                      activeBinder?.cover_image && "bg-white/90 backdrop-blur-sm"
                    )}
                    style={!activeBinder?.cover_image ? { 
                      background: `linear-gradient(135deg, ${colors.bgHex}60, ${colors.bgHex}90)`,
                      border: `1px solid ${colors.accent}15`,
                    } : undefined}
                  >
                    {activeBinder?.icon_image ? (
                      <img 
                        src={activeBinder.icon_image} 
                        alt="" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-4xl sm:text-5xl">{activeBinder?.icon || "📚"}</span>
                    )}
                  </div>
                  
                  {/* Titre élégant */}
                  <h2 
                    className={cn(
                      "text-xl sm:text-2xl lg:text-3xl font-semibold mb-2 sm:mb-3 tracking-tight",
                      activeBinder?.cover_image && "text-white drop-shadow-md"
                    )}
                    style={!activeBinder?.cover_image ? { color: colors.textColor } : undefined}
                  >
                    {activeBinder?.name || "Mon Classeur"}
                  </h2>
                  
                  {/* Description */}
                  {activeBinder?.description && (
                    <p 
                      className={cn(
                        "text-sm max-w-xs font-light italic opacity-70",
                        activeBinder?.cover_image && "text-white/90"
                      )}
                      style={!activeBinder?.cover_image ? { color: colors.textColor } : undefined}
                    >
                      {activeBinder.description}
                    </p>
                  )}

                  {/* Ligne décorative */}
                  <div 
                    className={cn(
                      "w-16 sm:w-20 h-px mx-auto mt-6 sm:mt-8 rounded-full",
                      activeBinder?.cover_image && "bg-white/40"
                    )}
                    style={!activeBinder?.cover_image ? { background: `${colors.accent}30` } : undefined}
                  />
                </div>
                
                {/* Indicateur d'ouverture */}
                <motion.div 
                  className={cn(
                    "absolute bottom-8 sm:bottom-10 flex items-center gap-2",
                    activeBinder?.cover_image && "text-white/80"
                  )}
                  style={!activeBinder?.cover_image ? { color: `${colors.textColor}80` } : undefined}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <BookOpen className="w-5 h-5" />
                  <span className="text-sm font-medium tracking-wider uppercase">Ouvrir</span>
                </motion.div>

                {/* Effet de brillance au survol */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              {/* Reliure latérale subtile */}
              <div className={cn(
                "absolute right-0 top-2 bottom-2 w-4 sm:w-5 rounded-r-2xl sm:rounded-r-3xl",
                "bg-gradient-to-l",
                colors.spine
              )}>
                {/* Ligne de reliure subtile */}
                <div 
                  className="absolute left-1 top-6 bottom-6 w-px rounded-full"
                  style={{ background: `${colors.accent}20` }}
                />
              </div>

              {/* Ombre de profondeur douce */}
              <div className="absolute -right-1 sm:-right-2 top-6 bottom-6 w-2 sm:w-3 bg-gradient-to-r from-black/8 to-transparent rounded-r-full blur-sm" />
              
              {/* Effet de pages subtil */}
              <div className="absolute right-4 sm:right-5 top-3 bottom-3 w-px bg-white/70 rounded-sm" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Classeur ouvert */}
      <AnimatePresence mode="wait">
        {isOpen && (
          <>
            {/* Page principale (contenu) */}
            <motion.div
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: 90, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              style={{ transformOrigin: "right center" }}
              className={cn(
                "relative flex-1 flex flex-col bg-white dark:bg-zinc-900 rounded-xl sm:rounded-l-3xl shadow-2xl overflow-hidden",
                "border border-zinc-200 dark:border-zinc-800 sm:border-y sm:border-l sm:border-r-0"
              )}
            >
              {/* Header mobile avec sélecteur de chapitres */}
              <div className="lg:hidden sticky top-0 z-20 bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center justify-between p-3">
                  {/* Boutons gauche */}
                  <div className="flex items-center gap-2">
                    {/* Bouton retour */}
                    <Link
                      href="/binders"
                      className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4 text-zinc-500" />
                    </Link>
                    {/* Bouton fermer */}
                    <motion.button
                      onClick={() => setIsOpen(false)}
                      className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-kaika-lavender-100 dark:hover:bg-zinc-700 transition-colors"
                      whileTap={{ scale: 0.95 }}
                    >
                      <X className="w-4 h-4 text-zinc-500" />
                    </motion.button>
                  </div>

                  {/* Sélecteur de chapitre mobile */}
                  <button
                    onClick={() => setShowMobileTabs(!showMobileTabs)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                  >
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: activeTab?.color || "#CBD5E1" }}
                    />
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 max-w-[120px] truncate">
                      {activeTab?.label || "Tout"}
                    </span>
                    <ChevronDown className={cn(
                      "w-4 h-4 text-zinc-400 transition-transform",
                      showMobileTabs && "rotate-180"
                    )} />
                  </button>

                  {/* Espace pour équilibrer */}
                  <div className="w-20" />
                </div>

                {/* Liste des chapitres mobile */}
                <AnimatePresence>
                  {showMobileTabs && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-zinc-100 dark:border-zinc-800"
                    >
                      <div className="p-2 flex flex-wrap gap-2">
                        {tabs.map(tab => (
                          <button
                            key={tab.id}
                            onClick={() => {
                              tab.onClick();
                              setShowMobileTabs(false);
                            }}
                            className={cn(
                              "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                              tab.isActive 
                                ? "text-white shadow-md" 
                                : "text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800"
                            )}
                            style={tab.isActive ? { backgroundColor: tab.color } : undefined}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Effet de reliure (spine) - Desktop uniquement */}
              <div className="hidden sm:block absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/10 via-black/5 to-transparent dark:from-white/10 dark:via-white/5 z-10" />
              <div className="hidden sm:block absolute left-1 top-2 bottom-2 w-0.5 bg-black/10 dark:bg-white/10 rounded-full z-10" />
              
              {/* Header desktop avec boutons - dans le flux */}
              <div className="hidden lg:flex items-center gap-2 p-4 pl-10 pb-0">
                {/* Bouton retour */}
                <Link
                  href="/binders"
                  className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors group"
                  title="Retour aux classeurs"
                >
                  <ArrowLeft className="w-4 h-4 text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 transition-colors" />
                </Link>
                {/* Bouton fermer */}
                <motion.button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-kaika-lavender-100 dark:hover:bg-zinc-700 transition-colors group"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="Fermer le classeur"
                >
                  <X className="w-4 h-4 text-zinc-500 group-hover:text-kaika-lavender-600 transition-colors" />
                </motion.button>
              </div>
              
              {/* Contenu scrollable */}
              <div className="flex-1 w-full overflow-y-auto p-4 sm:p-6 lg:p-8 lg:pl-10 lg:pt-4 custom-scrollbar">
                {children}
              </div>

              {/* Effet de page (coin) - Desktop */}
              <div className="hidden sm:block absolute bottom-0 right-0 w-16 h-16 bg-gradient-to-tl from-zinc-100 to-transparent dark:from-zinc-800 opacity-50 pointer-events-none" />
            </motion.div>

            {/* Intercalaires (Tabs) - Desktop uniquement */}
            <motion.div 
              className="hidden lg:flex flex-col gap-1.5 pt-6"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 50, opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              {tabs.map((tab, index) => {
                const tabHeight = getTabHeight(tab.label, tab.isActive);
                
                return (
                  <motion.button
                    key={tab.id}
                    onClick={tab.onClick}
                    title={tab.label}
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ 
                      x: 0, 
                      opacity: 1,
                      height: tabHeight,
                      width: tab.isActive ? 64 : 48,
                      marginLeft: tab.isActive ? -6 : 0,
                    }}
                    transition={{ 
                      duration: 0.3, 
                      delay: index * 0.05,
                      height: { duration: 0.2 },
                      width: { duration: 0.2 },
                    }}
                    className={cn(
                      "rounded-r-lg flex items-center justify-center shadow-md relative group overflow-hidden",
                      tab.isActive ? "z-20" : "hover:w-14 z-10"
                    )}
                    style={{ 
                      backgroundColor: tab.color,
                      opacity: tab.isActive ? 1 : 0.85,
                    }}
                    whileHover={{ x: tab.isActive ? 0 : 4, scale: tab.isActive ? 1 : 1.02 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {/* Conteneur du texte avec rotation */}
                    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                      <motion.span 
                        className="rotate-90 text-[8px] font-bold tracking-wider text-white uppercase text-center leading-tight whitespace-nowrap"
                        animate={{
                          fontSize: tab.isActive ? "9px" : "8px",
                        }}
                        style={{ 
                          width: tab.isActive ? `${tabHeight - 12}px` : "68px",
                          textShadow: "0 1px 2px rgba(0,0,0,0.2)",
                        }}
                      >
                        {tab.isActive ? tab.label : (
                          tab.label.length > 10 ? tab.label.slice(0, 9) + "…" : tab.label
                        )}
                      </motion.span>
                    </div>
                    
                    {/* Indicateur actif */}
                    {tab.isActive && (
                      <motion.div
                        layoutId="activeTabIndicator"
                        className="absolute -left-1 top-0 bottom-0 w-1.5 rounded-l-full"
                        style={{ backgroundColor: tab.color }}
                        transition={{ duration: 0.2 }}
                      />
                    )}

                    {/* Effet de brillance */}
                    <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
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
