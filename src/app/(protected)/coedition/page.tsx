"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Plus,
  Users2,
  FileStack,
  Feather,
  ArrowRight,
  Clock,
  TrendingUp
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { ProjectCard } from "@/components/coedition/ProjectCard";
import { CoeditionLoader } from "@/components/coedition/m3-ui";
import { Button } from "@/components/m3/ui/button";
import {
  PageHeader,
  ShapeBadge,
  StatTile,
  enterUp,
  effectsDefault,
  spatialFast,
  type ShapeName,
  type ShapeTone,
} from "@/components/m3";

const FEATURES: { icon: typeof Users2; label: string; desc: string; shape: ShapeName; tone: ShapeTone }[] = [
  { icon: Users2, label: "Collaboration temps réel", desc: "Écrivez simultanément", shape: "cookie6", tone: "primary" },
  { icon: FileStack, label: "Documents illimités", desc: "Organisez vos chapitres", shape: "clover4", tone: "secondary" },
  { icon: Clock, label: "Historique complet", desc: "Versioning automatique", shape: "flower", tone: "tertiary" },
];

export default function CoeditionPage() {
  const { projects, loading, uiState, fetchProjects } = useCoeditionStore();

  useEffect(() => {
    if (uiState === "loading") {
      fetchProjects();
    }
  }, [uiState, fetchProjects]);

  if (loading) {
    return <CoeditionLoader label="Chargement de vos projets..." />;
  }

  // Calcul des stats
  const totalDocs = projects.reduce((acc, p) => acc + (p.document_count || 0), 0);
  const totalCollabs = projects.reduce((acc, p) => acc + (p.member_count || 0), 0);
  const recentProject = projects.length > 0 ? projects[0] : null;

  return (
    <div className="pb-24">
      {/* En-tête */}
      <PageHeader
        icon={<Feather className="h-6 w-6" aria-hidden="true" />}
        shape="cookie9"
        tone="primary"
        title="Écrivez ensemble"
        subtitle="Créez, collaborez et donnez vie à vos histoires en temps réel avec vos proches."
        actions={
          <Button asChild size="lg">
            <Link href="/coedition/new">
              <Plus aria-hidden="true" />
              Nouveau projet
            </Link>
          </Button>
        }
      />

      {/* Contenu principal */}
      <AnimatePresence mode="wait">
        {projects.length === 0 ? (
          /* État vide - Premier projet */
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ y: spatialFast, opacity: effectsDefault }}
          >
            <section className="rounded-[28px] bg-m3-surface-container-low px-6 py-14 text-center sm:px-12 md:py-16">
              <motion.div
                className="mx-auto mb-8 w-fit"
                initial="rest"
                animate="rest"
                whileHover="hover"
              >
                <ShapeBadge shape="softBurst" hoverShape="cookie12" tone="primary" className="h-28 w-28">
                  <Feather className="h-12 w-12" aria-hidden="true" />
                </ShapeBadge>
              </motion.div>

              <h2 className="mb-3 type-headline-m text-m3-on-surface">
                Votre premier projet vous attend
              </h2>
              <p className="mx-auto mb-8 max-w-lg type-body-l text-m3-on-surface-variant">
                Lancez-vous dans l&apos;aventure de l&apos;écriture collaborative.
                Invitez des amis, partagez vos idées et créez ensemble des histoires mémorables.
              </p>

              <Link
                href="/coedition/new"
                className="m3-fab inline-flex h-16 items-center justify-center gap-3 bg-m3-primary-container px-7 type-title-m text-m3-on-primary-container"
              >
                <Feather className="m3-fab-icon h-6 w-6" aria-hidden="true" />
                <span>Créer mon premier projet</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>

              {/* Fonctionnalités */}
              <ul className="mx-auto mt-14 grid w-full max-w-2xl grid-cols-1 gap-3 border-t border-m3-outline-variant pt-10 sm:grid-cols-3">
                {FEATURES.map((feature) => (
                  <motion.li
                    key={feature.label}
                    className="flex flex-col items-center rounded-[24px] p-4 text-center"
                    initial="rest"
                    animate="rest"
                    whileHover="hover"
                  >
                    <ShapeBadge shape={feature.shape} tone={feature.tone} className="mb-3 h-12 w-12">
                      <feature.icon className="h-5 w-5" aria-hidden="true" />
                    </ShapeBadge>
                    <h3 className="type-title-s text-m3-on-surface">{feature.label}</h3>
                    <p className="mt-1 type-body-s text-m3-on-surface-variant">{feature.desc}</p>
                  </motion.li>
                ))}
              </ul>
            </section>
          </motion.div>
        ) : (
          /* Liste des projets */
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={effectsDefault}
            className="space-y-10"
          >
            {/* Statistiques */}
            <motion.div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4" {...enterUp(0.1)}>
              <StatTile
                icon={<FileStack className="h-5 w-5" aria-hidden="true" />}
                label="Projets"
                value={projects.length}
                tone="primary"
                shape="cookie6"
              />
              <StatTile
                icon={<Feather className="h-5 w-5" aria-hidden="true" />}
                label="Documents"
                value={totalDocs}
                tone="secondary"
                shape="clover4"
              />
              <StatTile
                icon={<Users2 className="h-5 w-5" aria-hidden="true" />}
                label="Collaborateurs"
                value={totalCollabs}
                tone="tertiary"
                shape="flower"
              />
              <StatTile
                icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
                label="Dernier projet"
                value={recentProject ? "Actif" : "-"}
                tone="success"
                shape="sunny"
              />
            </motion.div>

            {/* Section projets */}
            <section aria-labelledby="coedition-projects-title">
              <div className="mb-5 flex items-baseline justify-between gap-4">
                <h2 id="coedition-projects-title" className="type-headline-s text-m3-on-surface">
                  Vos projets
                </h2>
                <span className="type-label-l text-m3-on-surface-variant">
                  {projects.length} projet{projects.length > 1 ? "s" : ""}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
                {projects.map((project, index) => (
                  <motion.div key={project.id} {...enterUp(0.14 + index * 0.06)}>
                    <ProjectCard project={project} />
                  </motion.div>
                ))}
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
