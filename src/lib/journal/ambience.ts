/**
 * Bruit doux synthétisé (WebAudio). Ce n'est plus l'ambiance principale :
 * les pistes réelles (public/sounds/) passent par `lib/ambiance/player.ts`,
 * qui se replie ici si un fichier ne se charge pas, ou pour l'ambiance
 * ancienne d'une note quand la piste correspondante est réservée à Kaika+.
 */
export type AmbiencePreset = "pluie" | "ocean" | "vent";

export type AmbienceSettings = {
  enabled: boolean;
  preset: AmbiencePreset;
  volume: number; // 0..1
};

export type AmbienceEngine = {
  audioCtx: AudioContext;
  source: AudioBufferSourceNode;
  filter: BiquadFilterNode;
  gain: GainNode;
  lfo?: OscillatorNode;
  lfoGain?: GainNode;
};

function createNoiseBuffer(ctx: AudioContext, durationSeconds = 2): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSeconds);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  // Bruit “rose-ish” simple (filtre 1-pole) : plus doux que blanc
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = 0.98 * last + 0.02 * white;
    data[i] = last;
  }
  return buffer;
}

export function createAmbienceEngine(settings: AmbienceSettings): AmbienceEngine {
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();

  const source = audioCtx.createBufferSource();
  source.buffer = createNoiseBuffer(audioCtx);
  source.loop = true;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 800;
  filter.Q.value = 0.7;

  const gain = audioCtx.createGain();
  gain.gain.value = Math.max(0, Math.min(1, settings.volume ?? 0.2));

  // Presets
  if (settings.preset === "pluie") {
    filter.frequency.value = 1200;
    filter.Q.value = 0.5;
  } else if (settings.preset === "ocean") {
    filter.frequency.value = 450;
    filter.Q.value = 0.8;
    // LFO très lent pour un mouvement “vague”
    const lfo = audioCtx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.08;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    source.start();
    return { audioCtx, source, filter, gain, lfo, lfoGain };
  } else if (settings.preset === "vent") {
    filter.type = "bandpass";
    filter.frequency.value = 600;
    filter.Q.value = 0.6;
    const lfo = audioCtx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.12;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    source.start();
    return { audioCtx, source, filter, gain, lfo, lfoGain };
  }

  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  source.start();

  return { audioCtx, source, filter, gain };
}

export async function stopAmbienceEngine(engine: AmbienceEngine | null) {
  if (!engine) return;
  try {
    engine.source.stop();
  } catch {
    // ignore
  }
  try {
    engine.lfo?.stop();
  } catch {
    // ignore
  }
  try {
    await engine.audioCtx.close();
  } catch {
    // ignore
  }
}


