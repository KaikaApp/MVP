"use client";

/**
 * Album de la semaine (weekly_album_page du mobile) : les écrits et les
 * photos des sept derniers jours, groupés par jour. Les photos viennent du
 * bucket privé `note-media`, affichées par URL signée.
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Images, PenLine } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { Button } from "@/components/m3/ui/button";
import { PageHeader, ShapeBadge, Skeleton, enterUp } from "@/components/m3";
import { useNotesStore } from "@/lib/stores/notes";
import { createClient } from "@/lib/supabase/client";
import { createSignedMediaUrls } from "@/lib/notes/media";
import { emotionInfo } from "@/lib/notes/model";
import { computeWeeklyAlbum, groupMomentsByDay } from "@/lib/home/weekly";

function dayLabel(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const s = new Date(y, m - 1, d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function AlbumPage() {
  const notes = useNotesStore((s) => s.notes);
  const loaded = useNotesStore((s) => s.loaded);
  const fetchAll = useNotesStore((s) => s.fetchAll);
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const album = useMemo(() => computeWeeklyAlbum(notes), [notes]);
  const days = useMemo(() => groupMomentsByDay(album.moments), [album.moments]);
  const pathsKey = album.moments.flatMap((m) => m.imagePaths).join("|");

  useEffect(() => {
    const paths = pathsKey ? pathsKey.split("|") : [];
    if (paths.length === 0) return;
    let cancelled = false;
    createSignedMediaUrls(createClient(), paths)
      .then((map) => {
        if (!cancelled) setUrls(map);
      })
      .catch(() => {
        /* photos indisponibles : les écrits restent */
      });
    return () => {
      cancelled = true;
    };
  }, [pathsKey]);

  return (
    <AnimatedPage>
      <PageHeader
        icon={<Images className="h-7 w-7" aria-hidden="true" />}
        shape="clover4"
        tone="secondary"
        title="Album de la semaine"
        subtitle={
          loaded && album.moments.length > 0
            ? `${album.moments.length} moment${album.moments.length > 1 ? "s" : ""}${album.photoCount ? ` · ${album.photoCount} photo${album.photoCount > 1 ? "s" : ""}` : ""}`
            : "Vos écrits et vos photos des sept derniers jours."
        }
      />

      {!loaded ? (
        <div className="space-y-4" role="status" aria-label="Ouverture de l'album">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-36 rounded-[28px]" />
          ))}
        </div>
      ) : days.length === 0 ? (
        <section className="rounded-[28px] bg-m3-surface-container-low p-8 text-center">
          <div className="mx-auto mb-4 w-fit">
            <ShapeBadge shape="clover4" tone="secondary" className="h-16 w-16">
              <Images className="h-7 w-7" aria-hidden="true" />
            </ShapeBadge>
          </div>
          <h2 className="mb-2 type-headline-s text-m3-on-surface">Album encore vide</h2>
          <p className="type-body-l text-m3-on-surface-variant">
            Vos écrits et vos photos de la semaine
            <br />
            apparaîtront ici.
          </p>
          <Button asChild className="mt-6">
            <Link href="/notes/new">
              <PenLine aria-hidden="true" />
              Écrire maintenant
            </Link>
          </Button>
        </section>
      ) : (
        <div className="mx-auto max-w-3xl space-y-8">
          {days.map((group, gi) => (
            <motion.section key={group.day} {...enterUp(0.05 + gi * 0.05)} aria-labelledby={`day-${group.day}`}>
              <h2 id={`day-${group.day}`} className="mb-3 type-title-m text-m3-on-surface-variant">
                {dayLabel(group.day)}
              </h2>
              <div className="space-y-3">
                {group.moments.map((m) => {
                  const mood = emotionInfo(m.mood);
                  return (
                    <Link
                      key={m.noteId}
                      href={`/notes/${m.noteId}`}
                      className="state-layer block overflow-hidden rounded-[28px] bg-m3-surface-container-low text-m3-on-surface transition-[border-radius] duration-300 hover:rounded-[36px]"
                    >
                      {m.imagePaths.length > 0 && (
                        <div className={m.imagePaths.length > 1 ? "grid grid-cols-2 gap-0.5" : ""}>
                          {m.imagePaths.slice(0, 4).map((p) =>
                            urls[p] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img key={p} src={urls[p]} alt="" loading="lazy" className="h-48 w-full object-cover" />
                            ) : (
                              <div key={p} className="h-48 w-full bg-m3-surface-container-high" aria-hidden="true" />
                            )
                          )}
                        </div>
                      )}
                      <div className="p-5">
                        <div className="mb-1 flex items-center gap-2">
                          {mood && (
                            <span aria-label={mood.label} className="text-lg">
                              {mood.emoji}
                            </span>
                          )}
                          <h3 className="truncate type-title-m">{m.title || "Sans titre"}</h3>
                        </div>
                        {m.excerpt && <p className="line-clamp-3 type-body-m text-m3-on-surface-variant">{m.excerpt}</p>}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </motion.section>
          ))}
        </div>
      )}
    </AnimatedPage>
  );
}
