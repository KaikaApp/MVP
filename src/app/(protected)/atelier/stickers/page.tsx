"use client";

import { motion } from "framer-motion";
import { Sticker } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { AtelierNav, StickerGallery } from "@/components/atelier";
import { PageHeader, enterUp } from "@/components/m3";

/** Tous les stickers de l'éditeur : catalogue mobile, packs, classiques. */
export default function AtelierStickersPage() {
  return (
    <AnimatedPage>
      <AtelierNav />
      <PageHeader
        icon={<Sticker className="h-7 w-7" aria-hidden="true" />}
        shape="clover4"
        tone="secondary"
        title="Stickers"
        subtitle="À insérer dans vos notes depuis les réglages de l'éditeur. Un clic ici copie l'emoji."
      />
      <motion.div {...enterUp(0.1)} className="rounded-[28px] bg-m3-surface-container-low p-5 sm:p-6">
        <StickerGallery />
      </motion.div>
    </AnimatedPage>
  );
}
