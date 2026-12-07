"use client";

import { motion } from "framer-motion";
import { MousePointer2, MessageSquare, History, Edit3 } from "lucide-react";
import {
  Card,
  SectionHeader,
  ShapeIcon,
  effectsSlow,
  inViewOnce,
  spatialFast,
  spatialSlow,
  type ShapeName,
} from "./m3";

const features: {
  icon: typeof Edit3;
  title: string;
  description: string;
  shape: ShapeName;
}[] = [
  { icon: Edit3, title: "Édition temps réel", description: "Voyez les modifications instantanément", shape: "cookie4" },
  { icon: MousePointer2, title: "Curseurs colorés", description: "Suivez où chacun écrit", shape: "triangle" },
  { icon: MessageSquare, title: "Commentaires", description: "Annotez et discutez du texte", shape: "puffy" },
  { icon: History, title: "Historique", description: "Revenez à n'importe quelle version", shape: "cookie12" },
];

export function CoeditionSection() {
  return (
    <section id="coedition" className="scroll-mt-nav relative overflow-hidden py-20 md:py-28">
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Co-édition"
          tone="secondary"
          title="Écrivez ensemble, en temps réel"
          description="Créez des projets collaboratifs avec vos proches ou co-auteurs"
          className="mb-14 md:mb-16"
        />

        {/* Maquette d'éditeur */}
        <motion.div
          className="mx-auto mb-8 max-w-3xl overflow-hidden rounded-m3-xl border border-m3-outline-variant bg-m3-surface-container-lowest elev-3"
          initial={{ opacity: 0, y: 60, rotateX: 18, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          viewport={inViewOnce}
          transition={{ ...spatialSlow, opacity: effectsSlow }}
          style={{ transformPerspective: 1200 }}
        >
          <div className="flex items-center justify-between border-b border-m3-outline-variant bg-m3-surface-container px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-rose-300" />
                <span className="h-3 w-3 rounded-full bg-gold-300" />
                <span className="h-3 w-3 rounded-full bg-green-300" />
              </div>
              <span className="type-body-s ml-2 truncate text-m3-on-surface-variant">Notre histoire.kaika</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="flex -space-x-2">
                {[
                  { l: "M", c: "bg-m3-primary text-m3-on-primary" },
                  { l: "S", c: "bg-m3-secondary text-m3-on-secondary" },
                ].map((a, i) => (
                  <motion.span
                    key={a.l}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-m3-surface-container type-label-m ${a.c}`}
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={inViewOnce}
                    transition={{ ...spatialFast, delay: 0.5 + i * 0.12 }}
                  >
                    {a.l}
                  </motion.span>
                ))}
              </div>
              <span className="type-body-s hidden text-m3-on-surface-variant sm:inline">2 personnes</span>
            </div>
          </div>

          <div className="relative min-h-[250px] p-6 sm:p-8">
            <div className="space-y-4 pr-8">
              <p className="type-headline-s text-m3-on-surface">Chapitre 1 : Le commencement</p>
              <p className="type-body-l text-m3-on-surface">
                C&apos;était un matin de printemps, le genre de matin où tout semble possible.
                <motion.span
                  className="ml-0.5 inline-block h-5 w-0.5 translate-y-1 bg-m3-primary"
                  animate={{ opacity: [1, 1, 0, 0] }}
                  transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
                  aria-hidden="true"
                />
              </p>
              <p className="type-body-l text-m3-on-surface-variant">
                Le soleil filtrait à travers les rideaux, dessinant des motifs dorés sur le parquet...
              </p>
            </div>

            {/* Curseur collaboratif qui se promène */}
            <motion.div
              className="pointer-events-none absolute left-[55%] top-[46%]"
              animate={{ x: [0, 40, -30, 10, 0], y: [0, 26, 50, 14, 0] }}
              transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden="true"
            >
              <MousePointer2 className="h-5 w-5 fill-m3-secondary text-m3-secondary" />
              <span className="absolute left-4 top-4 whitespace-nowrap rounded-full rounded-tl-m3-xs bg-m3-secondary px-2.5 py-0.5 type-label-m text-m3-on-secondary">
                Sophie
              </span>
            </motion.div>

            {/* Commentaire */}
            <motion.div
              className="absolute right-4 top-20"
              initial={{ scale: 0, rotate: -45 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={inViewOnce}
              transition={{ ...spatialFast, delay: 0.9 }}
              aria-hidden="true"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-[14px] rounded-bl-m3-xs bg-m3-tertiary-container">
                <MessageSquare className="h-4 w-4 text-m3-on-tertiary-container" />
              </span>
            </motion.div>
          </div>
        </motion.div>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, i) => (
            <Card
              key={feature.title}
              as="li"
              index={i}
              className="card-hover flex flex-col items-center rounded-m3-xl bg-m3-surface-container-low p-5 text-center"
            >
              <ShapeIcon
                icon={feature.icon}
                shape={feature.shape}
                hoverShape="flower"
                fillClassName="fill-m3-secondary-container"
                iconClassName="text-m3-on-secondary-container"
                className="mb-3 h-12 w-12"
                iconSize="h-5 w-5"
              />
              <h3 className="type-title-s mb-1 text-m3-on-surface">{feature.title}</h3>
              <p className="type-body-s text-m3-on-surface-variant">{feature.description}</p>
            </Card>
          ))}
        </ul>
      </div>
    </section>
  );
}
