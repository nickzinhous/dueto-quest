import { CefrLevel, LangCode } from '../../types';
import { LevelTestQuestion } from '../levelTest';
import { EN_SCENES } from './en';
import { EN_DRILLS } from './drillsEn';
import { EN_TALKS } from './talksEn';
import { PT_TALKS } from './talksPt';
import { EN_MORE } from './moreEn';
import { EN_LISTEN_A } from './listenA';
import { EN_LISTEN_B1 } from './listenB1';
import { EN_LISTEN_B2 } from './listenB2';
import { EN_LISTEN_C1 } from './listenC1';
import { PT_MORE } from './morePt';
import { EN_READ } from './readEn';
import { PT_READ } from './readPt';
import { EN_CHALLENGES } from '../challengeBank/en';
import { PT_CHALLENGES } from '../challengeBank/pt';
import { PT_DRILLS, PT_SCENES } from './pt';

/**
 * A scene is one real situation (a voicemail, an e-mail, a news story) with its own exercises.
 *
 *   # level | audio or text | theme | title | goal
 *   the text, in one paragraph
 *   ? question | right | wrong | wrong | wrong | why      understanding
 *   v sentence with ___ | right | wrong ... | why         vocabulary
 *   g sentence with ___ | right | wrong ... | why         grammar
 *   d sentence | translation                              dictation
 *   s sentence | translation | tip                        speaking
 */
export interface Scene {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  audio: boolean;
  theme: string;
  title: string;
  goal: string;
  text: string;
  items: LevelTestQuestion[];
}

const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function mix(right: string, wrong: string[]) {
  const options = [right, ...wrong];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { options, answerIndex: options.indexOf(right) };
}

const say = (lang: LangCode, pt: string, en: string) => (lang === 'en-CA' ? pt : en);

function parseScenes(lang: LangCode, source: string): Scene[] {
  return source.split(/^# /m).slice(1).map((block) => {
    const [head, text, ...rows] = block.trim().split('\n');
    const [level, mode, theme, title, goal] = head.split(' | ') as [CefrLevel, string, string, string, string];
    const id = `${lang === 'en-CA' ? 'en' : 'pt'}-${slug(title)}`;
    const audio = mode === 'audio';
    const items = rows.filter(Boolean).map((row, n): LevelTestQuestion => {
      const [first, ...rest] = row.slice(2).split(' | ');
      const base = { id: `sc-${id}-${n}`, lang, level };
      if (row[0] === 'd') {
        return { ...base, skill: 'listening', audioText: first, dictationTarget: first, dictationHint: rest[0], prompt: say(lang, 'Ouça e escreva a frase:', 'Listen and write the sentence:'), options: [], answerIndex: 0, explanation: `“${first}” → ${rest[0]}` };
      }
      if (row[0] === 's') {
        return { ...base, skill: 'speaking', speakingTarget: first, speakingTranslation: rest[0], speakingTip: rest[1], prompt: say(lang, 'Diga a frase em voz alta:', 'Say the sentence out loud:'), options: [], answerIndex: 0, explanation: rest[0] };
      }
      const choice = { ...mix(rest[0], rest.slice(1, -1)), explanation: rest[rest.length - 1] };
      if (row[0] === '?') return { ...base, ...choice, skill: audio ? 'listening' : 'reading', prompt: first, ...(audio ? { audioText: text } : { passage: text }) };
      return { ...base, ...choice, skill: row[0] === 'v' ? 'vocab' : 'grammar', prompt: first };
    });
    return { id, lang, level, audio, theme, title, goal, text, items };
  });
}

function parseDrills(lang: LangCode, source: string): LevelTestQuestion[] {
  return source.split('\n').filter((l) => l.includes(' | ')).map((line) => {
    const [level, kind, context, right, ...rest] = line.split(' | ');
    const base = { id: `dr-${lang.slice(0, 2)}-${slug(right)}`, lang, level: level as CefrLevel, ...mix(right, rest.slice(0, -1)), explanation: rest[rest.length - 1] };
    if (kind === 'fix') return { ...base, skill: 'grammar', prompt: `${context}. ${say(lang, 'Qual é a frase certa?', 'Which sentence is right?')}` };
    if (kind === 'reply') return { ...base, skill: 'listening', audioText: context, prompt: say(lang, 'Ouça e escolha a melhor resposta:', 'Listen and pick the best reply:') };
    return { ...base, skill: 'vocab', prompt: `“${context}” ${say(lang, 'O que a pessoa quer dizer?', 'What does the speaker mean?')}` };
  });
}

export const SCENES: Scene[] = [...parseScenes('en-CA', EN_SCENES + EN_TALKS + EN_MORE + EN_LISTEN_A + EN_LISTEN_B1 + EN_LISTEN_B2 + EN_LISTEN_C1 + EN_READ), ...parseScenes('pt-BR', PT_SCENES + PT_TALKS + PT_MORE + PT_READ)];
export const DRILLS: LevelTestQuestion[] = [...parseDrills('en-CA', EN_DRILLS), ...parseDrills('pt-BR', PT_DRILLS)];
/** Single questions written one by one. The right answer comes first in the source, so the options are shuffled here. */
export const CHALLENGES: LevelTestQuestion[] = [...EN_CHALLENGES, ...PT_CHALLENGES].map((q) => (q.options.length ? { ...q, ...mix(q.options[0], q.options.slice(1)) } : q));
/** Everything the ranked engine can draw from. */
export const SCENE_BANK: LevelTestQuestion[] = [...SCENES.flatMap((s) => s.items), ...DRILLS, ...CHALLENGES];
