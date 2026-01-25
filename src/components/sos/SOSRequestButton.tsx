"use client";

import { motion } from "framer-motion";
import { HeartHandshake, Loader2 } from "lucide-react";

interface SOSRequestButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  variant?: 'default' | 'compact';
  className?: string;
}

export function SOSRequestButton({
  onClick,
  isLoading,
  disabled,
  variant = 'default',
  className = "",
}: SOSRequestButtonProps) {
  if (variant === 'compact') {
    return (
      <motion.button
        onClick={onClick}
        disabled={disabled || isLoading}
        whileHover={!disabled ? { scale: 1.05 } : {}}
        whileTap={!disabled ? { scale: 0.95 } : {}}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/60 backdrop-blur-sm border border-lilas-200/50 text-sm text-text-muted hover:text-dusty hover:border-dusty/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <HeartHandshake className="w-4 h-4" />
        )}
        <span className="hidden sm:inline">Besoin d&apos;une oreille ?</span>
      </motion.button>
    );
  }

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled || isLoading}
      whileHover={!disabled ? { scale: 1.02, y: -2 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      className={`relative group flex items-center gap-4 w-full px-6 py-5 rounded-2xl bg-gradient-to-br from-white/90 to-lilas-50/80 backdrop-blur-sm border border-lilas-200/50 shadow-soft hover:shadow-premium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {/* Icône */}
      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-lilas-100 to-dusty/20 flex items-center justify-center group-hover:scale-105 transition-transform">
        {isLoading ? (
          <Loader2 className="w-7 h-7 text-dusty animate-spin" />
        ) : (
          <HeartHandshake className="w-7 h-7 text-dusty" />
        )}
      </div>

      {/* Texte */}
      <div className="text-left flex-1">
        <h3 className="font-display text-lg text-text-primary mb-1">
          Besoin de parler ?
        </h3>
        <p className="text-sm text-text-muted">
          Trouve une oreille bienveillante pour t&apos;écouter
        </p>
      </div>

      {/* Arrow indicator */}
      <motion.div
        className="w-10 h-10 rounded-full bg-dusty/10 flex items-center justify-center"
        animate={{ x: [0, 4, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg className="w-5 h-5 text-dusty" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </motion.div>

      {/* Decorative gradient */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-lilas-200/0 via-dusty/5 to-lilas-200/0 opacity-0 group-hover:opacity-100 transition-opacity" />
    </motion.button>
  );
}




