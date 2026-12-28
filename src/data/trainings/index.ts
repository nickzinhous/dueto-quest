import { CefrLevel, LangCode } from '../../types';
import { DRILLS } from '../scenes';
import { byLevel } from '../../utils/nextUp';
import { shuffle } from '../rankedEngine';
import * as EN from './en';
import * as PT from './pt';

/**
 * Short trainings, one kind of exercise at a time. One item per line:
 *
 *   ORDER    level | sentence | translation
 *   REWRITE  level | sentence | KEY WORD | second sentence with ___ | right;also right
 *   WORDS    level | sentence with ___ | BASE WORD | right;also right
 *   PAIRS    level | sentence with ___ | right | wrong | wrong | wrong | why
 *   CLOZE    level | title | text with {right/also right} gaps
 *   SOUNDS   level | word | similar word | how to tell them apart
 */
export type TrainingId = 'mix' | 'flash' | 'order' | 'rewrite' | 'words' | 'pairs' | 'cloze' | 'sounds';

export interface TrainingItem {
  id: string;
  level: CefrLevel;
  ask: 'order' | 'type' | 'pick' | 'gaps' | 'hear' | 'judge';
  /** The sentence, with ___ where something is missing. */
  text: string;
  /** What to express, what to rewrite, or the title of a text. */
  hint?: string;
  key?: string;
  options?: string[];
  /** Accepted answers, the best one first. For a text, one list per gap. */
  answers: string[];
  gaps?: string[][];
  why?: string;
}

export interface TrainingDef { id: TrainingId; count: number; minutes: number; pt: [string, string]; en: [string, string] }

export type TrainingKind = Exclude<TrainingId, 'mix'>;

/** The session the site puts together: a bit of everything, and more of what goes worst. */
export const MIX: TrainingDef = { id: 'mix', count: 12, minutes: 6, pt: ['Treino do dia', 'Doze questões misturadas, no seu nível.'], en: ['Today’s training', 'Twelve mixed questions, at your level.'] };

export const TRAININGS: (TrainingDef & { id: TrainingKind })[] = [
  { id: 'flash', count: 60, minutes: 1, pt: ['Relâmpago', 'Um minuto. A frase está certa ou errada?'], en: ['Lightning', 'One minute. Is the sentence right or wrong?'] },
  { id: 'order', count: 8, minutes: 3, pt: ['Monte a frase', 'Coloque as palavras na ordem certa.'], en: ['Build the sentence', 'Put the words in the right order.'] },
  { id: 'pairs', count: 10, minutes: 3, pt: ['Combinações', 'Quais palavras andam juntas: make ou do, miss ou lose.'], en: ['Word partners', 'Which words go together: tomar, pegar, dar, fazer.'] },
  { id: 'sounds', count: 10, minutes: 2, pt: ['Sons parecidos', 'Ouça e descubra: ship ou sheep?'], en: ['Similar sounds', 'Listen and decide: avô or avó?'] },
  { id: 'rewrite', count: 6, minutes: 5, pt: ['Diga de outro jeito', 'Mesma ideia, outra estrutura. Cai nas provas de B2 e C1.'], en: ['Say it another way', 'Same idea, another structure. The kind of task in B2 and C1 exams.'] },
  { id: 'words', count: 8, minutes: 4, pt: ['Formação de palavras', 'De "decide" para "decision".'], en: ['Word building', 'From "decidir" to "decisão".'] },
  { id: 'cloze', count: 1, minutes: 4, pt: ['Texto com lacunas', 'Complete um texto curto, sem opções.'], en: ['Fill the text', 'Complete a short text, with no options.'] },
];

const rows = (s: string) => s.trim().split('\n').map((l) => l.split(' | '));

function build(lang: LangCode): Record<TrainingKind, TrainingItem[]> {
  const bank = lang === 'en-CA' ? EN : PT;
  const L = (l: string) => l as CefrLevel;
  const id = (kind: string, n: number) => `tr-${lang.slice(0, 2)}-${kind}-${n}`;
  const pairs = rows(bank.PAIRS).map(([l, text, right, ...rest], n): TrainingItem => ({ id: id('pairs', n), level: L(l), ask: 'pick', text, options: [right, ...rest.slice(0, 3)], answers: [right], why: rest[3] }));
  return {
    order: rows(bank.ORDER).map(([l, text, hint], n) => ({ id: id('order', n), level: L(l), ask: 'order', text, hint, answers: [text] })),
    rewrite: rows(bank.REWRITE).map(([l, hint, key, text, a], n) => ({ id: id('rewrite', n), level: L(l), ask: 'type', hint, key, text, answers: a.split(';') })),
    words: rows(bank.WORDS).map(([l, text, key, a], n) => ({ id: id('words', n), level: L(l), ask: 'type', text, key, answers: a.split(';') })),
    pairs,
    cloze: rows(bank.CLOZE).map(([l, hint, text], n) => ({ id: id('cloze', n), level: L(l), ask: 'gaps', hint, text, answers: [], gaps: [...text.matchAll(/\{(.+?)\}/g)].map((m) => m[1].split('/')) })),
    sounds: rows(bank.SOUNDS).map(([l, a, b, why], n) => ({ id: id('sounds', n), level: L(l), ask: 'hear', text: '', options: [a, b], answers: [a], why })),
    // Sentences built on real mistakes, shown one at a time: half of them right, half wrong.
    flash: [
      ...DRILLS.filter((q) => q.lang === lang && q.skill === 'grammar').map((q): TrainingItem => ({ id: q.id, level: q.level, ask: 'judge', text: '', hint: q.prompt.replace(/\.[^.]*\?$/, ''), options: [q.options[q.answerIndex], ...q.options.filter((_, i) => i !== q.answerIndex)], answers: [q.options[q.answerIndex]], why: q.explanation })),
      ...pairs.map((p): TrainingItem => ({ ...p, id: `${p.id}-j`, ask: 'judge', options: p.options!.map((o) => p.text.replace('___', o)), answers: [p.text.replace('___', p.answers[0])] })),
    ],
  };
}

