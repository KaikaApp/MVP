"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, Bookmark, Share2, BookOpen, Clock, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FableCardData } from "@/lib/fables/types";
import { FABLE_CATEGORIES } from "@/lib/fables/types";

interface FableCardProps {
  fable: FableCardData;
  onLike: (fableId: string) => void;
  onUnlike: (fableId: string) => void;
  onSave: (fableId: string) => void;
  onUnsave: (fableId: string) => void;
  onShare: (fable: FableCardData) => void;
  index?: number;
}

export function FableCard({
  fable,
  onLike,
  onUnlike,
  onSave,
  onUnsave,
  onShare,
  index = 0,
}: FableCardProps) {
  const category = FABLE_CATEGORIES.find(c => c.value === fable.category);
  
  const handleLikeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (fable.isLiked) {
      onUnlike(fable.id);
    } else {
      onLike(fable.id);
    }
  };
  
  const handleSaveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (fable.isSaved) {
      onUnsave(fable.id);
    } else {
      onSave(fable.id);
    }
  };
  
  const handleShareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onShare(fable);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.6, 
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94] 
      }}
      className="group relative"
    >
      <div className="relative glass rounded-3xl overflow-hidden border border-cream-200/50 shadow-soft hover:shadow-premium transition-all duration-500">
        {/* Image de couverture */}
        {fable.cover_image && (
          <div className="relative h-48 sm:h-56 overflow-hidden">
            <img
              src={fable.cover_image}
              alt={fable.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            
            {/* Catégorie badge sur l'image */}
            <div className="absolute top-4 left-4">
              <span className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium",
                "bg-white/90 backdrop-blur-sm text-text-primary shadow-soft"
              )}>
                <span>{category?.emoji}</span>
                <span>{category?.label}</span>
              </span>
            </div>
          </div>
        )}
        
        {/* Contenu */}
        <div className="p-6 sm:p-8">
          {/* Catégorie badge (si pas d'image) */}
          {!fable.cover_image && (
            <div className="mb-4">
              <span className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium",
                "bg-cream-100 text-text-secondary"
              )}>
                <span>{category?.emoji}</span>
                <span>{category?.label}</span>
              </span>
            </div>
          )}
          
          {/* Titre */}
          <h2 className="font-serif text-2xl sm:text-3xl text-text-primary mb-3 leading-tight group-hover:text-dusty transition-colors">
            {fable.title}
          </h2>
          
          {/* Auteur */}
          <p className="text-sm text-text-muted mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-gradient-to-br from-dusty-light to-lilas-300 flex items-center justify-center text-white text-xs font-medium">
              {fable.authorName[0]?.toUpperCase()}
            </span>
            <span>{fable.authorName}</span>
          </p>
          
          {/* Extrait */}
          <p className="text-text-secondary leading-relaxed mb-6 line-clamp-4 text-sm sm:text-base">
            {fable.firstChapterExcerpt}
          </p>
          
          {/* Métadonnées */}
          <div className="flex items-center gap-4 text-xs text-text-muted mb-6">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {fable.reading_time} min
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              {fable.views_count}
            </span>
            <span className="flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5" />
              {fable.likes_count}
            </span>
          </div>
          
          {/* Actions */}
          <div className="flex items-center justify-between">
            {/* Bouton continuer */}
            <Link href={`/fables/${fable.slug}`}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-dusty to-dusty-dark text-white text-sm font-medium shadow-rose hover:shadow-lg transition-all duration-300"
              >
                <BookOpen className="w-4 h-4" />
                Lire la fable
              </motion.button>
            </Link>
            
            {/* Actions secondaires */}
            <div className="flex items-center gap-1">
              <motion.button
                onClick={handleLikeClick}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className={cn(
                  "p-2.5 rounded-full transition-all duration-300",
                  fable.isLiked 
                    ? "bg-rose-100 text-rose-500" 
                    : "hover:bg-cream-100 text-text-muted hover:text-rose-400"
                )}
              >
                <Heart 
                  className={cn(
                    "w-5 h-5 transition-all",
                    fable.isLiked && "fill-current"
                  )} 
                />
              </motion.button>
              
              <motion.button
                onClick={handleSaveClick}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className={cn(
                  "p-2.5 rounded-full transition-all duration-300",
                  fable.isSaved 
                    ? "bg-gold-200 text-gold-500" 
                    : "hover:bg-cream-100 text-text-muted hover:text-gold-400"
                )}
              >
                <Bookmark 
                  className={cn(
                    "w-5 h-5 transition-all",
                    fable.isSaved && "fill-current"
                  )} 
                />
              </motion.button>
              
              <motion.button
                onClick={handleShareClick}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="p-2.5 rounded-full hover:bg-cream-100 text-text-muted hover:text-lilas-500 transition-all duration-300"
              >
                <Share2 className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// Skeleton pour le chargement
export function FableCardSkeleton() {
  return (
    <div className="relative glass rounded-3xl overflow-hidden border border-cream-200/50">
      <div className="h-48 sm:h-56 bg-cream-100 shimmer" />
      <div className="p-6 sm:p-8 space-y-4">
        <div className="w-24 h-6 rounded-full bg-cream-100 shimmer" />
        <div className="w-3/4 h-8 rounded-lg bg-cream-100 shimmer" />
        <div className="w-32 h-4 rounded bg-cream-100 shimmer" />
        <div className="space-y-2">
          <div className="w-full h-4 rounded bg-cream-100 shimmer" />
          <div className="w-full h-4 rounded bg-cream-100 shimmer" />
          <div className="w-2/3 h-4 rounded bg-cream-100 shimmer" />
        </div>
        <div className="flex items-center justify-between pt-4">
          <div className="w-32 h-10 rounded-full bg-cream-100 shimmer" />
          <div className="flex gap-2">
            <div className="w-10 h-10 rounded-full bg-cream-100 shimmer" />
            <div className="w-10 h-10 rounded-full bg-cream-100 shimmer" />
            <div className="w-10 h-10 rounded-full bg-cream-100 shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}




