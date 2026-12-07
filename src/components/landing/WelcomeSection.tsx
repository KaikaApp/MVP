"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { Sun, Flame, Zap, PenLine, Calendar, Award } from "lucide-react";
import {
  Card,
  MorphShape,
  SectionHeader,
  ShapeIcon,
  WavyProgress,
  effectsSlow,
  inViewOnce,
  spatialFast,
  spatialSlow,
  type ShapeName,
} from "./m3";

const features: {
  icon: typeof Sun;
  title: string;
  description: string;
  shape: ShapeName;
  fill: string;
  ink: string;
}[] = [
  {
    icon: Sun,
    title: "Message de bienvenue",
    description: "Chaque jour, un mot doux et personnalisé pour vous accueillir et vous inspirer.",
    shape: "sunny",
    fill: "fill-m3-tertiary-container",
    ink: "text-m3-on-tertiary-container",
  },
  {
    icon: Flame,
    title: "Jauge d'élan",
    description: "Visualisez votre momentum d'écriture avec une jauge douce qui célèbre votre régularité.",
    shape: "cookie6",
    fill: "fill-m3-primary-container",
    ink: "text-m3-on-primary-container",
  },
  {
    icon: Zap,
    title: "Raccourcis rapides",
    description: "Accédez en un clic à vos espaces préférés : journal, classeurs, complice...",
    shape: "gem",
    fill: "fill-m3-secondary-container",
    ink: "text-m3-on-secondary-container",
  },
  {
    icon: PenLine,
    title: "Rituel du jour",
    description: "Une suggestion d'écriture quotidienne pour nourrir votre pratique et votre créativité.",
    shape: "flower",
    fill: "fill-m3-tertiary-container",
    ink: "text-m3-on-tertiary-container",
  },
  {
    icon: Calendar,
    title: "Suivi bienveillant",
    description: "Pas de pression, juste de la douceur. Votre streak célèbre vos efforts sans culpabiliser.",
    shape: "square",
    fill: "fill-m3-primary-container",
    ink: "text-m3-on-primary-container",
  },
  {
    icon: Award,
    title: "Petites victoires",
    description: "Des badges discrets qui reconnaissent votre cheminement et vos moments de courage.",
    shape: "burst",
    fill: "fill-m3-secondary-container",
    ink: "text-m3-on-secondary-container",
  },
];

const DAYS = ["L", "M", "M", "J", "V", "S", "D"];

function Counter({ to, className }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setValue(to);
      return;
    }
    const controls = animate(0, to, {
      duration: 1.1,
      ease: [0.2, 0, 0, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to, reduce]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}

export function WelcomeSection() {
  return (
    <section id="welcome" className="scroll-mt-nav relative overflow-hidden py-20 md:py-28">
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Accueil personnalisé"
          tone="secondary"
          title="Un accueil pensé pour vous"
          description="Dès votre arrivée, Kaika vous enveloppe de douceur et vous guide vers l'écriture"
          className="mb-14 md:mb-16"
        />

        <div className="grid items-start gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-6">
          {/* Jauge d'élan */}
          <motion.div
            className="relative overflow-hidden rounded-m3-xxl bg-m3-primary-container p-7 text-m3-on-primary-container sm:p-9 lg:sticky lg:top-28"
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={inViewOnce}
            transition={{ ...spatialSlow, opacity: effectsSlow }}
          >
            <MorphShape
              cycle={["cookie12", "sunny", "cookie9"]}
              interval={3600}
              spin={40}
              className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 text-m3-primary/10"
            />
            <p className="type-label-l relative mb-3 opacity-80">Votre élan d&apos;écriture</p>
            <div className="relative mb-8 flex items-center gap-3">
              <MorphShape shape="cookie7" className="h-14 w-14 text-m3-primary" rotate={10}>
                <motion.span
                  className="flex"
                  animate={{ scale: [1, 1.15, 1], rotate: [0, -6, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Flame className="h-6 w-6 text-m3-on-primary" aria-hidden="true" />
                </motion.span>
              </MorphShape>
              <p className="font-serif text-5xl leading-none sm:text-6xl">
                <Counter to={7} /> <span className="text-3xl sm:text-4xl">jours</span>
              </p>
            </div>

            <WavyProgress
              value={0.7}
              className="relative mb-6 h-4 w-full"
              activeClassName="stroke-m3-primary"
              trackClassName="stroke-m3-on-primary-container/15"
              label="Élan d'écriture"
            />

            <motion.ul
              className="relative flex justify-between px-1"
              initial="hidden"
              whileInView="show"
              viewport={inViewOnce}
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.3 } } }}
            >
              {DAYS.map((day, i) => {
                const done = i < 5;
                return (
                  <li key={i} className="flex flex-col items-center gap-1.5">
                    <motion.span
                      className={`block h-7 w-7 ${done ? "text-m3-primary" : "text-m3-on-primary-container/15"}`}
                      variants={{
                        hidden: { scale: 0, rotate: -90 },
                        show: { scale: 1, rotate: 0, transition: spatialFast },
                      }}
                    >
                      <MorphShape shape={done ? "cookie4" : "circle"} className="h-full w-full" />
                    </motion.span>
                    <span className="type-label-s opacity-70">{day}</span>
                  </li>
                );
              })}
            </motion.ul>
          </motion.div>

          {/* Fonctionnalités */}
          <ul className="grid gap-3 sm:grid-cols-2">
            {features.map((feature, i) => (
              <Card
                key={feature.title}
                as="li"
                index={i}
                hoverLift={false}
                className="card-hover flex items-start gap-4 rounded-m3-xl bg-m3-surface-container-low p-5"
              >
                <ShapeIcon
                  icon={feature.icon}
                  shape={feature.shape}
                  hoverShape="cookie12"
                  fillClassName={feature.fill}
                  iconClassName={feature.ink}
                  className="h-12 w-12"
                  iconSize="h-5 w-5"
                />
                <div>
                  <h3 className="type-title-m mb-1 text-m3-on-surface">{feature.title}</h3>
                  <p className="type-body-m text-m3-on-surface-variant">{feature.description}</p>
                </div>
              </Card>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
