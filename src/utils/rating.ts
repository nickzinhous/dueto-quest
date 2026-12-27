import { CefrLevel, PlayerProfile, SkillRatings } from '../types';

export type SkillKey = keyof SkillRatings;
export type DivisionRoman = 'III' | 'II' | 'I';

export interface RankTier {
  level: CefrLevel;
  tierNamePt: string;
  tierNameEn: string;
  rankNamePt: string;
  rankNameEn: string;
  minRating: number;
  maxRating: number;
  color: string;
  secondaryColor: string;
  nextLevel?: CefrLevel;
  nextMinRating?: number;
}

export const RANK_TIERS: RankTier[] = [
  {
    level: 'A1',
    tierNamePt: 'Bronze',
    tierNameEn: 'Bronze',
    rankNamePt: 'Bronze · A1',
    rankNameEn: 'Bronze · A1',
    minRating: 400,
    maxRating: 799,
    color: '#e08b5c',
    secondaryColor: '#9c522c',
    nextLevel: 'A2',
    nextMinRating: 800,
  },
  {
    level: 'A2',
    tierNamePt: 'Prata',
    tierNameEn: 'Silver',
    rankNamePt: 'Prata · A2',
    rankNameEn: 'Silver · A2',
    minRating: 800,
    maxRating: 1199,
    color: '#67d4ff',
    secondaryColor: '#2c8ec9',
    nextLevel: 'B1',
    nextMinRating: 1200,
  },
  {
    level: 'B1',
    tierNamePt: 'Ouro',
    tierNameEn: 'Gold',
    rankNamePt: 'Ouro · B1',
    rankNameEn: 'Gold · B1',
    minRating: 1200,
    maxRating: 1599,
    color: '#f6bd41',
    secondaryColor: '#c98208',
    nextLevel: 'B2',
    nextMinRating: 1600,
  },
  {
    level: 'B2',
    tierNamePt: 'Platina',
    tierNameEn: 'Platinum',
    rankNamePt: 'Platina · B2',
    rankNameEn: 'Platinum · B2',
    minRating: 1600,
    maxRating: 1999,
    color: '#34d399',
    secondaryColor: '#0e8f69',
    nextLevel: 'C1',
    nextMinRating: 2000,
  },
  {
    level: 'C1',
    tierNamePt: 'Diamante',
    tierNameEn: 'Diamond',
    rankNamePt: 'Diamante · C1',
    rankNameEn: 'Diamond · C1',
    minRating: 2000,
    maxRating: 2400,
    color: '#b794ff',
    secondaryColor: '#6f42e5',
  },
];

export const LEVEL_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const LEVEL_CEILINGS: Record<CefrLevel, number> = {
  A1: 760,
  A2: 1160,
  B1: 1560,
  B2: 1960,
  C1: 2400,
};

export function getDefaultRating(player: PlayerProfile): number {
  if (typeof player.rating === 'number' && player.rating >= 400) return Math.round(player.rating);
  if (player.startLevel === 'A2') return Math.min(2350, Math.max(1060, 960 + Math.round((player.xp || 0) * 0.2)));
  return Math.min(2350, Math.max(520, 520 + Math.round((player.xp || 0) * 0.45)));
}

export const ALL_SKILLS: SkillKey[] = ['listening', 'speaking', 'reading', 'vocab', 'grammar'];

export function getSkillRatings(player: PlayerProfile): SkillRatings {
  const base = getDefaultRating(player);
  const s = player.skillRatings;
  return {
    listening: typeof s?.listening === 'number' ? Math.round(s.listening) : base - 25,
    speaking: typeof s?.speaking === 'number' ? Math.round(s.speaking) : base - 30,
    reading: typeof s?.reading === 'number' ? Math.round(s.reading) : base + 20,
    vocab: typeof s?.vocab === 'number' ? Math.round(s.vocab) : base + 5,
    grammar: typeof s?.grammar === 'number' ? Math.round(s.grammar) : base - 10,
  };
}

export function getRankInfo(rating: number) {
  const clamped = Math.max(400, Math.min(2400, Math.round(rating)));
  const tier =
    RANK_TIERS.find((t) => clamped >= t.minRating && clamped <= t.maxRating) ||
    RANK_TIERS[RANK_TIERS.length - 1];
  const span = Math.max(1, (tier.nextMinRating ?? tier.maxRating) - tier.minRating);
  const pctInTier = Math.max(0, Math.min(100, Math.round(((clamped - tier.minRating) / span) * 100)));
  const ptsToNext = tier.nextMinRating ? Math.max(0, tier.nextMinRating - clamped) : 0;

  // 3 Divisions per Rank Tier: III (0–33%), II (34–66%), I (67–100%)
  const division: DivisionRoman = pctInTier >= 67 ? 'I' : pctInTier >= 34 ? 'II' : 'III';
  const divisionLabelPt = `${tier.tierNamePt} ${division}`;
  const divisionLabelEn = `${tier.tierNameEn} ${division}`;
  const subPlus = division === 'I' && tier.level !== 'C1';
  const promoUnlocked = Boolean(tier.nextLevel && division === 'I');

  return {
    rating: clamped,
    tier,
    division,
    divisionLabelPt,
    divisionLabelEn,
    shortBand: subPlus ? `${tier.level}+` : tier.level,
    pctInTier,
    ptsToNext,
    promoUnlocked,
  };
}

