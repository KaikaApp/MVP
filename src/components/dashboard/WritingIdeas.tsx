"use client";

import { memo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Lightbulb, ChevronRight } from "lucide-react";
import { ShapeBadge, Skeleton, effectsSlow, enterUp, spatialFast, spatialSlow, type ShapeName } from "@/components/m3";

/** Une idée affichée : texte, emoji de thème et lien vers l'éditeur pré-rempli. */
export interface WritingIdeaItem {
  key: string;
  text: string;
  emoji: string;
  href: string;
  /** Libellé du thème (accessibilité). */
  themeLabel?: string;
}

interface WritingIdeasProps {
  ideas: WritingIdeaItem[];
  loading?: boolean;
  className?: string;
  /** Lien « Voir toutes les idées ». */
  moreHref?: string;
}

/** Une forme différente par ligne, pour rythmer la liste. */
const IDEA_SHAPES: ShapeName[] = ["cookie6", "clover4", "puffy", "cookie9", "flower"];

function SectionTitle({ moreHref }: { moreHref?: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-m3-tertiary-container text-m3-on-tertiary-container">
        <Lightbulb className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <h3 className="flex-1 type-headline-s text-m3-on-surface">
        Idées d&apos;écriture
      </h3>
      {moreHref && (
        <Link
          href={moreHref}
          className="state-layer inline-flex h-9 items-center rounded-full px-3 type-label-l text-m3-primary"
        >
          Voir tout
        </Link>
      )}
    </div>
  );
}

// Skeleton pour le chargement
const IdeaSkeleton = () => (
  <div className="m3-segment flex items-center gap-3 bg-m3-surface-container-low p-3">
    <Skeleton className="h-10 w-10" />
    <div className="flex-1">
      <Skeleton className="h-4 w-3/4" />
    </div>
    <Skeleton className="h-5 w-5" />
  </div>
);

export const WritingIdeas = memo(function WritingIdeas({
  ideas,
  loading = false,
  className,
  moreHref,
}: WritingIdeasProps) {
  if (loading) {
    return (
      <div className={className} role="status" aria-label="Chargement des idées d'écriture">
        <SectionTitle />
        <div className="flex flex-col gap-1">
          {[1, 2, 3].map((i) => (
            <IdeaSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (ideas.length === 0) {
    return null;
  }

  return (
    <motion.div className={className} {...enterUp(0.1)}>
      {/* En-tête */}
      <SectionTitle moreHref={moreHref} />

      {/* Liste segmentée des idées */}
      <ul className="flex flex-col gap-1">
        {ideas.map((idea, index) => {
          return (
            <motion.li
              key={idea.key}
              className="m3-segment"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                x: { ...spatialSlow, delay: 0.15 + 0.06 * index },
                opacity: { ...effectsSlow, delay: 0.15 + 0.06 * index },
              }}
            >
              <Link
                href={idea.href}
                className={cn(
                  "state-layer flex items-center gap-3 rounded-[inherit] bg-m3-surface-container-low p-3 pr-4",
                  "text-m3-on-surface transition-colors duration-200 hover:bg-m3-surface-container"
                )}
              >
                <motion.div
                  className="flex min-w-0 flex-1 items-center gap-3"
                  initial="rest"
                  animate="rest"
                  whileHover="hover"
                  whileTap="press"
                >
                  {/* Emoji catégorie */}
                  <ShapeBadge
                    shape={IDEA_SHAPES[index % IDEA_SHAPES.length]}
                    tone="tertiary"
                    className="h-10 w-10"
                  >
                    <span className="text-lg leading-none" role="img" aria-label={idea.themeLabel}>
                      {idea.emoji}
                    </span>
                  </ShapeBadge>

                  {/* Contenu */}
                  <p className="min-w-0 flex-1 line-clamp-2 type-body-m text-m3-on-surface">
                    {idea.text}
                  </p>

                  {/* Chevron */}
                  <motion.span
                    className="flex text-m3-on-surface-variant"
                    variants={{ rest: { x: 0 }, hover: { x: 4 }, press: { x: 6 } }}
                    transition={spatialFast}
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </motion.span>
                </motion.div>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </motion.div>
  );
});

export default WritingIdeas;
