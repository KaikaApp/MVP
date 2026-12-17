"use client";

import { motion } from "framer-motion";
import { Footprints, TrendingUp, Lock } from "lucide-react";
import { KaidexPortrait } from "@/components/kaidex/KaidexPortrait";
import { KAIDEX_ANIMALS, findKaidexAnimal } from "@/lib/kaidex/catalog";
import {
  Card,
  SectionHeader,
  ShapeIcon,
  WavyProgress,
  SHAPES,
  effectsDefault,
  effectsSlow,
  inViewOnce,
  spatialDefault,
  spatialFast,
  spatialSlow,
  type ShapeName,
} from "./m3";

const creatures: {
  slug: string;
  name: string;
  rarity: string;
  container: string;
  backdrop: string;
  shape: ShapeName;
  unlocked: boolean;
}[] = [
  // Créatures réelles du catalogue (lib/kaidex/kaidex_animals.json), avec leur rareté.
  { slug: "abeille", name: "Abeille", rarity: "Commun", container: "bg-m3-primary-container", backdrop: "fill-m3-surface-container-lowest/60", shape: "flower", unlocked: true },
  { slug: "renard", name: "Renard", rarity: "Rare", container: "bg-m3-tertiary-container", backdrop: "fill-m3-surface-container-lowest/60", shape: "cookie9", unlocked: true },
  { slug: "panda", name: "Panda", rarity: "Rare", container: "bg-m3-surface-container-highest", backdrop: "fill-m3-surface-container-lowest/70", shape: "clover4", unlocked: true },
  { slug: "papillon-nuage", name: "Papillon nuage", rarity: "Épique", container: "bg-m3-secondary-container", backdrop: "fill-m3-surface-container-lowest/60", shape: "sunny", unlocked: true },
  { slug: "chaton", name: "Chaton", rarity: "Épique", container: "bg-m3-tertiary-container", backdrop: "fill-m3-surface-container-lowest/50", shape: "burst", unlocked: false },
  { slug: "narval", name: "Narval", rarity: "Légendaire", container: "bg-m3-secondary-container", backdrop: "fill-m3-surface-container-lowest/50", shape: "softBoom", unlocked: false },
];

const rarityStyle: Record<string, string> = {
  Commun: "bg-m3-surface-container-lowest/80 text-m3-on-surface-variant",
  Rare: "bg-m3-primary text-m3-on-primary",
  Épique: "bg-m3-secondary text-m3-on-secondary",
  Légendaire: "bg-m3-tertiary text-m3-on-tertiary",
};

const steps = [
  { icon: "✍️", text: "Écrivez régulièrement pour progresser" },
  { icon: "🎁", text: "Débloquez des créatures à chaque palier" },
  { icon: "✨", text: `${KAIDEX_ANIMALS.length} créatures à découvrir, de Commun à Légendaire` },
  { icon: "🏆", text: "Chaque créature symbolise une émotion explorée" },
];

