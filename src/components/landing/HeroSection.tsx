"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Feather,
  Flame,
  Folder,
  Heart,
  PenLine,
  Timer,
  Trophy,
  Users,
  type LucideIcon,
  ChartColumn,
} from "lucide-react";
import {
  Button,
  Chip,
  MorphShape,
  effectsSlow,
  spatialDefault,
  spatialSlow,
} from "./m3";
import type { ShapeName } from "./m3/shapes";
import { PhoneFrame, phoneReveal } from "./AppPhone";
import { useSessionStatus } from "./site/session";
import { STORE_BUTTONS_VISIBLE, StoreButtons } from "./site/StoreButtons";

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

          {/* Apps mobiles : « Bientôt sur… » tant que les liens ne sont pas configurés.
              Masquées en production (voir app-stores.ts). */}
          {STORE_BUTTONS_VISIBLE && (
            <div className="m3-fade-up mt-8" style={{ animationDelay: "560ms" }}>
              <p className="type-label-m mb-3 text-m3-on-surface-variant">Aussi sur iPhone et Android</p>
              <StoreButtons size="s" />
            </div>
          )}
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
              {/* Miniature de l'accueil de l'app mobile (décoratif) */}
              <PhoneFrame tab={0} mount>
                <PhoneHomeScreen />
              </PhoneFrame>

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

/* ------------------------------------------------------------------ */
/* Miniature de l'écran « Aujourd'hui » de l'app mobile.               */
/* Reprend la structure de lib/features/home (Flutter) : salutation,  */
/* carte « Écrire » avec l'anneau d'élan, série, accès rapide et      */
/* barre de navigation (dans PhoneFrame).                            */
/* ------------------------------------------------------------------ */

const PHONE_STATS: {
  icon: LucideIcon;
  shape: ShapeName;
  bg: string;
  ink: string;
  value: string;
  label: string;
}[] = [
  { icon: Flame, shape: "sunny", bg: "text-m3-tertiary-container", ink: "text-m3-on-tertiary-container", value: "5", label: "jours" },
  { icon: Trophy, shape: "cookie6", bg: "text-m3-secondary-container", ink: "text-m3-on-secondary-container", value: "12", label: "record" },
  { icon: Timer, shape: "clover4", bg: "text-m3-primary-container", ink: "text-m3-on-primary-container", value: "10/15", label: "min" },
];

const PHONE_QUICK: { icon: LucideIcon; shape: ShapeName; bg: string; ink: string; label: string }[] = [
  { icon: CalendarDays, shape: "cookie9", bg: "text-m3-primary-container", ink: "text-m3-on-primary-container", label: "Journal" },
  { icon: Folder, shape: "clover4", bg: "text-m3-success-container", ink: "text-m3-on-success-container", label: "Classeurs" },
  { icon: Users, shape: "flower", bg: "text-m3-secondary-container", ink: "text-m3-on-secondary-container", label: "Complice" },
  { icon: ChartColumn, shape: "sunny", bg: "text-m3-tertiary-container", ink: "text-m3-on-tertiary-container", label: "Ma semaine" },
];

function PhoneHomeScreen() {
  const momentum = 0.65;
  const r = 13;
  const c = 2 * Math.PI * r;

  return (
    <>
      {/* Salutation + avatar */}
      <motion.div {...phoneReveal(0, true)} className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[7px] font-semibold leading-none text-m3-primary">Aujourd&apos;hui</p>
          <p className="mt-1 font-serif text-[13px] leading-none text-m3-on-surface">
            Bonjour, <span className="text-m3-primary">Léa</span>
          </p>
        </div>
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-m3-secondary-container text-[9px] font-semibold text-m3-on-secondary-container">
          L
        </span>
      </motion.div>

      {/* Carte « Écrire » */}
      <motion.div
        {...phoneReveal(1, true)}
        className="mt-2.5 flex items-center gap-1.5 rounded-[1.1rem] bg-m3-primary-container p-2.5"
      >
        <div className="min-w-0 flex-1">
          <p className="font-serif text-[10px] leading-tight text-m3-on-primary-container">
            Belle régularité
          </p>
          <p className="mt-1 text-[6.5px] leading-snug text-m3-on-primary-container/80">
            Vous avez trouvé un bon rythme.
          </p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-m3-primary px-2 py-1 text-[7px] font-semibold leading-none text-m3-on-primary">
            <PenLine className="h-2 w-2" />
            Écrire
          </span>
        </div>
        <div className="relative h-9 w-9 shrink-0">
          <svg viewBox="0 0 32 32" className="h-full w-full -rotate-90">
            <circle cx="16" cy="16" r={r} fill="none" strokeWidth="3" className="stroke-m3-on-primary-container/15" />
            <motion.circle
              cx="16"
              cy="16"
              r={r}
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              className="stroke-m3-primary"
              strokeDasharray={c}
              initial={{ strokeDashoffset: c }}
              animate={{ strokeDashoffset: c * (1 - momentum) }}
              transition={{ ...spatialSlow, delay: 1.1 }}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-[8px] font-semibold text-m3-on-primary-container">
            65<span className="text-[5px]">%</span>
          </span>
        </div>
      </motion.div>

      {/* Série, record, objectif du jour */}
      <motion.div {...phoneReveal(2, true)} className="mt-2 grid grid-cols-3 gap-1.5">
        {PHONE_STATS.map(({ icon: Icon, shape, bg, ink, value, label }) => (
          <div
            key={label}
            className="flex flex-col items-center rounded-xl bg-m3-surface-container-low py-1.5"
          >
            <MorphShape shape={shape} className={`h-5 w-5 ${bg}`}>
              <Icon className={`h-2.5 w-2.5 ${ink}`} />
            </MorphShape>
            <span className="mt-0.5 text-[8px] font-semibold leading-tight text-m3-on-surface">{value}</span>
            <span className="text-[5.5px] leading-tight text-m3-on-surface-variant">{label}</span>
          </div>
        ))}
      </motion.div>

      {/* Accès rapide */}
      <motion.div {...phoneReveal(3, true)} className="mt-2.5">
        <p className="mb-1 px-0.5 text-[6.5px] font-semibold text-m3-on-surface-variant">Accès rapide</p>
        <div className="grid grid-cols-4 gap-1">
          {PHONE_QUICK.map(({ icon: Icon, shape, bg, ink, label }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1 rounded-xl bg-m3-surface-container-low py-1.5"
            >
              <MorphShape shape={shape} className={`h-6 w-6 ${bg}`}>
                <Icon className={`h-3 w-3 ${ink}`} />
              </MorphShape>
              <span className="whitespace-nowrap text-[5.5px] font-medium leading-none text-m3-on-surface">
                {label}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </>
  );
}
