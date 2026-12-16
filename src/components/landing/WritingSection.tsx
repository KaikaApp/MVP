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
import { PhoneFrame } from "./AppPhone";
import { PhoneWindow } from "./PhoneWindow";
import { BindersScreen, StoryScreen } from "./PhoneScreens";
import {
  Card,
  SectionHeader,
  ShapeIcon,
  effectsDefault,
  inViewOnce,
  spatialDefault,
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

              <PhoneWindow shapes={["cookie6", "pentagon", "cookie9"]} shapeClassName="text-m3-primary-container">
                <PhoneFrame tab={1}>
                  <BindersScreen />
                </PhoneFrame>
              </PhoneWindow>

              <ul className="mt-auto space-y-2">
                {[
                  { icon: BookOpen, text: "Livres personnalisés avec couvertures uniques" },
                  { icon: FolderOpen, text: "Sous-classeurs pour ranger vos écrits par thème" },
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

              <PhoneWindow shapes={["puffy", "clover4", "softBoom"]} shapeClassName="text-m3-secondary-container">
                <PhoneFrame screenClassName="bg-m3-night px-2.5 pt-9 text-m3-on-night sm:px-3 sm:pt-10">
                  <StoryScreen />
                </PhoneFrame>
              </PhoneWindow>

              <p className="type-body-m mb-5 text-m3-on-surface-variant">
                Racontez votre vie en répondant à des questions, période par période : enfance,
                adolescence, jeune adulte, aujourd&apos;hui. Chaque réponse fait grandir votre arbre de vie.
              </p>

              <ul className="mt-auto space-y-2">
                {[
                  { icon: MessageCircle, text: "24 questions, de l'enfance à aujourd'hui" },
                  { icon: FileText, text: "Des pistes d'Emma quand vous bloquez" },
                  { icon: Download, text: "Export de votre récit en PDF" },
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
