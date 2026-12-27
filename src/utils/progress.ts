import { CefrLevel, PlayerProfile, RoomState } from '../types';
import { getTodayKey } from './srs';
import { getDefaultRating, getRankInfo } from './rating';

export function computeStreak(activeDays: string[]): number {
  if (!activeDays.length) return 0;
  const set = new Set(activeDays);
  const d = new Date();
  const format = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

  if (!set.has(format(d))) {
    d.setDate(d.getDate() - 1);
    if (!set.has(format(d))) return 0;
  }

  let streak = 0;
  while (set.has(format(d))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function computeSharedStreak(room: RoomState): number {
  const players = Object.values(room.players);
  if (players.length < 2) return players[0] ? computeStreak(players[0].activeDays) : 0;
  // Shared streak = days where at least 2 friends practiced on the same day!
  const dayCounts = new Map<string, number>();
  for (const p of players) {
    for (const day of new Set(p.activeDays || [])) {
      dayCounts.set(day, (dayCounts.get(day) || 0) + 1);
    }
  }
  const sharedDays = Array.from(dayCounts.entries())
    .filter(([, count]) => count >= 2)
    .map(([day]) => day);
  return computeStreak(sharedDays);
}

export function didPracticeToday(player: PlayerProfile): boolean {
  return player.activeDays.includes(getTodayKey());
}

export interface CefrProgress {
  currentBand: string;
  percentToB2: number;
  percentToC1: number;
  xpTarget: number; // B2 goal XP
  xpC1Target: number; // C1 stretch XP
  stageIndex: number; // 0..4
  stages: { label: string; level: CefrLevel; reached: boolean; xpRequired: number }[];
}

/**
 * Unified A1 → A2 → B1 → B2 (2027 Goal) → C1 (Bonus Stretch!)
 * - Nic starts at late A2 (~780 XP, right on the doorstep of B1 -> B2 -> C1!)
 * - Struam starts at A1 (0 XP -> A2 -> B1 -> B2 -> C1!)
 */
export function computeCefrProgress(player: PlayerProfile): CefrProgress {
  const rating = getDefaultRating(player);
  const rank = getRankInfo(rating);
  const stages: { label: string; level: CefrLevel; reached: boolean; xpRequired: number }[] = [
    { label: 'Bronze · A1', level: 'A1', xpRequired: 400, reached: rating >= 400 },
    { label: 'Prata · A2', level: 'A2', xpRequired: 800, reached: rating >= 800 },
    { label: 'Ouro · B1', level: 'B1', xpRequired: 1200, reached: rating >= 1200 },
    { label: 'Platina · B2', level: 'B2', xpRequired: 1600, reached: rating >= 1600 },
    { label: 'Diamante · C1', level: 'C1', xpRequired: 2000, reached: rating >= 2000 },
  ];
  const xpTarget = 1600;
  const xpC1Target = 2000;
  const percentToB2 = Math.max(0, Math.min(100, Math.round(((rating - 400) / 1200) * 100)));
  const percentToC1 = Math.max(0, Math.min(100, Math.round(((rating - 400) / 1600) * 100)));
  const stageIndex = stages.reduce((acc, s, i) => (s.reached ? i : acc), 0);
  const currentBand = player.verifiedBandLabel
    ? `${player.verifiedBandLabel} · ${rating}`
    : `${rank.shortBand} · ${rating}`;

  return {
    currentBand,
    percentToB2,
    percentToC1,
    xpTarget,
    xpC1Target,
    stageIndex,
    stages,
  };
}

export function formatLevelTag(level: CefrLevel): string {
  return level;
}

export function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
