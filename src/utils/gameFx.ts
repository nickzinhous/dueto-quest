export type SfxKind = 'click' | 'correct' | 'wrong' | 'chest' | 'victory' | 'bossSlash' | 'bossCrit' | 'bossRoar';

let muted = typeof window !== 'undefined' && localStorage.getItem('dueto_sfx_muted') === '1';

export function isSfxMuted(): boolean {
  return muted;
}

export function toggleSfxMute(): boolean {
  muted = !muted;
  if (typeof window !== 'undefined') {
    localStorage.setItem('dueto_sfx_muted', muted ? '1' : '0');
  }
  return muted;
}

// Pure Web Audio API game synthesizer — crisp chimes with zero external asset files!
export function playSfx(kind: SfxKind): void {
  if (muted || typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const note = (freq: number, start: number, dur: number, type: OscillatorType = 'triangle', gainPeak = 0.08) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    };

    if (kind === 'click') {
      note(520, 0, 0.05, 'sine', 0.04);
    } else if (kind === 'correct') {
      note(523.25, 0, 0.12, 'triangle', 0.08);
      note(659.25, 0.08, 0.18, 'triangle', 0.09);
    } else if (kind === 'wrong') {
      note(240, 0, 0.14, 'sawtooth', 0.045);
      note(190, 0.1, 0.18, 'sawtooth', 0.04);
    } else if (kind === 'chest') {
      note(523.25, 0, 0.1, 'triangle', 0.08);
      note(659.25, 0.08, 0.1, 'triangle', 0.08);
      note(783.99, 0.16, 0.12, 'triangle', 0.09);
      note(1046.5, 0.25, 0.28, 'triangle', 0.1);
    } else if (kind === 'victory') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        note(f, i * 0.085, 0.25, 'triangle', 0.09)
      );
    } else if (kind === 'bossSlash') {
      // Crisp sword slash sweep + thud
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      note(140, 0.03, 0.11, 'triangle', 0.11);
    } else if (kind === 'bossCrit') {
      // Heavy critical hit: bass impact + bright metallic double chime
      note(115, 0, 0.18, 'sawtooth', 0.12);
      note(880, 0.04, 0.15, 'triangle', 0.09);
      note(1318.5, 0.1, 0.22, 'triangle', 0.1);
    } else if (kind === 'bossRoar') {
      // Deep monster counter-attack growl
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.34);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    }
  } catch {
    // ignore autoplay restriction
  }
}

export interface FxEvent {
  id: number;
  label: string;
  confetti?: boolean;
}

type FxListener = (evt: FxEvent) => void;
const listeners = new Set<FxListener>();

export function subscribeGameFx(fn: FxListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function triggerRewardFx(label: string, confetti = false, sfx: SfxKind = 'correct'): void {
  playSfx(sfx);
  const evt: FxEvent = { id: Date.now() + Math.random(), label, confetti };
  listeners.forEach((fn) => fn(evt));
}

// ===========================================================
// COZY STUDY RAIN AMBIENCE (Gentle Web Audio filtered pink noise)
// Zero external audio files — soft relaxing rain for 45m focus!
// ===========================================================
let rainCtx: AudioContext | null = null;
let rainGain: GainNode | null = null;
let rainActive = false;

export function isCozyRainOn(): boolean {
  return rainActive;
}

export function toggleCozyRain(): boolean {
  if (typeof window === 'undefined') return false;
  if (rainActive && rainCtx && rainGain) {
    try {
      rainGain.gain.exponentialRampToValueAtTime(0.0001, rainCtx.currentTime + 0.4);
      const oldCtx = rainCtx;
      window.setTimeout(() => oldCtx.close().catch(() => {}), 450);
    } catch {
      // ignore
    }
    rainCtx = null;
    rainGain = null;
    rainActive = false;
    return false;
  }

  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) return false;
  try {
    const ctx = new AudioCtx();
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Warm pink/brown-tinted rain texture
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.55;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + 0.8);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    rainCtx = ctx;
    rainGain = gain;
    rainActive = true;
    return true;
  } catch {
    return false;
  }
}
