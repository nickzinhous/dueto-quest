import { CefrLevel, LangCode, PlayerProfile } from '../types';
import { LevelTestQuestion } from '../data/levelTest';
import { SCENES } from '../data/scenes';
import { LISTENING_EPISODES } from '../data/listening';
import { generateRankedMatch, markChallengesSeen, questionById } from '../data/rankedEngine';
import { GrammarLesson } from '../data/grammar';
import { byLevel, levelOf } from '../utils/nextUp';
import { speechParts } from '../utils/speech';
import { getTodayKey } from '../utils/srs';

export interface Lesson {
  id: string;
  kind: 'listening' | 'reading';
  lang: LangCode;
  level: CefrLevel;
  theme: string;
  title: string;
  goal: string;
  text: string; // conversations carry [Name] tags, see speakText
  minutes: number;
  questions: LevelTestQuestion[];
  phrases?: { phrase: string; meaning: string }[];
}

const wordCount = (t: string) => t.split(/\s+/).length;
const minutesFor = (text: string, questions: number) => Math.max(3, Math.round((wordCount(text) * 2) / 140 + questions * 0.45));

const fromScenes: Lesson[] = SCENES.map((s) => ({
  id: s.id, kind: s.audio ? 'listening' : 'reading', lang: s.lang, level: s.level, theme: s.theme, title: s.title, goal: s.goal, text: s.text,
  minutes: minutesFor(s.text, s.items.length), questions: s.items,
}));

const fromEpisodes: Lesson[] = LISTENING_EPISODES.map((e) => {
  const en = e.lang === 'en-CA';
  const text = e.lines.map((l) => `[${l.speakerName.replace(/\s*\(.*/, '')}] ${l.text}`).join(' ');
  // one short sentence of the dialogue becomes the dictation, another one the speaking exercise
  const short = speechParts(text).map((p) => p.text).filter((t) => wordCount(t) >= 5 && wordCount(t) <= 12);
  const extra = (t: string | undefined, dictation: boolean): LevelTestQuestion[] => {
    if (!t) return [];
    const base = { id: `ep-${e.id}-${dictation ? 'd' : 's'}`, lang: e.lang, level: e.level, options: [], answerIndex: 0, explanation: t };
    return [dictation
      ? { ...base, skill: 'listening', prompt: en ? 'Ouça e escreva a frase:' : 'Listen and write the sentence:', audioText: t, dictationTarget: t }
      : { ...base, skill: 'speaking', prompt: en ? 'Diga a frase em voz alta:' : 'Say the sentence out loud:', speakingTarget: t }];
  };
  const questions: LevelTestQuestion[] = [
    ...e.quiz.map((q, n) => ({ id: `ep-${e.id}-${n}`, lang: e.lang, level: e.level, skill: 'listening' as const, audioText: text, prompt: q.question, options: q.options, answerIndex: q.answerIndex, explanation: q.explanation })),
    ...extra(short[0], true),
    ...extra(short[1], false),
  ];
  return {
    id: e.id, kind: 'listening', lang: e.lang, level: e.level, theme: /podcast/i.test(e.durationLabel + e.title) ? 'Podcast' : en ? 'Diálogo' : 'Dialogue',
    title: e.title.replace(/^(C1 Deep Dive|C1 Podcast|Podcast|C1)\s*[·:]\s*/, ''), goal: e.keyPhrases.map((k) => k.phrase).join(', '), text, minutes: minutesFor(text, questions.length), questions, phrases: e.keyPhrases,
  };
});

export const LESSONS: Lesson[] = [...fromScenes, ...fromEpisodes];

export const lessonsFor = (me: PlayerProfile, kind: Lesson['kind']) => LESSONS.filter((l) => l.lang === me.targetLang && l.kind === kind);
export const isDone = (me: PlayerProfile, l: Lesson) =>
  (l.kind === 'listening' ? me.completedListeningIds : me.lessonsDone)?.includes(l.id) ?? false;

/** The first lesson not done yet, as close as possible to the level the rank gives the player. */
export function nextLesson(me: PlayerProfile, kind: Lesson['kind'], after?: string): Lesson {
  const all = byLevel(lessonsFor(me, kind).filter((l) => l.id !== after), levelOf(me, kind));
  return all.find((l) => !isDone(me, l)) || all[Math.floor(Math.random() * all.length)];
}

/** What the player opened to practise. A lesson has a text, grammar has an explanation; the other two are just questions. */
export interface Practice { kind: 'lesson' | 'ear' | 'review' | 'grammar'; title: string; lesson?: Lesson; grammar?: GrammarLesson; questions: LevelTestQuestion[] }

export function lessonPractice(lesson: Lesson): Practice {
  markChallengesSeen(lesson.lang, lesson.questions.map((q) => q.id)); // so that Ranked does not repeat them right away
  return { kind: 'lesson', title: lesson.title, lesson, questions: lesson.questions };
}

export const earPractice = (me: PlayerProfile, pt: boolean): Practice =>
  ({ kind: 'ear', title: pt ? 'Treino de ouvido' : 'Ear training', questions: generateRankedMatch(me.targetLang, levelOf(me, 'listening'), 'listening', 8) });

export const dueMistakes = (me: PlayerProfile) =>
  (me.mistakes || []).filter((m) => m.due <= getTodayKey()).map((m) => questionById(m.id)).filter((q): q is LevelTestQuestion => q?.lang === me.targetLang);

export const reviewPractice = (me: PlayerProfile, pt: boolean): Practice =>
  ({ kind: 'review', title: pt ? 'Revisão de erros' : 'Mistake review', questions: dueMistakes(me).slice(0, 10) });
