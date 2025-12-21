"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";

interface FirefliesProps {
  count?: number;
  className?: string;
  colors?: string[];
}

// Seeded random number generator for consistent values
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
}

// Round to 2 decimal places to avoid hydration mismatch
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

const DEFAULT_COLORS = ["bg-gold-300", "bg-rose-300", "bg-lilas-300"];

interface Firefly {
  id: number;
  size: number;
  left: number;
  top: number;
  delay: number;
  duration: number;
  color: string;
  xOffset: number;
}

export function Fireflies({ 
  count = 12, 
  className = "",
  colors = DEFAULT_COLORS
}: FirefliesProps) {
  const [mounted, setMounted] = useState(false);
  const [fireflies, setFireflies] = useState<Firefly[]>([]);

  // Only generate and render fireflies on the client
  useEffect(() => {
    const generated = Array.from({ length: count }, (_, i) => {
      const seed = i + 1;
      return {
        id: i,
        size: round(seededRandom(seed * 1) * 4 + 2),
        left: round(seededRandom(seed * 2) * 100),
        top: round(seededRandom(seed * 3) * 100),
        delay: round(seededRandom(seed * 4) * 5),
        duration: round(seededRandom(seed * 5) * 4 + 6),
        color: colors[Math.floor(seededRandom(seed * 6) * colors.length)],
        xOffset: round(seededRandom(seed * 7) * 20 - 10),
      };
    });
    setFireflies(generated);
    setMounted(true);
  }, [count, colors]);

  // Return empty placeholder during SSR to avoid hydration mismatch
  if (!mounted) {
    return <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} />;
  }

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {fireflies.map((firefly) => (
        <motion.div
          key={firefly.id}
          className={`absolute rounded-full ${firefly.color}`}
          style={{
            width: firefly.size,
            height: firefly.size,
            left: `${firefly.left}%`,
            top: `${firefly.top}%`,
            boxShadow: `0 0 ${firefly.size * 3}px ${firefly.size}px currentColor`,
          }}
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0.2, 0.8, 0.2],
            scale: [0.8, 1.2, 0.8],
            y: [0, -30, 0],
            x: [0, firefly.xOffset, 0],
          }}
          transition={{
            duration: firefly.duration,
            repeat: Infinity,
            delay: firefly.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

