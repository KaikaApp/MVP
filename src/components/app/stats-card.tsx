"use client";

import { memo, ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  sublabel?: string;
  gradient?: "lavender" | "peach" | "mint";
  index?: number;
}

const gradients = {
  lavender: "from-kaika-lavender-100 to-kaika-lavender-50",
  peach: "from-kaika-peach-100 to-kaika-peach-50",
  mint: "from-kaika-mint-100 to-kaika-mint-50",
};

const iconBgs = {
  lavender: "bg-kaika-lavender-200 text-kaika-lavender-700",
  peach: "bg-kaika-peach-200 text-kaika-peach-700",
  mint: "bg-kaika-mint-200 text-kaika-mint-700",
};

export const StatsCard = memo(function StatsCard({
  icon,
  label,
  value,
  sublabel,
  gradient = "lavender",
  index = 0,
}: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      whileHover={{ y: -2 }}
      className={cn(
        "bg-gradient-to-br rounded-2xl p-5 border border-white/40 shadow-soft",
        gradients[gradient]
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center",
            iconBgs[gradient]
          )}
        >
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-kaika-slate-500 mb-1">
            {label}
          </p>
          <p className="text-2xl font-bold text-kaika-slate-800">
            {value}
          </p>
          {sublabel && (
            <p className="text-xs text-kaika-slate-400 mt-0.5">
              {sublabel}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
});

// Stats grid container
interface StatsGridProps {
  children: ReactNode;
  className?: string;
}

export function StatsGrid({ children, className }: StatsGridProps) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {children}
    </div>
  );
}

