"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Package, Star } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { AtelierNav, PaperCard } from "@/components/atelier";
import { Button } from "@/components/m3/ui/button";
import { PageHeader, enterUp } from "@/components/m3";
import { ATELIER_PACKS, packIsPremium, paperById } from "@/lib/atelier/catalog";
import { useAtelierPaper } from "@/lib/atelier/use-atelier";
import { KAIKA_PLUS_OFFERED } from "@/lib/shared/premium-status";

/**
 * Packs du mobile : des papiers et des stickers assortis. Rien à acheter
 * ni à collectionner : un pack gratuit est à tous, un pack Kaika+ s'ouvre
 * avec l'abonnement.
 */
export default function AtelierPacksPage() {
  const router = useRouter();
  const { paperId, isPremium, select } = useAtelierPaper();

  return (
    <AnimatedPage>
      <AtelierNav />
      <PageHeader
        icon={<Package className="h-7 w-7" aria-hidden="true" />}
        shape="cookie6"
        tone="primary"
        title="Packs"
        subtitle="Des papiers et des stickers qui racontent quelque chose."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {ATELIER_PACKS.map((pack, i) => {
          const premium = packIsPremium(pack);
          const locked = premium && !isPremium;
          const inUse = pack.paperIds.includes(paperId);
          return (
            <motion.section
              key={pack.id}
              {...enterUp(0.08 + i * 0.06)}
              aria-labelledby={`pack-${pack.id}`}
              className="flex flex-col rounded-[28px] bg-m3-surface-container-low p-5"
            >
              <div className="mb-1 flex items-center gap-2">
                <span className="text-2xl" aria-hidden="true">
                  {pack.emoji}
                </span>
                <h2 id={`pack-${pack.id}`} className="type-title-l text-m3-on-surface">
                  {pack.label}
                </h2>
                {KAIKA_PLUS_OFFERED && premium && (
                  <span className="ml-auto inline-flex h-7 items-center gap-1 rounded-full bg-m3-tertiary-container px-2.5 type-label-m text-m3-on-tertiary-container">
                    <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    Kaika+
                  </span>
                )}
              </div>
              <p className="mb-4 type-body-m text-m3-on-surface-variant">{pack.description}</p>
              <div className="mb-4 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {pack.paperIds.map((id) => {
                  const paper = paperById(id);
                  return <PaperCard key={id} paper={paper} selected={paperId === id} locked={paper.isPremium && !isPremium} />;
                })}
              </div>
              <p className="mb-4 text-2xl tracking-widest" aria-label={`Stickers : ${pack.stickers.join(" ")}`}>
                {pack.stickers.join(" ")}
              </p>
              <Button
                className="mt-auto"
                variant={inUse ? "secondary" : "default"}
                disabled={inUse}
                onClick={async () => {
                  if (locked) {
                    toast(`« ${pack.label} » sera disponible avec Kaika+.`, {
                      action: { label: "Découvrir", onClick: () => router.push("/kaika-plus") },
                    });
                    return;
                  }
                  const ok = await select(paperById(pack.paperIds[0]));
                  if (ok === true) toast.success(`Papier « ${paperById(pack.paperIds[0]).label} » appliqué.`);
                  else if (ok === false) toast.error("Le papier n'a pas pu être enregistré.");
                }}
              >
                {inUse ? <Check aria-hidden="true" /> : null}
                {inUse ? "Pack en cours" : "Utiliser ce pack"}
              </Button>
            </motion.section>
          );
        })}
      </div>
    </AnimatedPage>
  );
}
