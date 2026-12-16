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
  spatialSlow,
  type ShapeName,
} from "./m3";
import { PhoneFrame } from "./AppPhone";
import { CompliceScreen } from "./PhoneScreens";

const features: {
  icon: typeof Eye;
  title: string;
  description: string;
  shape: ShapeName;
}[] = [
  {
    icon: EyeOff,
    title: "Chacun son tour",
    description:
      "Le texte de votre complice reste caché tant que vous n'avez pas écrit le vôtre. Ensuite, vous lisez les deux.",
    shape: "cookie4",
  },
  {
    icon: Eye,
    title: "Le point du jour",
    description: "Vous voyez si votre complice a déjà écrit aujourd'hui, sans voir son texte.",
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
            description="Écrivez chaque jour avec une personne proche. Son texte vous est dévoilé une fois que vous avez écrit le vôtre."
            className="mb-14 md:mb-16"
          />

          <div className="grid items-center gap-12 lg:grid-cols-2">
            {/* L'écran Complice de l'app */}
            <div className="relative order-2 flex justify-center lg:order-1">
              <MorphShape
                cycle={["cookie9", "flower", "clover4"]}
                interval={4200}
                spin={30}
                className="absolute top-1/2 h-80 w-80 -translate-y-1/2 text-m3-primary/20"
              />
              <motion.div
                className="relative"
                initial={{ y: 60, rotate: -6, opacity: 0 }}
                whileInView={{ y: 0, rotate: -3, opacity: 1 }}
                viewport={inViewOnce}
                transition={{ ...spatialSlow, opacity: effectsSlow }}
              >
                <PhoneFrame>
                  <CompliceScreen />
                </PhoneFrame>
              </motion.div>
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
