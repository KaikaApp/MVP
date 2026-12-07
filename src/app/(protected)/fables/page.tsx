"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { PenLine, BookOpen, Bookmark, User } from "lucide-react";
import { FableFeed } from "@/components/fables/FableFeed";
import { WeeklyQuestionSection } from "@/components/fables/WeeklyQuestion";
import { PageHeader, spatialFast } from "@/components/m3";

export default function FablesPage() {
  return (
    <div className="space-y-8">
      {/* En-tête */}
      <PageHeader
        className="mb-0"
        icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
        shape="cookie9"
        tone="tertiary"
        title="Fables"
        subtitle="Découvrez des histoires inspirantes et partagez les vôtres"
        actions={
          <>
            <Link
              href="/fables/saved"
              aria-label="Favoris"
              className="m3-btn state-layer inline-flex h-10 items-center gap-2 rounded-full bg-m3-surface-container-high px-4 type-label-l text-m3-on-surface-variant"
            >
              <Bookmark className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="hidden sm:inline" aria-hidden="true">Favoris</span>
            </Link>
            <Link
              href="/fables/mine"
              aria-label="Mes fables"
              className="m3-btn state-layer inline-flex h-10 items-center gap-2 rounded-full bg-m3-surface-container-high px-4 type-label-l text-m3-on-surface-variant"
            >
              <User className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="hidden sm:inline" aria-hidden="true">Mes fables</span>
            </Link>
            <motion.div initial="rest" animate="rest" whileHover="hover" whileTap="press">
              <Link
                href="/fables/new"
                className="m3-fab flex h-14 items-center gap-2 bg-m3-primary-container px-5 type-title-s text-m3-on-primary-container"
              >
                <motion.span
                  className="flex"
                  variants={{ rest: { rotate: 0 }, hover: { rotate: -12 }, press: { rotate: -20 } }}
                  transition={spatialFast}
                >
                  <PenLine className="h-5 w-5" aria-hidden="true" />
                </motion.span>
                Écrire
              </Link>
            </motion.div>
          </>
        }
      />

      {/* Question de la semaine */}
      <WeeklyQuestionSection />

      {/* Feed des fables */}
      <FableFeed />
    </div>
  );
}
