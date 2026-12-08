"use client";

import { motion } from "framer-motion";
import { Eye, EyeOff, CalendarDays, AlertCircle } from "lucide-react";
import {
  Card,
  MorphShape,
  SectionHeader,
  ShapeIcon,
  effectsSlow,
  inViewOnce,
  spatialDefault,
  spatialSlow,
  type ShapeName,
} from "./m3";

const features: {
  icon: typeof Eye;
  title: string;
  description: string;
  shape: ShapeName;
}[] = [
  {
    icon: EyeOff,
    title: "Intimité préservée",
    description:
      "Écrivez côte à côte sans jamais voir ce que l'autre écrit. Un lien de confiance unique.",
    shape: "cookie4",
  },
  {
    icon: Eye,
    title: "Présence douce",
    description: "Voyez quand votre complice écrit grâce à des indicateurs discrets et chaleureux.",
    shape: "circle",
  },
  {
    icon: CalendarDays,
    title: "Récap hebdomadaire",
    description: "Recevez un résumé de votre semaine d'écriture partagée, sans contenu révélé.",
    shape: "square",
  },
  {
    icon: AlertCircle,
    title: "Bouton SOS",
    description:
      "En cas de moment difficile, alertez votre complice discrètement pour recevoir du soutien.",
    shape: "softBurst",
  },
];

function Notebook({
  side,
  label,
  dot,
  tone,
}: {
  side: "left" | "right";
  label: string;
  dot: string;
  tone: string;
}) {
  const from = side === "left" ? -70 : 70;
  return (
    <motion.div
      className={`relative h-44 w-32 rounded-m3-xl p-3 shadow-xl sm:h-48 sm:w-36 ${tone}`}
      initial={{ x: from, rotate: side === "left" ? -14 : 14, opacity: 0 }}
      whileInView={{ x: 0, rotate: side === "left" ? -4 : 4, opacity: 1 }}
      whileHover={{ rotate: 0, y: -6 }}
      viewport={inViewOnce}
      transition={{ ...spatialSlow, opacity: effectsSlow }}
    >
      <span className="absolute right-3 top-3 flex h-3 w-3">
        <motion.span
          className={`absolute inset-0 rounded-full ${dot}`}
          animate={{ scale: [1, 2.4], opacity: [0.7, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
        />
        <span className={`relative h-3 w-3 rounded-full ${dot}`} />
      </span>
      <div className="mt-7 space-y-2">
        {["w-full", "w-4/5", "w-full", "w-3/4"].map((w, i) => (
          <motion.div
            key={i}
            className={`h-1.5 rounded-full bg-current opacity-25 ${w}`}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={inViewOnce}
            style={{ originX: 0 }}
            transition={{ ...spatialDefault, delay: 0.5 + i * 0.12 }}
          />
        ))}
      </div>
      <span className="type-label-m absolute bottom-3 left-3">{label}</span>
    </motion.div>
  );
}

export function CompliceSection() {
  return (
    <section id="complice" className="scroll-mt-nav relative px-2 py-6 sm:px-4">
      <div className="relative overflow-hidden rounded-m3-xxl bg-m3-night py-20 text-m3-on-night md:py-28">
        <MorphShape
          cycle={["flower", "clover8", "cookie12"]}
          interval={5000}
          spin={30}
          className="pointer-events-none absolute -left-24 top-10 h-72 w-72 text-m3-primary/10"
        />
        <MorphShape
          cycle={["puffy", "sunny", "cookie9"]}
          interval={5600}
          spin={-30}
          className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 text-m3-secondary/10"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeader
            dark
            eyebrow="Écrire à deux"
            title="Votre Complice d'écriture"
            description="Partagez un espace d'écriture avec quelqu'un de précieux, sans jamais lire ce que l'autre écrit"
            className="mb-14 md:mb-16"
          />

          <div className="grid items-center gap-12 lg:grid-cols-2">
            {/* Illustration */}
            <div className="order-2 lg:order-1">
              <div className="flex items-center justify-center gap-3 sm:gap-5">
                <Notebook
                  side="left"
                  label="Vous"
                  dot="bg-green-400"
                  tone="bg-m3-primary-container text-m3-on-primary-container"
                />
                <motion.div
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={inViewOnce}
                  transition={{ ...spatialDefault, delay: 0.45 }}
                >
                  <motion.div
                    animate={{ scale: [1, 1.14, 1, 1.08, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.6 }}
                  >
                    <MorphShape shape="heart" className="h-12 w-12 text-rose-400" />
                  </motion.div>
                </motion.div>
                <Notebook
                  side="right"
                  label="Complice"
                  dot="bg-amber-400"
                  tone="bg-m3-secondary-container text-m3-on-secondary-container"
                />
              </div>

              <div className="mt-8 flex justify-center gap-6">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                  <span className="type-body-s text-m3-night-variant">En train d&apos;écrire</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="type-body-s text-m3-night-variant">Actif récemment</span>
                </div>
              </div>
            </div>

            {/* Fonctionnalités */}
            <ul className="order-1 space-y-3 lg:order-2">
              {features.map((feature, i) => (
                <Card
                  key={feature.title}
                  as="li"
                  index={i}
                  hoverLift={false}
                  className="rounded-m3-xl border border-m3-on-night/10 bg-m3-on-night/5 p-5 transition-colors duration-300 hover:bg-m3-on-night/10"
                >
                  <div className="flex items-start gap-4">
                    <ShapeIcon
                      icon={feature.icon}
                      shape={feature.shape}
                      hoverShape="cookie9"
                      fillClassName="fill-m3-primary-container"
                      iconClassName="text-m3-on-primary-container"
                      className="h-11 w-11"
                      iconSize="h-5 w-5"
                    />
                    <div>
                      <h3 className="type-title-m mb-1 text-m3-on-night">{feature.title}</h3>
                      <p className="type-body-m text-m3-night-variant">{feature.description}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
