export type PlayerId = string;
export type LangCode = 'en-CA' | 'pt-BR';
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface PlayerStats {
  cardsReviewed: number;
  storiesCompleted: number;
  voiceExercises: number;
  voiceNotesSent: number;
  challengesDone: number;
  correctionsGiven: number;
  sprintBest: number;
}

export interface SkillRatings {
  listening: number;
  speaking: number;
  reading: number;
  vocab: number;
  grammar: number;
}

export interface LevelTestRecord {
  id: string;
  dateKey: string;
  createdAt: string;
  lang: LangCode;
  verifiedLevel: CefrLevel;
  bandLabel: string;
  rating: number;
  score: number;
  total: number;
  skillScores: {
    listening: number; // 0..100
    speaking?: number;
    reading: number;
    vocab: number;
    grammar: number;
  };
}

export interface RatingHistoryEntry {
  id: string;
  dateKey: string;
  createdAt: string;
  label: string;
  skill: keyof SkillRatings | 'overall';
  level: CefrLevel;
  passed: boolean;
  scoreText: string; // e.g. "4/5 (80%)"
  delta: number;
  newRating: number;
  kind: 'story' | 'listening' | 'sprint' | 'trial' | 'promotion' | 'exam';
  skillDeltas?: Partial<Record<keyof SkillRatings, number>>;
}

export type StudyKind = 'ranked' | 'rankedWin' | 'listening' | 'cards' | 'reading' | 'speaking' | 'writing' | 'review' | 'boss' | 'training';
export type StudyDay = Partial<Record<StudyKind, number>>;
export interface MistakeEntry { id: string; step: number; due: string }

export interface PlayerProfile {
  id: PlayerId;
  name: string;
  country: string;
  badge: string; // e.g. "BR" | "SCO" | "CA"
  targetBadge: string; // e.g. "CA" | "BR"
  nativeLang: LangCode;
  targetLang: LangCode;
  startLevel: CefrLevel;
  goalLevel: CefrLevel;
  pin?: string; // optional 4-digit PIN for private profile lock
  xp: number;
  rating?: number; // Adaptive MMR 400..2400
  peakRating?: number;
  winStreak?: number;
  promoShieldMatches?: number;
  bossPoints?: number;
  totalBossDamage?: number;
  bossesSlain?: number;
  skillRatings?: SkillRatings;
  verifiedLevel?: CefrLevel;
  verifiedBandLabel?: string;
  levelTests?: LevelTestRecord[];
  ratingHistory?: RatingHistoryEntry[];
  stats: PlayerStats;
  activeDays: string[]; // YYYY-MM-DD
  dailyMinutes?: Record<string, number>; // YYYY-MM-DD -> minutes/effort score for GitHub heatmap
  completedStoryIds: string[];
  completedListeningIds?: string[];
  completedTrailNodeIds?: string[];
  lessonsDone?: string[]; // short readings and other practice finished
  studyLog?: Record<string, StudyDay>; // by date, for the missions
  mistakes?: MistakeEntry[]; // missed ranked questions waiting for review
  mistakesFixed?: number;
}

export interface FriendTip {
  id: string;
  fromId: PlayerId;
  toId: PlayerId | 'all';
  text: string;
  createdAt: string;
}

export interface BossBattleLogEntry {
  id: string;
  playerId: PlayerId;
  playerName: string;
  damage: number;
  bossPoints: number;
  hits: number;
  total: number;
  maxCombo: number;
  langMode: 'en-CA' | 'pt-BR' | 'bilingual';
  tagTeamBonus: boolean;
  killedBoss: boolean;
  bossName: string;
  createdAt: string;
}

export interface DefeatedBossRecord {
  id: string;
  bossIndex: number;
  bossNamePt: string;
  bossNameEn: string;
  maxHp: number;
  prestige: number;
  slayerId: PlayerId;
  slayerName: string;
  contributors: Record<PlayerId, number>;
  defeatedAt: string;
}

export interface BossRaidState {
  bossIndex: number; // 0, 1, 2... endless progression
  hp: number;
  maxHp: number;
  lastAttackerId?: PlayerId;
  damageByPlayer: Record<PlayerId, number>;
  battleLog: BossBattleLogEntry[];
  defeatedBosses: DefeatedBossRecord[];
}

export interface SrsState {
  /** The day this word was first studied. */
  learnedOn?: string;
  easeFactor: number;
  interval: number; // days
  repetitions: number;
  dueDate: string; // YYYY-MM-DD
  lastReviewed?: string;
}

