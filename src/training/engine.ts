import { CefrLevel, LangCode, PlayerProfile } from '../types';
import { CORE_EN_CARDS, CORE_PT_CARDS, isLocal } from '../data/flashcardsCore';
import { RAW_EN_CA_CARDS, RawCard } from '../data/flashcardsEnCa';
import { EXTRA_EN_CA_CARDS } from '../data/flashcardsEnCaExtra';
import { RAW_PT_BR_CARDS } from '../data/flashcardsPtBr';
import { EXTRA_PT_BR_CARDS } from '../data/flashcardsPtBrExtra';
import { LISTENING_EPISODES } from '../data/listening';
import { assignRankedMatchmaking, getSkillRatings, getWeakestSkill, LEVEL_ORDER, SkillKey } from '../utils/rating';
import { CREATURE_IDS, CreatureId, GOSSIP, LIARS, LiarCase, REPLIES, SECRETS, VoiceItem } from './content';

export type RunMode = 'mix' | 'listening';
export interface Pair { term: string; meaning: string }
export interface Sentence { id: string; level: CefrLevel; text: string; translation: string }

export type Round =
  | { kind: 'liar'; id: string; level: CefrLevel; skill: SkillKey; item: LiarCase }
  | { kind: 'gossip'; id: string; level: CefrLevel; skill: SkillKey; item: VoiceItem; order: number[] }
  | { kind: 'reply'; id: string; level: CefrLevel; skill: SkillKey; item: VoiceItem; order: number[] }
  | { kind: 'echo'; id: string; level: CefrLevel; skill: SkillKey; item: Sentence; tiles: string[]; who: CreatureId }
  | { kind: 'gap'; id: string; level: CefrLevel; skill: SkillKey; item: Sentence; before: string; word: string; after: string }
  | { kind: 'pairs'; id: string; level: CefrLevel; skill: SkillKey; pairs: Pair[]; right: number[] }
  | { kind: 'bluff'; id: string; level: CefrLevel; skill: SkillKey; cards: (Pair & { shown: string })[] }
  | { kind: 'shout'; id: string; level: CefrLevel; skill: SkillKey; item: Sentence };

const SEEN_KEY = 'dueto_training_seen_';
const readSeen = (lang: LangCode): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(SEEN_KEY + lang) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
export const markSeen = (lang: LangCode, id: string) => {
  try {
    localStorage.setItem(SEEN_KEY + lang, JSON.stringify([...readSeen(lang).filter((x) => x !== id), id].slice(-600)));
  } catch {
    // storage blocked: repeats are possible, nothing else breaks
  }
};

export function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Never-seen items first, then the ones seen longest ago. Falls back to the nearest level that has content. */
function pickFresh<T extends { id: string; level: CefrLevel }>(pool: T[], level: CefrLevel, seen: string[], taken: Set<string>): T {
  const want = LEVEL_ORDER.indexOf(level);
  const free = pool.filter((x) => !taken.has(x.id));
  const dist = (x: T) => Math.abs(LEVEL_ORDER.indexOf(x.level) - want);
  const near = Math.min(...free.map(dist));
  const at = shuffle(free.filter((x) => dist(x) === near));
  at.sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id)); // -1 (unseen) sorts first
  taken.add(at[0].id);
  return at[0];
}

const cardsOf = (lang: LangCode): RawCard[] => (lang === 'en-CA' ? [...CORE_EN_CARDS, ...RAW_EN_CA_CARDS, ...EXTRA_EN_CA_CARDS] : [...CORE_PT_CARDS, ...RAW_PT_BR_CARDS, ...EXTRA_PT_BR_CARDS]);
const tidy = (s: string) => s.replace(/\s*\([^)]*\)/g, '').split(' / ')[0].trim();
const wordsOf = (s: string) => s.replace(/[—–]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).map((w) => w.replace(/^[^\p{L}\d$]+|[^\p{L}\d]+$/gu, ''));

const sentenceCache: Partial<Record<LangCode, Sentence[]>> = {};
/** Every short, natural sentence already in the app: card examples, dialogue lines and the voice messages. */
export function sentencesOf(lang: LangCode): Sentence[] {
  if (sentenceCache[lang]) return sentenceCache[lang]!;
  const out: Sentence[] = [];
  const add = (id: string, level: CefrLevel, text: string, translation: string) => {
    const n = wordsOf(text).length;
    if (n >= 4 && n <= 13 && !/[—/]/.test(text)) out.push({ id, level, text, translation });
  };
  cardsOf(lang).forEach((c) => add(`s-${c.id}`, c.level, c.example, c.exampleTranslation));
  LISTENING_EPISODES.filter((e) => e.lang === lang).forEach((e) => e.lines.forEach((l, i) => add(`s-${e.id}-${i}`, e.level, l.text, l.translation)));
  return (sentenceCache[lang] = out);
}

