import { BossRaidState, CefrLevel, PlayerProfile } from '../types';
import { getDefaultRating, getRankInfo, SkillKey } from '../utils/rating';

export interface BossDefinition {
  key: string;
  artVariant: 'nessie' | 'boitata' | 'curupira' | 'kelpie' | 'cuca' | 'wendigo' | 'saci' | 'mula';
  originBadge: string;
  namePt: string;
  nameEn: string;
  titlePt: string;
  titleEn: string;
  baseHp: number;
  accent: string;
  glow: string;
  weaknessPt: string;
  weaknessEn: string;
  tauntPt: string;
  tauntEn: string;
  defeatQuotePt: string;
  defeatQuoteEn: string;
}

export const BOSS_ROSTER: BossDefinition[] = [
  {
    key: 'nessie',
    artVariant: 'nessie',
    originBadge: '🏴󠁧󠁢󠁳󠁣󠁴󠁿 Escócia',
    namePt: 'Monstro do Lago Ness (Nessie)',
    nameEn: 'Loch Ness Monster (Nessie)',
    titlePt: 'Lenda Ancestral das Águas da Escócia',
    titleEn: 'Ancient Legend of the Scottish Highlands',
    baseHp: 1_000_000,
    accent: '#2dd4a0',
    glow: 'rgba(45, 212, 160, 0.36)',
    weaknessPt: 'Fraco contra ataques bilíngues (EN + PT) e Tag-Team entre amigos (+35%)!',
    weaknessEn: 'Weak to bilingual strikes (EN + PT) & Friend Tag-Team (+35% DMG)!',
    tauntPt: '“Emergi das águas geladas de Loch Ness! Quero ver me derrubar com 1000k de HP!”',
    tauntEn: '“I rose from Loch Ness! Let’s see your squad crack 1000k HP!”',
    defeatQuotePt: 'Nessie mergulhou derrotada! Chamas iluminam a mata — o Boitatá acordou!',
    defeatQuoteEn: 'Nessie sank into the mist! Flames light the forest — Boitatá awakens!',
  },
  {
    key: 'boitata',
    artVariant: 'boitata',
    originBadge: '🇧🇷 Folclore BR',
    namePt: 'Boitatá, a Cobra de Fogo',
    nameEn: 'Boitatá, the Fire Serpent',
    titlePt: 'Guardião Flamejante das Matas Brasileiras',
    titleEn: 'Fiery Guardian of the Brazilian Rainforest',
    baseHp: 1_250_000,
    accent: '#f9735b',
    glow: 'rgba(249, 115, 91, 0.38)',
    weaknessPt: 'Sofre dano crítico com combos seguidos de 4+ acertos!',
    weaknessEn: 'Takes massive critical hits from 4+ hit combo streaks!',
    tauntPt: '“Meus olhos de fogo enxergam qualquer erro de gramática na escuridão!”',
    tauntEn: '“My flaming eyes spot every grammar slip in the dark!”',
    defeatQuotePt: 'As chamas do Boitatá se apagaram! Pegadas invertidas surgem no chão...',
    defeatQuoteEn: 'Boitatá’s flames cooled down! Backward footprints appear in the mud...',
  },
  {
    key: 'curupira',
    artVariant: 'curupira',
    originBadge: '🇧🇷 Folclore BR',
    namePt: 'Curupira, Guardião da Amazônia',
    nameEn: 'Curupira, Forest Trickster',
    titlePt: 'Cabelos de Fogo e Pés Virados do Brasil',
    titleEn: 'Flame-Haired Protector with Backward Feet',
    baseHp: 1_500_000,
    accent: '#f6bd41',
    glow: 'rgba(246, 189, 65, 0.38)',
    weaknessPt: 'Modo EN + PT confunde suas pegadas (+20% DMG)!',
    weaknessEn: 'Bilingual EN + PT mode outsmarts his backward tracks (+20% DMG)!',
    tauntPt: '“Você vai seguir meus rastros ao contrário e se perder nos phrasal verbs!”',
    tauntEn: '“Follow my backward footprints and get lost in the idioms!”',
    defeatQuotePt: 'O Curupira recuou rindo! Um relincho ecoa nos lagos escoceses...',
    defeatQuoteEn: 'Curupira vanished laughing! A ghostly neigh echoes across the loch...',
  },
  {
    key: 'kelpie',
    artVariant: 'kelpie',
    originBadge: '🏴󠁧󠁢󠁳󠁣󠁴󠁿 Escócia',
    namePt: 'Kelpie das Terras Altas',
    nameEn: 'Highland Water Kelpie',
    titlePt: 'Cavalo Espectral dos Rios da Escócia',
    titleEn: 'Mythical Shapeshifting River Horse of Scotland',
    baseHp: 1_800_000,
    accent: '#67d4ff',
    glow: 'rgba(103, 212, 255, 0.38)',
    weaknessPt: 'Ditado e Listening causam Crítico ×1.5 contra o Kelpie!',
    weaknessEn: 'Audio Dictation & Listening deal ×1.5 Critical Damage!',
    tauntPt: '“Suba se tiver coragem — só quem entende o áudio sem legenda escapa!”',
    tauntEn: '“Ride if you dare — only sharp ears escape the Kelpie’s river!”',
    defeatQuotePt: 'O Kelpie voltou para a correnteza! Um caldeirão borbulha na caverna...',
    defeatQuoteEn: 'The Kelpie faded into the river! A cauldron bubbles inside a cave...',
  },
  {
    key: 'cuca',
    artVariant: 'cuca',
    originBadge: '🇧🇷 Folclore BR',
    namePt: 'Cuca da Caverna Esmeralda',
    nameEn: 'Cuca, the Alligator Witch',
    titlePt: 'Feiticeira Jacaré do Folclore Brasileiro',
    titleEn: 'Legendary Crocodile Sorceress of Brazil',
    baseHp: 2_200_000,
    accent: '#34d399',
    glow: 'rgba(52, 211, 153, 0.38)',
    weaknessPt: 'Revezar ataques entre amigos ativa Combo Tag-Team (+35% DMG)!',
    weaknessEn: 'Alternating attacks with friends triggers Tag-Team (+35% DMG)!',
    tauntPt: '“Cuidado que a Cuca te pega se esquecer o vocabulário de hoje!”',
    tauntEn: '“Watch out — Cuca’s potion turns forgotten vocab into smoke!”',
    defeatQuotePt: 'O caldeirão da Cuca explodiu em confete! Um vento congelante sopra do Canadá...',
    defeatQuoteEn: 'Cuca’s cauldron burst into sparks! A freezing wind blows from Canada...',
  },
  {
    key: 'wendigo',
    artVariant: 'wendigo',
    originBadge: '🇨🇦 Canadá',
    namePt: 'Wendigo das Nevascas',
    nameEn: 'Canadian Blizzard Wendigo',
    titlePt: 'Espírito Antigo das Florestas Geladas do Norte',
    titleEn: 'Ancient Winter Spirit of the Northern Canadian Woods',
    baseHp: 2_600_000,
    accent: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.4)',
    weaknessPt: 'Subir seu Rank na Ranqueada aumenta seu poder de fogo contra o gelo!',
    weaknessEn: 'Climbing your Ranked Tier boosts your firepower against the frost!',
    tauntPt: '“Abaixo de -30°C em Toronto, só quem pensa rápido sobrevive!”',
    tauntEn: '“At -30°C in the northern woods, only fluent thinkers survive!”',
    defeatQuotePt: 'A nevasca abriu! Um redemoinho vermelho atravessa a arena girando...',
    defeatQuoteEn: 'The blizzard cleared! A spinning red whirlwind bursts into the arena...',
  },
  {
    key: 'saci',
    artVariant: 'saci',
    originBadge: '🇧🇷 Folclore BR',
    namePt: 'Saci-Pererê do Redemoinho',
    nameEn: 'Saci-Pererê of the Whirlwind',
    titlePt: 'Mestre das Travessuras e Gírias Brasileiras',
    titleEn: 'One-Legged Whirlwind Trickster of Brazilian Folklore',
    baseHp: 3_200_000,
    accent: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.4)',
    weaknessPt: 'Combos perfeitos (6/6) prendem o gorro vermelho do Saci!',
    weaknessEn: 'Perfect 6/6 combos capture Saci’s magical red cap!',
    tauntPt: '“Haha! Misturei todas as palavras no redemoinho — tenta acertar agora!”',
    tauntEn: '“Haha! I scrambled every phrase in my whirlwind — catch me if you can!”',
    defeatQuotePt: 'Você pegou o gorro do Saci! Trovões anunciam a Lenda Suprema...',
    defeatQuoteEn: 'You caught Saci’s cap! Thunder announces the Final Folklore Legend...',
  },
  {
    key: 'mula',
    artVariant: 'mula',
    originBadge: '🇧🇷 Folclore BR',
    namePt: 'Mula Sem Cabeça Flamejante',
    nameEn: 'Headless Flame Mule (Mula Sem Cabeça)',
    titlePt: 'Chefe Supremo das Lendas de Fogo & Trovão',
    titleEn: 'Supreme Boss of Fire, Thunder & C1 Fluency',
    baseHp: 4_000_000,
    accent: '#b794ff',
    glow: 'rgba(183, 148, 255, 0.42)',
    weaknessPt: 'Todos os amigos juntos: cada ataque escreve a lenda da sala!',
    weaknessEn: 'All friends united: every strike builds your room’s legend!',
    tauntPt: '“Fogo puro na pista! Mostrem que Brasil, Escócia e Canadá mandam bem juntos!”',
    tauntEn: '“Pure fire on the road! Show that Brazil, Scotland & Canada rule together!”',
    defeatQuotePt: 'LENDÁRIO! Todos os 8 chefes folclóricos caíram — Ciclo de Prestígio II desbloqueado!',
    defeatQuoteEn: 'LEGENDARY! All 8 folklore bosses defeated — Prestige Cycle II unlocked!',
  },
];

