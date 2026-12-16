"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Palette } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { AtelierNav, AtelierPaperPicker, KaikaPlusBanner, StickerGallery } from "@/components/atelier";
import { KAIKA_PLUS_OFFERED } from "@/lib/shared/premium-status";
import { AmbiancePicker } from "@/components/ambiance/ambiance-picker";
import { PageHeader, enterUp } from "@/components/m3";
import { STICKERS } from "@/lib/atelier/catalog";

/**
 * Atelier, organisé comme celui du mobile : bandeau Kaika+, papiers par
 * pack, stickers, ambiances sonores. Le gratuit est à tous ; le reste
 * s'ouvre avec Kaika+ (`user_entitlements`).
 */
export default function AtelierPage() {
  return (
    <AnimatedPage>
      <AtelierNav />
      <PageHeader
        icon={<Palette className="h-7 w-7" aria-hidden="true" />}
        shape="cookie9"
        tone="tertiary"
        title="Personnalisez votre espace"
        subtitle={KAIKA_PLUS_OFFERED ? "Débloquez des thèmes, stickers et ambiances" : "Thèmes, stickers et ambiances, pour tous"}
      />

      <div className="space-y-10">
        {KAIKA_PLUS_OFFERED && (
          <motion.div {...enterUp(0.08)}>
            <KaikaPlusBanner />
          </motion.div>
        )}

        <motion.section {...enterUp(0.14)} aria-labelledby="atelier-papers">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="atelier-papers" className="type-title-l text-m3-on-surface">
                Thèmes de papier
              </h2>
              <p className="type-body-s text-m3-on-surface-variant">
                Le fond de votre page d&apos;écriture, sur le web comme sur mobile. Une note peut garder le sien.
              </p>
            </div>
            <Link href="/atelier/themes" className="state-layer inline-flex h-10 items-center gap-1.5 rounded-full px-3 type-label-l text-m3-primary">
              Tous les papiers
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <AtelierPaperPicker />
        </motion.section>

        <motion.section {...enterUp(0.2)} aria-labelledby="atelier-stickers">
          <h2 id="atelier-stickers" className="type-title-l text-m3-on-surface">
            Stickers
          </h2>
          <p className="mb-3 type-body-s text-m3-on-surface-variant">
            À insérer dans vos notes depuis les réglages de l&apos;éditeur.
          </p>
          <StickerGallery groups={[{ id: "catalogue", label: "Catalogue", stickers: STICKERS }]} />
        </motion.section>

        <motion.section {...enterUp(0.26)} aria-labelledby="atelier-ambiances">
          <h2 id="atelier-ambiances" className="type-title-l text-m3-on-surface">
            Ambiances sonores
          </h2>
          <p className="mb-3 type-body-s text-m3-on-surface-variant">
            Une atmosphère pour accompagner l&apos;écriture. Elle continue quand vous changez de page.
          </p>
          <AmbiancePicker />
        </motion.section>
      </div>
    </AnimatedPage>
  );
}
