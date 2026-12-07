import { cn } from "@/lib/utils";
import { RARITY_LABELS } from "@/lib/kaidex/catalog";
import type { KaidexRarity } from "@/lib/kaidex/unlock";
import { RARITY_TONES } from "./rarity-tones";

/** Pastille de rareté (rôles M3). */
export function RarityPill({ rarity, className }: { rarity: KaidexRarity; className?: string }) {
  const tone = RARITY_TONES[rarity];
  return (
    <span className={cn("inline-flex h-8 items-center rounded-full px-3.5 type-label-l", tone.container, tone.on, className)}>
      {RARITY_LABELS[rarity]}
    </span>
  );
}
