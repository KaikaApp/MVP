"use client";

import { motion } from "framer-motion";
import { PenTool, HelpCircle, Scroll, Heart, MessageSquare } from "lucide-react";
import {
  Card,
  Chip,
  MorphShape,
  SectionHeader,
  ShapeIcon,
  effectsSlow,
  inViewOnce,
  spatialSlow,
  type ShapeName,
} from "./m3";
import { PhoneFrame } from "./AppPhone";
import { FablesScreen } from "./PhoneScreens";

const features: {
  icon: typeof Scroll;
  title: string;
  description: string;
  shape: ShapeName;
  hoverShape: ShapeName;
  fill: string;
  ink: string;
}[] = [
  {
    icon: Scroll,
    title: "Lecture en flux",
    description:
      "Découvrez des fables créées par la communauté dans un fil infini d'histoires touchantes.",
    shape: "cookie6",
    hoverShape: "flower",
    fill: "fill-m3-secondary-container",
    ink: "text-m3-on-secondary-container",
  },
  {
    icon: PenTool,
    title: "Création libre",
    description: "Écrivez vos propres fables et partagez-les anonymement ou sous votre plume.",
    shape: "diamond",
    hoverShape: "gem",
    fill: "fill-m3-primary-container",
    ink: "text-m3-on-primary-container",
  },
  {
    icon: HelpCircle,
    title: "Question de la semaine",
    description: "Répondez à une question profonde et lisez les réponses anonymes des autres.",
    shape: "softBoom",
    hoverShape: "boom",
    fill: "fill-m3-tertiary-container",
    ink: "text-m3-on-tertiary-container",
  },
];

export function FablesSection() {
  return (
    <section id="fables" className="scroll-mt-nav relative px-2 py-6 sm:px-4">
      <div className="relative overflow-hidden rounded-m3-xxl bg-m3-surface-container-low py-20 md:py-28">
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeader
            eyebrow="Création & Communauté"
            tone="secondary"
            title="Fables"
            description="Lisez, créez et partagez des histoires dans un flux poétique et inspirant"
            className="mb-14 md:mb-16"
          />

          <div className="mb-6 grid gap-4 md:grid-cols-3">
            {features.map((feature, i) => (
              <Card
                key={feature.title}
                as="article"
                index={i}
                className="card-hover flex h-full flex-col items-center rounded-m3-xl bg-m3-surface-container-lowest p-7 text-center elev-1"
              >
                <ShapeIcon
                  icon={feature.icon}
                  shape={feature.shape}
                  hoverShape={feature.hoverShape}
                  fillClassName={feature.fill}
                  iconClassName={feature.ink}
                  className="mb-5 h-16 w-16"
                  iconSize="h-7 w-7"
                />
                <h3 className="type-headline-s mb-2 text-m3-on-surface">{feature.title}</h3>
                <p className="type-body-m text-m3-on-surface-variant">{feature.description}</p>
              </Card>
            ))}
          </div>

          <div className="grid items-center gap-6 lg:grid-cols-[auto_1fr] lg:gap-10">
            {/* Le fil « Découvrir » de l'app */}
            <div className="relative flex justify-center lg:px-6">
              <MorphShape
                cycle={["cookie9", "clover8", "sunny"]}
                interval={4000}
                spin={-30}
                className="absolute top-1/2 h-80 w-80 -translate-y-1/2 text-m3-secondary-container"
              />
              <motion.div
                className="relative"
                initial={{ y: 60, rotate: 6, opacity: 0 }}
                whileInView={{ y: 0, rotate: 3, opacity: 1 }}
                viewport={inViewOnce}
                transition={{ ...spatialSlow, opacity: effectsSlow }}
              >
                <PhoneFrame tab={3}>
                  <FablesScreen />
                </PhoneFrame>
              </motion.div>
            </div>

          {/* Question de la semaine */}
          <motion.div
            className="relative overflow-hidden rounded-m3-xxl bg-m3-tertiary-container px-6 py-10 text-center text-m3-on-tertiary-container sm:px-12 sm:py-14"
            initial={{ opacity: 0, y: 40, borderRadius: 120 }}
            whileInView={{ opacity: 1, y: 0, borderRadius: 48 }}
            viewport={inViewOnce}
            transition={{ ...spatialSlow, opacity: effectsSlow }}
          >
            <MorphShape
              cycle={["burst", "softBoom", "sunny"]}
              interval={3400}
              spin={30}
              className="pointer-events-none absolute -bottom-16 -left-12 h-48 w-48 text-m3-tertiary/10"
            />
            <MorphShape
              cycle={["cookie9", "clover4", "flower"]}
              interval={3900}
              spin={-30}
              className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 text-m3-tertiary/10"
            />
            <Chip tone="tertiary" icon={HelpCircle} className="relative mb-5 bg-m3-surface-container-lowest/60">
              Question de la semaine
            </Chip>
            <h3 className="type-headline-l relative mx-auto mb-7 max-w-2xl italic">
              « Quel est le conseil que vous auriez aimé recevoir il y a 5 ans ? »
            </h3>
            <div className="relative flex items-center justify-center gap-3">
              <span className="inline-flex h-10 items-center gap-2 rounded-full bg-m3-surface-container-lowest/60 px-4 type-label-l">
                <MessageSquare className="h-[18px] w-[18px]" aria-hidden="true" />
                342 réponses
              </span>
              <motion.span
                className="inline-flex h-10 items-center gap-2 rounded-full bg-m3-surface-container-lowest/60 px-4 type-label-l"
                whileHover="hover"
              >
                <motion.span
                  className="inline-flex"
                  variants={{ hover: { scale: [1, 1.35, 1.1], rotate: [0, -12, 0] } }}
                  transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
                >
                  <Heart className="h-[18px] w-[18px] fill-current" aria-hidden="true" />
                </motion.span>
                1.2k cœurs
              </motion.span>
            </div>
          </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
