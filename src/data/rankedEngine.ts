import { CefrLevel, LangCode } from '../types';
import { SkillKey } from '../utils/rating';
import { LEVEL_TEST_BANK, LevelTestQuestion } from './levelTest';
import { SPRINT_QUESTIONS } from './challenges';
import { RawCard, RAW_EN_CA_CARDS } from './flashcardsEnCa';
import { EXTRA_EN_CA_CARDS } from './flashcardsEnCaExtra';
import { RAW_PT_BR_CARDS } from './flashcardsPtBr';
import { EXTRA_PT_BR_CARDS } from './flashcardsPtBrExtra';
import { CORE_EN_CARDS, CORE_PT_CARDS, isCore, isLocal } from './flashcardsCore';
import { SCENE_BANK } from './scenes';
import { GRAMMAR } from './grammar';
import { BUILTIN_STORIES } from './stories';
import { LISTENING_EPISODES } from './listening';

/**
 * Picks the questions of a ranked match.
 *
 * Every question is written by hand or taken from a hand-written text. Nothing is made by swapping names or cities in a
 * template, so the pool size shown to the player is the real number of different questions.
 */

const SKILLS: SkillKey[] = ['listening', 'speaking', 'reading', 'vocab', 'grammar'];
const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

const SEEN_KEY = 'dueto_ranked_seen_v2_';

/** Oldest first, so that a question seen long ago comes back before a recent one. */
function loadSeen(lang: LangCode): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(SEEN_KEY + lang) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function markChallengesSeen(lang: LangCode, ids: string[]) {
  try {
    const kept = loadSeen(lang).filter((id) => !ids.includes(id));
    localStorage.setItem(SEEN_KEY + lang, JSON.stringify([...kept, ...ids].slice(-2000)));
  } catch {
    // storage full or blocked: repeats become possible, nothing else changes
  }
}

export function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const inPlayersLanguage = (lang: LangCode, pt: string, en: string) => (lang === 'en-CA' ? pt : en);

function withOptions(right: string, wrong: string[]) {
  const options = shuffle([right, ...wrong]);
  return { options, answerIndex: options.indexOf(right) };
}

// ---------------------------------------------------------------- vocabulary cards

const cardsOf = (lang: LangCode): RawCard[] =>
  (lang === 'en-CA'
    ? [...CORE_EN_CARDS, ...RAW_EN_CA_CARDS, ...EXTRA_EN_CA_CARDS]
    : [...CORE_PT_CARDS, ...RAW_PT_BR_CARDS, ...EXTRA_PT_BR_CARDS]
  ).filter((c) => !isLocal(c) && c.example && c.exampleTranslation);

const firstMeaning = (c: RawCard) => c.back.replace(/\(.*?\)/g, '').split(' / ')[0].trim();
/** Verbs compete with verbs and phrases with phrases, so that the form never gives the answer away. */
const isVerb = (c: RawCard) => /^to /.test(c.front) || /(ar|er|ir|or)$/.test(firstMeaning(c).split(' ')[0]);

function rivals(card: RawCard, pool: RawCard[], read: (c: RawCard) => string): string[] {
  const right = read(card);
  const size = right.split(' ').length;
  const near = shuffle(pool)
    .filter((c) => c.id !== card.id && isVerb(c) === isVerb(card) && read(c) !== right)
    .sort((a, b) => Math.abs(read(a).split(' ').length - size) - Math.abs(read(b).split(' ').length - size));
  return [...new Set(near.map(read))].slice(0, 3);
}

/** How far apart the options are in length, in words. */
const spread = (options: string[]) => { const n = options.map((o) => o.split(' ').length); return Math.max(...n) - Math.min(...n); };

