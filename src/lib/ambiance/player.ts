"use client";

/**
 * Lecteur d'ambiance unique pour tout le web (comme
 * `ambiance_player_provider.dart` côté mobile) : une seule piste à la fois,
 * en boucle, qui continue quand on change de page.
 *
 *   - fondus à l'entrée, à la sortie et au changement de piste (courbe du
 *     mobile, `fadeCurve`) ;
 *   - volume réglable (préférence `ambiance_volume`, écrite par l'appelant) ;
 *   - minuteur d'arrêt 15 / 30 / 60 min, terminé par un long fondu ;
 *   - repli : si le fichier ne se charge pas (format, réseau), un bruit doux
 *     synthétisé (`lib/journal/ambience.ts`) prend le relais.
 *
 * Le contrôle Kaika+ appartient aux écrans (le lecteur joue ce qu'on lui
 * donne) : voir `canPlayAmbiance`.
 */
import { create } from "zustand";
import {
  DEFAULT_AMBIANCE_VOLUME,
  FADE_IN_MS,
  FADE_OUT_MS,
  FADE_STEP_MS,
  SLEEP_FADE_MS,
  SWITCH_FADE_MS,
  fadeCurve,
  findAmbiance,
  syntheticPresetFor,
} from "./catalog";
import { createAmbienceEngine, stopAmbienceEngine, type AmbienceEngine } from "@/lib/journal/ambience";

export type AmbiancePlayResult = "playing" | "blocked" | "fallback" | "unknown";

interface AmbiancePlayerState {
  currentId: string | null;
  playing: boolean;
  /** Le fichier n'a pas pu être lu : bruit synthétique de repli. */
  fallback: boolean;
  volume: number;
  /** Échéance du minuteur (ms epoch), ou null. */
  sleepEndsAt: number | null;
  /** Qui a lancé la lecture (l'éditeur n'arrête que ce qu'il a lancé). */
  origin: string | null;

  /**
   * `synthetic` joue directement le bruit de repli (ancienne ambiance d'une
   * note dont la piste est réservée à Kaika+).
   */
  play: (id: string, opts?: { origin?: string; volume?: number; synthetic?: boolean }) => Promise<AmbiancePlayResult>;
  stop: (fadeMs?: number) => Promise<void>;
  toggle: (id: string, opts?: { origin?: string }) => Promise<AmbiancePlayResult | "stopped">;
  setVolume: (volume: number) => void;
  setSleepTimer: (minutes: number | null) => void;
}

/* -------------------------- état hors React -------------------------- */

let audio: HTMLAudioElement | null = null;
let synth: AmbienceEngine | null = null;
let fadeTimer: ReturnType<typeof setInterval> | null = null;
let sleepTimer: ReturnType<typeof setTimeout> | null = null;
/** Jeton de lecture : une demande plus récente annule les fondus en cours. */
let generation = 0;

function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

function readLevel(): number {
  if (audio) return audio.volume;
  if (synth) return synth.gain.gain.value;
  return 0;
}

function writeLevel(v: number) {
  const level = clamp(v);
  if (audio) audio.volume = level;
  if (synth) synth.gain.gain.value = level;
}

function clearFade() {
  if (fadeTimer) clearInterval(fadeTimer);
  fadeTimer = null;
}

/** Fondu du niveau courant vers `to` ; résolu à la fin (ou à l'annulation). */
function fadeTo(to: number, durationMs: number): Promise<void> {
  clearFade();
  const from = readLevel();
  if (durationMs <= 0 || from === to) {
    writeLevel(to);
    return Promise.resolve();
  }
  const started = Date.now();
  return new Promise((resolve) => {
    fadeTimer = setInterval(() => {
      const t = (Date.now() - started) / durationMs;
      writeLevel(fadeCurve(from, to, t));
      if (t >= 1) {
        clearFade();
        resolve();
      }
    }, FADE_STEP_MS);
  });
}