export function getBossMeta(bossIndex: number) {
  const safeIdx = Math.max(0, Math.floor(bossIndex || 0));
  const def = BOSS_ROSTER[safeIdx % BOSS_ROSTER.length];
  const prestige = Math.floor(safeIdx / BOSS_ROSTER.length) + 1;
  const maxHp = Math.round(def.baseHp * (1 + (prestige - 1) * 0.65));
  return {
    bossIndex: safeIdx,
    bossNumber: safeIdx + 1,
    prestige,
    maxHp,
    def,
    displayNamePt: prestige > 1 ? `${def.namePt} (Prestígio ${prestige})` : def.namePt,
    displayNameEn: prestige > 1 ? `${def.nameEn} (Prestige ${prestige})` : def.nameEn,
  };
}

export function createInitialBossRaidState(): BossRaidState {
  const first = getBossMeta(0);
  return {
    bossIndex: 0,
    hp: first.maxHp,
    maxHp: first.maxHp,
    damageByPlayer: {},
    battleLog: [],
    defeatedBosses: [],
  };
}

export function formatHpCompact(hp: number): string {
  const safe = Math.max(0, Math.round(hp));
  if (safe >= 1000) {
    return `${Math.round(safe / 1000).toLocaleString('pt-BR')}k`;
  }
  return String(safe);
}

