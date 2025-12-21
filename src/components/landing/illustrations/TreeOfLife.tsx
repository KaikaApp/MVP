"use client";

import { motion, type Variants } from "framer-motion";

interface TreeOfLifeProps {
  className?: string;
  animated?: boolean;
}

export function TreeOfLife({ className = "", animated = true }: TreeOfLifeProps) {
  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: { duration: 2, ease: "easeInOut" as const },
    },
  };

  const leafVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: 1.5 + i * 0.1, duration: 0.5, ease: "easeOut" as const },
    }),
  };

  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 200 280"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Trunk */}
        <motion.path
          d="M100 280 L100 180 Q100 160 90 140 Q80 120 100 100"
          stroke="url(#trunkGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          variants={animated ? pathVariants : undefined}
          initial={animated ? "hidden" : "visible"}
          whileInView="visible"
          viewport={{ once: true }}
        />

        {/* Main branches */}
        <motion.path
          d="M100 140 Q120 130 140 120"
          stroke="url(#branchGradient)"
          strokeWidth="4"
          strokeLinecap="round"
          variants={animated ? pathVariants : undefined}
          initial={animated ? "hidden" : "visible"}
          whileInView="visible"
          viewport={{ once: true }}
        />
        <motion.path
          d="M100 140 Q80 130 60 120"
          stroke="url(#branchGradient)"
          strokeWidth="4"
          strokeLinecap="round"
          variants={animated ? pathVariants : undefined}
          initial={animated ? "hidden" : "visible"}
          whileInView="visible"
          viewport={{ once: true }}
        />
        <motion.path
          d="M100 120 Q110 100 130 80"
          stroke="url(#branchGradient)"
          strokeWidth="3"
          strokeLinecap="round"
          variants={animated ? pathVariants : undefined}
          initial={animated ? "hidden" : "visible"}
          whileInView="visible"
          viewport={{ once: true }}
        />
        <motion.path
          d="M100 120 Q90 100 70 80"
          stroke="url(#branchGradient)"
          strokeWidth="3"
          strokeLinecap="round"
          variants={animated ? pathVariants : undefined}
          initial={animated ? "hidden" : "visible"}
          whileInView="visible"
          viewport={{ once: true }}
        />
        <motion.path
          d="M100 100 Q100 70 100 50"
          stroke="url(#branchGradient)"
          strokeWidth="3"
          strokeLinecap="round"
          variants={animated ? pathVariants : undefined}
          initial={animated ? "hidden" : "visible"}
          whileInView="visible"
          viewport={{ once: true }}
        />

        {/* Leaves/Flowers */}
        {[
          { cx: 140, cy: 115, color: "#fbb6c4" },
          { cx: 60, cy: 115, color: "#bfa3e6" },
          { cx: 130, cy: 75, color: "#ffba9e" },
          { cx: 70, cy: 75, color: "#d4b06c" },
          { cx: 100, cy: 45, color: "#fbb6c4" },
          { cx: 155, cy: 105, color: "#bfa3e6" },
          { cx: 45, cy: 105, color: "#ffba9e" },
          { cx: 145, cy: 60, color: "#fbb6c4" },
          { cx: 55, cy: 60, color: "#d4b06c" },
          { cx: 115, cy: 35, color: "#bfa3e6" },
          { cx: 85, cy: 35, color: "#ffba9e" },
        ].map((leaf, i) => (
          <motion.circle
            key={i}
            cx={leaf.cx}
            cy={leaf.cy}
            r="8"
            fill={leaf.color}
            custom={i}
            variants={animated ? leafVariants : undefined}
            initial={animated ? "hidden" : "visible"}
            whileInView="visible"
            viewport={{ once: true }}
            className="drop-shadow-sm"
          />
        ))}

        {/* Roots */}
        <motion.path
          d="M100 280 Q80 290 60 300"
          stroke="url(#rootGradient)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.5"
          variants={animated ? pathVariants : undefined}
          initial={animated ? "hidden" : "visible"}
          whileInView="visible"
          viewport={{ once: true }}
        />
        <motion.path
          d="M100 280 Q120 290 140 300"
          stroke="url(#rootGradient)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.5"
          variants={animated ? pathVariants : undefined}
          initial={animated ? "hidden" : "visible"}
          whileInView="visible"
          viewport={{ once: true }}
        />

        {/* Gradients */}
        <defs>
          <linearGradient id="trunkGradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#8f6d75" />
            <stop offset="100%" stopColor="#b38b94" />
          </linearGradient>
          <linearGradient id="branchGradient" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#b38b94" />
            <stop offset="100%" stopColor="#c9a3ab" />
          </linearGradient>
          <linearGradient id="rootGradient" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#8f6d75" />
            <stop offset="100%" stopColor="#5c4d42" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