// Words the ear mixes up. They make better decoys than random ones.
const SOUNDALIKE: Record<string, string> = {
  there: 'their', their: 'there', want: 'went', went: 'want', live: 'leave', leave: 'live', this: 'these', these: 'this', then: 'than', than: 'then',
  three: 'tree', think: 'sink', thought: 'taught', walk: 'work', work: 'walk', where: 'were', were: 'where', hear: 'here', here: 'hear', right: 'write',
  can: 'can’t', 'can’t': 'can', our: 'hour', know: 'now', now: 'know', feel: 'fill', sleep: 'slip', ship: 'sheep', for: 'four', to: 'two', a: 'an',
  you: 'your', your: 'you', him: 'them', them: 'him', on: 'in', in: 'on', the: 'they', watch: 'wash', still: 'steal', bad: 'bed', eat: 'it',
  é: 'e', e: 'é', está: 'esta', mais: 'mas', mas: 'mais', nós: 'nos', pão: 'pau', avó: 'avô', tem: 'têm', um: 'uma', uma: 'um', meu: 'mel', no: 'num', na: 'nas',
  não: 'nem', bom: 'bem', bem: 'bom', você: 'vocês', de: 'dê', por: 'para', para: 'por', foi: 'fui', fui: 'foi', vou: 'vai', vai: 'vou', o: 'os', a_: 'as',
};

const LISTEN_KINDS: Round['kind'][] = ['gossip', 'echo', 'liar', 'gap', 'reply', 'gossip'];
const SKILL_OF: Record<Round['kind'], SkillKey> = {
  liar: 'listening', gossip: 'listening', reply: 'listening', echo: 'listening', gap: 'listening', pairs: 'vocab', bluff: 'vocab', shout: 'speaking',
};

export function planKinds(me: PlayerProfile, mode: RunMode, canSpeak: boolean): Round['kind'][] {
  if (mode === 'listening') return LISTEN_KINDS;
  const weak = getWeakestSkill(getSkillRatings(me));
  const extra: Round['kind'] = weak === 'listening' ? 'echo' : weak === 'speaking' && canSpeak ? 'shout' : weak === 'vocab' ? 'pairs' : 'liar';
  const rest = shuffle<Round['kind']>(['liar', 'pairs', 'reply', canSpeak ? 'shout' : 'echo', 'gap', extra]);
  const kinds: Round['kind'][] = ['gossip', ...rest, 'bluff'];
  // the same game twice in a row feels like a drill
  for (let i = 1; i < kinds.length - 1; i++) if (kinds[i] === kinds[i - 1]) [kinds[i], kinds[i + 1]] = [kinds[i + 1], kinds[i]];
  return kinds;
}

/** The rank decides. One step above the player's level shows up as often as in a ranked match. */
export function levelFor(me: PlayerProfile, skill: SkillKey): CefrLevel {
  const m = assignRankedMatchmaking(me, skill);
  return Math.random() < m.stretchRatio * 0.6 ? m.stretchLevel : m.primaryLevel;
}

