import { CefrLevel } from '../types';

export interface CurriculumUnit {
  unit: number; // 1..13 (13 = C1 Stretch Bonus!)
  monthLabelPt: string;
  monthLabelEn: string;
  level: CefrLevel;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'C1';
  titlePt: string;
  titleEn: string;
  focusPt: string;
  focusEn: string;
  enDeck: string;
  ptDeck: string;
  enListeningId?: string;
  ptListeningId?: string;
}

export const CURRICULUM_2027: CurriculumUnit[] = [
  {
    unit: 1,
    monthLabelPt: 'Mês 1 · Jan 2027',
    monthLabelEn: 'Month 1 · Jan 2027',
    level: 'A1',
    quarter: 'Q1',
    titlePt: 'Cumprimentos, Cafés e Sobrevivência',
    titleEn: 'Greetings, Cafés & First Conversations',
    focusPt: 'Pedidos educados, apresentações e expressões essenciais do dia a dia.',
    focusEn: 'Polite ordering, warm greetings, and essential survival phrases.',
    enDeck: 'U1 · Greetings & Cafés (A1)',
    ptDeck: 'U1 · Cumprimentos e Padaria (A1)',
  },
  {
    unit: 2,
    monthLabelPt: 'Mês 2 · Fev 2027',
    monthLabelEn: 'Month 2 · Feb 2027',
    level: 'A1',
    quarter: 'Q1',
    titlePt: 'Casa, Rotina e Cidade',
    titleEn: 'Home, Routines & Getting Around',
    focusPt: 'Rotina diária, horários, transporte e pedir direções com clareza.',
    focusEn: 'Daily habits, time, transit, and asking for directions naturally.',
    enDeck: 'U2 · Routine & Directions (A1)',
    ptDeck: 'U2 · Rotina e Cidade (A1)',
  },
  {
    unit: 3,
    monthLabelPt: 'Mês 3 · Mar 2027',
    monthLabelEn: 'Month 3 · Mar 2027',
    level: 'A1',
    quarter: 'Q1',
    titlePt: 'Comida, Compras e Convites',
    titleEn: 'Food, Shopping & Making Plans',
    focusPt: 'Falar do que você gosta, combinar programas e fazer compras.',
    focusEn: 'Preferences, markets, prices, and inviting friends out.',
    enDeck: 'U3 · Food & Plans (A1)',
    ptDeck: 'U3 · Comida e Convites (A1)',
  },
  {
    unit: 4,
    monthLabelPt: 'Mês 4 · Abr 2027',
    monthLabelEn: 'Month 4 · Apr 2027',
    level: 'A2',
    quarter: 'Q2',
    titlePt: 'Fins de Semana e Passado',
    titleEn: 'Weekends & Telling Past Stories',
    focusPt: 'Contar o que aconteceu ontem, viagens curtas e memórias.',
    focusEn: 'Describing past events, weekend trips, and easy timelines.',
    enDeck: 'U4 · Past & Weekends (A2)',
    ptDeck: 'U4 · Passado e Viagens (A2)',
  },
  {
    unit: 5,
    monthLabelPt: 'Mês 5 · Mai 2027',
    monthLabelEn: 'Month 5 · May 2027',
    level: 'A2',
    quarter: 'Q2',
    titlePt: 'Clima, Estações e Natureza',
    titleEn: 'Weather, Seasons & Outdoors',
    focusPt: 'Inverno canadense, verão brasileiro, parques e natureza.',
    focusEn: 'Canadian winters, Brazilian beaches, parks, and outdoor life.',
    enDeck: 'U5 · Weather & Outdoors (A2)',
    ptDeck: 'U5 · Clima e Natureza (A2)',
  },
  {
    unit: 6,
    monthLabelPt: 'Mês 6 · Jun 2027',
    monthLabelEn: 'Month 6 · Jun 2027',
    level: 'A2',
    quarter: 'Q2',
    titlePt: 'Emoções, Saúde e Imprevistos',
    titleEn: 'Feelings, Health & Everyday Hiccups',
    focusPt: 'Expressar sentimentos, dar conselhos simples e resolver perrengues.',
    focusEn: 'Expressing emotions, giving simple advice, and handling hiccups.',
    enDeck: 'U6 · Feelings & Health (A2)',
    ptDeck: 'U6 · Saúde e Sentimentos (A2)',
  },
  {
    unit: 7,
    monthLabelPt: 'Mês 7 · Jul 2027',
    monthLabelEn: 'Month 7 · Jul 2027',
    level: 'B1',
    quarter: 'Q3',
    titlePt: 'Trabalho Remoto, Estudos e Opiniões',
    titleEn: 'Work, Study & Sharing Opinions',
    focusPt: 'Explicar projetos, concordar/discordar com educação e organizar ideias.',
    focusEn: 'Discussing projects, polite opinions, and structured explanations.',
    enDeck: 'U7 · Work & Opinions (B1)',
    ptDeck: 'U7 · Trabalho e Opiniões (B1)',
  },
  {
    unit: 8,
    monthLabelPt: 'Mês 8 · Ago 2027',
    monthLabelEn: 'Month 8 · Aug 2027',
    level: 'B1',
    quarter: 'Q3',
    titlePt: 'Cultura, Música, Filmes e Viagens',
    titleEn: 'Culture, Media & Deeper Travel',
    focusPt: 'Resenhar filmes e músicas, comparar culturas e narrar experiências.',
    focusEn: 'Reviewing films and music, cultural contrasts, and vivid stories.',
    enDeck: 'U8 · Culture & Media (B1)',
    ptDeck: 'U8 · Cultura e Lazer (B1)',
  },
  {
    unit: 9,
    monthLabelPt: 'Mês 9 · Set 2027',
    monthLabelEn: 'Month 9 · Sep 2027',
    level: 'B1',
    quarter: 'Q3',
    titlePt: 'Gírias Reais e Conversa Natural',
    titleEn: 'Real Slang, Phrasal Verbs & Flow',
    focusPt: 'Falar como nativo: canadianismos, phrasal verbs e expressões brasileiras.',
    focusEn: 'Sounding natural: Canadianisms, phrasal verbs, and Brazilian warmth.',
    enDeck: 'U9 · Canadianisms & Phrasal Verbs (B1)',
    ptDeck: 'U9 · Brasil Real e Gírias (B1)',
  },
  {
    unit: 10,
    monthLabelPt: 'Mês 10 · Out 2027',
    monthLabelEn: 'Month 10 · Oct 2027',
    level: 'B2',
    quarter: 'Q4',
    titlePt: 'Nuance, Diplomacia e Argumentação',
    titleEn: 'Nuance, Hedging & Persuasion',
    focusPt: 'Conectores B2, suavizar críticas, argumentar com precisão.',
    focusEn: 'B2 connectors, diplomatic phrasing, and clear persuasion.',
    enDeck: 'U10 · B2 Nuance & Connectors (B2)',
    ptDeck: 'U10 · Conectores e Subjuntivo (B2)',
  },
  {
    unit: 11,
    monthLabelPt: 'Mês 11 · Nov 2027',
    monthLabelEn: 'Month 11 · Nov 2027',
    level: 'B2',
    quarter: 'Q4',
    titlePt: 'Tecnologia, Sociedade e Futuro',
    titleEn: 'Tech, Society & Big Ideas',
    focusPt: 'Debater temas atuais, hipóteses e prós e contras com fluidez.',
    focusEn: 'Debating modern topics, hypotheticals, and trade-offs fluently.',
    enDeck: 'U11 · Modern World & Debate (B2)',
    ptDeck: 'U11 · Ideias, Futuro e Debate (B2)',
  },
  {
    unit: 12,
    monthLabelPt: 'Mês 12 · Dez 2027',
    monthLabelEn: 'Month 12 · Dec 2027',
    level: 'B2',
    quarter: 'Q4',
    titlePt: 'Narrativa Fluente e Maestria B2',
    titleEn: 'Idiomatic Storytelling & B2 Mastery',
    focusPt: 'Humor sutil, expressões idiomáticas e conversas longas sem travar.',
    focusEn: 'Subtle humour, idioms, and effortless long-form conversations.',
    enDeck: 'U12 · B2 Idioms & Mastery (B2)',
    ptDeck: 'U12 · Fluência e Expressividade (B2)',
  },
  {
    unit: 13,
    monthLabelPt: 'Bônus · Rumo ao C1',
    monthLabelEn: 'Bonus · C1 Stretch',
    level: 'C1',
    quarter: 'C1',
    titlePt: 'Subtexto, Ironia Sutil e Fluência C1',
    titleEn: 'Subtext, Dry Wit & C1 Fluency',
    focusPt: 'Ler nas entrelinhas, vocabulário preciso, nuances culturais e fala natural sem esforço.',
    focusEn: 'Reading between the lines, precision idioms, cultural nuance, and effortless speaking.',
    enDeck: 'U13 · C1 Stretch & Nuance (C1)',
    ptDeck: 'U13 · Bônus C1 e Sutilezas (C1)',
  },
];

export function daysUntilEndOf2027(): number {
  const target = new Date('2027-12-31T23:59:59');
  const now = new Date();
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}
