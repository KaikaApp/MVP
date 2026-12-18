"use client";

/**
 * Kaika+ (kaika_plus_page du mobile), en vitrine : ce que l'offre ouvre, et
 * le statut lu dans `user_entitlements`. Aucun achat sur le web : l'accès
 * s'accorde côté serveur après un achat dans l'application mobile.
 */
import Link from "next/link";
import { motion } from "framer-motion";
import { AudioLines, Cat, CheckCircle2, Crown, Palette, Smartphone, Sticker, CalendarRange } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { Button } from "@/components/m3/ui/button";
import { MorphShape, ShapeBadge, Skeleton, enterUp, type ShapeTone } from "@/components/m3";
import type { ShapeName } from "@/components/landing/m3/shapes";
import { usePremium } from "@/lib/shared/use-premium";
import { storeLabel } from "@/lib/shared/premium-status";

const BENEFITS: { icon: typeof Palette; title: string; subtitle: string; tone: ShapeTone; shape: ShapeName; href: string }[] = [
  { icon: Palette, title: "Thèmes premium", subtitle: "Personnalisez votre espace d'écriture", tone: "primary", shape: "cookie9", href: "/atelier/themes" },
  { icon: AudioLines, title: "Ambiances sonores", subtitle: "Cinq atmosphères pour accompagner vos pages", tone: "secondary", shape: "clover4", href: "/atelier" },
  { icon: Sticker, title: "Stickers exclusifs", subtitle: "De quoi habiller vos notes", tone: "tertiary", shape: "cookie6", href: "/atelier/stickers" },
  { icon: Cat, title: "Créatures rares", subtitle: "Quatre compagnons de plus dans l'animalerie", tone: "success", shape: "circle", href: "/kaidex" },
  { icon: CalendarRange, title: "Le mois écoulé", subtitle: "Emma relit vos trente derniers jours", tone: "primary", shape: "cookie6", href: "/recap" },
];

export default function KaikaPlusPage() {
  const { isPremium, loaded, entitlement } = usePremium();
  const expires = entitlement?.expires_at
    ? new Date(entitlement.expires_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    : null;

  return (
    <AnimatedPage>
      <div className="mx-auto max-w-2xl space-y-8">
        <motion.section
          {...enterUp(0)}
          className="relative overflow-hidden rounded-[32px] bg-m3-tertiary-container px-6 py-10 text-center text-m3-on-tertiary-container"
        >
          <MorphShape
            cycle={["cookie12", "circle"]}
            interval={4800}
            spin={18}
            className="pointer-events-none absolute -left-12 -top-12 h-44 w-44 opacity-40"
            pathClassName="fill-m3-surface/50"
          />
          <div className="relative mx-auto mb-4 w-fit">
            <ShapeBadge shape="cookie9" tone="tertiary" className="h-16 w-16">
              <Crown className="h-7 w-7" aria-hidden="true" />
            </ShapeBadge>
          </div>
          <h1 className="relative mb-2 type-headline-m">
            {isPremium ? "Kaika+ est actif" : "Soutenez Kaika et débloquez tout"}
          </h1>
          <p className="relative mx-auto max-w-md type-body-l opacity-90">
            {isPremium
              ? "Merci. Tous les contenus exclusifs vous sont ouverts."
              : "Thèmes exclusifs, ambiances sonores et nouvelles fonctionnalités en avant-première."}
          </p>
        </motion.section>

        <motion.ul {...enterUp(0.08)} className="overflow-hidden rounded-[28px] bg-m3-surface-container-low">
          {BENEFITS.map((b, i) => (
            <li key={b.title} className={i > 0 ? "border-t border-m3-outline-variant/60" : undefined}>
              <Link href={b.href} className="state-layer flex items-center gap-4 p-4 sm:p-5">
                <ShapeBadge shape={b.shape} tone={b.tone} className="h-12 w-12 shrink-0">
                  <b.icon className="h-5 w-5" aria-hidden="true" />
                </ShapeBadge>
                <span className="min-w-0">
                  <span className="block type-title-m text-m3-on-surface">{b.title}</span>
                  <span className="block type-body-m text-m3-on-surface-variant">{b.subtitle}</span>
                </span>
              </Link>
            </li>
          ))}
        </motion.ul>

        {!loaded ? (
          <Skeleton className="h-24 rounded-[28px]" />
        ) : isPremium ? (
          <motion.section {...enterUp(0.14)} className="flex items-start gap-4 rounded-[28px] bg-m3-success-container p-5 text-m3-on-success-container">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <p className="type-title-m">Abonnement actif{expires ? ` jusqu'au ${expires}` : ""}</p>
              <p className="type-body-m opacity-90">
                Votre abonnement se gère depuis {storeLabel(entitlement?.store)}.
              </p>
            </div>
          </motion.section>
        ) : (
          <motion.section {...enterUp(0.14)} className="space-y-4 rounded-[28px] bg-m3-surface-container p-5">
            <div className="flex items-start gap-4">
              <Smartphone className="mt-0.5 h-6 w-6 shrink-0 text-m3-on-surface-variant" aria-hidden="true" />
              <div>
                <p className="type-title-m text-m3-on-surface">L&apos;abonnement se prend dans l&apos;application mobile</p>
                <p className="type-body-m text-m3-on-surface-variant">
                  Kaika+ s&apos;achète depuis l&apos;App Store ou Google Play. Une fois actif, il s&apos;applique aussi ici,
                  avec le même compte.
                </p>
              </div>
            </div>
            <Button variant="secondary" asChild>
              <Link href="/atelier">Voir ce qui est déjà inclus</Link>
            </Button>
          </motion.section>
        )}
      </div>
    </AnimatedPage>
  );
}
