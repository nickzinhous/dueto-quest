import { CefrLevel, LangCode } from '../../types';
import { LevelTestQuestion } from '../levelTest';

export type ChallengeTheme = 'work' | 'home' | 'health' | 'travel' | 'shop' | 'social';

/** A ranked question that also knows which real-life situation it belongs to. */
export type BankChallenge = LevelTestQuestion & { theme: ChallengeTheme };

type Wrong = [string, string, string];

/**
 * Small authoring helpers so every challenge reads like one line of content.
 * The correct answer is always written first; options are shuffled when a match is built.
 */
export function createBank(lang: LangCode) {
  const items: BankChallenge[] = [];
  const tag = lang === 'en-CA' ? 'en' : 'pt';
  const counters: Record<string, number> = {};

  const nextId = (level: CefrLevel, code: string) => {
    const key = `${level}-${code}`;
    counters[key] = (counters[key] || 0) + 1;
    return `rx-${tag}-${key}-${counters[key]}`.toLowerCase();
  };

  const choice = (
    skill: 'listening' | 'reading' | 'grammar' | 'vocab',
    code: string,
    level: CefrLevel,
    theme: ChallengeTheme,
    prompt: string,
    right: string,
    wrong: Wrong,
    why: string,
    extra: Partial<LevelTestQuestion> = {}
  ) => {
    items.push({
      id: nextId(level, code),
      lang,
      level,
      skill,
      theme,
      prompt,
      options: [right, ...wrong],
      answerIndex: 0,
      explanation: why,
      ...extra,
    });
  };

  return {
    items,
    /** Listening: hear a line, then pick the reply, the intention or the detail. */
    L: (l: CefrLevel, t: ChallengeTheme, audio: string, prompt: string, right: string, wrong: Wrong, why: string) =>
      choice('listening', 'l', l, t, prompt, right, wrong, why, { audioText: audio }),
    /** Reading: a short real-life text. */
    R: (l: CefrLevel, t: ChallengeTheme, passage: string, prompt: string, right: string, wrong: Wrong, why: string) =>
      choice('reading', 'r', l, t, prompt, right, wrong, why, { passage }),
    /** Grammar: spot and fix the mistake, or choose the form that fits. */
    G: (l: CefrLevel, t: ChallengeTheme, prompt: string, right: string, wrong: Wrong, why: string) =>
      choice('grammar', 'g', l, t, prompt, right, wrong, why),
    /** Vocabulary: say it the way people really say it. */
    V: (l: CefrLevel, t: ChallengeTheme, prompt: string, right: string, wrong: Wrong, why: string) =>
      choice('vocab', 'v', l, t, prompt, right, wrong, why),
    /** Speaking: a situation plus the line to say out loud. */
    S: (l: CefrLevel, t: ChallengeTheme, situation: string, target: string, translation: string, tip: string) => {
      items.push({
        id: nextId(l, 's'),
        lang,
        level: l,
        skill: 'speaking',
        theme: t,
        prompt: situation,
        speakingTarget: target,
        speakingTranslation: translation,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: tip,
      });
    },
  };
}
