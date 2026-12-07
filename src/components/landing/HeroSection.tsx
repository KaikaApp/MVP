"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Heart, ArrowRight, ChevronDown, Feather, PenLine } from "lucide-react";
import {
  Button,
  Chip,
  MorphShape,
  effectsDefault,
  effectsSlow,
  spatialDefault,
  spatialSlow,
} from "./m3";
import { useSessionStatus } from "./site/session";

interface HeroSectionProps {
  onScrollToSection: (id: string) => void;
}

const WORDS = [
  { text: "écrire", pill: "bg-m3-primary-container", ink: "text-m3-on-primary-container" },
  { text: "ressentir", pill: "bg-m3-secondary-container", ink: "text-m3-on-secondary-container" },
  { text: "grandir", pill: "bg-m3-tertiary-container", ink: "text-m3-on-tertiary-container" },
];

export function HeroSection({ onScrollToSection }: HeroSectionProps) {
  const session = useSessionStatus();
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % WORDS.length), 2600);
    return () => window.clearInterval(id);
  }, [reduce]);

  // Parallaxe : transform uniquement, liée au scroll de la section.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const phoneY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -90]);
  const blobRotate = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);
  const blobScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.15]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] flex-col overflow-hidden pt-24 sm:pt-28"
    >
      {/* Formes d'arrière-plan, très douces */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ y: bgY }} aria-hidden="true">
        <MorphShape
          cycle={["cookie12", "flower", "cookie9"]}
          interval={5200}
          spin={30}
          className="absolute -left-40 -top-32 h-[26rem] w-[26rem] text-m3-primary-container opacity-60 sm:-left-24"
        />
        <MorphShape
          cycle={["clover4", "puffy", "softBurst"]}
          interval={6100}
          spin={-24}
          className="absolute -right-40 bottom-10 h-80 w-80 text-m3-secondary-container opacity-40 sm:opacity-60 lg:-right-32"
        />
      </motion.div>

      {/* Une seule colonne centrée, comme le Hero d'origine : badge, titre, sous-titre,
          CTA, puis le téléphone sous les CTA. */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-5 pb-28 pt-6 sm:px-8 md:pt-12">
        {/* Texte */}
        <div className="min-w-0 text-center">
          {/* Entrées en CSS (courbes spring M3) : visibles dès le premier rendu, sans JS */}
          <div className="m3-fade-up mb-7">
            <Chip tone="primary" icon={PenLine} className="bg-m3-surface-container-lowest/80 elev-1">
              Votre journal émotionnel
            </Chip>
          </div>

          <h1 className="type-display-hero mb-7 text-m3-on-surface">
            <span className="block overflow-hidden pb-1">
              <span className="m3-rise" style={{ animationDelay: "50ms" }}>
                Votre refuge pour
              </span>
            </span>
            <LayoutGroup id="hero-words">
              <span className="-mx-3 mt-1 flex flex-wrap justify-center gap-y-1 sm:-mx-4">
                {WORDS.map((w, i) => {
                  const isActive = i === active;
                  return (
                    <span key={w.text} className="relative inline-flex overflow-hidden pb-1">
                      <span
                        className="m3-rise relative !inline-flex items-baseline pl-3 pr-4 sm:pl-4 sm:pr-5"
                        style={{ animationDelay: `${160 + i * 90}ms` }}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="hero-word-pill"
                            className={`absolute inset-x-0 inset-y-[0.08em] -z-0 rounded-full ${w.pill}`}
                            transition={spatialDefault}
                          />
                        )}
                        <motion.span
                          className={`relative italic ${isActive ? w.ink : "text-m3-primary"}`}
                          animate={{ opacity: isActive ? 1 : 0.78 }}
                          transition={effectsSlow}
                        >
                          {w.text}
                          {i < WORDS.length - 1 ? "," : ""}
                        </motion.span>
                      </span>
                    </span>
                  );
                })}
              </span>
            </LayoutGroup>
          </h1>

          <p
            className="m3-fade-up type-body-l mx-auto mb-10 max-w-xl text-m3-on-surface-variant sm:text-lg"
            style={{ animationDelay: "380ms" }}
          >
            Un espace doux et bienveillant pour explorer vos émotions, cultiver votre bien-être
            intérieur et vous sentir accompagnée, seule ou avec ceux qui comptent.
          </p>

          <div
            className="m3-fade-up flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
            style={{ animationDelay: "480ms" }}
          >
            <Button href={session === "signed-in" ? "/dashboard" : "/auth/register"} size="l" icon={Heart} trailingIcon={ArrowRight}>
              Commencer à écrire gratuitement
            </Button>
            <Button
              variant="text"
              size="l"
              trailingIcon={ChevronDown}
              onClick={() => onScrollToSection("why-kaika")}
            >
              Découvrir Kaika
            </Button>
          </div>
        </div>

        {/* Visuel centré sous les CTA : téléphone dans une forme qui morphe */}
        <div className="relative mx-auto mt-12 aspect-square w-full max-w-[22rem] sm:mt-14 sm:max-w-[26rem]">
          <motion.div
            className="absolute inset-0"
            style={{ rotate: blobRotate, scale: blobScale }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...spatialSlow, opacity: effectsSlow, delay: 0.1 }}
          >
            <MorphShape
              cycle={["flower", "cookie9", "heart", "sunny", "clover4"]}
              interval={2800}
              spin={36}
              className="h-full w-full text-m3-primary-container"
            />
          </motion.div>
          <motion.div
            className="absolute inset-[12%]"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...spatialSlow, opacity: effectsSlow, delay: 0.2 }}
          >
            <MorphShape
              cycle={["cookie12", "softBurst", "circle", "puffy"]}
              interval={3300}
              spin={-28}
              className="h-full w-full text-m3-secondary-container opacity-80"
            />
          </motion.div>

          {/* Téléphone */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            style={{ y: phoneY }}
          >
            <motion.div
              initial={{ y: 80, rotate: -8, opacity: 0 }}
              animate={{ y: 0, rotate: -4, opacity: 1 }}
              transition={{ ...spatialSlow, opacity: effectsSlow, delay: 0.3 }}
              className="relative"
            >
              <div className="h-[22rem] w-44 rounded-[2.5rem] bg-m3-inverse-surface p-2 elev-4 sm:h-96 sm:w-48">
                <div className="relative h-full w-full overflow-hidden rounded-[2rem] bg-m3-surface">
                  <div className="absolute left-1/2 top-2.5 h-5 w-16 -translate-x-1/2 rounded-full bg-m3-inverse-surface" />
                  <div className="absolute inset-0 px-4 pt-10">
                    <MorphShape
                      shape="cookie9"
                      className="mb-4 h-12 w-12 text-m3-primary-container"
                    >
                      <Heart className="h-5 w-5 text-m3-on-primary-container" aria-hidden="true" />
                    </MorphShape>
                    <div className="mb-6 space-y-2">
                      <div className="h-3 w-24 rounded-full bg-m3-primary/25" />
                      <div className="h-2 w-32 rounded-full bg-m3-secondary/20" />
                    </div>
                    <div className="space-y-2.5">
                      {[
                        "bg-m3-primary-container",
                        "bg-m3-secondary-container",
                        "bg-m3-tertiary-container",
                      ].map((c, i) => (
                        <motion.div
                          key={c}
                          className={`flex h-14 w-full items-center gap-2 rounded-m3-l px-3 ${c}`}
                          initial={{ opacity: 0, x: 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            x: { ...spatialDefault, delay: 0.9 + i * 0.12 },
                            opacity: { ...effectsDefault, delay: 0.9 + i * 0.12 },
                          }}
                        >
                          <span className="h-6 w-6 shrink-0 rounded-full bg-m3-surface-container-lowest/70" />
                          <span className="flex-1 space-y-1.5">
                            <span className="block h-1.5 w-4/5 rounded-full bg-m3-on-surface/15" />
                            <span className="block h-1.5 w-1/2 rounded-full bg-m3-on-surface/10" />
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Éléments flottants */}
              <Floating className="-right-12 -top-4 sm:-right-14" delay={0.7} amplitude={10}>
                <MorphShape
                  shape="sunny"
                  className="h-16 w-16 text-m3-tertiary-container drop-shadow-sm"
                  rotate={12}
                >
                  <Feather className="h-6 w-6 text-m3-on-tertiary-container" aria-hidden="true" />
                </MorphShape>
              </Floating>
              <Floating className="-bottom-5 -left-12 sm:-left-14" delay={0.85} amplitude={8} duration={5.5}>
                <MorphShape
                  shape="clover4"
                  className="h-14 w-14 text-m3-secondary-container drop-shadow-sm"
                  rotate={-8}
                >
                  <span className="text-xl" aria-hidden="true">🌸</span>
                </MorphShape>
              </Floating>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Indicateur de scroll */}
      <motion.button
        onClick={() => onScrollToSection("why-kaika")}
        className="state-layer absolute bottom-6 left-1/2 z-10 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full text-m3-on-surface-variant"
        aria-label="Défiler vers le bas"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ ...effectsSlow, delay: 1.2 }}
      >
        <motion.span
          animate={reduce ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="h-5 w-5" aria-hidden="true" />
        </motion.span>
      </motion.button>
    </section>
  );
}

function Floating({
  children,
  className,
  delay = 0,
  amplitude = 10,
  duration = 4.5,
}: {
  children: ReactNode;
  className: string;
  delay?: number;
  amplitude?: number;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`absolute ${className}`}
      initial={{ scale: 0, rotate: -40 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ ...spatialDefault, delay }}
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -amplitude, 0] }}
        transition={{ duration, repeat: Infinity, ease: "easeInOut", delay: delay + 0.6 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
