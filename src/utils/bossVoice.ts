import lines from '../data/bossLines.json';
import { LangCode } from '../types';
import { isSfxMuted } from './gameFx';
import { stopSpeaking } from './speech';

type Kind = 'intro' | 'miss' | 'hit' | 'end';
type Lines = Record<'intro' | 'end', string> & Record<'miss' | 'hit', string[]>;
const LINES = lines as Record<string, Record<'en' | 'pt', Lines>>;

let playing: HTMLAudioElement | null = null;
let last = '';

export function stopBossVoice(): void {
  playing?.pause();
  playing = null;
}

/** Plays one line in the boss's own voice and returns its text. A line never comes twice in a row. */
export function bossSays(boss: string, target: LangCode, kind: Kind): string {
  const lang = target === 'en-CA' ? 'en' : 'pt';
  const set = LINES[boss]?.[lang];
  if (!set) return '';
  let file: string = kind;
  let text = '';
  if (kind === 'miss' || kind === 'hit') {
    const free = set[kind].map((_, i) => i).filter((i) => `${boss}${kind}${i}` !== last);
    const i = free[Math.floor(Math.random() * free.length)];
    last = `${boss}${kind}${i}`;
    file = `${kind}${i}`;
    text = set[kind][i];
  } else text = set[kind];
  stopBossVoice();
  if (!isSfxMuted()) {
    stopSpeaking();
    playing = new Audio(`/voices/${boss}/${lang}-${file}.mp3`);
    // the line stays on screen as text, so a device that blocks the sound loses nothing
    playing.play().catch((e) => { if (e?.name !== 'AbortError') console.info('[boss voice]', file, e?.name); });
  }
  return text;
}
