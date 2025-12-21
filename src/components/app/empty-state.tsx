"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BookOpen, PenLine, Sparkles } from "lucide-react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      {/* Decorative background */}
      <div className="relative mb-6">
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-kaika-lavender-200 via-kaika-peach-200 to-kaika-mint-200 rounded-full blur-2xl opacity-50"
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="relative w-20 h-20 bg-gradient-to-br from-kaika-lavender-100 to-kaika-peach-100 rounded-2xl flex items-center justify-center shadow-soft"
          whileHover={{ rotate: 5, scale: 1.05 }}
        >
          {icon || <BookOpen className="w-10 h-10 text-kaika-lavender-500" />}
        </motion.div>
      </div>

      <h3 className="text-xl font-semibold text-kaika-slate-800 mb-2">
        {title}
      </h3>
      <p className="text-kaika-slate-500 max-w-sm mb-6">
        {description}
      </p>

      {(actionLabel && actionHref) && (
        <Link href={actionHref}>
          <Button variant="premium" className="gap-2">
            <PenLine className="w-4 h-4" />
            {actionLabel}
          </Button>
        </Link>
      )}

      {(actionLabel && onAction) && (
        <Button variant="premium" onClick={onAction} className="gap-2">
          <PenLine className="w-4 h-4" />
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}

// Journal-specific empty state
export function JournalEmptyState() {
  return (
    <EmptyState
      icon={<Sparkles className="w-10 h-10 text-kaika-lavender-500" />}
      title="Commence ton voyage d'écriture"
      description="Ton journal est prêt à accueillir tes pensées, émotions et réflexions. Chaque entrée est un pas vers une meilleure compréhension de toi-même."
      actionLabel="Écrire ma première entrée"
      actionHref="/journal/new"
    />
  );
}






