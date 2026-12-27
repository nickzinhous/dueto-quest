import { SrsState } from '../types';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isCardDue(srs: SrsState): boolean {
  return srs.dueDate <= getTodayKey();
}

/**
 * Standard SM-2 spaced repetition calculation
 */
export function computeNextSrs(current: SrsState, rating: ReviewRating): SrsState {
  const qualityMap: Record<ReviewRating, number> = {
    again: 1,
    hard: 3,
    good: 4,
    easy: 5,
  };
  const q = qualityMap[rating];
  let ease = current.easeFactor || 2.5;
  let reps = current.repetitions || 0;
  let interval = current.interval || 0;

  if (q < 3) {
    reps = 0;
    interval = 1;
  } else {
    if (reps === 0) {
      interval = rating === 'easy' ? 4 : rating === 'hard' ? 1 : 2;
    } else if (reps === 1) {
      interval = rating === 'easy' ? 8 : rating === 'hard' ? 4 : 6;
    } else {
      const multiplier = rating === 'hard' ? 1.2 : rating === 'easy' ? ease * 1.3 : ease;
      interval = Math.max(1, Math.round(interval * multiplier));
    }
    reps += 1;
  }

  ease = Math.max(1.3, Number((ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)));

  return {
    easeFactor: ease,
    interval,
    repetitions: reps,
    dueDate: rating === 'again' ? getTodayKey() : addDaysIso(interval),
    lastReviewed: new Date().toISOString(),
    learnedOn: current.learnedOn || (current.lastReviewed ? undefined : getTodayKey()),
  };
}

export function formatIntervalHint(current: SrsState, rating: ReviewRating): string {
  if (rating === 'again') return 'Today';
  const next = computeNextSrs(current, rating);
  if (next.interval === 1) return '1d';
  if (next.interval < 30) return `${next.interval}d`;
  return `${Math.round(next.interval / 30)}mo`;
}
