"use client";

import { motion } from "framer-motion";
import { Crown, Palette } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { AtelierNav, AtelierPaperPicker, PaperCard } from "@/components/atelier";
import { PageHeader, enterUp } from "@/components/m3";
import { FRAMES, VISUAL_AMBIANCES, WEB_PAPERS } from "@/lib/atelier/catalog";
import { useAtelierPaper } from "@/lib/atelier/use-atelier";
import { cn } from "@/lib/utils";

/**
 * Papiers : celui de l'Atelier (partagé avec le mobile), puis les papiers,
 * cadres et ambiances visuelles propres au web, à choisir note par note
 * dans l'éditeur.
 */
export default function AtelierThemesPage() {
  const { isPremium } = useAtelierPaper();
  return (
    <AnimatedPage>
      <AtelierNav />
      <PageHeader
        icon={<Palette className="h-7 w-7" aria-hidden="true" />}
        shape="cookie9"
        tone="tertiary"
        title="Papiers"
        subtitle="Choisissez le papier de toutes vos notes. Chaque note peut aussi garder le sien."
      />

      <div className="space-y-10">
        <motion.section {...enterUp(0.1)} aria-labelledby="papers-atelier">
          <h2 id="papers-atelier" className="mb-1 type-title-l text-m3-on-surface">
            Papier de l&apos;Atelier
          </h2>
          <p className="mb-4 type-body-s text-m3-on-surface-variant">
            Synchronisé avec l&apos;application mobile. S&apos;applique à toute note qui n&apos;a pas de papier à elle.
          </p>
          <AtelierPaperPicker />
        </motion.section>

        <motion.section {...enterUp(0.18)} aria-labelledby="papers-web">
          <h2 id="papers-web" className="mb-1 type-title-l text-m3-on-surface">
            Papiers du web
          </h2>
          <p className="mb-4 type-body-s text-m3-on-surface-variant">
            À choisir pour une note, depuis les réglages de l&apos;éditeur. L&apos;application mobile affiche alors le
            papier de l&apos;Atelier.
          </p>
          <div className="flex flex-wrap gap-2">
            {WEB_PAPERS.map((p) => (
              <div key={p.id} title={p.description}>
                <PaperCard paper={p} selected={false} locked={p.isPremium && !isPremium} />
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section {...enterUp(0.24)} aria-labelledby="papers-deco" className="grid gap-6 md:grid-cols-2">
          {[
            { id: "frames", title: "Cadres", items: FRAMES },
            { id: "visuals", title: "Ambiances visuelles", items: VISUAL_AMBIANCES },
          ].map((group) => (
            <div key={group.id} className="rounded-[28px] bg-m3-surface-container-low p-5">
              <h2 id={group.id === "frames" ? "papers-deco" : undefined} className="mb-1 type-title-m text-m3-on-surface">
                {group.title}
              </h2>
              <p className="mb-3 type-body-s text-m3-on-surface-variant">Propres au web, dans les réglages de l&apos;éditeur.</p>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((item) => {
                  const locked = item.isPremium && !isPremium;
                  return (
                    <li
                      key={item.id}
                      className={cn(
                        "inline-flex h-9 items-center gap-1.5 rounded-full border border-m3-outline-variant px-3 type-label-l text-m3-on-surface",
                        locked && "opacity-70"
                      )}
                    >
                      {item.label}
                      {locked && <Crown className="h-3.5 w-3.5 text-m3-tertiary" aria-label="Kaika+" />}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </motion.section>
      </div>
    </AnimatedPage>
  );
}