function cardQuestions(lang: LangCode, level: CefrLevel, skill: SkillKey): LevelTestQuestion[] {
  const pool = cardsOf(lang).filter((c) => c.level === level);
  return pool.flatMap((card): LevelTestQuestion[] => {
    const base = { lang, level, skill, explanation: `“${card.example}” → ${card.exampleTranslation}` };
    if (skill === 'vocab') {
      if (card.front.includes('/')) return [];
      // everyday cards only compete with everyday cards; older ones stay out unless their rivals are of the same kind
      const wrong = rivals(card, isCore(card.id) ? pool.filter((c) => isCore(c.id)) : pool.filter((c) => !isCore(c.id)), firstMeaning);
      if (wrong.length < 3 || (!isCore(card.id) && spread([firstMeaning(card), ...wrong]) > 2)) return [];
      const term = card.front.replace(/\(.*?\)/g, '').trim();
      return [{ ...base, id: `cv-${card.id}`, prompt: `“${card.example}” ${inPlayersLanguage(lang, `Aqui, o que significa “${term}”?`, `Here, what does “${term}” mean?`)}`, ...withOptions(firstMeaning(card), wrong) }];
    }
    if (!isCore(card.id)) return []; // older example sentences run long and name the players
    if (skill === 'speaking') {
      return [{ ...base, id: `cs-${card.id}`, prompt: inPlayersLanguage(lang, 'Diga a frase em voz alta:', 'Say the sentence out loud:'), speakingTarget: card.example, speakingTranslation: card.exampleTranslation, options: [], answerIndex: 0 }];
    }
    if (skill === 'listening') {
      return [{ ...base, id: `cd-${card.id}`, prompt: inPlayersLanguage(lang, 'Ouça e escreva a frase:', 'Listen and write the sentence:'), audioText: card.example, dictationTarget: card.example, dictationHint: card.exampleTranslation, options: [], answerIndex: 0 }];
    }
    return [];
  });
}

// ---------------------------------------------------------------- texts already on the site

function textQuestions(lang: LangCode, level: CefrLevel, skill: SkillKey): LevelTestQuestion[] {
  if (skill === 'reading') {
    return BUILTIN_STORIES.filter((s) => s.lang === lang && s.level === level).flatMap((s) =>
      s.quiz.map((q, n) => ({
        id: `st-${s.id}-${n}`, lang, level, skill, passage: s.paragraphs.map((p) => p.text).join('\n\n'),
        prompt: q.question, options: q.options, answerIndex: q.answerIndex, explanation: q.explanation,
      }))
    );
  }
  if (skill === 'listening') {
    return LISTENING_EPISODES.filter((e) => e.lang === lang && e.level === level).flatMap((e) =>
      e.quiz.map((q, n) => ({
        id: `ep-${e.id}-${n}`, lang, level, skill, audioText: e.lines.map((l) => l.text).join(' '),
        prompt: q.question, options: q.options, answerIndex: q.answerIndex, explanation: q.explanation,
      }))
    );
  }
  return [];
}

const examQuestions = (lang: LangCode, level: CefrLevel, skill: SkillKey): LevelTestQuestion[] => [
  ...LEVEL_TEST_BANK.filter((q) => q.lang === lang && q.level === level && q.skill === skill),
  ...(skill === 'grammar'
    ? SPRINT_QUESTIONS[lang]
        .filter((q) => q.level === level)
        .map((q) => ({ id: `sp-${q.id}`, lang, level, skill, prompt: q.prompt, options: q.options, answerIndex: q.answerIndex, explanation: q.note }))
    : []),
];

/** [questions, how often this source should come up compared with the others] */
const sourcesFor = (lang: LangCode, level: CefrLevel, skill: SkillKey): [LevelTestQuestion[], number][] => [
  [SCENE_BANK.filter((q) => q.lang === lang && q.level === level && q.skill === skill), 6],
  [examQuestions(lang, level, skill), 2],
  [textQuestions(lang, level, skill), 1],
  [cardQuestions(lang, level, skill), 2],
];

let stats: { totalChallenges: number; enCaCount: number; ptBrCount: number } | null = null;

let byId: Map<string, LevelTestQuestion> | null = null;
/** Finds a question again, for the review of past mistakes. */
export function questionById(id: string): LevelTestQuestion | undefined {
  byId ??= new Map([...(['en-CA', 'pt-BR'] as LangCode[]).flatMap((lang) =>
    LEVELS.flatMap((l) => SKILLS.flatMap((s) => sourcesFor(lang, l, s).flatMap(([list]) => list)))), ...GRAMMAR.flatMap((g) => g.questions)].map((q) => [q.id, q]));
  return byId.get(id);
}

export function getRankedPoolStats() {
  if (!stats) {
    const count = (lang: LangCode) =>
      LEVELS.reduce((sum, l) => sum + SKILLS.reduce((n, s) => n + sourcesFor(lang, l, s).reduce((k, [list]) => k + list.length, 0), 0), 0);
    const enCaCount = count('en-CA');
    const ptBrCount = count('pt-BR');
    stats = { totalChallenges: enCaCount + ptBrCount, enCaCount, ptBrCount };
  }
  return stats;
}

