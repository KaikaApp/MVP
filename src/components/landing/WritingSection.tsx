"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  FolderOpen,
  Search,
  TreePine,
  MessageCircle,
  FileText,
  Download,
} from "lucide-react";
import { TreeOfLife } from "./illustrations/TreeOfLife";
import { NotebookIllustration } from "./illustrations/NotebookIllustration";
import {
  Card,
  MorphShape,
  SectionHeader,
  ShapeIcon,
  effectsDefault,
  inViewOnce,
  spatialDefault,
  spatialSlow,
} from "./m3";

function FeatureRow({
  icon: Icon,
  text,
  index,
  tint,
}: {
  icon: typeof BookOpen;
  text: string;
  index: number;
  tint: string;
}) {
  return (
    <motion.li
      className="flex items-center gap-3 rounded-m3-l bg-m3-surface-container-lowest/70 px-4 py-3"
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={inViewOnce}
      transition={{
        x: { ...spatialDefault, delay: 0.15 + index * 0.07 },
        opacity: { ...effectsDefault, delay: 0.15 + index * 0.07 },
      }}
    >
      <Icon className={`h-5 w-5 shrink-0 ${tint}`} aria-hidden="true" />
      <span className="type-body-m text-m3-on-surface">{text}</span>
    </motion.li>
  );
}

export function WritingSection() {
  return (
    <section id="writing" className="scroll-mt-nav relative px-2 py-6 sm:px-4">
      <div className="relative overflow-hidden rounded-m3-xxl bg-m3-surface-container-low py-20 md:py-28">
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeader
            eyebrow="Écriture & Introspection"
            title="Votre espace d'écriture intime"
            description="Journal, classeurs, ou exploration guidée de votre histoire personnelle"
            className="mb-14 md:mb-16"
          />

          <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
            {/* Journal & Classeurs */}
            <Card
              as="article"
              index={0}
              hoverLift={false}
              className="flex h-full flex-col rounded-m3-xxl bg-m3-primary-container/60 p-6 sm:p-8"
            >
              <div className="mb-6 flex items-center gap-4">
                <ShapeIcon
                  icon={BookOpen}
                  shape="square"
                  hoverShape="cookie4"
                  fillClassName="fill-m3-primary"
                  iconClassName="text-m3-on-primary"
                />
                <div>
                  <h3 className="type-headline-m text-m3-on-surface">Journal & Classeurs</h3>
                  <p className="type-body-m text-m3-on-surface-variant">
                    Organisez vos écrits comme vous le souhaitez
                  </p>
                </div>
              </div>

              <div className="relative mb-6 flex h-44 items-center justify-center overflow-hidden rounded-m3-xl bg-m3-surface-container-lowest">
                <MorphShape
                  cycle={["cookie6", "pentagon", "cookie9"]}
                  interval={3800}
                  spin={30}
                  className="absolute h-40 w-40 text-m3-primary-container"
                />
                <motion.div
                  className="relative"
                  initial={{ y: 30, rotate: -8, opacity: 0 }}
                  whileInView={{ y: 0, rotate: 0, opacity: 1 }}
                  viewport={inViewOnce}
                  transition={{ ...spatialSlow, opacity: effectsDefault, delay: 0.2 }}
                >
                  <NotebookIllustration variant="stack" className="h-28 w-36" />
                </motion.div>
              </div>

              <ul className="mt-auto space-y-2">
                {[
                  { icon: BookOpen, text: "Livres personnalisés avec couvertures uniques" },
                  { icon: FolderOpen, text: "Intercalaires pour structurer vos pensées" },
                  { icon: Search, text: "Recherche puissante dans tous vos écrits" },
                ].map((item, i) => (
                  <FeatureRow key={item.text} {...item} index={i} tint="text-m3-primary" />
                ))}
              </ul>
            </Card>

            {/* Mode Story */}
            <Card
              as="article"
              index={1}
              hoverLift={false}
              className="flex h-full flex-col rounded-m3-xxl bg-m3-secondary-container/60 p-6 sm:p-8"
            >
              <div className="mb-6 flex items-center gap-4">
                <ShapeIcon
                  icon={TreePine}
                  shape="clover8"
                  hoverShape="flower"
                  fillClassName="fill-m3-secondary"
                  iconClassName="text-m3-on-secondary"
                />
                <div>
                  <h3 className="type-headline-m text-m3-on-surface">Mode Story</h3>
                  <p className="type-body-m text-m3-on-surface-variant">L&apos;Arbre de Vie</p>
                </div>
              </div>

              <div className="relative mb-6 flex h-44 items-center justify-center overflow-hidden rounded-m3-xl bg-m3-surface-container-lowest">
                <MorphShape
                  cycle={["puffy", "clover4", "softBoom"]}
                  interval={4100}
                  spin={-30}
                  className="absolute h-40 w-40 text-m3-secondary-container"
                />
                <motion.div
                  className="relative origin-bottom"
                  initial={{ scaleY: 0.4, opacity: 0 }}
                  whileInView={{ scaleY: 1, opacity: 1 }}
                  viewport={inViewOnce}
                  transition={{ ...spatialSlow, opacity: effectsDefault, delay: 0.25 }}
                >
                  <TreeOfLife className="h-40 w-28" animated={false} />
                </motion.div>
              </div>

              <p className="type-body-m mb-5 text-m3-on-surface-variant">
                Explorez votre histoire personnelle à travers un dialogue guidé. Construisez votre
                arbre de vie, branche par branche, en revisitant vos souvenirs avec douceur.
              </p>

              <ul className="mt-auto space-y-2">
                {[
                  { icon: MessageCircle, text: "Dialogue guidé bienveillant" },
                  { icon: FileText, text: "Synthèse narrative de votre parcours" },
                  { icon: Download, text: "Export en PDF ou ePub" },
                ].map((item, i) => (
                  <FeatureRow key={item.text} {...item} index={i} tint="text-m3-secondary" />
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
