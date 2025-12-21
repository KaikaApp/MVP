"use client";

import { motion } from "framer-motion";

interface FloatingBlobsProps {
  variant?: "hero" | "section" | "subtle";
  className?: string;
}

export function FloatingBlobs({ variant = "section", className = "" }: FloatingBlobsProps) {
  const blobs = {
    hero: [
      { size: "w-96 h-96", color: "bg-rose-200/30", position: "top-0 -left-48", delay: 0 },
      { size: "w-80 h-80", color: "bg-lilas-200/25", position: "top-1/4 -right-40", delay: 1 },
      { size: "w-72 h-72", color: "bg-peach-200/20", position: "bottom-0 left-1/4", delay: 2 },
      { size: "w-64 h-64", color: "bg-lavender-200/20", position: "bottom-1/3 right-1/4", delay: 1.5 },
    ],
    section: [
      { size: "w-64 h-64", color: "bg-rose-200/20", position: "-top-32 -left-32", delay: 0 },
      { size: "w-48 h-48", color: "bg-lilas-200/15", position: "-bottom-24 -right-24", delay: 1 },
    ],
    subtle: [
      { size: "w-40 h-40", color: "bg-rose-100/15", position: "top-1/2 -left-20", delay: 0 },
      { size: "w-32 h-32", color: "bg-lilas-100/10", position: "bottom-1/4 -right-16", delay: 0.5 },
    ],
  };

  const currentBlobs = blobs[variant];

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {currentBlobs.map((blob, index) => (
        <motion.div
          key={index}
          className={`absolute rounded-full blur-3xl ${blob.size} ${blob.color} ${blob.position}`}
          animate={{
            y: [0, -20, 0],
            x: [0, 10, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 8 + index * 2,
            repeat: Infinity,
            delay: blob.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

