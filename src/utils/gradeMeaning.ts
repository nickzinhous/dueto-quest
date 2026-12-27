import { Flashcard } from '../types';
import { acceptedFor } from '../data/flashcardsCore';

export type Verdict = 'right' | 'close' | 'wrong';

const FILLER = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'de', 'do', 'da', 'com', 'em', 'por', 'para', 'que', 'se', 'algo', 'alguem', 'the', 'an', 'to', 'of', 'on', 'with', 'be', 'it', 'is', 'someone', 'something', 'oneself']);

const flat = (s: string) =>
  s.toLowerCase().replace(/[’']/g, '').normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
const words = (s: string) => {
  const all = flat(s).split(' ').filter(Boolean);
  const main = all.filter((w) => !FILLER.has(w));
  return main.length ? main : all;
};

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

const sameWord = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 5 && distance(a, b) <= (Math.max(a.length, b.length) >= 9 ? 2 : 1));
/** Same word in another form: "economizar" and "economizando". */
const sameRoot = (a: string, b: string) => {
  const n = Math.max(4, Math.min(a.length, b.length) - 2);
  return a.length >= 4 && b.length >= 4 && a.slice(0, n) === b.slice(0, n);
};

const split = (s: string) => s.replace(/\(.*?\)/g, ' ').split(/[/;,]| ou | or /).map((x) => x.trim()).filter((x) => flat(x));

/** Checks what the player wrote. `produce` means they saw the meaning and wrote the word they are learning. */
export function gradeMeaning(card: Flashcard, guess: string, produce = false): Verdict {
  const mine = words(guess);
  if (!mine.length) return 'wrong';
  const targets = produce ? split(card.front) : [...split(card.back), ...acceptedFor(card.id)];
  // several answers in one go ("amigo, colega") are read one by one, but a list of guesses is not a free pass
  const tries = [mine, ...split(guess).slice(0, 2).map(words)];
  let best: Verdict = 'wrong';
  for (const t of targets) {
    const want = words(t);
    for (const got of tries) {
      const exact = want.filter((w) => got.some((g) => sameWord(g, w))).length;
      const loose = want.filter((w) => got.some((g) => sameWord(g, w) || sameRoot(g, w))).length;
      if (exact === want.length && got.length <= want.length + 2) return 'right';
      if (loose === want.length || (want.length > 1 && loose / want.length >= 0.5)) best = 'close';
    }
  }
  return best;
}
