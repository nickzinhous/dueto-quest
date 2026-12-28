import { Flashcard, NavTab, PlayerProfile, StudyDay, StudyKind } from '../types';
import { getDefaultRating, getRankInfo } from '../utils/rating';
import { planToday } from '../utils/cardPlan';
import { getTodayKey } from '../utils/srs';
import { dueMistakes } from './lessons';

export type MissionId = 'review' | 'ranked' | 'listening' | 'cards' | 'reading' | 'speaking' | 'writing' | 'training' | 'grammar';
export interface Mission { id: MissionId; title: string; why: string; minutes: number; have: number; need: number; done: boolean }

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day = (me: PlayerProfile, key: string): StudyDay => me.studyLog?.[key] || {};

/** Fixed missions plus two that change with the day: training or grammar, and reading, speaking or writing. */
export function todaysMissions(me: PlayerProfile, cards: Flashcard[], pt: boolean): Mission[] {
  const log = day(me, getTodayKey());
  const T = (a: string, b: string) => (pt ? a : b);
  const row = (id: MissionId, title: string, why: string, minutes: number, need = 1, have = log[id as StudyKind] || 0): Mission => ({ id, title, why, minutes, need, have: Math.min(have, need), done: have >= need });

  const waiting = dueMistakes(me).length;
  const plan = planToday(cards, me);
  const due = plan.due.length + plan.fresh.length;
  const cardGoal = Math.min(12, due + (log.cards || 0));
  const turning: Mission[] = [
    row('reading', T('Ler um texto ou uma história', 'Read a text or a story'), T('Vocabulário novo aparece em contexto.', 'New words turn up in context.'), 8),
    row('speaking', T('Falar em voz alta', 'Speak out loud'), T('Um tema, a correção e uma segunda versão melhor.', 'One topic, the correction, and a better second version.'), 8),
    row('writing', T('Escrever um texto curto', 'Write a short text'), T('Escrever mostra o que você ainda não sabe dizer.', 'Writing shows what you can’t say yet.'), 10),
  ];
  return [
    ...(waiting || log.review ? [row('review', T(waiting ? `Rever ${Math.min(10, waiting)} ${waiting === 1 ? 'erro' : 'erros'}` : 'Rever seus erros', waiting ? `Review ${Math.min(10, waiting)} mistake${waiting === 1 ? '' : 's'}` : 'Review your mistakes'), T('Eles voltam em 1, 3 e 7 dias, até você acertar.', 'They return after 1, 3 and 7 days until you get them right.'), 3)] : []),
    row('ranked', T('Jogar uma partida ranqueada', 'Play a ranked match'), T('É ela que mede seu nível.', 'This is what measures your level.'), 8),
    row('listening', T('Fazer uma lição de listening', 'Do a listening lesson'), T('Escutar sem legenda, todo dia.', 'Listening without subtitles, every day.'), 6),
    ...(cardGoal ? [row('cards', T(`Revisar ${cardGoal} cards`, `Review ${cardGoal} cards`), T('Pouco e sempre fixa mais do que muito de uma vez.', 'A few every day beats many at once.'), 5, cardGoal)] : []),
    Math.floor(Date.now() / 86400000) % 2
      ? row('training', T('Fazer o treino do dia', 'Do today’s training'), T('Doze questões misturadas, no seu nível.', 'Twelve mixed questions, at your level.'), 6)
      : row('grammar', T('Fazer uma aula de gramática', 'Do a grammar lesson'), T('Uma ideia, três exemplos e seis exercícios.', 'One idea, three examples and six exercises.'), 5, 1, log.training || 0),
    turning[Math.floor(Date.now() / 86400000) % 3],
  ];
}

export interface WeekGoal { label: string; have: number; need: number }
export function weekGoals(me: PlayerProfile, pt: boolean): WeekGoal[] {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  const keys = Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return iso(x); });
  const sum = (k: StudyKind) => keys.reduce((n, key) => n + (day(me, key)[k] || 0), 0);
  const T = (a: string, b: string) => (pt ? a : b);
  return [
    { label: T('Dias de estudo', 'Study days'), have: keys.filter((k) => me.activeDays.includes(k)).length, need: 5 },
    { label: T('Vitórias na ranqueada', 'Ranked wins'), have: sum('rankedWin'), need: 3 },
    { label: T('Lições de listening', 'Listening lessons'), have: sum('listening'), need: 5 },
    { label: T('Treinos de fala', 'Speaking sessions'), have: sum('speaking'), need: 2 },
    { label: T('Textos escritos', 'Texts written'), have: sum('writing'), need: 1 },
  ];
}

const END = new Date(2027, 11, 31, 12);
const DAY = 86400000;

/** A straight line from the first recorded rating to the goal on 31 December 2027. */
export function pathToGoal(me: PlayerProfile) {
  const rating = getDefaultRating(me);
  const first = me.ratingHistory?.[me.ratingHistory.length - 1];
  const start = first ? { at: new Date(`${first.dateKey}T12:00:00`).getTime(), rating: first.newRating - first.delta } : { at: Date.now(), rating };
  // from Bronze, C1 in a year would be an empty promise
  const goal = start.rating >= 800 ? { level: 'C1' as const, rating: 2000 } : { level: 'B2' as const, rating: 1600 };
  const at = (time: number) => Math.round(start.rating + (goal.rating - start.rating) * Math.max(0, Math.min(1, (time - start.at) / (END.getTime() - start.at))));
  const weeksLeft = Math.max(1, (END.getTime() - Date.now()) / DAY / 7);
  const months = Array.from({ length: 12 }, (_, m) => {
    const target = at(new Date(2027, m + 1, 0, 12).getTime());
    return { month: m, target, level: getRankInfo(target).tier.level, reached: rating >= target };
  });
  return { rating, goal, months, ahead: rating - at(Date.now()), perWeek: Math.max(0, Math.ceil((goal.rating - rating) / weeksLeft)), daysLeft: Math.max(0, Math.round((END.getTime() - Date.now()) / DAY)) };
}

export const MISSION_TAB: Record<MissionId, NavTab> = { review: 'today', training: 'training', grammar: 'grammar', ranked: 'trail', listening: 'listening', cards: 'flashcards', reading: 'stories', speaking: 'voice', writing: 'voice' };
