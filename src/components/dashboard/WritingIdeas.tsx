"use client";

import { memo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { WritingRitual } from "@/lib/types";
import { RITUAL_CATEGORY_LABELS } from "@/lib/types";
import { Lightbulb, ChevronRight } from "lucide-react";

interface WritingIdeasProps {
  ideas: WritingRitual[];
  loading?: boolean;
  className?: string;
}

// Skeleton pour le chargement
const IdeaSkeleton = () => (
  <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-cream-200 animate-pulse">
    <div className="w-8 h-8 rounded-lg bg-cream-200" />
    <div className="flex-1">
      <div className="h-4 w-3/4 bg-cream-200 rounded" />
    </div>
    <div className="w-5 h-5 bg-cream-200 rounded" />
  </div>
);

export const WritingIdeas = memo(function WritingIdeas({
  ideas,
  loading = false,
  className,
}: WritingIdeasProps) {
  if (loading) {
    return (
      <div className={cn("space-y-3", className)}>
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-gold-400" />
          <h3 className="text-lg font-serif text-text-primary">
            Idées d&apos;écriture
          </h3>
        </div>
        {[1, 2, 3].map((i) => (
          <IdeaSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (ideas.length === 0) {
    return null;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      {/* En-tête */}
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-5 h-5 text-gold-400" />
        <h3 className="text-lg font-serif text-text-primary">
          Idées d&apos;écriture
        </h3>
      </div>

      {/* Liste des idées */}
      <div className="space-y-2">
        {ideas.map((idea, index) => {
          const categoryInfo = RITUAL_CATEGORY_LABELS[idea.category];

          return (
            <motion.div
              key={idea.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <Link href={`/journal/new?ritual=${idea.id}`}>
                <div
                  className={cn(
                    "group flex items-center gap-3 p-3 rounded-xl",
                    "bg-white border border-cream-200",
                    "hover:border-dusty-light hover:shadow-soft",
                    "transition-all cursor-pointer"
                  )}
                >
                  {/* Emoji catégorie */}
                  <div
                    className={cn(
                      "w-9 h-9 rounded-lg flex items-center justify-center text-lg",
                      "bg-gradient-to-br from-cream-50 to-cream-100"
                    )}
                  >
                    {idea.emoji || categoryInfo.emoji}
                  </div>

                  {/* Contenu */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text-primary line-clamp-1 group-hover:text-dusty transition-colors">
                      {idea.content}
                    </p>
                  </div>

                  {/* Chevron */}
                  <ChevronRight
                    className={cn(
                      "w-5 h-5 text-text-light",
                      "group-hover:text-dusty group-hover:translate-x-1",
                      "transition-all"
                    )}
                  />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
});

export default WritingIdeas;



