"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { kaidexPortraitUrl } from "@/lib/kaidex/catalog";
import type { KaidexAnimalDef } from "@/lib/kaidex/unlock";

/**
 * Portrait d'une créature (images du mobile). Repli sur l'emoji si le
 * portrait manque ou ne se charge pas. Une créature close s'affiche en
 * silhouette : on devine une forme, pas l'animal.
 */
export function KaidexPortrait({
  animal,
  locked = false,
  className,
  emojiClassName,
}: {
  animal: KaidexAnimalDef;
  locked?: boolean;
  className?: string;
  emojiClassName?: string;
}) {
  const url = kaidexPortraitUrl(animal.slug);
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <span
        className={cn(
          "flex items-center justify-center leading-none",
          locked && "opacity-25 grayscale blur-[1.5px]",
          emojiClassName ?? "text-5xl",
          className
        )}
        aria-hidden="true"
      >
        {locked ? "❔" : animal.emoji}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={locked ? "" : animal.name}
      aria-hidden={locked || undefined}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={cn(
        "select-none rounded-[inherit] object-cover",
        locked && "opacity-30 brightness-0 contrast-50 dark:invert",
        className
      )}
    />
  );
}
