"use client";

import { motion } from "framer-motion";
import { PhoneFrame } from "./AppPhone";
import { HomeActivityScreen } from "./PhoneScreens";
import { Sun, Flame, Zap, PenLine, Calendar, Award } from "lucide-react";
import {
  Card,
  MorphShape,
  SectionHeader,
  ShapeIcon,
  effectsSlow,
  inViewOnce,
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
    title: "Message d'accueil",
    description: "Un mot à votre prénom, selon l'heure et votre rythme d'écriture.",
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
    title: "Idées d'écriture",
    description: "Trois idées d'écriture chaque jour, pour démarrer quand la page reste blanche.",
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
    title: "Créatures à débloquer",
    description: "Chaque palier d'écriture débloque une nouvelle créature dans votre Kaidex.",
    shape: "burst",
    fill: "fill-m3-secondary-container",
    ink: "text-m3-on-secondary-container",
  },
];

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
          {/* L'accueil de l'app, plus bas : activité, dernier écrit, idées */}
          <motion.div
            className="relative flex justify-center overflow-hidden rounded-m3-xxl bg-m3-primary-container px-6 py-10 lg:sticky lg:top-28"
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
            <MorphShape
              cycle={["flower", "clover4", "puffy"]}
              interval={4200}
              spin={-30}
              className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 text-m3-primary/10"
            />
            <div className="relative">
              <PhoneFrame tab={0}>
                <HomeActivityScreen />
              </PhoneFrame>
            </div>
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
