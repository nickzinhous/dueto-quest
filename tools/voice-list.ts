/** Prints every text the site reads aloud, one JSON per line, for tools/lesson-voices.py. Run with: npx esbuild tools/voice-list.ts --bundle --platform=node | node */
import { LESSONS } from '../src/lessons/lessons';
import { DRILLS, SCENE_BANK } from '../src/data/scenes';
import { GRAMMAR } from '../src/data/grammar';
import { trainingAudio } from '../src/data/trainings';
import { EXPRESS } from '../src/data/express';
import { buildSeedCards } from '../src/data/flashcards';
import { clipKey, speechParts, soundsFemale } from '../src/utils/speech';
import { LangCode } from '../src/types';

/** Words that sound different when read alone, in phonetic script. */
const IPA: Record<string, string> = { live: 'lˈɪv', thirteen: 'θɜːtˈiːn', than: 'ðˈæn' };

const seen = new Set<string>();
const add = (text: string, lang: LangCode, spoken = text) => {
  const key = clipKey(text, lang);
  if (seen.has(key)) return;
  seen.add(key);
  const parts = speechParts(spoken);
  const people = [...new Set(parts.map((p) => p.who).filter(Boolean))];
  console.log(JSON.stringify({ key, lang, parts: parts.map((p) => ({ text: p.text, ...(IPA[p.text] ? { ipa: IPA[p.text] } : {}), who: people.indexOf(p.who), female: soundsFemale(p.who) })) }));
};
for (const l of LESSONS) if (l.kind === 'listening') add(l.text, l.lang);
for (const l of LESSONS) for (const q of l.questions) { if (q.dictationTarget) add(q.dictationTarget, q.lang); if (q.speakingTarget) add(q.speakingTarget, q.lang); }
for (const q of DRILLS) if (q.audioText) add(q.audioText, q.lang);
for (const lang of ['en-CA', 'pt-BR'] as LangCode[]) {
  trainingAudio(lang).forEach((t) => add(t, lang));
  // "to figure out (something)" and "a / b" are written that way on the card, but not said that way
  buildSeedCards(lang).forEach((c) => add(c.front, lang, c.front.replace(/\(.*?\)/g, '').replace(/\s*\/\s*/g, ', ').trim()));
}
for (const q of SCENE_BANK) for (const t of [q.audioText, q.dictationTarget, q.speakingTarget]) if (t) add(t, q.lang);
for (const g of GRAMMAR) for (const e of g.examples) add(e.text, g.lang);
for (const t of EXPRESS) { for (const [p] of t.phrases) add(p, t.lang, p.replace(/\s*\.\.\.\s*/g, ', ')); add(t.model, t.lang); }
