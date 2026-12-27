import { LangCode } from '../types';
import { BUILTIN_SLANG_SWAPS, SPRINT_QUESTIONS } from '../data/challenges';
import { GRAMMAR_CODEX } from '../data/grammarCodex';
import { LISTENING_EPISODES } from '../data/listening';
import { RANDOM_AI_SCENARIOS } from '../data/randomTopics';
import { getTodayKey } from './srs';

function hashDate(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export interface FluencyPrompt432 {
  id: string;
  lang: LangCode;
  title: string;
  cue: string;
  powerPhrases: string[];
}

export const FLUENCY_432_PROMPTS: FluencyPrompt432[] = [
  // EN-CA
  { id: 'f432-en-1', lang: 'en-CA', title: 'A Weekend That Turned Out Better Than Planned', cue: 'Tell a real or imagined story about a weekend where plans changed unexpectedly—and ended up awesome.', powerPhrases: ['ended up', 'turned out to be', 'nevertheless'] },
  { id: 'f432-en-2', lang: 'en-CA', title: 'Why Living in Two Languages Changes You', cue: 'Talk about how learning English changes the way you think, listen to music, or see the world.', powerPhrases: ['in the long run', 'from my perspective', 'worthwhile'] },
  { id: 'f432-en-3', lang: 'en-CA', title: 'My Dream 5-Day Trip Across Canada', cue: 'Guide a friend from Vancouver or Banff to Montreal—describe food, weather, and sights.', powerPhrases: ['looking forward to', 'off the beaten path', 'breathtaking'] },
  { id: 'f432-en-4', lang: 'en-CA', title: 'Can Technology Replace Human Teachers?', cue: 'Weigh the pros and cons of AI tutors vs. learning with a real friend across time zones.', powerPhrases: ['double-edged sword', 'trade-off', 'to a certain extent'] },
  { id: 'f432-en-5', lang: 'en-CA', title: 'A Book, Movie, or Game I Never Forget', cue: 'Pitch your favourite story without spoiling the ending—explain why it stayed with you.', powerPhrases: ['lived up to the hype', 'plot twist', 'relatable'] },
  { id: 'f432-en-6', lang: 'en-CA', title: 'What Makes Brazilian Culture Unmistakable', cue: 'Explain Brazilian warmth, food, and social life to a curious Canadian or Scottish friend.', powerPhrases: ['come across as', 'take for granted', 'second nature'] },
  { id: 'f432-en-7', lang: 'en-CA', title: 'How I Beat Stress on a Packed Week', cue: 'Describe your realistic habits for staying focused and calm when deadlines pile up.', powerPhrases: ['pace yourself', 'recharge my batteries', 'bear in mind'] },
  { id: 'f432-en-8', lang: 'en-CA', title: 'If I Could Teleport Anywhere Tonight', cue: 'Imagine stepping through a portal for 24 hours—where do you go, eat, and explore?', powerPhrases: ['had I known', 'I’d rather', 'serendipity'] },
  { id: 'f432-en-9', lang: 'en-CA', title: 'A Skill That Took Patience to Click', cue: 'Talk about something that felt awkward at first until it suddenly clicked.', powerPhrases: ['get the hang of', 'pay off', 'in hindsight'] },
  { id: 'f432-en-10', lang: 'en-CA', title: 'Morning Coffee vs. Late-Night Focus', cue: 'Explain when you do your best work and how you protect your energy.', powerPhrases: ['whereas', 'recharge', 'cut back on'] },
  { id: 'f432-en-11', lang: 'en-CA', title: 'What Makes a City Feel Like Home', cue: 'Describe the cafés, parks, or neighbourhood details that make a place welcoming.', powerPhrases: ['neighbourhood', 'understated', 'sense of belonging'] },
  { id: 'f432-en-12', lang: 'en-CA', title: 'A Harmless Unpopular Opinion I Stand By', cue: 'Defend a funny everyday opinion politely and persuasively!', powerPhrases: ['hear me out', 'overrated', 'to be fair'] },
  // PT-BR
  { id: 'f432-pt-1', lang: 'pt-BR', title: 'Um Fim de Semana Inesquecível', cue: 'Conte sobre um sábado ou domingo marcante—onde foi, o que comeu e por que gostou.', powerPhrases: ['a gente', 'mesmo assim', 'valeu muito a pena'] },
  { id: 'f432-pt-2', lang: 'pt-BR', title: 'O Que Mais Me Chama Atenção no Brasil', cue: 'Fale sobre comidas, lugares, música ou expressões brasileiras que você adora.', powerPhrases: ['na minha opinião', 'que legal', 'com vontade de'] },
  { id: 'f432-pt-3', lang: 'pt-BR', title: 'A Vida na Escócia Explicada em Português', cue: 'Conte para o Nic como são o clima, as cidades e a rotina aí na Escócia.', powerPhrases: ['por outro lado', 'pois é', 'apesar de'] },
  { id: 'f432-pt-4', lang: 'pt-BR', title: 'Um Perrengue Que Virou História Boa', cue: 'Conte um imprevisto engraçado de viagem ou do dia a dia que deu certo no final.', powerPhrases: ['perrengue', 'dar um jeito', 'no fim das contas'] },
  { id: 'f432-pt-5', lang: 'pt-BR', title: 'Meu Roteiro dos Sonhos pelo Brasil', cue: 'Se você pudesse viajar 10 dias pelo Brasil, que cidades escolheria e o que faria?', powerPhrases: ['se eu pudesse', 'pela primeira vez', 'inesquecível'] },
  { id: 'f432-pt-6', lang: 'pt-BR', title: 'Aprender um Idioma com um Amigo', cue: 'Fale sobre como estudar em dupla ajuda na constância rumo ao B2 e C1.', powerPhrases: ['constância', 'tomara que', 'tirar de letra'] },
  { id: 'f432-pt-7', lang: 'pt-BR', title: 'Um Filme ou Música Que Recomendo', cue: 'Indique uma banda, filme ou livro sem dar spoiler e explique por que gostou.', powerPhrases: ['vale muito a pena', 'sem dúvida', 'o que mais gostei'] },
  { id: 'f432-pt-8', lang: 'pt-BR', title: 'Cidade Grande ou Natureza Tranquila?', cue: 'Compare morar numa cidade agitada com viver perto das montanhas ou da praia.', powerPhrases: ['por outro lado', 'apesar de', 'no longo prazo'] },
];

const WEEKDAY_VIBES_PT = [
  'Domingo · Leitura Clássica & Café Sem Pressa',
  'Segunda · Novo Ciclo & Foco Fresco',
  'Terça · Dia de Listening & Pronúncia',
  'Quarta · Metade da Semana · Conversa com IA',
  'Quinta · Dia de Fluência 4/3/2 & Phrasal Verbs',
  'Sexta · Sprint Co-op & Gírias Reais',
  'Sábado · Imersão de Vídeo & Áudio Longo',
];

const WEEKDAY_VIBES_EN = [
  'Sunday · Classic Reading & Unhurried Coffee',
  'Monday · Fresh Weekly Momentum',
  'Tuesday · Listening & Shadowing Day',
  'Wednesday · Midweek AI Improv & Writing',
  'Thursday · 4/3/2 Fluency & Idioms Day',
  'Friday · Co-op Sprint & Slang Swap',
  'Saturday · Video Immersion & Voice Exchange',
];

export function getTimeGreeting(uiLang: 'pt' | 'en'): string {
  const hr = new Date().getHours();
  if (uiLang === 'pt') {
    if (hr < 12) return 'Bom dia';
    if (hr < 18) return 'Boa tarde';
    return 'Boa noite';
  }
  if (hr < 12) return 'Good morning';
  if (hr < 18) return 'Good afternoon';
  return 'Good evening';
}

export function getDailyBundle(
  lang: LangCode,
  dateKey = getTodayKey(),
  completedListeningIds: string[] = []
) {
  const dow = new Date(`${dateKey}T12:00:00`).getDay();
  const h = hashDate(`${dateKey}_${lang}`);
  const hShared = hashDate(dateKey);

  const grammarPool = GRAMMAR_CODEX.filter((g) => g.lang === lang);
  const allListening = LISTENING_EPISODES.filter((e) => e.lang === lang);
  const freshListening = allListening.filter((e) => !completedListeningIds.includes(e.id));
  const listeningPool = freshListening.length ? freshListening : allListening;
  const fluencyPool = FLUENCY_432_PROMPTS.filter((f) => f.lang === lang);
  const aiPool = RANDOM_AI_SCENARIOS.filter((s) => s.lang === lang);
  const sprintPool = SPRINT_QUESTIONS[lang];

  // Deterministic 5 daily sprint questions rotated cleanly every day!
  const dailySprint = [...sprintPool]
    .map((q, idx) => ({ q, sortKey: hashDate(`${dateKey}_${q.id}_${idx}`) }))
    .sort((a, b) => a.sortKey - b.sortKey)
    .slice(0, 5)
    .map((x) => x.q);

  // Expedition Day Counter (Day 1 = Dec 27, 2026)
  const startMs = new Date('2026-12-27T00:00:00').getTime();
  const nowMs = new Date(`${dateKey}T12:00:00`).getTime();
  const expeditionDay = Math.max(1, Math.floor((nowMs - startMs) / (1000 * 60 * 60 * 24)) + 1);

  return {
    dateKey,
    expeditionDay,
    weekdayVibePt: WEEKDAY_VIBES_PT[dow],
    weekdayVibeEn: WEEKDAY_VIBES_EN[dow],
    dailySlang: BUILTIN_SLANG_SWAPS[hShared % BUILTIN_SLANG_SWAPS.length],
    dailyGrammar: grammarPool[h % grammarPool.length],
    dailyListening: listeningPool[(h + 3) % listeningPool.length],
    dailyFluency: fluencyPool[(h + 5) % fluencyPool.length],
    dailyAiScenario: aiPool[(h + 7) % aiPool.length],
    dailySprint,
  };
}
