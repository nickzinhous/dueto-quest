import { CefrLevel, LangCode, PlayerProfile } from '../../types';
import { byLevel, levelOf } from '../../utils/nextUp';
import { EN_EXPRESS } from './en';
import { PT_EXPRESS } from './pt';

/**
 * Speaking and writing tasks. Each one ends with a model answer to compare with.
 *
 *   # level | speak or write | title | the task, in the language being learned | point; point; point
 *   + useful phrase | meaning
 *   = model answer
 */
export interface ExpressTask {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  mode: 'speak' | 'write';
  title: string;
  task: string;
  points: string[];
  phrases: [string, string][];
  model: string;
}

/** How much to say or write before the answer is worth correcting, and what to aim for. */
export const TARGET: Record<CefrLevel, { words: number; seconds: number }> = {
  A1: { words: 30, seconds: 40 }, A2: { words: 50, seconds: 45 }, B1: { words: 80, seconds: 60 }, B2: { words: 110, seconds: 90 }, C1: { words: 130, seconds: 90 },
};

const parse = (lang: LangCode, source: string): ExpressTask[] =>
  source.split(/^# /m).slice(1).map((block) => {
    const [head, ...rows] = block.trim().split('\n');
    const [level, mode, title, task, points] = head.split(' | ');
    const slug = title.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return {
      id: `ex-${lang.slice(0, 2)}-${slug}`, lang, level: level as CefrLevel, mode: mode as ExpressTask['mode'], title, task, points: points.split('; '),
      phrases: rows.filter((r) => r.startsWith('+ ')).map((r) => r.slice(2).split(' | ') as [string, string]),
      model: rows.find((r) => r.startsWith('= '))!.slice(2),
    };
  });

export const EXPRESS: ExpressTask[] = [...parse('en-CA', EN_EXPRESS), ...parse('pt-BR', PT_EXPRESS)];

export const expressDone = (me: PlayerProfile, t: ExpressTask) => me.lessonsDone?.includes(t.id) ?? false;
export const expressLevel = (me: PlayerProfile, mode: ExpressTask['mode']) => levelOf(me, mode === 'speak' ? 'speaking' : 'grammar');

/** Every task of one kind, the ones closest to the player's level first. */
export const tasksFor = (me: PlayerProfile, mode: ExpressTask['mode']) =>
  byLevel(EXPRESS.filter((t) => t.lang === me.targetLang && t.mode === mode), expressLevel(me, mode));
export const nextTask = (me: PlayerProfile, mode: ExpressTask['mode']) => {
  const all = tasksFor(me, mode);
  return all.find((t) => !expressDone(me, t)) || all[Math.floor(Date.now() / 86400000) % all.length];
};
