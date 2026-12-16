"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bold,
  Code,
  Edit3,
  Highlighter,
  History,
  Italic,
  List,
  ListOrdered,
  MessageSquare,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
  Users,
  type LucideIcon,
} from "lucide-react";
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

// Barre d'outils de l'éditeur (coedition_editor_parts.dart), regroupée comme dans l'app.
const TOOLBAR: (LucideIcon | string)[][] = [
  [Undo2, Redo2],
  [Bold, Italic, Strikethrough, Code, Highlighter],
  ["T1", "T2", "T3"],
  [List, ListOrdered, Quote],
];

const features: {
  icon: typeof Edit3;
  title: string;
  description: string;
  shape: ShapeName;
}[] = [
  { icon: Edit3, title: "Documents partagés", description: "Retrouvez les modifications enregistrées dans le projet", shape: "cookie4" },
  { icon: Users, title: "Invitations", description: "Invitez vos co-auteurs et choisissez leurs droits", shape: "triangle" },
  { icon: MessageSquare, title: "Commentaires", description: "Annotez et discutez du texte", shape: "puffy" },
  { icon: History, title: "Historique", description: "Revenez à une version enregistrée", shape: "cookie12" },
];

export function CoeditionSection() {
  return (
    <section id="coedition" className="scroll-mt-nav relative overflow-hidden py-20 md:py-28">
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Co-édition"
          tone="secondary"
          title="Écrivez dans un projet partagé"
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
          {/* En-tête de l'éditeur (coedition_document_page.dart) */}
          <div className="flex items-center justify-between gap-3 bg-m3-surface px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <ArrowLeft className="h-5 w-5 shrink-0 text-m3-on-surface" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate font-serif text-lg leading-tight text-m3-on-surface">Chapitre 1</p>
                <p className="type-body-s truncate text-m3-on-surface-variant">Notre histoire</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <div className="flex -space-x-2">
                {[
                  { l: "M", c: "#F87171" },
                  { l: "S", c: "#60A5FA" },
                ].map((a, i) => (
                  <motion.span
                    key={a.l}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-m3-surface type-label-m font-semibold text-white"
                    style={{ backgroundColor: a.c }}
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={inViewOnce}
                    transition={{ ...spatialFast, delay: 0.5 + i * 0.12 }}
                  >
                    {a.l}
                  </motion.span>
                ))}
              </div>
              <span className="relative" aria-hidden="true">
                <MessageSquare className="h-5 w-5 text-m3-on-surface-variant" />
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-m3-primary px-1 text-[10px] font-semibold text-m3-on-primary">
                  2
                </span>
              </span>
              <History className="h-5 w-5 text-m3-on-surface-variant" aria-hidden="true" />
            </div>
          </div>

          {/* Barre d'outils */}
          <div
            className="flex items-center gap-1 overflow-hidden border-y border-m3-outline-variant bg-m3-surface-container px-3 py-1.5 text-m3-on-surface-variant"
            aria-hidden="true"
          >
            {TOOLBAR.map((group, g) => (
              <span key={g} className="flex shrink-0 items-center gap-1">
                {g > 0 && <span className="mx-1 h-5 w-px bg-m3-outline-variant" />}
                {group.map((Tool, i) =>
                  typeof Tool === "string" ? (
                    <span key={i} className="flex h-7 w-7 items-center justify-center text-[13px] font-bold">
                      {Tool}
                    </span>
                  ) : (
                    <span
                      key={i}
                      className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                        g === 1 && i === 1 ? "bg-m3-secondary-container text-m3-on-secondary-container" : ""
                      }`}
                    >
                      <Tool className="h-4 w-4" />
                    </span>
                  ),
                )}
              </span>
            ))}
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
                Le soleil filtrait à travers les rideaux,{" "}
                <mark className="rounded-sm bg-[#FEF08A] px-0.5 text-m3-on-surface">dessinant des motifs dorés</mark>{" "}
                sur le parquet...
              </p>
            </div>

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

          {/* Barre de statut */}
          <div className="flex items-center justify-between border-t border-m3-outline-variant bg-m3-surface-container px-4 py-2 type-label-m text-m3-on-surface-variant">
            <span>342 mots</span>
            <span>Enregistré à 14:32</span>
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