export function buildRun(me: PlayerProfile, mode: RunMode, canSpeak: boolean): Round[] {
  const lang = me.targetLang;
  const seen = readSeen(lang);
  const taken = new Set<string>();
  const cards = cardsOf(lang).filter((c) => !isLocal(c) && tidy(c.front).length <= 34 && tidy(c.back).length <= 46);
  const sentences = sentencesOf(lang);
  const cardSet = (level: CefrLevel, n: number) => {
    const used = new Set<string>();
    const list: Pair[] = [];
    let guard = 0;
    while (list.length < n && guard++ < 60) {
      const c = pickFresh(cards, level, seen, taken);
      const p = { term: tidy(c.front), meaning: tidy(c.back) };
      if (used.has(p.term.toLowerCase()) || used.has(p.meaning.toLowerCase())) continue;
      used.add(p.term.toLowerCase()).add(p.meaning.toLowerCase());
      markSeen(lang, c.id);
      list.push(p);
    }
    return list;
  };

  return planKinds(me, mode, canSpeak).map((kind, i): Round => {
    const skill = SKILL_OF[kind];
    const level = levelFor(me, skill);
    const base = { id: `${kind}-${i}`, level, skill };
    if (kind === 'liar') {
      const item = pickFresh(LIARS[lang], level, seen, taken);
      return { ...base, kind, id: item.id, level: item.level, item };
    }
    if (kind === 'gossip' || kind === 'reply') {
      const item = pickFresh((kind === 'gossip' ? GOSSIP : REPLIES)[lang], level, seen, taken);
      return { ...base, kind, id: item.id, level: item.level, item, order: shuffle([0, 1, 2]) };
    }
    if (kind === 'pairs') {
      const pairs = cardSet(level, 5);
      return { ...base, kind, pairs, right: shuffle(pairs.map((_, n) => n)) };
    }
    if (kind === 'bluff') {
      const list = cardSet(level, 6);
      const truths = shuffle([true, true, true, false, false, false]);
      return { ...base, kind, cards: list.map((c, n) => ({ ...c, shown: truths[n] ? c.meaning : list[(n + 1) % list.length].meaning })) };
    }
    const item = pickFresh(sentences, level, seen, taken);
    if (kind === 'shout') return { ...base, kind, id: item.id, level: item.level, item };
    if (kind === 'gap') {
      const tokens = item.text.split(' ');
      const good = tokens.map((t, n) => ({ n, w: t.match(/[\p{L}’'-]+/u)?.[0] || '' })).filter(({ n, w }) => n > 0 && w.length >= 4 && w[0] === w[0].toLowerCase());
      const hit = shuffle(good)[0] || { n: tokens.length - 1, w: tokens[tokens.length - 1].match(/[\p{L}’'-]+/u)?.[0] || tokens[tokens.length - 1] };
      const token = tokens[hit.n];
      const at = token.indexOf(hit.w);
      return {
        ...base, kind, id: item.id, level: item.level, item, word: hit.w,
        before: [...tokens.slice(0, hit.n), token.slice(0, at)].join(' '),
        after: [token.slice(at + hit.w.length), ...tokens.slice(hit.n + 1)].join(' '),
      };
    }
    const words = wordsOf(item.text).map((w, n) => (n === 0 && w !== 'I' ? w[0].toLowerCase() + w.slice(1) : w));
    const have = new Set(words.map((w) => w.toLowerCase()));
    const near = words.map((w) => SOUNDALIKE[w.toLowerCase()]).filter((w) => w && !have.has(w.toLowerCase()));
    const filler = shuffle(sentences).slice(0, 12).flatMap((s) => wordsOf(s.text).slice(1)).filter((w) => !have.has(w.toLowerCase()) && w.length > 2 && w[0] === w[0].toLowerCase());
    const decoys = [...new Set([...shuffle(near), ...filler])].slice(0, words.length > 8 ? 2 : 3);
    return { ...base, kind: 'echo', id: item.id, level: item.level, item, tiles: shuffle([...words, ...decoys]), who: CREATURE_IDS[Math.floor(Math.random() * 8)] };
  });
}

/** The next unrevealed secret, always from the creature the player knows least about. */
export function nextSecret(me: PlayerProfile, lang: LangCode): { key: string; who: CreatureId; text: string } | null {
  const own = new Set(me.secrets || []);
  const open = shuffle(CREATURE_IDS)
    .map((who) => ({ who, n: [0, 1, 2].filter((i) => own.has(`${who}:${i}`)).length, next: [0, 1, 2].find((i) => !own.has(`${who}:${i}`)) }))
    .filter((x) => x.next !== undefined)
    .sort((a, b) => a.n - b.n)[0];
  return open ? { key: `${open.who}:${open.next}`, who: open.who, text: SECRETS[lang][open.who][open.next!] } : null;
}

export const clean = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\d]/gu, '');
/** Typing is about the ear, not about spelling: one slip is fine in a longer word. */
export function closeEnough(typed: string, word: string): boolean {
  const a = clean(typed).normalize('NFD').replace(/\p{M}/gu, '');
  const b = clean(word).normalize('NFD').replace(/\p{M}/gu, '');
  if (a === b) return true;
  if (b.length < 6 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++;
  const ra = a.slice(i), rb = b.slice(i);
  return ra.slice(1) === rb.slice(1) || ra.slice(1) === rb || ra === rb.slice(1) || (ra[0] === rb[1] && ra[1] === rb[0] && ra.slice(2) === rb.slice(2));
}
export const sentenceWords = (s: string) => wordsOf(s);
