"use client";

/**
 * Briques de l'Atelier : bandeau Kaika+, cartes de papier, papiers par pack,
 * galerie de stickers. Même organisation que la page Atelier du mobile.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Check, ChevronRight, Crown, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { ShapeBadge, spatialFast } from "@/components/m3";
import {
  ATELIER_PACKS,
  editorStickerGroups,
  packIsPremium,
  paperById,
  type PaperTheme,
  type Sticker,
} from "@/lib/atelier/catalog";
import { useAtelierPaper } from "@/lib/atelier/use-atelier";
import { usePremium } from "@/lib/shared/use-premium";
import { KAIKA_PLUS_OFFERED } from "@/lib/shared/premium-status";

export function KaikaPlusBanner() {
  const { isPremium } = usePremium();
  // Pas d'offre tant que Kaika+ n'est pas en vente : tout est déjà ouvert.
  if (!KAIKA_PLUS_OFFERED) return null;
  return (
    <Link
      href="/kaika-plus"
      className="state-layer flex items-center gap-4 rounded-[28px] bg-m3-tertiary-container p-5 text-m3-on-tertiary-container transition-[border-radius] duration-300 hover:rounded-[36px]"
    >
      <ShapeBadge shape="cookie9" tone="tertiary" className="h-[52px] w-[52px] shrink-0">
        <Star className="h-6 w-6" aria-hidden="true" />
      </ShapeBadge>
      <span className="min-w-0 flex-1">
        <span className="block type-title-l">{isPremium ? "Vous êtes membre Kaika+" : "Kaika+"}</span>
        <span className="block type-body-m opacity-90">
          {isPremium ? "Tous les papiers, stickers et ambiances sont à vous." : "Accès à tous les contenus exclusifs"}
        </span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
    </Link>
  );
}

/** Carte de papier (aperçu, nom, verrou, sélection). */
export function PaperCard({
  paper,
  selected,
  locked,
  onSelect,
}: {
  paper: PaperTheme;
  selected: boolean;
  locked: boolean;
  onSelect?: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileTap={{ scale: 0.96 }}
      transition={spatialFast}
      aria-pressed={selected}
      aria-label={`${paper.label}${locked ? " (Kaika+)" : ""}`}
      className={cn(
        "state-layer w-[104px] shrink-0 rounded-[20px] p-1.5 text-left transition-colors",
        selected ? "bg-m3-primary-container text-m3-on-primary-container" : "bg-m3-surface-container text-m3-on-surface"
      )}
    >
      <span
        className={cn(
          "journal-shell relative block h-[72px] overflow-hidden rounded-[14px] border border-m3-outline-variant",
          paper.className
        )}
      >
        <span
          className="journal-editor-wrap absolute inset-0 flex flex-col justify-center gap-1.5 px-3"
          style={{ border: 0, borderRadius: 0 }}
        >
          {[70, 90, 55].map((w) => (
            <span key={w} className="block h-1 rounded-full bg-current opacity-25" style={{ width: `${w}%` }} />
          ))}
        </span>
        {locked && (
          <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-m3-tertiary-container text-m3-on-tertiary-container">
            <Crown className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
        {selected && (
          <span className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-m3-primary text-m3-on-primary">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
      </span>
      <span className="block truncate px-1 pb-0.5 pt-1.5 type-label-l">{paper.label}</span>
    </motion.button>
  );
}

/**
 * Papier de l'Atelier, un pack par bloc (comme le mobile). Le choix est
 * partagé avec le mobile et s'applique aux notes sans papier propre.
 */
export function AtelierPaperPicker() {
  const router = useRouter();
  const { paperId, isPremium, select } = useAtelierPaper();

  const choose = async (paper: PaperTheme) => {
    const result = await select(paper);
    if (result === "locked") {
      toast(`« ${paper.label} » sera disponible avec Kaika+.`, {
        action: { label: "Découvrir", onClick: () => router.push("/kaika-plus") },
      });
    } else if (result === false) {
      toast.error("Le papier n'a pas pu être enregistré.");
    }
  };

  return (
    <div className="space-y-5">
      {ATELIER_PACKS.map((pack) => (
        <div key={pack.id}>
          <div className="mb-1 flex items-center gap-2">
            <span aria-hidden="true">{pack.emoji}</span>
            <h3 className="type-title-m text-m3-on-surface">{pack.label}</h3>
            {KAIKA_PLUS_OFFERED && packIsPremium(pack) && <Star className="h-4 w-4 fill-current text-m3-tertiary" aria-label="Kaika+" />}
          </div>
          <p className="mb-2 type-body-s text-m3-on-surface-variant">{pack.description}</p>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-hide">
            {pack.paperIds.map((id) => {
              const paper = paperById(id);
              return (
                <PaperCard
                  key={id}
                  paper={paper}
                  selected={paperId === id}
                  locked={paper.isPremium && !isPremium}
                  onSelect={() => void choose(paper)}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Stickers, groupés comme dans l'éditeur ; un clic copie l'emoji. */
export function StickerGallery({ groups = editorStickerGroups() }: { groups?: ReturnType<typeof editorStickerGroups> }) {
  const { isPremium } = usePremium();
  const copy = async (s: Sticker) => {
    if (s.isPremium && !isPremium) {
      toast(`« ${s.label} » sera disponible avec Kaika+.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(s.emoji);
      toast.success(`${s.emoji} copié. Insérez-le aussi depuis l'éditeur (Réglages › Stickers).`);
    } catch {
      toast(`Insérez ${s.emoji} depuis l'éditeur (Réglages › Stickers).`);
    }
  };
  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <div key={g.id}>
          <p className="mb-2 type-label-l text-m3-on-surface-variant">{g.label}</p>
          <div className="flex flex-wrap gap-3">
            {g.stickers.map((s) => {
              const locked = s.isPremium && !isPremium;
              return (
                <button
                  key={s.emoji}
                  type="button"
                  onClick={() => void copy(s)}
                  title={s.label}
                  aria-label={`${s.label}${locked ? ", réservé à Kaika+" : ""}`}
                  className={cn(
                    "state-layer relative flex h-14 w-14 items-center justify-center rounded-[18px] bg-m3-surface-container text-2xl transition-[border-radius] duration-300 hover:rounded-[24px]",
                    locked && "opacity-50"
                  )}
                >
                  <span aria-hidden="true">{s.emoji}</span>
                  {locked && <Crown className="absolute -right-1 -top-1 h-4 w-4 text-m3-tertiary" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
