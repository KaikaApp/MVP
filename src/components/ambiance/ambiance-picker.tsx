"use client";

/**
 * Sélecteur d'ambiances de l'Atelier (groupes gratuits / Kaika+), avec le
 * volume, le minuteur et la lecture automatique dans l'éditeur.
 */
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Crown, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { spatialFast } from "@/components/m3";
import { FREE_AMBIANCES, PREMIUM_AMBIANCES, type SoundAmbiance } from "@/lib/ambiance/catalog";
import { canPlayAmbiance, useAmbiancePlayer } from "@/lib/ambiance/player";
import { useAmbiancePrefs } from "@/lib/ambiance/prefs";
import { usePremium } from "@/lib/shared/use-premium";
import { KAIKA_PLUS_OFFERED } from "@/lib/shared/premium-status";
import { SleepTimerChips } from "./now-playing-bar";

export function AmbiancePicker() {
  const router = useRouter();
  const { isPremium } = usePremium();
  const prefs = useAmbiancePrefs();
  const currentId = useAmbiancePlayer((s) => s.currentId);
  const playing = useAmbiancePlayer((s) => s.playing);
  const volume = useAmbiancePlayer((s) => s.volume);
  const sleepEndsAt = useAmbiancePlayer((s) => s.sleepEndsAt);
  const toggle = useAmbiancePlayer((s) => s.toggle);
  const setSleepTimer = useAmbiancePlayer((s) => s.setSleepTimer);

  const pick = async (a: SoundAmbiance) => {
    if (!canPlayAmbiance(a.id, isPremium)) {
      toast(`« ${a.name} » est disponible avec Kaika+.`, {
        action: { label: "Découvrir", onClick: () => router.push("/kaika-plus") },
      });
      return;
    }
    void prefs.setSelected(a.id);
    const result = await toggle(a.id, { origin: "atelier" });
    if (result === "blocked") toast.error("Le navigateur a bloqué la lecture. Réessayez.");
    if (result === "fallback") toast("Fichier indisponible : un son de repli le remplace.");
  };

  const card = (a: SoundAmbiance) => {
    const active = playing && currentId === a.id;
    const locked = a.isPremium && !isPremium;
    return (
      <motion.button
        key={a.id}
        type="button"
        onClick={() => void pick(a)}
        whileTap={{ scale: 0.97 }}
        transition={spatialFast}
        aria-pressed={active}
        aria-label={`${a.name}${locked ? " (Kaika+)" : ""}`}
        className={cn(
          "state-layer flex items-center gap-3 rounded-[20px] p-3 text-left transition-colors",
          active
            ? "bg-m3-primary-container text-m3-on-primary-container"
            : prefs.selectedId === a.id
              ? "bg-m3-secondary-container text-m3-on-secondary-container"
              : "bg-m3-surface-container text-m3-on-surface"
        )}
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-m3-surface/60 text-2xl" aria-hidden="true">
          {a.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate type-title-s">{a.name}</span>
          <span className="block truncate type-body-s opacity-80">{a.description}</span>
        </span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-m3-surface/60" aria-hidden="true">
          {locked ? <Crown className="h-4 w-4" /> : active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </span>
      </motion.button>
    );
  };

  return (
    <div className="space-y-5">
      {KAIKA_PLUS_OFFERED ? (
        <>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{FREE_AMBIANCES.map(card)}</div>
          <div>
            <p className="mb-2 flex items-center gap-2 type-title-s text-m3-on-surface">
              <Crown className="h-4 w-4 text-m3-tertiary" aria-hidden="true" />
              Kaika+
              {!isPremium && <span className="type-body-s text-m3-on-surface-variant">· cinq ambiances de plus</span>}
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{PREMIUM_AMBIANCES.map(card)}</div>
          </div>
        </>
      ) : (
        // Kaika+ pas encore en vente : toutes les ambiances, sans groupe à part.
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{[...FREE_AMBIANCES, ...PREMIUM_AMBIANCES].map(card)}</div>
      )}

      <div className="grid gap-3 rounded-[24px] bg-m3-surface-container-low p-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 type-label-l text-m3-on-surface">Volume</p>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => prefs.setVolume(Number(e.target.value))}
            className="m3-slider w-full"
            aria-label="Volume des ambiances"
          />
        </div>
        <div className="text-m3-on-surface">
          <p className="mb-2 type-label-l">Minuteur d&apos;arrêt</p>
          {playing ? (
            <SleepTimerChips active={sleepEndsAt} onPick={setSleepTimer} />
          ) : (
            <p className="type-body-s text-m3-on-surface-variant">Lancez une ambiance pour programmer son arrêt.</p>
          )}
        </div>
        <label className="flex items-center justify-between gap-4 sm:col-span-2">
          <span>
            <span className="block type-title-s text-m3-on-surface">Lancer dans l&apos;éditeur</span>
            <span className="block type-body-s text-m3-on-surface-variant">
              L&apos;ambiance choisie démarre quand vous ouvrez une note.
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={prefs.autoplay}
            onChange={(e) => void prefs.setAutoplay(e.target.checked)}
            className="h-6 w-11 shrink-0 cursor-pointer accent-m3-primary"
          />
        </label>
      </div>
    </div>
  );
}