async function releaseOutputs() {
  clearFade();
  if (audio) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio = null;
  }
  if (synth) {
    const s = synth;
    synth = null;
    await stopAmbienceEngine(s);
  }
}

function clearSleep() {
  if (sleepTimer) clearTimeout(sleepTimer);
  sleepTimer = null;
}

/* ------------------------------- store ------------------------------- */

export const useAmbiancePlayer = create<AmbiancePlayerState>((set, get) => ({
  currentId: null,
  playing: false,
  fallback: false,
  volume: DEFAULT_AMBIANCE_VOLUME,
  sleepEndsAt: null,
  origin: null,

  play: async (id, opts = {}) => {
    const track = findAmbiance(id);
    if (!track) return "unknown";
    if (typeof opts.volume === "number") set({ volume: clamp(opts.volume) });
    const state = get();
    if (state.playing && state.currentId === id && (!opts.synthetic || state.fallback)) {
      if (opts.origin) set({ origin: opts.origin });
      return state.fallback ? "fallback" : "playing";
    }

    const my = ++generation;
    if (audio || synth) {
      await fadeTo(0, SWITCH_FADE_MS);
      if (my !== generation) return "playing";
      await releaseOutputs();
    }

    const target = get().volume;
    const startSynthetic = async (): Promise<AmbiancePlayResult> => {
      try {
        synth = createAmbienceEngine({ enabled: true, preset: syntheticPresetFor(id), volume: 0 });
        set({ currentId: id, fallback: true, playing: true, origin: opts.origin ?? null });
        await fadeTo(target, FADE_IN_MS);
        return "fallback";
      } catch {
        synth = null;
        set({ playing: false });
        return "blocked";
      }
    };
    if (opts.synthetic) return startSynthetic();

    const el = new Audio(track.src);
    el.loop = true;
    el.preload = "auto";
    el.volume = 0;
    audio = el;
    set({ currentId: id, playing: true, fallback: false, origin: opts.origin ?? null });

    try {
      await el.play();
      if (my !== generation) return "playing";
      await fadeTo(target, FADE_IN_MS);
      return "playing";
    } catch (e) {
      if (my !== generation) return "playing";
      audio = null;
      const name = e instanceof DOMException ? e.name : "";
      if (name === "NotAllowedError") {
        // Lecture automatique refusée par le navigateur (pas de geste) : on
        // n'insiste pas, la personne relancera d'un clic.
        set({ playing: false, currentId: id });
        return "blocked";
      }
      // Fichier illisible : bruit synthétique proche, même volume.
      return startSynthetic();
    }
  },

  stop: async (fadeMs = FADE_OUT_MS) => {
    const my = ++generation;
    clearSleep();
    set({ sleepEndsAt: null });
    if (audio || synth) await fadeTo(0, fadeMs);
    if (my !== generation) return;
    await releaseOutputs();
    set({ playing: false, fallback: false, origin: null });
  },

  toggle: async (id, opts) => {
    const s = get();
    if (s.playing && s.currentId === id) {
      await get().stop();
      return "stopped";
    }
    return get().play(id, opts);
  },

  setVolume: (volume) => {
    const v = clamp(volume);
    set({ volume: v });
    // Un fondu en cours viserait l'ancien volume : on l'arrête net.
    clearFade();
    if (get().playing) writeLevel(v);
  },

  setSleepTimer: (minutes) => {
    clearSleep();
    if (!minutes || minutes <= 0) {
      set({ sleepEndsAt: null });
      return;
    }
    const ms = minutes * 60_000;
    set({ sleepEndsAt: Date.now() + ms });
    sleepTimer = setTimeout(() => {
      sleepTimer = null;
      void get().stop(SLEEP_FADE_MS);
    }, ms);
  },
}));

/** Une piste Kaika+ ne se lance pas sans abonnement (même règle que le mobile). */
export function canPlayAmbiance(id: string, isPremium: boolean): boolean {
  const track = findAmbiance(id);
  return !!track && (!track.isPremium || isPremium);
}
