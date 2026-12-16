"use client";

import { motion } from "framer-motion";
import { Shield, Lock, Eye, EyeOff, Server, Heart, Check } from "lucide-react";
import {
  Card,
  MorphShape,
  SectionHeader,
  ShapeIcon,
  effectsDefault,
  inViewOnce,
  spatialDefault,
  spatialFast,
  spatialSlow,
  type ShapeName,
} from "./m3";

const values: { icon: typeof Lock; title: string; description: string; shape: ShapeName }[] = [
  {
    icon: Lock,
    title: "Connexions chiffrées",
    description:
      "Vos écrits sont transmis via HTTPS. Leur accès est limité selon les droits de votre compte.",
    shape: "square",
  },
  {
    icon: EyeOff,
    title: "Rien de public par défaut",
    description:
      "Tout ce que vous écrivez reste privé. Vous choisissez explicitement ce que vous souhaitez partager.",
    shape: "cookie6",
  },
  {
    icon: Server,
    title: "Données en Europe",
    description:
      "La base de données principale de Kaika est hébergée à Francfort, en Allemagne.",
    shape: "pentagon",
  },
  {
    icon: Eye,
    title: "Export et suppression",
    description:
      "Exportez vos écrits ou demandez la suppression de votre compte depuis les réglages.",
    shape: "gem",
  },
];

const commitments = [
  "Aucune publicité, jamais",
  "Aucune vente de vos données",
  "Les fonctions d'IA envoient les extraits utilisés à OpenAI (Emma) et à Google Gemini (suggestions du Mode Story sur le web)",
  "Suppression réelle à la demande",
];

export function SecuritySection() {
  return (
    <section id="security" className="scroll-mt-nav relative px-2 py-6 sm:px-4">
      <div className="relative overflow-hidden rounded-m3-xxl bg-m3-surface-container-low py-20 md:py-28">
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeader
            eyebrow="Sécurité & Valeurs"
            tone="success"
            title="Votre intimité est sacrée"
            description="Nous croyons profondément au respect de votre vie privée"
            className="mb-10"
          />

          {/* Bouclier */}
          <motion.div
            className="mb-12 flex justify-center"
            initial={{ scale: 0.3, rotate: -60, opacity: 0 }}
            whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
            viewport={inViewOnce}
            transition={{ ...spatialSlow, opacity: effectsDefault }}
          >
            <MorphShape
              cycle={["cookie12", "gem", "cookie9", "square"]}
              interval={2400}
              spin={45}
              className="h-28 w-28 text-m3-success-container"
            >
              <Shield className="h-12 w-12 text-m3-on-success-container" aria-hidden="true" />
            </MorphShape>
          </motion.div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            {values.map((value, i) => (
              <Card
                key={value.title}
                as="article"
                index={i}
                className="card-hover h-full rounded-m3-xl bg-m3-surface-container-lowest p-6 elev-1"
              >
                <div className="flex items-start gap-4">
                  <ShapeIcon
                    icon={value.icon}
                    shape={value.shape}
                    hoverShape="cookie9"
                    fillClassName="fill-m3-success-container"
                    iconClassName="text-m3-on-success-container"
                    className="h-12 w-12"
                    iconSize="h-5 w-5"
                  />
                  <div>
                    <h3 className="type-title-m mb-1.5 text-m3-on-surface">{value.title}</h3>
                    <p className="type-body-m text-m3-on-surface-variant">{value.description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Engagements */}
          <motion.div
            className="mx-auto max-w-xl rounded-m3-xxl bg-m3-primary-container p-6 text-m3-on-primary-container sm:p-8"
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={inViewOnce}
            transition={{ ...spatialSlow, opacity: effectsDefault }}
          >
            <div className="mb-5 flex items-center gap-3">
              <motion.span
                className="flex"
                animate={{ scale: [1, 1.18, 1] }}
                transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.2 }}
              >
                <Heart className="h-6 w-6 fill-current" aria-hidden="true" />
              </motion.span>
              <h3 className="type-headline-s">Nos engagements</h3>
            </div>
            <motion.ul
              className="space-y-2"
              initial="hidden"
              whileInView="show"
              viewport={inViewOnce}
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.25 } } }}
            >
              {commitments.map((c) => (
                <motion.li
                  key={c}
                  className="flex items-center gap-3 rounded-m3-l bg-m3-surface-container-lowest/60 px-4 py-3"
                  variants={{
                    hidden: { opacity: 0, x: -20 },
                    show: { opacity: 1, x: 0, transition: { x: spatialDefault, opacity: effectsDefault } },
                  }}
                >
                  <motion.span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-m3-success text-m3-on-success"
                    variants={{
                      hidden: { scale: 0, rotate: -90 },
                      show: { scale: 1, rotate: 0, transition: { ...spatialFast, delay: 0.1 } },
                    }}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                  </motion.span>
                  <span className="type-body-m text-m3-on-surface">{c}</span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
