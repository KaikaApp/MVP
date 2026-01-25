"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { PenLine, BookOpen, Bookmark, User } from "lucide-react";
import { FableFeed } from "@/components/fables/FableFeed";
import { WeeklyQuestionSection } from "@/components/fables/WeeklyQuestion";

export default function FablesPage() {
  return (
    <div className="space-y-8">
      {/* En-tête */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif text-3xl sm:text-4xl text-text-primary mb-2"
          >
            Fables
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-text-muted"
          >
            Découvrez des histoires inspirantes et partagez les vôtres
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-2"
        >
          <Link
            href="/fables/saved"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-cream-100 text-text-secondary hover:bg-cream-200 transition-colors text-sm font-medium"
          >
            <Bookmark className="w-4 h-4" />
            <span className="hidden sm:inline">Favoris</span>
          </Link>
          <Link
            href="/fables/mine"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-cream-100 text-text-secondary hover:bg-cream-200 transition-colors text-sm font-medium"
          >
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">Mes fables</span>
          </Link>
          <Link
            href="/fables/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-dusty to-dusty-dark text-white text-sm font-medium shadow-rose hover:shadow-lg transition-all"
          >
            <PenLine className="w-4 h-4" />
            Écrire
          </Link>
        </motion.div>
      </header>

      {/* Question de la semaine */}
      <WeeklyQuestionSection />

      {/* Feed des fables */}
      <FableFeed />
    </div>
  );
}