function CreatureTile({ creature, index }: { creature: (typeof creatures)[number]; index: number }) {
  return (
    <motion.li
      className={`relative overflow-hidden rounded-m3-xl p-3 pb-4 text-center ${creature.container}`}
      initial={{ opacity: 0, y: 40, rotate: index % 2 ? 6 : -6, scale: 0.85 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      whileHover="hover"
      whileTap="hover"
      viewport={inViewOnce}
      transition={{
        y: { ...spatialSlow, delay: index * 0.06 },
        rotate: { ...spatialSlow, delay: index * 0.06 },
        scale: { ...spatialSlow, delay: index * 0.06 },
        opacity: { ...effectsSlow, delay: index * 0.06 },
      }}
    >
      <div className="relative mx-auto mb-2 flex h-[5.5rem] w-full items-center justify-center">
        <motion.svg
          viewBox="0 0 100 100"
          className="absolute h-[5.5rem] w-[5.5rem]"
          aria-hidden="true"
          variants={{ hover: { rotate: 60, scale: 1.08 } }}
          transition={spatialFast}
        >
          <motion.path
            className={creature.backdrop}
            initial={{ d: SHAPES[creature.shape] }}
            variants={{ hover: { d: SHAPES.cookie12 } }}
            transition={spatialFast}
          />
        </motion.svg>
        <motion.div
          className="relative h-full w-full max-w-[5.5rem]"
          variants={{ hover: { y: -4, scale: 1.08 } }}
          transition={spatialFast}
        >
          <KaidexPortrait
            animal={findKaidexAnimal(creature.slug)!}
            locked={!creature.unlocked}
            className="h-full w-full rounded-full"
            emojiClassName="text-5xl"
          />
        </motion.div>
        {!creature.unlocked && (
          <motion.span
            className="absolute inset-0 flex items-center justify-center"
            variants={{ hover: { rotate: [0, -10, 10, -6, 0] } }}
            transition={{ duration: 0.5 }}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-m3-surface-container-lowest/85 elev-1">
              <Lock className="h-5 w-5 text-m3-on-surface-variant" aria-label="Verrouillée" />
            </span>
          </motion.span>
        )}
      </div>
      <p className="type-title-s mb-1.5 text-m3-on-surface">{creature.name}</p>
      <span className={`inline-flex h-6 items-center rounded-full px-2.5 type-label-s ${rarityStyle[creature.rarity]}`}>
        {creature.rarity}
      </span>
    </motion.li>
  );
}

export function KaidexSection() {
  return (
    <section id="kaidex" className="scroll-mt-nav relative overflow-hidden py-20 md:py-28">
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Gamification douce"
          tone="tertiary"
          title="Le Kaidex"
          description="Collectionnez des créatures symboliques au fil de votre cheminement émotionnel"
          className="mb-14 md:mb-16"
        />

        <ul className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {creatures.map((creature, i) => (
            <CreatureTile key={creature.slug} creature={creature} index={i} />
          ))}
        </ul>

        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          <Card
            as="article"
            index={0}
            hoverLift={false}
            className="rounded-m3-xxl bg-m3-surface-container p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center gap-4">
              <ShapeIcon
                icon={TrendingUp}
                shape="pentagon"
                hoverShape="gem"
                fillClassName="fill-m3-primary-container"
                iconClassName="text-m3-on-primary-container"
                className="h-12 w-12"
                iconSize="h-5 w-5"
              />
              <div>
                <h3 className="type-title-l text-m3-on-surface">Votre progression</h3>
                <p className="type-body-s text-m3-on-surface-variant">
                  4 créatures sur {KAIDEX_ANIMALS.length} débloquées
                </p>
              </div>
            </div>
            <div className="mb-2 flex justify-between type-label-m text-m3-on-surface-variant">
              <span>Collection</span>
              <span>{Math.round((4 / KAIDEX_ANIMALS.length) * 100)}%</span>
            </div>
            <WavyProgress value={4 / KAIDEX_ANIMALS.length} className="mb-5 h-4 w-full" label="Progression du Kaidex" />
            <p className="type-body-m text-m3-on-surface-variant">
              Continuez votre cheminement pour débloquer de nouvelles créatures magiques.
            </p>
          </Card>

          <Card
            as="article"
            index={1}
            hoverLift={false}
            className="rounded-m3-xxl bg-m3-surface-container p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center gap-4">
              <ShapeIcon
                icon={Footprints}
                shape="verySunny"
                hoverShape="burst"
                fillClassName="fill-m3-tertiary-container"
                iconClassName="text-m3-on-tertiary-container"
                className="h-12 w-12"
                iconSize="h-5 w-5"
              />
              <h3 className="type-title-l text-m3-on-surface">Comment ça marche ?</h3>
            </div>
            <ol className="space-y-2">
              {steps.map((step, i) => (
                <motion.li
                  key={step.text}
                  className="flex items-center gap-3 rounded-m3-l bg-m3-surface-container-lowest/70 px-3 py-2.5"
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={inViewOnce}
                  transition={{
                    x: { ...spatialDefault, delay: 0.15 + i * 0.07 },
                    opacity: { ...effectsDefault, delay: 0.15 + i * 0.07 },
                  }}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-m3-surface-container-high text-lg" aria-hidden="true">
                    {step.icon}
                  </span>
                  <span className="type-body-m text-m3-on-surface">{step.text}</span>
                </motion.li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </section>
  );
}