const LEVEL_BASE_DMG: Record<CefrLevel, number> = {
  A1: 12_000,
  A2: 16_000,
  B1: 22_000,
  B2: 30_000,
  C1: 42_000,
};

const SKILL_MULT: Record<SkillKey, number> = {
  vocab: 1.0,
  grammar: 1.0,
  reading: 1.25,
  listening: 1.25,
  speaking: 1.5,
};

const COMBO_MULTS = [1.0, 1.15, 1.3, 1.5, 1.75, 2.0];

const RANK_BONUS: Record<CefrLevel, number> = {
  A1: 1.0,
  A2: 1.1,
  B1: 1.2,
  B2: 1.32,
  C1: 1.45,
};

export function computeBossHitDamage(params: {
  player: PlayerProfile;
  questionLevel: CefrLevel;
  skill: SkillKey;
  isDictation?: boolean;
  comboIndex: number;
  bilingualMode: boolean;
  tagTeamBonus: boolean;
}): {
  damage: number;
  isCrit: boolean;
  comboMult: number;
  rankMult: number;
} {
  const { player, questionLevel, skill, isDictation, comboIndex, bilingualMode, tagTeamBonus } = params;
  const base = LEVEL_BASE_DMG[questionLevel] || 16_000;
  const skillMult = isDictation ? 1.5 : SKILL_MULT[skill] || 1.0;
  const comboMult = COMBO_MULTS[Math.min(COMBO_MULTS.length - 1, Math.max(0, comboIndex))];
  const rankLevel = getRankInfo(getDefaultRating(player)).tier.level;
  const rankMult = RANK_BONUS[rankLevel] || 1.0;
  const langMult = bilingualMode ? 1.2 : 1.0;
  const coopMult = tagTeamBonus ? 1.35 : 1.0;

  const damage = Math.round((base * skillMult * comboMult * rankMult * langMult * coopMult) / 100) * 100;
  const isCrit = skillMult >= 1.5 || comboMult >= 1.5 || (bilingualMode && tagTeamBonus);
  return { damage, isCrit, comboMult, rankMult };
}
