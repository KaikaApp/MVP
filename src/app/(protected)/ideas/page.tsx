"use client";

/**
 * Idées d'écriture : les trois idées du jour (comme la page `/ideas` du
 * mobile), puis tout le catalogue rangé par thème. Chaque idée ouvre une
 * nouvelle note pré-remplie.
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, Lightbulb, PenLine } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { PageHeader, ShapeBadge, enterUp, spatialFast, type ShapeName } from "@/components/m3";
import {
  allWritingIdeas,
  pickWritingIdeasForDay,
  themeEmoji,
  themeLabel,
  type WritingIdea,
} from "@/lib/notes/ideas";

const SHAPES: ShapeName[] = ["cookie9", "flower", "clover4", "puffy", "cookie6"];
const TONES = ["primary", "secondary", "tertiary"] as const;

export default function IdeasPage() {
  // Le jour est lu après le montage : la sélection suit le jour local.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    setToday(new Date());
  }, []);

  const daily = useMemo(() => (today ? pickWritingIdeasForDay(today, 3) : []), [today]);
  const byTheme = useMemo(() => {
    const groups = new Map<string, WritingIdea[]>();
    for (const idea of allWritingIdeas()) {
      const list = groups.get(idea.theme) ?? [];
      list.push(idea);
      groups.set(idea.theme, list);
    }
    return Array.from(groups.entries()).sort((a, b) => themeLabel(a[0]).localeCompare(themeLabel(b[0]), "fr"));
  }, []);

  return (
    <AnimatedPage>
      <PageHeader
        backHref="/dashboard"
        backLabel="Retour à l'accueil"
        icon={<Lightbulb className="h-6 w-6" aria-hidden="true" />}
        shape="flower"
        tone="tertiary"
        title="Idées d'écriture"
        subtitle="Une piste pour commencer, quand la page reste blanche"
      />

      <section className="mb-10" aria-labelledby="ideas-today">
        <h2 id="ideas-today" className="mb-4 type-title-l text-m3-on-surface">
          Aujourd&apos;hui
        </h2>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {daily.map((idea, index) => (
            <motion.li key={idea.index} {...enterUp(0.08 + index * 0.05)}>
              <Link
                href={`/notes/new?idea=${idea.index}`}
                className="state-layer flex h-full flex-col gap-4 rounded-[28px] bg-m3-surface-container p-5 text-m3-on-surface transition-[border-radius] hover:rounded-[20px]"
              >
                <ShapeBadge shape={SHAPES[index % SHAPES.length]} tone={TONES[index % TONES.length]} className="h-11 w-11">
                  <span className="text-lg" aria-hidden="true">
                    {themeEmoji(idea.theme)}
                  </span>
                </ShapeBadge>
                <p className="flex-1 type-title-m">{idea.text}</p>
                <span className="inline-flex items-center gap-1.5 type-label-l text-m3-primary">
                  <PenLine className="h-4 w-4" aria-hidden="true" />
                  Écrire
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ideas-all">
        <h2 id="ideas-all" className="mb-4 type-title-l text-m3-on-surface">
          Toutes les idées
        </h2>
        <div className="space-y-8">
          {byTheme.map(([theme, ideas]) => (
            <div key={theme}>
              <h3 className="mb-2 flex items-center gap-2 px-1 type-title-s text-m3-on-surface-variant">
                <span aria-hidden="true">{themeEmoji(theme)}</span>
                {themeLabel(theme)}
              </h3>
              <ul className="flex flex-col gap-1">
                {ideas.map((idea) => (
                  <li key={idea.index} className="m3-segment">
                    <Link
                      href={`/notes/new?idea=${idea.index}`}
                      className="state-layer flex items-center gap-3 rounded-[inherit] bg-m3-surface-container-low p-4 text-m3-on-surface hover:bg-m3-surface-container"
                    >
                      <p className="flex-1 type-body-l">{idea.text}</p>
                      <motion.span className="flex text-m3-on-surface-variant" whileHover={{ x: 4 }} transition={spatialFast}>
                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                      </motion.span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </AnimatedPage>
  );
}