export interface Flashcard {
  id: string;
  lang: LangCode;
  deck: string;
  level: CefrLevel;
  front: string;
  back: string;
  example: string;
  exampleTranslation: string;
  note?: string;
  createdBy: PlayerId | 'system';
  giftedBy?: PlayerId;
  srs: SrsState;
}

export interface StoryGlossaryItem {
  term: string;
  meaning: string;
  note?: string;
  level: CefrLevel;
  example?: string;
}

export interface StoryParagraph {
  text: string;
  translation: string;
}

export interface StoryQuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface Story {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  title: string;
  subtitle: string;
  location: string;
  readMinutes: number;
  category: 'Story' | 'Culture' | 'Everyday' | 'Dialogue' | 'Classic';
  createdBy?: PlayerId | 'system';
  paragraphs: StoryParagraph[];
  glossary: Record<string, StoryGlossaryItem>;
  quiz: StoryQuizQuestion[];
}

export interface VoiceFeedback {
  id: string;
  authorId: PlayerId;
  text: string;
  tip?: string;
  rating: 'clear' | 'almost' | 'keep-going';
  createdAt: string;
}

export interface VoiceNote {
  id: string;
  authorId: PlayerId;
  lang: LangCode;
  promptTitle: string;
  audioUrl: string;
  durationSec: number;
  transcript?: string;
  createdAt: string;
  feedback: VoiceFeedback[];
}

export interface DailyCorrection {
  id: string;
  fromPlayerId: PlayerId;
  toPlayerId: PlayerId;
  originalSnippet?: string;
  suggestion: string;
  encouragement: string;
  createdAt: string;
}

export interface DailyEntry {
  text: string;
  submittedAt: string;
  voiceNoteId?: string;
}

export interface DailySubmission {
  dateKey: string;
  challengeId: string;
  entries: Partial<Record<PlayerId, DailyEntry>>;
  corrections: DailyCorrection[];
}

export interface SprintScore {
  id: string;
  dateKey: string;
  playerId: PlayerId;
  lang: LangCode;
  score: number;
  total: number;
  seconds: number;
  createdAt: string;
}

export interface SlangSwapEntry {
  id: string;
  enTerm: string;
  enOrigin: 'Canadian' | 'Scottish' | 'Both';
  enExample: string;
  ptTerm: string;
  ptExample: string;
  meaning: string;
  createdBy: PlayerId | 'system';
  likedBy: PlayerId[];
}

export interface ActivityEvent {
  id: string;
  playerId: PlayerId;
  type:
    | 'card_gift'
    | 'voice_note'
    | 'voice_feedback'
    | 'daily_submit'
    | 'correction'
    | 'story_done'
    | 'sprint'
    | 'slang';
  summary: string;
  createdAt: string;
}

export interface RoomState {
  /** Changes when the server had to start an empty room again. */
  storeId?: string;
  roomCode: string;
  updatedAt: string;
  players: Record<PlayerId, PlayerProfile>;
  cards: Record<PlayerId, Flashcard[]>;
  customStories: Story[];
  voiceNotes: VoiceNote[];
  dailySubmissions: Record<string, DailySubmission>;
  sprintScores: SprintScore[];
  customSlangSwaps: SlangSwapEntry[];
  activity: ActivityEvent[];
  friendTips?: FriendTip[];
  bossRaid?: BossRaidState;
}

export interface DailyChallengeTemplate {
  id: string;
  theme: string;
  tag: string;
  enPrompt: {
    title: string;
    instruction: string;
    targetWords: string[];
    level: CefrLevel;
    tip: string;
  };
  ptPrompt: {
    title: string;
    instruction: string;
    targetWords: string[];
    level: CefrLevel;
    tip: string;
  };
}

export interface ShadowingPrompt {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  title: string;
  text: string;
  translation: string;
  focusTip: string;
}

export interface SprintQuestion {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  prompt: string;
  hint: string;
  options: string[];
  answerIndex: number;
  note: string;
}

export interface ListeningLine {
  speaker: 'A' | 'B';
  speakerName: string;
  text: string;
  translation: string;
}

export interface ListeningEpisode {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  unitTag: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  lines: ListeningLine[];
  keyPhrases: { phrase: string; meaning: string }[];
  quiz: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }[];
}

export type NavTab = 'today' | 'grammar' | 'training' | 'listening' | 'trail' | 'boss' | 'flashcards' | 'stories' | 'voice' | 'coop' | 'calendar' | 'ai';