// ---------------------------------------------------------------- building a match

interface Slot { level: CefrLevel; skill: SkillKey; dictation?: boolean }

const spokenOrRead = (q: LevelTestQuestion) => q.speakingTarget || q.audioText || q.passage || q.prompt;
/** Questions of one scene share a text, so a match takes only one of them. */
const familyOf = (q: LevelTestQuestion) => (q.id.startsWith('sc-') ? q.id.replace(/-\d+$/, '') : spokenOrRead(q));

function draw(lang: LangCode, slots: Slot[]): LevelTestQuestion[] {
  const seen = loadSeen(lang);
  const age = new Map(seen.map((id, i) => [id, i]));
  const used = new Set<string>();
  const match: LevelTestQuestion[] = [];

  for (const slot of slots) {
    const options = (level: CefrLevel, sameText: boolean, anyKind: boolean) =>
      sourcesFor(lang, level, slot.skill)
        .map(([list, weight]) => ({
          weight,
          list: list.filter((q) =>
            (sameText ? !match.some((m) => m.id === q.id) : !used.has(familyOf(q))) &&
            (anyKind || slot.dictation === undefined || Boolean(q.dictationTarget) === slot.dictation)),
        }))
        .filter((s) => s.list.length);
    // a long match in one skill can run out of texts: then two questions may share one, and only then the level next door helps
    const near = LEVELS[LEVELS.indexOf(slot.level) + (slot.level === 'A1' ? 1 : -1)];
    const open = [options(slot.level, false, false), options(slot.level, false, true), options(slot.level, true, true), options(near, false, true)].find((o) => o.length);
    if (!open) continue;
    const fresh = open.map((s) => ({ ...s, list: s.list.filter((q) => !age.has(q.id)) })).filter((s) => s.list.length);

    let chosen: LevelTestQuestion;
    if (fresh.length) {
      let roll = Math.random() * fresh.reduce((n, s) => n + s.weight, 0);
      const source = fresh.find((s) => (roll -= s.weight) < 0) || fresh[0];
      chosen = source.list[Math.floor(Math.random() * source.list.length)];
    } else {
      const all = open.flatMap((s) => s.list).sort((a, b) => age.get(a.id)! - age.get(b.id)!);
      chosen = all[Math.floor(Math.random() * Math.min(5, all.length))];
    }
    used.add(familyOf(chosen));
    match.push(chosen);
  }
  markChallengesSeen(lang, match.map((q) => q.id));
  return match;
}

function slotsFor(levels: CefrLevel[], filter: SkillKey | 'overall'): Slot[] {
  let listening = 0;
  const order = shuffle(SKILLS);
  return levels.map((level, i) => {
    const skill = filter === 'overall' ? order[i % order.length] : filter;
    // understanding first, then a dictation, and so on
    return skill === 'listening' ? { level, skill, dictation: listening++ % 2 === 1 } : { level, skill };
  });
}

/** A match at one level: 6 questions in a normal match, 10 in a promotion exam. */
export function generateRankedMatch(
  lang: LangCode,
  targetLevel: CefrLevel,
  skillFilter: SkillKey | 'overall' = 'overall',
  count = 6
): LevelTestQuestion[] {
  return shuffle(draw(lang, slotsFor(Array<CefrLevel>(count).fill(targetLevel), skillFilter)));
}

/** A normal match with a few questions from the next level. The matchmaker decides how many. */
export function generateMatchmadeSession(
  lang: LangCode,
  primaryLevel: CefrLevel,
  stretchLevel: CefrLevel,
  stretchRatio: number,
  skillFilter: SkillKey | 'overall' = 'overall',
  count = 6
): LevelTestQuestion[] {
  const stretch =
    stretchLevel !== primaryLevel && stretchRatio > 0 ? Math.max(1, Math.min(count - 1, Math.round(count * stretchRatio))) : 0;
  const levels = shuffle(Array.from({ length: count }, (_, i) => (i < stretch ? stretchLevel : primaryLevel)));
  return shuffle(draw(lang, slotsFor(levels, skillFilter)));
}
