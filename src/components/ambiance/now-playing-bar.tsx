"use client";

/**
 * Barre « en cours de lecture », montée une fois dans le layout protégé :
 * l'ambiance continue d'une page à l'autre et reste contrôlable partout
 * (volume, minuteur, arrêt), comme le mini-lecteur du mobile.
 */
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Timer, Volume2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { effectsDefault, spatialFast } from "@/components/m3";
import { findAmbiance, SLEEP_TIMER_CHOICES, sleepTimerLabel } from "@/lib/ambiance/catalog";
import { useAmbiancePlayer } from "@/lib/ambiance/player";
import { useAmbiancePrefs } from "@/lib/ambiance/prefs";

export function NowPlayingBar() {
  const currentId = useAmbiancePlayer((s) => s.currentId);
  const playing = useAmbiancePlayer((s) => s.playing);
  const fallback = useAmbiancePlayer((s) => s.fallback);
  const volume = useAmbiancePlayer((s) => s.volume);
  const sleepEndsAt = useAmbiancePlayer((s) => s.sleepEndsAt);
  const stop = useAmbiancePlayer((s) => s.stop);
  const setSleepTimer = useAmbiancePlayer((s) => s.setSleepTimer);
  const prefs = useAmbiancePrefs();
  const [panel, setPanel] = useState<"none" | "volume" | "timer">("none");
  const [now, setNow] = useState(() => Date.now());

  // Le volume enregistré (web ou mobile) devient celui du lecteur.
  const { loaded, volume: savedVolume } = prefs;
  useEffect(() => {
    if (loaded && !useAmbiancePlayer.getState().playing) useAmbiancePlayer.getState().setVolume(savedVolume);
  }, [loaded, savedVolume]);

  useEffect(() => {
    if (!sleepEndsAt) return;
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, [sleepEndsAt]);

  const track = findAmbiance(currentId);
  const visible = playing && !!track;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center px-4 lg:bottom-6">
      <AnimatePresence>
        {visible && track && (
          <motion.div
            role="region"
            aria-label="Ambiance en cours de lecture"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ y: spatialFast, scale: spatialFast, opacity: effectsDefault }}
            className="pointer-events-auto w-full max-w-md rounded-[28px] bg-m3-secondary-container text-m3-on-secondary-container elev-3"
          >
            <div className="flex items-center gap-3 py-2 pl-3 pr-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-m3-surface/60 text-xl" aria-hidden="true">
                {track.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate type-title-s">{track.name}</p>
                <p className="truncate type-label-s opacity-80">
                  {sleepEndsAt ? sleepTimerLabel(sleepEndsAt - now) : fallback ? "Son de repli (fichier indisponible)" : "En cours de lecture"}
                </p>
              </div>
              <BarButton label="Volume" active={panel === "volume"} onClick={() => setPanel(panel === "volume" ? "none" : "volume")}>
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </BarButton>
              <BarButton
                label="Minuteur d'arrêt"
                active={panel === "timer" || !!sleepEndsAt}
                onClick={() => {
                  setNow(Date.now());
                  setPanel(panel === "timer" ? "none" : "timer");
                }}
              >
                <Timer className="h-5 w-5" aria-hidden="true" />
              </BarButton>
              <BarButton label="Arrêter l'ambiance" onClick={() => void stop()}>
                <X className="h-5 w-5" aria-hidden="true" />
              </BarButton>
            </div>

            <AnimatePresence initial={false}>
              {panel !== "none" && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ height: spatialFast, opacity: effectsDefault }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 pt-1">
                    {panel === "volume" ? (
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.01}
                        value={volume}
                        onChange={(e) => prefs.setVolume(Number(e.target.value))}
                        className="m3-slider w-full"
                        aria-label="Volume de l'ambiance"
                      />
                    ) : (
                      <SleepTimerChips
                        active={sleepEndsAt}
                        onPick={(m) => {
                          setNow(Date.now());
                          setSleepTimer(m);
                        }}
                      />
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BarButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "state-layer flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors",
        active && "bg-m3-surface/60"
      )}
    >
      {children}
    </button>
  );
}

/** Puces du minuteur (15 / 30 / 60 min, ou désactivé). */
export function SleepTimerChips({ active, onPick }: { active: number | null; onPick: (minutes: number | null) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Minuteur d'arrêt">
      {SLEEP_TIMER_CHOICES.map((c) => (
        <button
          key={c.minutes}
          type="button"
          onClick={() => onPick(c.minutes)}
          className="state-layer h-8 rounded-full border border-current/30 px-3 type-label-l"
        >
          {c.label}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onPick(null)}
        disabled={!active}
        className="state-layer h-8 rounded-full px-3 type-label-l disabled:opacity-40"
      >
        Sans minuteur
      </button>
    </div>
  );
}
