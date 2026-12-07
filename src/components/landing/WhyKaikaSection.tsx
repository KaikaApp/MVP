"use client";

import { motion } from "framer-motion";
import { PenLine, Heart, TrendingUp, Users } from "lucide-react";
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

const pillars: {
  icon: typeof PenLine;
  title: string;
  description: string;
  shape: ShapeName;
  hoverShape: ShapeName;
  fill: string;
  ink: string;
}[] = [
  {
    icon: PenLine,
    title: "Écrire",
    description:
      "Un espace d'écriture épuré et apaisant où vos mots coulent naturellement, sans pression ni jugement.",
    shape: "cookie9",
    hoverShape: "flower",
    fill: "fill-m3-primary-container",
    ink: "text-m3-on-primary-container",
  },
  {
    icon: Heart,
    title: "Ressentir",
    description:
      "Explorez vos émotions en profondeur grâce à des outils doux et des guides bienveillants.",
    shape: "clover4",
    hoverShape: "cookie4",
    fill: "fill-m3-secondary-container",
    ink: "text-m3-on-secondary-container",
  },
  {
    icon: TrendingUp,
    title: "Avancer",
    description:
      "Observez votre évolution émotionnelle et célébrez chaque pas de votre cheminement intérieur.",
    shape: "sunny",
    hoverShape: "verySunny",
    fill: "fill-m3-tertiary-container",
    ink: "text-m3-on-tertiary-container",
  },
  {
    icon: Users,
    title: "Être accompagnée",
    description:
      "Partagez des moments d'écriture avec vos proches ou trouvez du soutien dans notre communauté.",
    shape: "puffy",
    hoverShape: "clover8",
    fill: "fill-m3-primary-container",
    ink: "text-m3-on-primary-container",
  },
];

export function WhyKaikaSection() {
  return (
    <section id="why-kaika" className="scroll-mt-nav relative px-2 py-6 sm:px-4">
      <div className="relative overflow-hidden rounded-m3-xxl bg-m3-surface-container-low py-20 md:py-28">
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeader
            eyebrow="Notre mission"
            title="Pourquoi Kaika ?"
            description={
              <>
                Parce que chaque femme mérite un espace sûr pour déposer ses pensées, comprendre ses
                émotions et se reconnecter à elle-même.{" "}
                <span className="font-semibold text-m3-primary">Kaika est ce refuge.</span>
              </>
            }
            className="mb-14 md:mb-16"
          />

          {/* Citation dans un container expressif */}
          <motion.figure
            className="relative mx-auto mb-14 max-w-3xl overflow-hidden rounded-m3-xxl bg-m3-primary-container px-7 py-10 text-center sm:px-14 sm:py-14"
            initial={{ opacity: 0, scale: 0.9, borderRadius: 120 }}
            whileInView={{ opacity: 1, scale: 1, borderRadius: 48 }}
            viewport={inViewOnce}
            transition={{ ...spatialSlow, opacity: effectsSlow }}
          >
            <MorphShape
              cycle={["softBurst", "flower", "cookie7"]}
              interval={4200}
              spin={45}
              className="pointer-events-none absolute -left-10 -top-10 h-36 w-36 text-m3-primary/10"
            />
            <blockquote className="type-headline-l relative italic text-m3-on-primary-container">
              « L&apos;écriture est un acte de courage. Poser des mots sur ce que l&apos;on ressent,
              c&apos;est déjà commencer à guérir. »
            </blockquote>
          </motion.figure>

          {/* Piliers */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar, i) => (
              <Card
                key={pillar.title}
                index={i}
                as="article"
                className="flex h-full flex-col items-center rounded-m3-xl bg-m3-surface-container-lowest p-7 text-center elev-1 card-hover lg:items-start lg:text-left"
              >
                <ShapeIcon
                  icon={pillar.icon}
                  shape={pillar.shape}
                  hoverShape={pillar.hoverShape}
                  fillClassName={pillar.fill}
                  iconClassName={pillar.ink}
                  className="mb-6 h-16 w-16"
                  iconSize="h-7 w-7"
                />
                <h3 className="type-headline-s mb-2 text-m3-on-surface">{pillar.title}</h3>
                <p className="type-body-m text-m3-on-surface-variant">{pillar.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
