"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft, Heart, Link2, Calendar, Star, BookOpen, Lock, Crown, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { KaidexPortrait, LinkToNoteModal, RarityPill } from "@/components/kaidex";
import { RARITY_TONES } from "@/components/kaidex/rarity-tones";
import { Button } from "@/components/m3/ui/button";
import { MorphShape, ShapeBadge, Skeleton, WavyProgress, enterUp, spatialDefault, spatialFast, effectsDefault } from "@/components/m3";
import { AFFINITY_LABELS } from "@/lib/kaidex/catalog";
import { useKaidex, useKaidexCompanions, useKaidexStats } from "@/lib/kaidex/use-kaidex";
import { ruleProgress } from "@/lib/kaidex/unlock";
import { useNotesStore } from "@/lib/stores/notes";
import { displayTitle } from "@/lib/notes/model";

export default function AnimalDetailPage() {
  const params = useParams();
  const slug = String(params.slug ?? "");
  const view = useKaidex();
  const stats = useKaidexStats();
  const notes = useNotesStore((s) => s.notes);
  const setFavorite = useKaidexCompanions((s) => s.setFavorite);
  const setNote = useKaidexCompanions((s) => s.setNote);
  const [showLinkModal, setShowLinkModal] = useState(false);

  if (!view.loaded) return <LoadingSkeleton />;

  const item = view.items.find((i) => i.animal.slug === slug) ?? null;
  if (!item) {
    return (
      <div className="py-16 text-center">
        <h2 className="mb-4 type-headline-s text-m3-on-surface">Créature introuvable</h2>
        <Button asChild>
          <Link href="/kaidex">Retour au Kaidex</Link>
        </Button>
      </div>
    );
  }

  const { animal, revealed, premiumLocked, isFavorite, unlockedAt } = item;
  const tone = RARITY_TONES[animal.rarity];
  const affinity = AFFINITY_LABELS[animal.emotionAffinity];
  const linkedNote = item.noteId ? notes.find((n) => n.id === item.noteId) ?? null : null;
  const formattedDate = unlockedAt
    ? new Date(unlockedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    : null;

  const toggleFavorite = async () => {
    const ok = await setFavorite(slug, !isFavorite);
    if (!ok) toast.error("Impossible d'enregistrer le favori.");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <motion.div {...enterUp(0, 12)}>
        <Link
          href="/kaidex"
          className="state-layer inline-flex h-10 items-center gap-2 rounded-full pl-3 pr-4 type-label-l text-m3-on-surface-variant"
        >
          <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Retour au Kaidex</span>
        </Link>
      </motion.div>

      <motion.article
        {...enterUp(0.05)}
        className="overflow-hidden rounded-[32px] bg-m3-surface-container-low text-m3-on-surface"
        aria-labelledby="kaidex-animal-name"
      >
        <div
          className={cn(
            "relative px-6 py-10 text-center sm:px-8 sm:py-12",
            revealed ? cn(tone.container, tone.on) : "bg-m3-surface-container-highest text-m3-on-surface-variant"
          )}
        >
          {revealed && (
            <motion.button
              type="button"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileTap={{ scale: 0.85 }}
              transition={spatialFast}
              onClick={toggleFavorite}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
              className={cn(
                "state-layer absolute right-4 top-4 flex h-12 w-12 items-center justify-center transition-[border-radius,background-color,color] duration-300 sm:right-6 sm:top-6",
                isFavorite ? "rounded-[16px] bg-m3-primary text-m3-on-primary elev-1" : "rounded-full bg-m3-surface/70 text-m3-on-surface-variant"
              )}
            >
              <motion.span key={isFavorite ? "on" : "off"} className="flex" initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={spatialFast}>
                <Heart className={cn("h-6 w-6", isFavorite && "fill-current")} aria-hidden="true" />
              </motion.span>
            </motion.button>
          )}

          <motion.div
            initial={{ scale: 0.8, opacity: 0, rotate: -8 }}
            animate={{ scale: 1, opacity: revealed ? 1 : 0.6, rotate: 0 }}
            transition={{ scale: { ...spatialDefault, delay: 0.1 }, rotate: { ...spatialDefault, delay: 0.1 }, opacity: effectsDefault }}
            className="relative mx-auto mb-6 h-40 w-40"
          >
            <MorphShape
              cycle={[tone.shape === "circle" ? "cookie12" : tone.shape, "circle"]}
              interval={4200}
              spin={20}
              className="absolute inset-0 h-full w-full"
              pathClassName="fill-m3-surface/60"
            />
            <div className="relative flex h-full w-full items-center justify-center p-4">
              <div className="h-full w-full overflow-hidden rounded-full">
                <KaidexPortrait animal={animal} locked={!revealed} className="h-full w-full" emojiClassName="h-full w-full text-7xl" />
              </div>
            </div>
          </motion.div>

          <motion.div {...enterUp(0.2, 10)}>
            <h1 id="kaidex-animal-name" className={cn("mb-4 type-display-s", !revealed && "opacity-60")}>
              {revealed ? animal.name : premiumLocked ? "Créature Kaika+" : "???"}
            </h1>
            <RarityPill rarity={animal.rarity} className={revealed ? "bg-m3-surface/60 text-inherit" : undefined} />
          </motion.div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          {revealed ? (
            <>
              <motion.section {...enterUp(0.3)}>
                <div className="mb-3 flex items-center gap-3">
                  <ShapeBadge shape="cookie6" tone="secondary" className="h-10 w-10">
                    <Star className="h-5 w-5" aria-hidden="true" />
                  </ShapeBadge>
                  <h2 className="type-title-l">Symbolique</h2>
                </div>
                <p className="type-body-l text-m3-on-surface-variant">{animal.symbolism}</p>
                {affinity && (
                  <div className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-m3-secondary-container px-4 text-m3-on-secondary-container">
                    <span className="text-xl" aria-hidden="true">
                      {affinity.emoji}
                    </span>
                    <span className="type-label-l">{affinity.label}</span>
                  </div>
                )}
              </motion.section>

              <motion.section {...enterUp(0.38)}>
                <div className="mb-3 flex items-center gap-3">
                  <ShapeBadge shape="clover4" tone="tertiary" className="h-10 w-10">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                  </ShapeBadge>
                  <h2 className="type-title-l">Histoire</h2>
                </div>
                <blockquote className="rounded-[24px] bg-m3-surface-container p-6">
                  <p className="type-body-l italic text-m3-on-surface-variant">« {animal.story} »</p>
                </blockquote>
              </motion.section>

              <motion.section {...enterUp(0.46)} className="grid gap-3 sm:grid-cols-2">
                {formattedDate && (
                  <div className="flex items-center gap-3 rounded-[20px] bg-m3-surface-container p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-m3-surface-container-highest text-m3-on-surface-variant">
                      <Calendar className="h-[18px] w-[18px]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="type-label-m text-m3-on-surface-variant">Éclose le</p>
                      <p className="type-title-s">{formattedDate}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3 rounded-[20px] bg-m3-surface-container p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-m3-surface-container-highest text-m3-on-surface-variant">
                    <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="type-label-m text-m3-on-surface-variant">Note associée</p>
                    {linkedNote ? (
                      <Link href={`/notes/${linkedNote.id}`} className="block truncate type-title-s text-m3-primary hover:underline">
                        {displayTitle(linkedNote)}
                      </Link>
                    ) : (
                      <p className="type-title-s">Aucune</p>
                    )}
                  </div>
                </div>
              </motion.section>

              <motion.section {...enterUp(0.54)} className="pt-2">
                <Button size="xl" onClick={() => setShowLinkModal(true)} className="w-full">
                  <Link2 aria-hidden="true" />
                  {item.noteId ? "Changer de note" : "Associer à une note"}
                </Button>
              </motion.section>
            </>
          ) : premiumLocked ? (
            <motion.section {...enterUp(0.3)} className="py-8 text-center">
              <div className="mx-auto mb-6 w-fit">
                <ShapeBadge shape="cookie9" tone="tertiary" className="h-20 w-20">
                  <Crown className="h-9 w-9" aria-hidden="true" />
                </ShapeBadge>
              </div>
              <h2 className="mb-3 type-headline-s">Réservée à Kaika+</h2>
              <p className="mx-auto max-w-sm type-body-l text-m3-on-surface-variant">
                {item.unlocked
                  ? "Vous l'avez déjà méritée. Kaika+ la révèle, avec son histoire."
                  : "Cette créature rejoint l'animalerie avec Kaika+. Votre progression compte déjà."}
              </p>
              <div className="mt-8">
                <Button size="lg" asChild>
                  <Link href="/kaika-plus">Découvrir Kaika+</Link>
                </Button>
              </div>
            </motion.section>
          ) : (
            <motion.section {...enterUp(0.3)} className="py-4 text-center">
              <div className="mx-auto mb-6 w-fit">
                <ShapeBadge shape="cookie9" tone="secondary" className="h-20 w-20">
                  <Lock className="h-9 w-9" aria-hidden="true" />
                </ShapeBadge>
              </div>
              <h2 className="mb-3 type-headline-s">Créature à éclore</h2>
              <p className="mx-auto mb-6 max-w-sm type-body-l text-m3-on-surface-variant">
                Une seule de ces conditions suffit pour la faire éclore.
              </p>
              <ul className="space-y-3 text-left">
                {animal.rules.map((rule, i) => {
                  const p = ruleProgress(rule, stats);
                  return (
                    <li key={i} className="rounded-[20px] bg-m3-surface-container p-4">
                      <p className="mb-2 type-label-l text-m3-on-surface">{p.label}</p>
                      <WavyProgress value={p.value} label={p.label} />
                    </li>
                  );
                })}
              </ul>
              <div className="mt-8">
                <Button variant="secondary" size="lg" asChild>
                  <Link href="/daily">Écrire dans mon journal</Link>
                </Button>
              </div>
            </motion.section>
          )}
        </div>
      </motion.article>

      <LinkToNoteModal
        isOpen={showLinkModal}
        onClose={() => setShowLinkModal(false)}
        creature={item}
        onLink={async (noteId) => {
          const ok = await setNote(slug, noteId);
          if (ok) toast.success(noteId ? `${animal.name} veille sur cette note.` : "Note dissociée.");
          else toast.error("Association impossible pour le moment.");
          return ok;
        }}
      />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="mx-auto max-w-2xl space-y-6" role="status" aria-label="Chargement">
      <Skeleton className="h-10 w-40" />
      <div className="overflow-hidden rounded-[32px] bg-m3-surface-container-low">
        <div className="bg-m3-surface-container px-8 py-12">
          <Skeleton className="mx-auto mb-6 h-40 w-40 rounded-[40px]" />
          <Skeleton className="mx-auto mb-4 h-10 w-48" />
          <Skeleton className="mx-auto h-8 w-24" />
        </div>
        <div className="space-y-8 p-8">
          <Skeleton className="h-20 w-full rounded-[20px]" />
          <Skeleton className="h-32 w-full rounded-[24px]" />
        </div>
      </div>
    </div>
  );
}
