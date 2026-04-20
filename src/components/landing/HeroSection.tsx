"use client";

import Link from "next/link";
import { Heart, ArrowRight, ChevronDown } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { FloatingBlobs } from "./illustrations/FloatingBlobs";
import { JournalScene } from "./illustrations/JournalScene";

const easeOut = [0.22, 1, 0.36, 1] as const;

interface HeroSectionProps {
  onScrollToSection: (id: string) => void;
}

export function HeroSection({ onScrollToSection }: HeroSectionProps) {
  const reduce = useReducedMotion();

  const containerVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: reduce ? 0 : 0.1, delayChildren: reduce ? 0 : 0.05 },
    },
  };

  const itemVariants = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.5, ease: easeOut },
    },
  };

  return (
    <section className="relative min-h-screen flex flex-col pt-20 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-kaika-hero" />
      <FloatingBlobs variant="hero" />

      {/* Grain léger */}
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none mix-blend-multiply"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
        aria-hidden
      />

      <div className="flex-1 flex flex-col items-center justify-center px-5 sm:px-8 py-16 md:py-20">
        <div className="max-w-6xl w-full mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Colonne texte */}
            <motion.div
              className="text-center lg:text-left order-2 lg:order-1"
              initial="hidden"
              animate="visible"
              variants={containerVariants}
            >
              <motion.div variants={itemVariants} className="mb-8 flex justify-center lg:justify-start">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/75 backdrop-blur-md border border-rose-200/50 text-text-secondary text-sm shadow-soft">
                  <span
                    className="inline-block w-2 h-2 rounded-full bg-dusty/80 animate-pulse-soft"
                    aria-hidden
                  />
                  <span className="font-medium">Votre journal émotionnel</span>
                </span>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="text-4xl sm:text-5xl lg:text-5xl xl:text-6xl font-display mb-8 leading-[1.12] tracking-tight"
              >
                <span className="block text-text-primary mb-2">Votre refuge pour</span>
                <span className="block text-gradient-rose">écrire, ressentir, grandir</span>
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="text-lg sm:text-xl text-text-secondary mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed font-light"
              >
                Un espace doux et bienveillant pour explorer vos émotions, cultiver votre bien-être
                intérieur et vous sentir accompagnée, seule ou avec ceux qui comptent.
              </motion.p>

              <motion.div
                variants={itemVariants}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-0 lg:mb-4"
              >
                <Link href="/auth/register">
                  <button
                    className="group flex items-center gap-3 px-8 py-4 rounded-full font-medium text-base text-white shadow-rose transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 animate-gradient-shift bg-[length:200%_200%]"
                    style={{
                      background:
                        "linear-gradient(135deg, #c9a3ab 0%, #b38b94 40%, #a584d6 100%)",
                    }}
                  >
                    <Heart className="w-5 h-5" />
                    Commencer à écrire gratuitement
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </Link>
                <button
                  onClick={() => onScrollToSection("why-kaika")}
                  className="flex items-center gap-2 px-6 py-4 text-text-secondary font-medium hover:text-dusty transition-all duration-300"
                >
                  Découvrir Kaika
                  <ChevronDown className="w-4 h-4" />
                </button>
              </motion.div>
            </motion.div>

            {/* Colonne visuelle */}
            <motion.div
              className="relative max-w-md mx-auto lg:max-w-none order-1 lg:order-2"
              initial={reduce ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: easeOut, delay: reduce ? 0 : 0.12 }}
            >
              <div className="relative aspect-[4/5] sm:aspect-[5/6] max-h-[min(72vh,520px)] mx-auto">
                {/* Halo */}
                <div
                  className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-rose-200/40 via-lilas-200/30 to-peach-200/30 blur-2xl opacity-80 animate-pulse-soft"
                  aria-hidden
                />

                <div className="relative h-full rounded-[2rem] overflow-hidden shadow-premium ring-1 ring-white/60 bg-gradient-to-br from-rose-50 to-lilas-50">
                  <JournalScene className="w-full h-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-rose-950/10 via-transparent to-lilas-950/5 pointer-events-none" />
                </div>

                {/* Pastilles décoratives */}
                <motion.div
                  className="absolute -top-2 -right-2 sm:-right-6 w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-200 to-rose-300 shadow-lg flex items-center justify-center animate-float"
                  aria-hidden
                  initial={reduce ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: reduce ? 0 : 0.45, duration: 0.4 }}
                >
                  <span className="text-2xl">✨</span>
                </motion.div>
                <motion.div
                  className="absolute top-1/3 -right-4 sm:-right-8 w-14 h-14 rounded-2xl bg-gradient-to-br from-lilas-200 to-lilas-300 shadow-lg flex items-center justify-center animate-float-slow"
                  style={{ animationDelay: "0.5s" }}
                  aria-hidden
                  initial={reduce ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: reduce ? 0 : 0.55, duration: 0.4 }}
                >
                  <span className="text-xl">🌸</span>
                </motion.div>

                {/* Mini aperçu « app » */}
                <div className="absolute top-6 right-6 sm:right-8 w-[min(42%,180px)] rounded-2xl bg-white/90 backdrop-blur-md border border-rose-100/60 shadow-soft p-3 text-left">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
                      <Heart className="w-4 h-4 text-dusty" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-primary truncate">Aujourd’hui</p>
                      <p className="text-[10px] text-text-muted truncate">Un mot pour vous</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-2 w-full bg-cream-200 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-rose-300 to-lilas-400"
                        initial={reduce ? false : { width: "0%" }}
                        animate={{ width: "72%" }}
                        transition={{ duration: 1.1, ease: easeOut, delay: reduce ? 0 : 0.6 }}
                      />
                    </div>
                    <p className="text-[10px] text-text-muted">Votre élan — presque une semaine ✦</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <motion.button
          onClick={() => onScrollToSection("why-kaika")}
          className="flex flex-col items-center gap-1 text-dusty-light hover:text-dusty transition-colors duration-300"
          aria-label="Défiler vers le bas"
          animate={reduce ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="w-5 h-5" />
        </motion.button>
      </div>
    </section>
  );
}
