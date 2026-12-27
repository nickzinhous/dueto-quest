import { CefrLevel, LangCode } from '../../types';
import { LevelTestQuestion } from '../levelTest';
import { mix } from '../scenes';
import { EN_GRAMMAR } from './en';
import { PT_GRAMMAR } from './pt';

/**
 * One grammar point per lesson: read the idea, see it working, then use it.
 *
 *   # level | title | what it is for
 *   . one paragraph of the explanation
 *   + example | translation
 *   x common mistake | right | why
 *   g sentence with ___ | right | wrong | wrong | wrong | why
 *   t sentence with ___ | right;also right | why            typed answer
 *
 * Every lesson ends with a dictation of its first example.
 */
export interface GrammarLesson {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  title: string;
  goal: string;
  paragraphs: string[];
  examples: { text: string; translation: string }[];
  mistake: { wrong: string; right: string; why: string };
  questions: LevelTestQuestion[];
}

const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function parse(lang: LangCode, source: string): GrammarLesson[] {
  return source.split(/^# /m).slice(1).map((block) => {
    const [head, ...rows] = block.trim().split('\n');
    const [level, title, goal] = head.split(' | ') as [CefrLevel, string, string];
    const id = `gr-${lang.slice(0, 2)}-${slug(title)}`;
    const of = (mark: string) => rows.filter((r) => r.startsWith(`${mark} `)).map((r) => r.slice(2).split(' | '));
    const examples = of('+').map(([text, translation]) => ({ text, translation }));
    const [[wrong, right, why]] = of('x');
    const base = (n: number) => ({ id: `${id}-${n}`, lang, level, skill: 'grammar' as const });
    const picks = of('g').map(([prompt, ok, ...rest], n): LevelTestQuestion => ({ ...base(n), prompt, ...mix(ok, rest.slice(0, -1)), explanation: rest[rest.length - 1] }));
    const typed = of('t').map(([prompt, ok, note], n): LevelTestQuestion => ({ ...base(picks.length + n), prompt, accept: ok.split(';'), options: [], answerIndex: 0, explanation: note }));
    const first = examples[0];
    const dictation: LevelTestQuestion = {
      ...base(picks.length + typed.length), skill: 'listening', prompt: lang === 'en-CA' ? 'Ouça e escreva a frase:' : 'Listen and write the sentence:',
      audioText: first.text, dictationTarget: first.text, dictationHint: first.translation, options: [], answerIndex: 0, explanation: `“${first.text}” → ${first.translation}`,
    };
    return { id, lang, level, title, goal, paragraphs: of('.').map((p) => p.join(' | ')), examples, mistake: { wrong, right, why }, questions: [...picks, ...typed, dictation] };
  });
}

export const GRAMMAR: GrammarLesson[] = [...parse('en-CA', EN_GRAMMAR), ...parse('pt-BR', PT_GRAMMAR)];