export function getWeakestSkill(skills: SkillRatings): SkillKey {
  const entries: [SkillKey, number][] = [
    ['listening', skills.listening],
    ['speaking', skills.speaking],
    ['reading', skills.reading],
    ['vocab', skills.vocab],
    ['grammar', skills.grammar],
  ];
  entries.sort((a, b) => a[1] - b[1]);
  return entries[0][0];
}

export function getSkillLabel(skill: SkillKey, isPt: boolean): string {
  switch (skill) {
    case 'listening': return 'Listening';
    case 'speaking': return 'Speaking';
    case 'reading': return isPt ? 'Leitura' : 'Reading';
    case 'vocab': return isPt ? 'Vocabulário' : 'Vocabulary';
    case 'grammar': return isPt ? 'Gramática' : 'Grammar';
  }
}

export interface MatchmakingAssignment {
  primaryLevel: CefrLevel;
  stretchLevel: CefrLevel;
  stretchRatio: number; // 0..0.65 fraction of questions drawn from stretchLevel!
  effectiveEloLevel: CefrLevel; // difficulty used for strict Elo calculation
  badgePt: string;
  badgeEn: string;
  reasonPt: string;
  reasonEn: string;
  isHotStreak: boolean;
}

/**
 * DUETO AUTOMATIC MATCHMAKER:
 * The player NEVER picks the level manually!
 * The Matchmaker inspects live Rating, Division (III/II/I), focused skill Rating, and Win Streak
 * to assign the exact fair & anti-inflation match difficulty on the fly!
 */
export function assignRankedMatchmaking(
  player: PlayerProfile,
  skillFilter: SkillKey | 'overall'
): MatchmakingAssignment {
  const overall = getDefaultRating(player);
  const skills = getSkillRatings(player);
  const baseRating = skillFilter === 'overall' ? overall : skills[skillFilter];
  const rank = getRankInfo(baseRating);
  const streak = player.winStreak || 0;
  const isHotStreak = streak >= 2;
  const curIdx = LEVEL_ORDER.indexOf(rank.tier.level);
  const nextLevel: CefrLevel = LEVEL_ORDER[Math.min(4, curIdx + 1)];

  // Division I or Hot Win Streak -> Matchmaker escalates into blended next-tier difficulty!
  if (rank.division === 'I' && curIdx < 4) {
    const stretchRatio = isHotStreak ? 0.67 : 0.5;
    return {
      primaryLevel: rank.tier.level,
      stretchLevel: nextLevel,
      stretchRatio,
      effectiveEloLevel: nextLevel,
      badgePt: `Matchmaking ${rank.divisionLabelPt} · Desafio ${rank.tier.level}/${nextLevel}`,
      badgeEn: `Matchmaking ${rank.divisionLabelEn} · ${rank.tier.level}/${nextLevel} Mix`,
      reasonPt: isHotStreak
        ? `Sequência de ${streak}V! Matchmaker subiu a régua com desafios ${nextLevel}.`
        : `Você está na Divisão I (${baseRating}). Mix ${rank.tier.level} + ${nextLevel} para testar sua subida!`,
      reasonEn: isHotStreak
        ? `${streak}-win streak! Matchmaker raised stakes with ${nextLevel} challenges.`
        : `Division I (${baseRating}). Blended ${rank.tier.level} + ${nextLevel} mix to test readiness!`,
      isHotStreak,
    };
  }

  if (isHotStreak && curIdx < 4) {
    return {
      primaryLevel: rank.tier.level,
      stretchLevel: nextLevel,
      stretchRatio: 0.34,
      effectiveEloLevel: rank.tier.level,
      badgePt: `Matchmaking ${rank.divisionLabelPt} · Em Chamas 🔥`,
      badgeEn: `Matchmaking ${rank.divisionLabelEn} · Hot Streak 🔥`,
      reasonPt: `${streak} vitórias seguidas! Incluindo desafios ${nextLevel} para acelerar seu Rating.`,
      reasonEn: `${streak} wins in a row! Mixing in ${nextLevel} questions to test faster climb.`,
      isHotStreak: true,
    };
  }

  // Standard Division III / II fair MMR match
  return {
    primaryLevel: rank.tier.level,
    stretchLevel: rank.division === 'II' && curIdx < 4 ? nextLevel : rank.tier.level,
    stretchRatio: rank.division === 'II' && curIdx < 4 ? 0.17 : 0,
    effectiveEloLevel: rank.tier.level,
    badgePt: `Matchmaking ${rank.divisionLabelPt} (${baseRating} MMR)`,
    badgeEn: `Matchmaking ${rank.divisionLabelEn} (${baseRating} MMR)`,
    reasonPt: `Dificuldade definida automaticamente pelo seu Rating atual (${baseRating}).`,
    reasonEn: `Difficulty set automatically from your live Rating (${baseRating}).`,
    isHotStreak: false,
  };
}
