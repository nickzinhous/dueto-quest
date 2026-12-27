import { Flashcard, PlayerProfile } from '../types';
import { isCore, isLocal } from '../data/flashcardsCore';
import { byLevel, levelOf } from './nextUp';
import { getTodayKey, isCardDue } from './srs';

/** Reviews in one sitting, and words met for the first time in one day. */
export const MAX_REVIEW = 15;
export const NEW_A_DAY = 5;

export type CardState = 'new' | 'learning' | 'known';
export const cardState = (c: Flashcard): CardState => (!c.srs.lastReviewed ? 'new' : c.srs.interval >= 7 ? 'known' : 'learning');

/** New words in the order they should be met: the player's own, everyday ones, then the rest. Local slang waits in its deck. */
function newWords(cards: Flashcard[], me: PlayerProfile, all = false): Flashcard[] {
  const fresh = byLevel(cards.filter((c) => cardState(c) === 'new'), levelOf(me, 'vocab'));
  const own = (c: Flashcard) => c.createdBy !== 'system';
  return [...fresh.filter(own), ...fresh.filter((c) => !own(c) && isCore(c.id)), ...fresh.filter((c) => !own(c) && !isCore(c.id) && (all || !isLocal(c)))];
}

export interface CardPlan { due: Flashcard[]; fresh: Flashcard[]; waiting: number }

/** What to study today: what is due comes first, then a few new words. */
export function planToday(cards: Flashcard[], me: PlayerProfile): CardPlan {
  const due = cards.filter((c) => c.srs.lastReviewed && isCardDue(c.srs)).sort((a, b) => a.srs.dueDate.localeCompare(b.srs.dueDate));
  const metToday = cards.filter((c) => c.srs.learnedOn === getTodayKey()).length;
  const words = newWords(cards, me);
  const own = words.filter((c) => c.createdBy !== 'system').length; // words the player saved never wait for tomorrow
  return { due: due.slice(0, MAX_REVIEW), fresh: words.slice(0, Math.max(0, Math.min(own, 10), NEW_A_DAY - metToday)), waiting: due.length };
}

/** One deck: what is due, then up to ten new words, then the rest just to practise. */
export function planDeck(cards: Flashcard[], me: PlayerProfile): CardPlan {
  const due = cards.filter((c) => c.srs.lastReviewed && isCardDue(c.srs));
  const fresh = newWords(cards, me, true).slice(0, 10);
  return due.length || fresh.length ? { due: due.slice(0, MAX_REVIEW), fresh, waiting: due.length } : { due: cards.slice(0, MAX_REVIEW), fresh: [], waiting: 0 };
}

export type Step = { card: Flashcard; kind: 'meet' | 'ask' | 'retry' };

/** A new word is shown first and asked three steps later, mixed with the reviews. */
export function buildSteps({ due, fresh }: CardPlan): Step[] {
  const steps: Step[] = due.map((card) => ({ card, kind: 'ask' }));
  fresh.forEach((card, i) => {
    const at = Math.min(steps.length, 1 + i * 3);
    steps.splice(at, 0, { card, kind: 'meet' });
    steps.splice(Math.min(steps.length, at + 4), 0, { card, kind: 'ask' });
  });
  return steps;
}

/** "U4 · Past & Weekends (A2)" → "Past & Weekends" */
export const deckName = (deck: string) => deck.replace(/^(U\d+|Bonus|Bônus|[ABC][12])\s*(·\s*|(?=\p{Lu}))/u, '').replace(/\s*\([ABC][12].*\)$/, '');