const cache = new Map<LangCode, Record<TrainingKind, TrainingItem[]>>();
export function trainingBank(lang: LangCode) {
  if (!cache.has(lang)) cache.set(lang, build(lang));
  return cache.get(lang)!;
}

const SEEN = 'dueto_trainings_seen';
const seenIds = (): string[] => { try { return JSON.parse(localStorage.getItem(SEEN) || '[]'); } catch { return []; } };
export function markSeen(ids: string[]) {
  try { localStorage.setItem(SEEN, JSON.stringify([...seenIds().filter((x) => !ids.includes(x)), ...ids].slice(-1500))); } catch { /* storage blocked: items may repeat */ }
}

/** Items never seen come first, close to the player's level, then the ones seen longest ago. */
export function pickItems(lang: LangCode, kind: TrainingKind, level: CefrLevel, count: number): TrainingItem[] {
  const seen = seenIds();
  const all = byLevel(shuffle(trainingBank(lang)[kind]), level);
  const fresh = all.filter((x) => !seen.includes(x.id));
  const old = all.filter((x) => seen.includes(x.id)).sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id));
  return shuffle([...fresh, ...old].slice(0, count)).map((x) => {
    if (x.ask === 'hear') return { ...x, answers: [x.options![Math.random() < 0.5 ? 0 : 1]] };
    if (x.ask === 'pick') return { ...x, options: shuffle(x.options!) };
    if (x.ask === 'judge') return { ...x, text: Math.random() < 0.5 ? x.answers[0] : x.options![1 + Math.floor(Math.random() * (x.options!.length - 1))] };
    return x;
  });
}

/** How the last answers of each kind went, newest last. Kept in this browser, only to choose what to practise. */
const FORM = 'dueto_trainings_form';
type Form = Partial<Record<TrainingKind, string>>;
export const trainingForm = (): Form => { try { return JSON.parse(localStorage.getItem(FORM) || '{}'); } catch { return {}; } };
export function noteForm(results: { kind: TrainingKind; ok: boolean }[]) {
  const form = trainingForm();
  for (const { kind, ok } of results) form[kind] = ((form[kind] || '') + (ok ? '1' : '0')).slice(-30);
  try { localStorage.setItem(FORM, JSON.stringify(form)); } catch { /* storage blocked: the mix stays even */ }
}
/** Right answers out of the last ones, or null while there are too few to say. */
export function hitRate(kind: TrainingKind, form = trainingForm()) {
  const f = form[kind] || '';
  return f.length < 6 ? null : [...f].filter((x) => x === '1').length / f.length;
}
export const seenCount = (lang: LangCode, kind: TrainingKind) => { const seen = new Set(seenIds()); return trainingBank(lang)[kind].filter((x) => seen.has(x.id)).length; };
export const kindOf = (id: string): TrainingKind => (id.startsWith('dr-') || id.endsWith('-j') ? 'flash' : (id.split('-')[2] as TrainingKind));

/** One of each kind, then the weakest kinds again, easy ones first. */
export function pickMix(lang: LangCode, level: (kind: TrainingKind) => CefrLevel, count = MIX.count): TrainingItem[] {
  const form = trainingForm();
  const kinds: TrainingKind[] = ['sounds', 'flash', 'pairs', 'order', 'words', 'rewrite'];
  const weakest = [...kinds].sort((a, b) => (hitRate(a, form) ?? 0.7) - (hitRate(b, form) ?? 0.7));
  const share = new Map(kinds.map((k) => [k, 1]));
  for (let i = kinds.length; i < count; i++) { const k = weakest[[0, 1, 0, 2, 3, 1][(i - kinds.length) % 6]]; share.set(k, share.get(k)! + 1); }
  // From recognising to producing: listening and choosing warm up, writing comes at the end.
  return kinds.flatMap((k) => pickItems(lang, k, level(k), share.get(k)!));
}

const plain = (s: string) => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:"“”]/g, '').replace(/\s+/g, ' ').trim();
const bare = (s: string) => plain(s).normalize('NFD').replace(/\p{M}/gu, '');
/** The gap alone or the whole sentence, with or without accents. */
export const accepts = (item: { answers: string[]; text: string }, said: string) =>
  item.answers.some((a) => bare(said) === bare(a) || bare(said) === bare(item.text.replace('___', a)));

/** Every sentence and word the trainings read aloud, for the recorded voices. */
export const trainingAudio = (lang: LangCode): string[] => {
  const b = trainingBank(lang);
  return [...b.sounds.flatMap((x) => x.options!), ...[...b.order, ...b.pairs, ...b.rewrite, ...b.words].map((x) => fullText(x))];
};
export const fullText = (x: TrainingItem) => {
  const t = x.text.replace('___', x.answers[0]);
  return t[0].toUpperCase() + t.slice(1);
};
