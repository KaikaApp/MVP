"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// Forme géométrique flottante réutilisable
interface FloatingShapeProps {
  className: string;
  style?: React.CSSProperties;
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

const FloatingShape = ({ className, style, animate, duration, delay = 0 }: FloatingShapeProps) => (
  <motion.div
    className={className}
    style={style}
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
      {/* Fond dégradé animé principal - Tons roses et lilas doux */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(
            135deg,
            rgba(253, 213, 220, 0.3) 0%,
            rgba(236, 222, 255, 0.25) 25%,
            rgba(255, 232, 219, 0.2) 50%,
            rgba(221, 208, 245, 0.25) 75%,
            rgba(253, 213, 220, 0.3) 100%
          )`,
          backgroundSize: "400% 400%",
        }}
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

      {/* Orbe Rose Principal - Plus grand et doux */}
      <FloatingShape
        className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full blur-[120px]"
        style={{
          background: "radial-gradient(circle, rgba(251, 182, 196, 0.4) 0%, rgba(253, 213, 220, 0.2) 50%, transparent 70%)",
        }}
        animate={{
          x: [0, 100, 50, 0],
          y: [0, 60, 100, 0],
          scale: [1, 1.15, 1.08, 1],
        }}
        duration={25}
      />

      {/* Orbe Lilas - Position droite */}
      <FloatingShape
        className="absolute -bottom-32 -right-32 w-[550px] h-[550px] rounded-full blur-[120px]"
        style={{
          background: "radial-gradient(circle, rgba(191, 163, 230, 0.35) 0%, rgba(221, 208, 245, 0.2) 50%, transparent 70%)",
        }}
        animate={{
          x: [0, -80, -40, 0],
          y: [0, -70, -30, 0],
          scale: [1, 1.12, 1.05, 1],
        }}
        duration={22}
        delay={2}
      />

      {/* Orbe Pêche - Centre droit */}
      <FloatingShape
        className="absolute top-1/3 right-1/4 w-[400px] h-[400px] rounded-full blur-[100px]"
        style={{
          background: "radial-gradient(circle, rgba(255, 191, 168, 0.3) 0%, rgba(255, 232, 219, 0.15) 50%, transparent 70%)",
        }}
        animate={{
          x: [0, -50, 30, 0],
          y: [0, 40, -30, 0],
          scale: [1, 1.1, 1.05, 1],
        }}
        duration={20}
        delay={4}
      />

      {/* Orbe Doré Subtil - Accent */}
      <FloatingShape
        className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] rounded-full blur-[90px]"
        style={{
          background: "radial-gradient(circle, rgba(232, 207, 154, 0.25) 0%, rgba(245, 228, 195, 0.1) 50%, transparent 70%)",
        }}
        animate={{
          x: [0, 40, -20, 0],
          y: [0, -30, 20, 0],
          scale: [1, 1.08, 1.03, 1],
        }}
        duration={18}
        delay={3}
      />

      {/* Cercles décoratifs flottants - Rose */}
      <FloatingShape
        className="absolute top-20 right-[15%] w-20 h-20 rounded-full border border-rose-300/30 bg-rose-200/10 backdrop-blur-sm"
        animate={{
          y: [0, -25, 0],
          rotate: [0, 180, 360],
          scale: [1, 1.08, 1],
        }}
        duration={14}
        delay={1}
      />

      {/* Cercle Lilas */}
      <FloatingShape
        className="absolute top-1/2 left-[10%] w-28 h-28 rounded-full border border-lilas-300/25 bg-lilas-200/8 backdrop-blur-sm"
        animate={{
          y: [0, 35, 0],
          x: [0, 15, 0],
          rotate: [0, -90, 0],
        }}
        duration={16}
        delay={3}
      />

      {/* Cercle Pêche */}
      <FloatingShape
        className="absolute bottom-28 right-[20%] w-16 h-16 rounded-full border border-peach-300/30 bg-peach-200/10 backdrop-blur-sm"
        animate={{
          y: [0, -20, 0],
          x: [0, -12, 0],
          rotate: [0, 270, 0],
        }}
        duration={12}
        delay={2}
      />

      {/* Carrés arrondis flottants - Rose léger */}
      <FloatingShape
        className="absolute top-36 left-[22%] w-14 h-14 rounded-2xl border border-rose-200/25 bg-gradient-to-br from-rose-100/15 to-rose-200/8 backdrop-blur-sm"
        animate={{
          y: [0, -18, 0],
          rotate: [0, 35, 0],
          scale: [1, 1.1, 1],
        }}
        duration={10}
        delay={0.5}
      />

      {/* Carré Lilas */}
      <FloatingShape
        className="absolute bottom-36 left-[28%] w-18 h-18 rounded-3xl border border-lilas-200/20 bg-gradient-to-br from-lilas-100/12 to-lavender-200/8 backdrop-blur-sm"
        animate={{
          y: [0, 25, 0],
          x: [0, -8, 0],
          rotate: [0, -25, 0],
        }}
        duration={13}
        delay={1.5}
      />

      {/* Carré Doré */}
      <FloatingShape
        className="absolute top-1/3 right-[10%] w-12 h-12 rounded-xl border border-gold-200/30 bg-gradient-to-br from-gold-200/12 to-peach-100/8 backdrop-blur-sm"
        animate={{
          y: [0, -28, 0],
          rotate: [0, 50, 0],
        }}
        duration={11}
        delay={2.5}
      />

      {/* Blob organique Rose */}
      <motion.div
        className="absolute top-[55%] left-[6%] w-36 h-36"
        animate={{
          scale: [1, 1.15, 1],
          rotate: [0, 8, 0],
        }}
        transition={{
          duration: 16,
          repeat: Number.POSITIVE_INFINITY,
          repeatType: "reverse",
          ease: "easeInOut",
        }}
        suppressHydrationWarning
      >
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <path
            d="M42.7,-73.4C55.1,-66.2,64.7,-53.8,72.1,-40.3C79.5,-26.8,84.6,-12.2,83.2,1.5C81.9,15.2,74,28.7,64.4,40.2C54.8,51.7,43.5,61.2,30.5,67.9C17.5,74.6,2.9,78.5,-11.4,77.6C-25.7,76.7,-39.7,71,-51.3,62C-62.9,53,-72.1,40.7,-77.3,26.7C-82.5,12.7,-83.7,-2.9,-79.9,-17.3C-76.1,-31.7,-67.3,-44.8,-55.6,-52.3C-43.9,-59.8,-29.3,-61.7,-15.4,-64.2C-1.5,-66.7,11.7,-69.8,24.9,-70.2C38.1,-70.6,51.3,-68.3,42.7,-73.4Z"
            fill="url(#gradientRose)"
            transform="translate(100 100)"
          />
          <defs>
            <linearGradient id="gradientRose" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(251, 182, 196, 0.15)" />
              <stop offset="100%" stopColor="rgba(212, 163, 190, 0.08)" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      {/* Blob organique Lilas */}
      <motion.div
        className="absolute top-[18%] right-[22%] w-28 h-28"
        animate={{
          scale: [1, 1.12, 1],
          rotate: [0, -12, 0],
        }}
        transition={{
          duration: 18,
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
            fill="url(#gradientLilas)"
            transform="translate(100 100)"
          />
          <defs>
            <linearGradient id="gradientLilas" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(191, 163, 230, 0.12)" />
              <stop offset="100%" stopColor="rgba(196, 177, 232, 0.06)" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      {/* Petits cercles décoratifs scintillants - Tons féminins */}
      {[...Array(6)].map((_, i) => {
        const colors = [
          "from-rose-300 to-rose-400",
          "from-lilas-300 to-lilas-400", 
          "from-peach-300 to-peach-400",
          "from-gold-300 to-gold-400",
          "from-rose-200 to-dusty",
          "from-lavender-300 to-lilas-400",
        ];
        return (
          <motion.div
            key={i}
            className={`absolute w-2 h-2 rounded-full bg-gradient-to-r ${colors[i]}`}
            style={{
              top: `${18 + (i * 12) % 65}%`,
              left: `${12 + (i * 14) % 75}%`,
            }}
            animate={{
              opacity: [0.25, 0.6, 0.25],
              scale: [1, 1.4, 1],
            }}
            transition={{
              duration: 4 + i * 0.6,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
              delay: i * 0.4,
            }}
            suppressHydrationWarning
          />
        );
      })}

      {/* Ligne décorative dégradée - Rose doux */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(251, 182, 196, 0.25) 25%, rgba(191, 163, 230, 0.2) 50%, rgba(255, 191, 168, 0.25) 75%, transparent 100%)",
        }}
        animate={{
          opacity: [0.4, 0.8, 0.4],
        }}
        transition={{
          duration: 5,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        suppressHydrationWarning
      />

      {/* Texture subtile pour effet premium */}
      <div 
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}

