"use client";

/**
 * Le mot du jour (mystery_word_page du mobile). Rien n'est stocké : le mot
 * se déduit de la date, la série se recalcule depuis les notes — elle est
 * donc la même sur le web et sur mobile.
 */
import { useEffect, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Flame, PenLine, Sparkles } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { Button } from "@/components/m3/ui/button";
import { MorphShape, PageHeader, ShapeBadge, Skeleton, enterUp, spatialDefault } from "@/components/m3";
import { cn } from "@/lib/utils";
import { useNotesStore } from "@/lib/stores/notes";
import rawWords from "@/lib/games/mystery_words.json";
import { computeMysteryStatus, parseMysteryWords } from "@/lib/games/mystery-word";

const WORDS = parseMysteryWords(rawWords);

export default function MotDuJourPage() {
  const notes = useNotesStore((s) => s.notes);
  const loaded = useNotesStore((s) => s.loaded);
  const fetchAll = useNotesStore((s) => s.fetchAll);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const status = useMemo(() => computeMysteryStatus(WORDS, notes), [notes]);

  return (
    <AnimatedPage>
      <PageHeader
        icon={<Sparkles className="h-7 w-7" aria-hidden="true" />}
        shape="cookie6"
        tone="tertiary"
        title="Le mot du jour"
        subtitle="Un mot à glisser dans vos écrits d'aujourd'hui."
      />

      {!loaded ? (
        <Skeleton className="mx-auto h-72 max-w-xl rounded-[32px]" aria-label="Tirage du mot" />
      ) : !status ? (
        <p className="type-body-l text-m3-on-surface-variant">Le catalogue de mots n&apos;a pas pu être chargé.</p>
      ) : (
        <div className="mx-auto max-w-xl space-y-6">
          <motion.section
            {...enterUp(0.05)}
            className={cn(
              "relative overflow-hidden rounded-[32px] px-6 py-10 text-center",
              status.isUsed ? "bg-m3-success-container text-m3-on-success-container" : "bg-m3-tertiary-container text-m3-on-tertiary-container"
            )}
          >
            <MorphShape
              cycle={["cookie12", "circle"]}
              interval={5200}
              spin={16}
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 opacity-40"
              pathClassName="fill-m3-surface/50"
            />
            <motion.p
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ scale: spatialDefault }}
              className="relative mb-3 font-serif text-5xl leading-tight sm:text-6xl"
            >
              {status.word.word}
            </motion.p>
            {status.word.hint && <p className="relative mb-6 type-body-l italic opacity-90">{status.word.hint}</p>}
            <div className="relative mx-auto flex max-w-sm items-start gap-3 rounded-[20px] bg-m3-surface/55 p-4 text-left">
              <ShapeBadge shape={status.isUsed ? "circle" : "clover4"} tone={status.isUsed ? "success" : "secondary"} className="h-10 w-10 shrink-0">
                {status.isUsed ? <Check className="h-5 w-5" aria-hidden="true" /> : <PenLine className="h-5 w-5" aria-hidden="true" />}
              </ShapeBadge>
              <div>
                <p className="type-title-s">{status.isUsed ? "C'est écrit." : "À glisser dans un texte"}</p>
                <p className="type-body-m opacity-90">
                  {status.isUsed
                    ? "Vous avez employé ce mot aujourd'hui."
                    : "Écrivez une note qui contient ce mot, où vous voulez dans le texte."}
                </p>
              </div>
            </div>
          </motion.section>

          {status.streak > 0 && (
            <motion.p {...enterUp(0.1)} className="flex items-center justify-center gap-2 type-title-m text-m3-on-surface">
              <Flame className="h-5 w-5 text-m3-tertiary" aria-hidden="true" />
              {status.streak} jour{status.streak > 1 ? "s" : ""} d&apos;affilée avec le mot du jour.
            </motion.p>
          )}

          {!status.isUsed && (
            <motion.div {...enterUp(0.14)}>
              <Button size="lg" asChild className="w-full">
                <Link href="/notes/new">
                  <PenLine aria-hidden="true" />
                  Écrire maintenant
                </Link>
              </Button>
            </motion.div>
          )}

          <p className="text-center type-body-s text-m3-on-surface-variant">
            Le mot change chaque jour. Il compte dès qu&apos;il apparaît dans une note écrite aujourd&apos;hui, quelle que
            soit sa casse ou ses accents.
          </p>
        </div>
      )}
    </AnimatedPage>
  );
}
