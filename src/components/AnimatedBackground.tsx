"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// Forme géométrique flottante réutilisable
interface FloatingShapeProps {
  className: string;
  animate: {
    x?: number[];
    y?: number[];
    rotate?: number[];
    scale?: number[];
    opacity?: number[];
  };
  duration: number;
  delay?: number;
}

const FloatingShape = ({ className, animate, duration, delay = 0 }: FloatingShapeProps) => (
  <motion.div
    className={className}
    animate={animate}
    transition={{
      duration,
      repeat: Number.POSITIVE_INFINITY,
      repeatType: "reverse",
      ease: "easeInOut",
      delay,
    }}
    suppressHydrationWarning
  />
);

export default function AnimatedBackground() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Return null during SSR to prevent hydration mismatch
  if (!mounted) return null;

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" suppressHydrationWarning>
      {/* Fond dégradé animé principal */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-violet-500/20 via-fuchsia-500/15 via-pink-500/10 to-orange-500/15"
        animate={{
          backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
        }}
        transition={{
          duration: 30,
          repeat: Number.POSITIVE_INFINITY,
          ease: "linear",
        }}
        suppressHydrationWarning
      />

      {/* Orbes lumineux flottants - Style premium */}
      <FloatingShape
        className="absolute -top-40 -left-40 w-[700px] h-[700px] rounded-full bg-gradient-to-br from-violet-600/40 via-purple-500/30 to-fuchsia-400/20 blur-[100px]"
        animate={{
          x: [0, 150, 50, 0],
          y: [0, 80, 120, 0],
          scale: [1, 1.3, 1.1, 1],
        }}
        duration={25}
      />

      <FloatingShape
        className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-pink-500/40 via-rose-400/30 to-orange-400/25 blur-[100px]"
        animate={{
          x: [0, -120, -60, 0],
          y: [0, -100, -50, 0],
          scale: [1, 1.25, 1.15, 1],
        }}
        duration={22}
        delay={2}
      />

      <FloatingShape
        className="absolute top-1/3 right-1/4 w-[450px] h-[450px] rounded-full bg-gradient-to-br from-cyan-400/30 via-blue-400/25 to-indigo-400/20 blur-[80px]"
        animate={{
          x: [0, -80, 40, 0],
          y: [0, 60, -40, 0],
          scale: [1, 1.2, 1.1, 1],
        }}
        duration={18}
        delay={4}
      />

      {/* Cercles géométriques avec bordures */}
      <FloatingShape
        className="absolute top-20 right-[15%] w-24 h-24 rounded-full border-2 border-violet-400/30 bg-violet-500/5 backdrop-blur-sm"
        animate={{
          y: [0, -30, 0],
          rotate: [0, 180, 360],
          scale: [1, 1.1, 1],
        }}
        duration={12}
        delay={1}
      />

      <FloatingShape
        className="absolute top-1/2 left-[10%] w-32 h-32 rounded-full border-2 border-pink-400/25 bg-pink-500/5 backdrop-blur-sm"
        animate={{
          y: [0, 40, 0],
          x: [0, 20, 0],
          rotate: [0, -90, 0],
        }}
        duration={15}
        delay={3}
      />

      <FloatingShape
        className="absolute bottom-32 right-[20%] w-20 h-20 rounded-full border-2 border-cyan-400/30 bg-cyan-500/5 backdrop-blur-sm"
        animate={{
          y: [0, -25, 0],
          x: [0, -15, 0],
          rotate: [0, 270, 0],
        }}
        duration={10}
        delay={2}
      />

      {/* Carrés arrondis flottants */}
      <FloatingShape
        className="absolute top-40 left-[20%] w-16 h-16 rounded-2xl border-2 border-violet-300/20 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/5 backdrop-blur-sm"
        animate={{
          y: [0, -20, 0],
          rotate: [0, 45, 0],
          scale: [1, 1.15, 1],
        }}
        duration={8}
        delay={0.5}
      />

      <FloatingShape
        className="absolute bottom-40 left-[30%] w-20 h-20 rounded-3xl border-2 border-pink-300/20 bg-gradient-to-br from-pink-500/10 to-orange-500/5 backdrop-blur-sm"
        animate={{
          y: [0, 30, 0],
          x: [0, -10, 0],
          rotate: [0, -30, 0],
        }}
        duration={11}
        delay={1.5}
      />

      <FloatingShape
        className="absolute top-1/3 right-[8%] w-14 h-14 rounded-xl border-2 border-blue-300/25 bg-gradient-to-br from-blue-500/10 to-cyan-500/5 backdrop-blur-sm"
        animate={{
          y: [0, -35, 0],
          rotate: [0, 60, 0],
        }}
        duration={9}
        delay={2.5}
      />

      {/* Blobs organiques */}
      <motion.div
        className="absolute top-[60%] left-[5%] w-40 h-40"
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 10, 0],
        }}
        transition={{
          duration: 14,
          repeat: Number.POSITIVE_INFINITY,
          repeatType: "reverse",
          ease: "easeInOut",
        }}
        suppressHydrationWarning
      >
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <path
            d="M42.7,-73.4C55.1,-66.2,64.7,-53.8,72.1,-40.3C79.5,-26.8,84.6,-12.2,83.2,1.5C81.9,15.2,74,28.7,64.4,40.2C54.8,51.7,43.5,61.2,30.5,67.9C17.5,74.6,2.9,78.5,-11.4,77.6C-25.7,76.7,-39.7,71,-51.3,62C-62.9,53,-72.1,40.7,-77.3,26.7C-82.5,12.7,-83.7,-2.9,-79.9,-17.3C-76.1,-31.7,-67.3,-44.8,-55.6,-52.3C-43.9,-59.8,-29.3,-61.7,-15.4,-64.2C-1.5,-66.7,11.7,-69.8,24.9,-70.2C38.1,-70.6,51.3,-68.3,42.7,-73.4Z"
            fill="url(#gradient1)"
            transform="translate(100 100)"
          />
          <defs>
            <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(139, 92, 246, 0.15)" />
              <stop offset="100%" stopColor="rgba(236, 72, 153, 0.1)" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      <motion.div
        className="absolute top-[15%] right-[25%] w-32 h-32"
        animate={{
          scale: [1, 1.15, 1],
          rotate: [0, -15, 0],
        }}
        transition={{
          duration: 16,
          repeat: Number.POSITIVE_INFINITY,
          repeatType: "reverse",
          ease: "easeInOut",
          delay: 3,
        }}
        suppressHydrationWarning
      >
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <path
            d="M54.2,-76.7C69.3,-68.2,80.2,-52.1,85.5,-34.7C90.8,-17.3,90.5,1.4,84.6,17.9C78.7,34.4,67.2,48.7,53.2,60.2C39.2,71.7,22.7,80.4,4.3,82.7C-14.1,85,-34.4,80.9,-50.4,70.4C-66.4,59.9,-78.1,43,-83.3,24.4C-88.5,5.8,-87.2,-14.5,-79.3,-31.3C-71.4,-48.1,-56.9,-61.4,-41.3,-69.8C-25.7,-78.2,-9,-81.7,6.7,-79.9C22.4,-78.1,39.1,-71.1,54.2,-76.7Z"
            fill="url(#gradient2)"
            transform="translate(100 100)"
          />
          <defs>
            <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(6, 182, 212, 0.12)" />
              <stop offset="100%" stopColor="rgba(59, 130, 246, 0.08)" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      {/* Petits cercles décoratifs scintillants */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full bg-gradient-to-r from-violet-400 to-pink-400"
          style={{
            top: `${15 + (i * 11) % 70}%`,
            left: `${10 + (i * 13) % 80}%`,
          }}
          animate={{
            opacity: [0.3, 0.8, 0.3],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: i * 0.3,
          }}
          suppressHydrationWarning
        />
      ))}

      {/* Ligne décorative avec dégradé */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-400/20 to-transparent"
        animate={{
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 4,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        suppressHydrationWarning
      />
    </div>
  );
}

