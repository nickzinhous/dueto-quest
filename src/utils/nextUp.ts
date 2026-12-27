import { CefrLevel, PlayerProfile, Story } from '../types';
import { getRankInfo, getSkillRatings, LEVEL_ORDER, SkillKey } from './rating';

/** The level the rank gives this player in one skill. */
export const levelOf = (me: PlayerProfile, skill: SkillKey): CefrLevel => getRankInfo(getSkillRatings(me)[skill]).tier.level;

const gap = (a: CefrLevel, b: CefrLevel) => Math.abs(LEVEL_ORDER.indexOf(a) - LEVEL_ORDER.indexOf(b));

/** Closest level first. On a tie the easier one wins. Array.sort is stable, so the original order is kept inside a level. */
export function byLevel<T extends { level: CefrLevel }>(list: T[], level: CefrLevel): T[] {
  return [...list].sort((a, b) => gap(a.level, level) - gap(b.level, level) || LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level));
}

export function pickNextStory(stories: Story[], me: PlayerProfile): Story | null {
  const unread = stories.filter((s) => !me.completedStoryIds.includes(s.id));
  return byLevel(unread.length ? unread : stories, levelOf(me, 'reading'))[0] || null;
}
