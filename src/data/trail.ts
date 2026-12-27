import { CefrLevel, PlayerProfile } from '../types';

export type TrailNodeKind =
  | 'cards'
  | 'grammar'
  | 'listening'
  | 'story'
  | 'classic'
  | 'ai'
  | 'voice'
  | 'video'
  | 'sprint'
  | 'chest'
  | 'boss';

export interface TrailNode {
  id: string;
  order: number; // 1..120
  level: CefrLevel;
  biome: number; // 1..5
  zoneTitlePt: string;
  zoneTitleEn: string;
  kind: TrailNodeKind;
  titlePt: string;
  titleEn: string;
  descPt: string;
  descEn: string;
  minutes: number;
  xp: number;
  enDeck?: string;
  ptDeck?: string;
  enStoryId?: string;
  ptStoryId?: string;
  enListeningId?: string;
  ptListeningId?: string;
  enGrammarId?: string;
  ptGrammarId?: string;
  treasureQuote?: { en: string; pt: string; note: string };
}

export interface TrailBiome {
  biome: number;
  level: CefrLevel;
  badge: string;
  namePt: string;
  nameEn: string;
  subtitlePt: string;
  subtitleEn: string;
  durationHintPt: string;
  durationHintEn: string;
  accent: string;
  accentDark: string;
  glow: string;
  gradient: string;
  artKind: 'harbour' | 'forest' | 'skyline' | 'aurora' | 'cosmos';
}

export const TRAIL_BIOMES: TrailBiome[] = [
  {
    biome: 1,
    level: 'A1',
    badge: 'BIOMA 1 · A1',
    namePt: 'Porto das Origens',
    nameEn: 'Harbor of Beginnings',
    subtitlePt: 'Primeiras conversas, padarias, cafés, ruas, compras e ritmo essencial.',
    subtitleEn: 'First warm chats, bakeries, cafés, streets, markets & core rhythm.',
    durationHintPt: '18 missões · ~1.5 mês',
    durationHintEn: '18 quests · ~1.5 months',
    accent: '#14d48f',
    accentDark: '#0a8f5e',
    glow: 'rgba(20, 212, 143, 0.55)',
    gradient: 'linear-gradient(135deg, #0b4f4a 0%, #0f766e 50%, #10b981 100%)',
    artKind: 'harbour',
  },
  {
    biome: 2,
    level: 'A2',
    badge: 'BIOMA 2 · A2',
    namePt: 'Vale das Histórias',
    nameEn: 'Valley of Stories',
    subtitlePt: 'Passado real, neve canadense, praias, sentimentos e seus primeiros clássicos.',
    subtitleEn: 'Real past stories, Canadian snow, beaches, empathy & first classics.',
    durationHintPt: '22 missões · ~2 meses',
    durationHintEn: '22 quests · ~2 months',
    accent: '#38bdf8',
    accentDark: '#0284c7',
    glow: 'rgba(56, 189, 248, 0.55)',
    gradient: 'linear-gradient(135deg, #0c335c 0%, #0369a1 55%, #0ea5e9 100%)',
    artKind: 'forest',
  },
  {
    biome: 3,
    level: 'B1',
    badge: 'BIOMA 3 · B1 · 3 MESES',
    namePt: 'Metrópole das Vozes',
    nameEn: 'Metropolis of Voices',
    subtitlePt: 'Jornada longa de 3 meses: trabalho remoto, phrasal verbs, subjuntivo inicial, cultura e clássicos.',
    subtitleEn: 'Deep 3-month quest: remote work, phrasal verbs, subjunctive foundations, culture & classics.',
    durationHintPt: '30 missões · ~3 meses',
    durationHintEn: '30 quests · ~3 months',
    accent: '#ff5e48',
    accentDark: '#c93723',
    glow: 'rgba(255, 94, 72, 0.55)',
    gradient: 'linear-gradient(135deg, #5c1927 0%, #b91c1c 50%, #f97316 100%)',
    artKind: 'skyline',
  },
  {
    biome: 4,
    level: 'B2',
    badge: 'BIOMA 4 · B2 · META DEZ 2027',
    namePt: 'Cordilheira da Fluência',
    nameEn: 'Peaks of Fluency (2027 Goal)',
    subtitlePt: '30 missões intensas: conectores B2, debates, diplomacia, podcasts rápidos e grandes clássicos!',
    subtitleEn: '30 rich quests: B2 connectors, diplomacy, modern debates, fast podcasts & iconic classics!',
    durationHintPt: '30 missões · ~3.5 meses',
    durationHintEn: '30 quests · ~3.5 months',
    accent: '#ffb800',
    accentDark: '#c78600',
    glow: 'rgba(255, 184, 0, 0.55)',
    gradient: 'linear-gradient(135deg, #522905 0%, #b45309 50%, #f59e0b 100%)',
    artKind: 'aurora',
  },
  {
    biome: 5,
    level: 'C1',
    badge: 'BIOMA 5 · C1 · CUME ESTELAR',
    namePt: 'Cidadela Estelar C1',
    nameEn: 'Starlight C1 Citadel',
    subtitlePt: 'Subtexto, inversão retórica, humor sutil, sotaques regionais e domínio avançado bilíngue.',
    subtitleEn: 'Subtext, negative inversion, dry wit, regional voices & effortless C1 mastery.',
    durationHintPt: '20 missões · ~2 meses',
    durationHintEn: '20 quests · ~2 months',
    accent: '#a855f7',
    accentDark: '#6d28d9',
    glow: 'rgba(168, 85, 247, 0.58)',
    gradient: 'linear-gradient(135deg, #1e104d 0%, #5b21b6 50%, #ec4899 100%)',
    artKind: 'cosmos',
  },
];

interface ZoneSpec {
  biome: number;
  level: CefrLevel;
  zonePt: string;
  zoneEn: string;
  quests: Array<
    Omit<TrailNode, 'id' | 'order' | 'level' | 'biome' | 'zoneTitlePt' | 'zoneTitleEn'>
  >;
}

const ZONES: ZoneSpec[] = [
  // ================= BIOME 1: A1 (18 QUESTS — 3 ZONES) =================
  {
    biome: 1,
    level: 'A1',
    zonePt: 'Zona 1.1 · Primeiros Cumprimentos & Cafés',
    zoneEn: 'Zone 1.1 · First Greetings & Cafés',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Cumprimentos & Padaria', titleEn: 'Cards: Greetings & Café', descPt: 'Aprenda os cumprimentos e pedidos essenciais.', descEn: 'Learn warm greetings and polite café orders.', minutes: 20, xp: 25, enDeck: 'U1 · Greetings & Cafés (A1)', ptDeck: 'U1 · Cumprimentos e Padaria (A1)' },
      { kind: 'grammar', titlePt: 'Grimório: Ser, Estar & Base', titleEn: 'Codex: Core Basics & Ser/Estar', descPt: 'Domine a estrutura básica sem travar.', descEn: 'Lock in core everyday sentence patterns.', minutes: 15, xp: 30, enGrammarId: 'gr-en-a2-1', ptGrammarId: 'gr-pt-a1-1' },
      { kind: 'listening', titlePt: 'Listening: Primeiro Pedido Real', titleEn: 'Listening: First Café Dialogue', descPt: 'Ouça duas pessoas conversando devagar.', descEn: 'Listen to a clear slow 2-speaker dialogue.', minutes: 20, xp: 35, enListeningId: 'lis-en-a2', ptListeningId: 'lis-pt-a1' },
      { kind: 'story', titlePt: 'História: Café em Ottawa / Padaria SP', titleEn: 'Story: Ottawa Café / São Paulo Padaria', descPt: 'Leia com áudio e salve palavras novas.', descEn: 'Read along with narration and save vocab.', minutes: 20, xp: 35, enStoryId: 'story-enca-a1', ptStoryId: 'story-ptbr-1' },
      { kind: 'voice', titlePt: 'Pronúncia: Ritmo A1 (5 frases)', titleEn: 'Pronunciation: A1 Rhythm (5 drills)', descPt: 'Treine sua voz imitando o ritmo nativo.', descEn: 'Shadow 5 core sentences aloud.', minutes: 15, xp: 30 },
      { kind: 'chest', titlePt: 'Baú do Porto · Expressões Secretas', titleEn: 'Harbor Treasure Chest', descPt: 'Abra para ganhar +50 XP e uma gíria surpresa!', descEn: 'Open for +50 XP and a surprise local phrase!', minutes: 5, xp: 50, treasureQuote: { en: 'Double-double + Have a good one!', pt: 'Um pingado + Valeu!', note: 'Instant local warmth at any counter in Canada or Brazil!' } },
    ],
  },
  {
    biome: 1,
    level: 'A1',
    zonePt: 'Zona 1.2 · Ruas, Rotina & Transporte',
    zoneEn: 'Zone 1.2 · Streets, Routine & Transit',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Rotina & Direções', titleEn: 'Cards: Routine & Directions', descPt: 'Horas, transporte, bairros e orientações.', descEn: 'Time, transit, neighbourhoods & directions.', minutes: 20, xp: 25, enDeck: 'U2 · Routine & Directions (A1)', ptDeck: 'U2 · Rotina e Cidade (A1)' },
      { kind: 'cards', titlePt: 'Cards: Contrações & Base Viva', titleEn: 'Cards: Contractions & Daily Glue', descPt: 'Domine no/na/do/da e expressões cotidianas.', descEn: 'Master essential daily connectors & phrases.', minutes: 20, xp: 25, enDeck: 'U2 · Routine & Directions (A1)', ptDeck: 'A1–A2 · Contrações & Base' },
      { kind: 'story', titlePt: 'História: Biblioteca de Toronto / BH', titleEn: 'Story: Toronto Library / Belo Horizonte', descPt: 'Acompanhe um passeio pedindo direções.', descEn: 'Follow a real city walk asking directions.', minutes: 20, xp: 35, enStoryId: 'story-enca-u2', ptStoryId: 'story-ptbr-u2' },
      { kind: 'ai', titlePt: 'Roleplay IA: Perdido na Cidade', titleEn: 'AI Roleplay: Asking Directions', descPt: 'Troque 4 mensagens improvisadas com a IA!', descEn: 'Exchange 4 spontaneous messages with AI!', minutes: 20, xp: 40 },
      { kind: 'video', titlePt: 'Imersão Vídeo: Canal A1 (15 min)', titleEn: 'Video Immersion: A1 Channel (15m)', descPt: 'Assista um vídeo curto e salve 3 palavras.', descEn: 'Watch a short learner video & catch 3 words.', minutes: 20, xp: 35 },
      { kind: 'sprint', titlePt: 'Sprint Rápido: Desafio A1', titleEn: 'Quick Sprint: A1 Challenge', descPt: 'Teste sua velocidade em 5 perguntas!', descEn: 'Test speed & accuracy in 5 rapid questions!', minutes: 10, xp: 30 },
    ],
  },
  {
    biome: 1,
    level: 'A1',
    zonePt: 'Zona 1.3 · Mercados, Convites & Chefe A1',
    zoneEn: 'Zone 1.3 · Markets, Invites & A1 Boss',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Comida, Preços & Convites', titleEn: 'Cards: Food, Prices & Plans', descPt: 'Combine programas e peça pratos típicos.', descEn: 'Make plans and order iconic local foods.', minutes: 20, xp: 25, enDeck: 'U3 · Food & Plans (A1)', ptDeck: 'U3 · Comida e Convites (A1)' },
      { kind: 'story', titlePt: 'História: Velha Quebec / Ipanema', titleEn: 'Story: Old Quebec / Ipanema Sunday', descPt: 'Poutine em Quebec ou água de coco no Rio.', descEn: 'Warm poutine in Quebec or coconut water in Rio.', minutes: 20, xp: 35, enStoryId: 'story-enca-u3', ptStoryId: 'story-ptbr-2' },
      { kind: 'voice', titlePt: 'Áudio ao Parceiro: Seu Dia em 20s', titleEn: 'Partner Voice Note: 20s Greeting', descPt: 'Mande um áudio real e receba dicas!', descEn: 'Send a real mic clip and get partner tips!', minutes: 15, xp: 35 },
      { kind: 'ai', titlePt: 'Chat IA Surpresa (Nível A1)', titleEn: 'Random AI Chat (A1)', descPt: 'Sorteie um tema aleatório e converse!', descEn: 'Roll a random A1 scenario and chat!', minutes: 20, xp: 40 },
      { kind: 'chest', titlePt: 'Baú da Despedida A1', titleEn: 'A1 Mastery Chest', descPt: 'Recompensa antes de enfrentar o Guardião A1!', descEn: 'Bonus loot before facing the A1 Guardian!', minutes: 5, xp: 50, treasureQuote: { en: 'Grab a bite — it’s my treat!', pt: 'Bora comer algo — hoje é por minha conta!', note: 'Warm generosity works in every hemisphere!' } },
      { kind: 'boss', titlePt: '⚔️ CHEFE DO PORTO A1 · Portal para A2!', titleEn: '⚔️ A1 HARBOR BOSS · Unlock A2!', descPt: 'Vença a batalha de 5 perguntas (3 corações) para cruzar ao Vale A2!', descEn: 'Win the 5-question 3-heart boss fight to unlock the A2 Valley!', minutes: 15, xp: 120 },
    ],
  },

  // ================= BIOME 2: A2 (22 QUESTS — 4 ZONES) =================
  {
    biome: 2,
    level: 'A2',
    zonePt: 'Zona 2.1 · Memórias & Fins de Semana',
    zoneEn: 'Zone 2.1 · Past Stories & Weekends',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Fins de Semana & Passado', titleEn: 'Cards: Past & Weekends', descPt: 'Verbos irregulares no passado e histórias.', descEn: 'Past-tense frames and catching up with friends.', minutes: 20, xp: 30, enDeck: 'U4 · Past & Weekends (A2)', ptDeck: 'U4 · Passado e Viagens (A2)' },
      { kind: 'grammar', titlePt: 'Grimório: Passado & Imperfeito', titleEn: 'Codex: Past Simple vs. Perfect / Imperfeito', descPt: 'Quando usar passado fechado vs. cena contínua.', descEn: 'Contrast finished past events with ongoing context.', minutes: 20, xp: 35, enGrammarId: 'gr-en-a2-1', ptGrammarId: 'gr-pt-a2-1' },
      { kind: 'listening', titlePt: 'Listening: Planos de Fim de Semana', titleEn: 'Listening: Weekend Plans', descPt: 'Modo Blind Listening + quiz de compreensão.', descEn: 'Blind-listen first, then reveal transcript!', minutes: 20, xp: 35, enListeningId: 'lis-en-a2', ptListeningId: 'lis-pt-a2' },
      { kind: 'story', titlePt: 'História: Stanley Park / Curitiba', titleEn: 'Story: Stanley Park / Curitiba', descPt: 'Caminhada em Vancouver ou capivaras em Curitiba.', descEn: 'Vancouver seawall walk or Curitiba capybaras.', minutes: 20, xp: 40, enStoryId: 'story-enca-a2', ptStoryId: 'story-ptbr-3' },
      { kind: 'ai', titlePt: 'Corretor IA: Conte seu Último Sábado', titleEn: 'AI Coach: Write About Last Saturday', descPt: 'Escreva 4 frases no passado e receba polimento!', descEn: 'Write 4 past-tense sentences for instant polish!', minutes: 20, xp: 40 },
    ],
  },
  {
    biome: 2,
    level: 'A2',
    zonePt: 'Zona 2.2 · Neve, Trilhas & Estações',
    zoneEn: 'Zone 2.2 · Snow, Trails & Seasons',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Clima, Neve & Natureza', titleEn: 'Cards: Weather & Outdoors', descPt: 'Toque, runners, drizzle, cachoeira, trilha.', descEn: 'Toque, runners, drizzle, waterfall & trails.', minutes: 20, xp: 30, enDeck: 'U5 · Weather & Outdoors (A2)', ptDeck: 'U5 · Clima e Natureza (A2)' },
      { kind: 'cards', titlePt: 'Cards: Por vs. Para & Tempo', titleEn: 'Cards: Time Phrases & Por/Para', descPt: 'Conecte ações no tempo com naturalidade.', descEn: 'Link time expressions and everyday actions.', minutes: 20, xp: 30, enDeck: 'U5 · Weather & Outdoors (A2)', ptDeck: 'A1–A2 · Passado & Por vs. Para' },
      { kind: 'story', titlePt: 'História: Neve em Banff / Floripa', titleEn: 'Story: Banff Snow / Floripa Waterfall', descPt: 'Descrições ricas de montanhas e litoral.', descEn: 'Vivid mountain snow & tropical island trail.', minutes: 20, xp: 40, enStoryId: 'story-enca-u5', ptStoryId: 'story-ptbr-u5' },
      { kind: 'voice', titlePt: 'Pronúncia: Canadian Raising / Vogais Nasais', titleEn: 'Shadowing: Key A2 Sounds', descPt: 'Treine sons marcantes de cada sotaque.', descEn: 'Drill signature accent sounds aloud.', minutes: 15, xp: 35 },
      { kind: 'video', titlePt: 'Vídeo Imersão: Natureza & Vlogs (20m)', titleEn: 'Video Lab: Travel Vlogs (20m)', descPt: 'Assista com legenda no idioma-alvo.', descEn: 'Watch with target-language captions & log.', minutes: 25, xp: 40 },
      { kind: 'chest', titlePt: 'Baú da Floresta · Segredo do Clima', titleEn: 'Pine Valley Chest', descPt: 'Abra para +50 XP e uma expressão de inverno/verão!', descEn: 'Open for +50 XP and a seasonal idiom!', minutes: 5, xp: 50, treasureQuote: { en: 'Bundle up — the wind chill is wild today!', pt: 'Leva casaco só por garantia!', note: 'Essential survival advice in Canada & Scotland!' } },
    ],
  },
  {
    biome: 2,
    level: 'A2',
    zonePt: 'Zona 2.3 · Saúde, Emoções & Empatia',
    zoneEn: 'Zone 2.3 · Health, Moods & Warmth',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Saúde & Sentimentos', titleEn: 'Cards: Feelings & Health', descPt: 'Under the weather, saudade, melhoras, alívio.', descEn: 'Under the weather, saudade, relief & empathy.', minutes: 20, xp: 30, enDeck: 'U6 · Feelings & Health (A2)', ptDeck: 'U6 · Saúde e Sentimentos (A2)' },
      { kind: 'story', titlePt: 'História: Domingo em Halifax / Mensagens', titleEn: 'Story: Slow Sunday in Halifax / Warm Chats', descPt: 'Empatia e conversas de apoio entre amigos.', descEn: 'Comforting stories of friendship & rest.', minutes: 20, xp: 40, enStoryId: 'story-enca-u6', ptStoryId: 'story-ptbr-u6' },
      { kind: 'ai', titlePt: 'Roleplay IA Aleatório (Nível A2)', titleEn: 'Random AI Scenario (A2)', descPt: 'Improviso em situações de viagem e dia a dia!', descEn: 'Handle a surprise everyday situation live!', minutes: 20, xp: 40 },
      { kind: 'sprint', titlePt: 'Duelo Sprint A2 (5 Perguntas)', titleEn: 'A2 Speed Sprint', descPt: 'Marque pontos no placar da dupla!', descEn: 'Post a fast score on the co-op board!', minutes: 10, xp: 35 },
      { kind: 'voice', titlePt: 'Áudio ao Parceiro: Planos da Semana', titleEn: 'Partner Voice Note: Weekly Plans', descPt: 'Grave 30 segundos sem ler roteiro!', descEn: 'Record 30s spontaneously for your friend!', minutes: 15, xp: 40 },
    ],
  },
  {
    biome: 2,
    level: 'A2',
    zonePt: 'Zona 2.4 · Primeiros Clássicos & Chefe A2 (Onde o Nic começa!)',
    zoneEn: 'Zone 2.4 · First Classics & A2 Gate',
    quests: [
      { kind: 'classic', titlePt: '★ Clássico: O Pequeno Príncipe — A Raposa', titleEn: '★ Classic: The Little Prince — The Fox', descPt: 'A cena eterna de Saint-Exupéry com glossário clicável.', descEn: 'Saint-Exupéry’s timeless chapter on taming & friendship.', minutes: 25, xp: 55, enStoryId: 'classic-little-prince-en', ptStoryId: 'classic-little-prince-pt' },
      { kind: 'classic', titlePt: '★ História Real: Santos Dumont / Terry Fox', titleEn: '★ True History: Santos Dumont / Terry Fox', descPt: 'Histórias reais emocionantes do Brasil e do Canadá!', descEn: 'Inspiring true pioneers from Canada and Brazil!', minutes: 25, xp: 55, enStoryId: 'classic-terry-fox-canada', ptStoryId: 'classic-santos-dumont' },
      { kind: 'cards', titlePt: 'Revisão Geral A2 (Modo Type Recall)', titleEn: 'A2 Mastery Review (Type Recall)', descPt: 'Ative o modo de escrita e revise 15 cards A2!', descEn: 'Toggle Type Recall and nail 15 A2 cards!', minutes: 25, xp: 45, enDeck: 'U6 · Feelings & Health (A2)', ptDeck: 'U6 · Saúde e Sentimentos (A2)' },
      { kind: 'ai', titlePt: 'Debate Leve com IA: Ponte para o B1', titleEn: 'AI Bridge Chat: Stepping into B1', descPt: 'Converse 6 turnos inteiros sem usar tradutor!', descEn: 'Sustain 6 full turns without translating!', minutes: 20, xp: 45 },
      { kind: 'chest', titlePt: 'Baú da Ponte B1', titleEn: 'B1 Bridge Treasure Chest', descPt: 'Prêmio especial antes do Chefe do Vale A2!', descEn: 'Special loot before the A2 Valley Boss!', minutes: 5, xp: 60, treasureQuote: { en: 'What is essential is invisible to the eye.', pt: 'O essencial é invisível aos olhos.', note: 'O Pequeno Príncipe — patience builds lasting mastery!' } },
      { kind: 'boss', titlePt: '⚔️ CHEFE DO VALE A2 · Portal para B1!', titleEn: '⚔️ A2 VALLEY BOSS · Unlock B1!', descPt: 'Derrote o Guardião A2 (5 perguntas · 3 corações) para entrar na Metrópole B1!', descEn: 'Defeat the A2 Guardian (5 questions · 3 hearts) to enter B1!', minutes: 15, xp: 140 },
    ],
  },

  // ================= BIOME 3: B1 (30 HUGE QUESTS — 3 FULL MONTHS OF B1!) =================
  {
    biome: 3,
    level: 'B1',
    zonePt: 'Zona 3.1 · Trabalho Remoto, Reuniões & Opiniões (Semanas 1–3)',
    zoneEn: 'Zone 3.1 · Remote Work & Opinions',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Trabalho Remoto & Equipe', titleEn: 'Cards: Work & Opinions', descPt: 'Touch base, on the same page, fair enough, home office.', descEn: 'Touch base, on the same page, fair enough & opinions.', minutes: 25, xp: 35, enDeck: 'U7 · Work & Opinions (B1)', ptDeck: 'U7 · Trabalho e Opiniões (B1)' },
      { kind: 'cards', titlePt: 'Cards: Carreira, Foco & Feedback', titleEn: 'Cards: Career & Remote Study', descPt: 'Vocabulário real de reuniões e produtividade.', descEn: 'Authentic remote work, goals & feedback vocab.', minutes: 25, xp: 35, enDeck: 'B1 · Career & Remote Study', ptDeck: 'B1 · Viagens, Trabalho & Cultura' },
      { kind: 'grammar', titlePt: 'Grimório B1: Modais no Passado / Futuro do Subjuntivo', titleEn: 'Codex B1: Past Modals / Futuro do Subjuntivo', descPt: 'Should have / might have (EN) · Quando eu for / vier (PT)!', descEn: 'Unlock Past Modals (EN) or Future Subjunctive (PT)!', minutes: 25, xp: 45, enGrammarId: 'gr-en-b1-1', ptGrammarId: 'gr-pt-b1-1' },
      { kind: 'listening', titlePt: 'Listening: Stand-Up Remoto / Música BR', titleEn: 'Listening: Remote Stand-Up / BR Music', descPt: 'Ouça em 1.0x sem legenda e faça o quiz!', descEn: 'Blind-listen at 1.0x and pass the check!', minutes: 20, xp: 40, enListeningId: 'lis-en-b1-1', ptListeningId: 'lis-pt-b1' },
      { kind: 'story', titlePt: 'História: Café Entre Fusos Horários', titleEn: 'Story: Coffee Across Time Zones', descPt: 'Como equipes canadenses e brasileiras colaboram.', descEn: 'Polite teamwork across Brazil, Canada & Scotland.', minutes: 25, xp: 45, enStoryId: 'story-enca-u7', ptStoryId: 'story-ptbr-u7' },
      { kind: 'ai', titlePt: 'Roleplay IA: Reunião / Entrevista B1', titleEn: 'AI Roleplay: Toronto Tech Interview', descPt: 'Apresente um projeto e responda perguntas ao vivo.', descEn: 'Pitch a project and answer follow-up questions.', minutes: 25, xp: 45 },
    ],
  },
  {
    biome: 3,
    level: 'B1',
    zonePt: 'Zona 3.2 · Phrasal Verbs & Conversa Real (Semanas 4–6)',
    zoneEn: 'Zone 3.2 · Phrasal Verbs & Natural Speech',
    quests: [
      { kind: 'cards', titlePt: 'Cards: 10 Phrasal Verbs Essenciais / Brasil Real', titleEn: 'Cards: Core Phrasal Verbs / Real Brazil', descPt: 'Give up, look after, turn down, run out of, cair a ficha!', descEn: 'Give up, turn down, run out of, bater um papo & dar conta!', minutes: 25, xp: 35, enDeck: 'B1 · Phrasal Verbs Mastery', ptDeck: 'B1 · Conversa Brasileira Real' },
      { kind: 'cards', titlePt: 'Cards: Canadianismos & Gírias B1', titleEn: 'Cards: Canadianisms & Slang B1', descPt: 'Keener, ended up, turn out, figure out, perrengue.', descEn: 'Keener, ended up, turn out, perrengue & quebrar o galho.', minutes: 25, xp: 35, enDeck: 'U9 · Canadianisms & Phrasal Verbs (B1)', ptDeck: 'U9 · Brasil Real e Gírias (B1)' },
      { kind: 'grammar', titlePt: 'Grimório B1: Gerúndio vs Infinitivo / Presente Subjuntivo', titleEn: 'Codex B1: Gerund vs Infinitive / Present Subjunctive', descPt: 'Stop doing vs stop to do · Quero que / Tomara que!', descEn: 'Master Gerund traps (EN) & Present Subjunctive (PT)!', minutes: 25, xp: 45, enGrammarId: 'gr-en-b1-2', ptGrammarId: 'gr-pt-b1-2' },
      { kind: 'listening', titlePt: 'Listening: Primeiro Inverno no Canadá', titleEn: 'Listening: First Canadian Winter / B1 Audio', descPt: 'Velocidade natural com expressões locais reais.', descEn: 'Natural speed packed with authentic local idioms.', minutes: 20, xp: 40, enListeningId: 'lis-en-b1-2', ptListeningId: 'lis-pt-b1' },
      { kind: 'story', titlePt: 'História: Robson Street / Perrengue em Salvador', titleEn: 'Story: Robson Street / Salvador Adventure', descPt: 'Narrativa cheia de phrasal verbs e humor natural.', descEn: 'Vivid narrative packed with natural everyday speech.', minutes: 25, xp: 45, enStoryId: 'story-enca-1', ptStoryId: 'story-ptbr-u9' },
      { kind: 'chest', titlePt: 'Baú da Metrópole · Ouro da Conversação', titleEn: 'Metropolis Treasure Chest', descPt: 'Ganhe +60 XP e um par de gírias CA ↔ BR!', descEn: 'Claim +60 XP and a golden CA ↔ BR slang pair!', minutes: 5, xp: 60, treasureQuote: { en: 'We ended up chatting for two hours!', pt: 'Acabamos batendo papo por duas horas — caiu a ficha!', note: 'Mastering natural storytelling verbs makes B1 flow!' } },
    ],
  },
  {
    biome: 3,
    level: 'B1',
    zonePt: 'Zona 3.3 · Cultura, Cinema, Música & Viagens (Semanas 7–8)',
    zoneEn: 'Zone 3.3 · Culture, Cinema, Music & Travel',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Cultura, Filmes & Música', titleEn: 'Cards: Culture & Media', descPt: 'Binge-watch, plot twist, catchy, show ao vivo, churrasco.', descEn: 'Binge-watch, plot twist, catchy, churrasco & live music.', minutes: 25, xp: 35, enDeck: 'U8 · Culture & Media (B1)', ptDeck: 'U8 · Cultura e Lazer (B1)' },
      { kind: 'cards', titlePt: 'Cards: Viagens pelo Canadá / Brasil', titleEn: 'Cards: Everyday Canada & Travel', descPt: 'Layover, parkade, hidden gem, roteiro, hospedagem.', descEn: 'Layover, parkade, hidden gem & Brazilian travel vocab.', minutes: 25, xp: 35, enDeck: 'B1 · Everyday Canada & Travel', ptDeck: 'B1 · Viagens, Trabalho & Cultura' },
      { kind: 'story', titlePt: 'História: Jazz em Victoria / Churrasco Mineiro', titleEn: 'Story: Victoria Jazz / Brazilian Churrasco', descPt: 'Bossa nova no Pacífico e tardes longas de churrasco.', descEn: 'Pacific island jazz & unhurried Brazilian afternoons.', minutes: 25, xp: 45, enStoryId: 'story-enca-u8', ptStoryId: 'story-ptbr-4' },
      { kind: 'video', titlePt: 'Vídeo Lab: CBC News / Travel Vlog (25m)', titleEn: 'Video Lab: CBC News / Brazil Vlog (25m)', descPt: 'Assista um vídeo nativo e capture 5 expressões nos cards!', descEn: 'Watch a real native video & capture 5 expressions!', minutes: 30, xp: 50 },
      { kind: 'voice', titlePt: 'Áudio ao Parceiro: Resenha de Filme/Música', titleEn: 'Partner Voice Note: Movie/Song Review', descPt: 'Grave 45 segundos recomendando algo que você curtiu!', descEn: 'Record 45s reviewing a film, show, or album!', minutes: 20, xp: 45 },
      { kind: 'ai', titlePt: 'Chat IA Aleatório: Debate de Cinema', titleEn: 'Random AI Chat: Culture & Media', descPt: 'Sorteie um assunto cultural e pratique improviso!', descEn: 'Roll a surprise cultural topic & improvise!', minutes: 20, xp: 45 },
    ],
  },
  {
    biome: 3,
    level: 'B1',
    zonePt: 'Zona 3.4 · Falsos Cognatos, Condicionais & Precisão (Semanas 9–10)',
    zoneEn: 'Zone 3.4 · False Friends & Precision',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Falsos Cognatos (Armadilhas Reais!)', titleEn: 'Cards: False Friends (PT ↔ EN Traps)', descPt: 'Elimine os erros clássicos entre português e inglês!', descEn: 'Eliminate classic traps like puxar/push & actually/atualmente!', minutes: 25, xp: 40, enDeck: 'Bonus · False Friends (B1–B2)', ptDeck: 'Bonus · Falsos Cognatos (A2–B2)' },
      { kind: 'cards', titlePt: 'Cards: Gramática B1 em Ação', titleEn: 'Cards: B1 Grammar & Celpe-Bras Base', descPt: 'Estruturas que separam A2 de B1 sólido.', descEn: 'Core structures bridging A2 into rock-solid B1.', minutes: 25, xp: 40, enDeck: 'B1 · Grammar in Action', ptDeck: 'B1 · Subjuntivo & Celpe-Bras Base' },
      { kind: 'grammar', titlePt: 'Grimório B1: Second Conditional / Coesão', titleEn: 'Codex B1: Second Conditional & Cohesion', descPt: 'Fale de hipóteses, sonhos e conselhos com precisão.', descEn: 'Express hypothetical dreams & structured arguments.', minutes: 25, xp: 45, enGrammarId: 'gr-en-b1-3', ptGrammarId: 'gr-pt-b1-1' },
      { kind: 'voice', titlePt: 'Shadowing B1: 8 Frases no Ritmo Natural', titleEn: 'Shadowing B1: 8 Natural Sentences', descPt: 'Chegue acima de 80% de precisão na pronúncia!', descEn: 'Hit 80%+ pronunciation match across 8 B1 drills!', minutes: 20, xp: 45 },
      { kind: 'ai', titlePt: 'Corretor IA: Escreva 1 Parágrafo B1 Completo', titleEn: 'AI Coach: Write a Full B1 Paragraph', descPt: 'Use a Ideia Aleatória e corrija cada detalhe!', descEn: 'Roll a random writing prompt & polish to B1+!', minutes: 25, xp: 45 },
      { kind: 'chest', titlePt: 'Baú dos Falsos Amigos', titleEn: 'False Friends Treasure Chest', descPt: '+65 XP e dica de ouro para nunca mais errar!', descEn: '+65 XP and a golden anti-trap tip!', minutes: 5, xp: 65, treasureQuote: { en: 'Actually = na verdade · Currently = atualmente!', pt: 'Puxar = pull · Empurrar = push!', note: 'Zero false-friend slips = instant B1+ credibility!' } },
    ],
  },
  {
    biome: 3,
    level: 'B1',
    zonePt: 'Zona 3.5 · Clássicos B1 & Fortaleza do Chefe B1 (Semanas 11–12)',
    zoneEn: 'Zone 3.5 · B1 Classics & B1 Boss Fortress',
    quests: [
      { kind: 'classic', titlePt: '★ Clássico Canadense: Anne of Green Gables', titleEn: '★ Canadian Classic: Anne of Green Gables', descPt: 'Obra-prima da Ilha do Príncipe Eduardo (Canadá)!', descEn: 'Lucy Maud Montgomery’s beloved Canadian classic!', minutes: 30, xp: 60, enStoryId: 'classic-anne-green-gables', ptStoryId: 'classic-machado-agulha-linha' },
      { kind: 'classic', titlePt: '★ Clássico: Terry Fox / Machado de Assis', titleEn: '★ Classic: Terry Fox / Machado de Assis', descPt: 'Leitura profunda para consolidar vocabulário B1.', descEn: 'Deep cultural reading to cement B1 mastery.', minutes: 30, xp: 60, enStoryId: 'classic-terry-fox-canada', ptStoryId: 'classic-machado-agulha-linha' },
      { kind: 'ai', titlePt: 'IA Gerador: Crie uma História B1 Sob Medida', titleEn: 'AI Generator: Create a Custom B1 Story', descPt: 'Sorteie um Tema Surpresa, gere e leia sua própria história!', descEn: 'Roll a Surprise Topic, generate & read your own story!', minutes: 25, xp: 55 },
      { kind: 'sprint', titlePt: 'Maratona Sprint B1 (2 Rodadas)', titleEn: 'B1 Sprint Marathon (2 Rounds)', descPt: 'Prove agilidade em gramática, gírias e falsos cognatos!', descEn: 'Prove speed across grammar, slang & false friends!', minutes: 15, xp: 50 },
      { kind: 'voice', titlePt: 'Áudio Co-op: História de 1 Minuto Sem Pausa', titleEn: 'Co-op Voice: 1-Minute Unscripted Story', descPt: 'Conte um perrengue real ao parceiro em 60 segundos!', descEn: 'Tell a real funny mishap in 60 seconds flat!', minutes: 20, xp: 55 },
      { kind: 'boss', titlePt: '⚔️ FORTALEZA CHEFE B1 · Portal para B2!', titleEn: '⚔️ B1 METROPOLIS BOSS · Unlock B2!', descPt: 'Vença a batalha B1 (5 perguntas · 3 corações) para subir à Cordilheira B2!', descEn: 'Conquer the B1 Boss Battle to ascend to the B2 Peaks!', minutes: 20, xp: 180 },
    ],
  },

  // ================= BIOME 4: B2 — 2027 GOAL (30 HUGE QUESTS — 3.5 MONTHS!) =================
  {
    biome: 4,
    level: 'B2',
    zonePt: 'Zona 4.1 · Conectores B2, Contraste & Subjuntivo Vivo',
    zoneEn: 'Zone 4.1 · B2 Connectors & Live Subjunctive',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Conectores & Precisão B2', titleEn: 'Cards: B2 Connectors & Precision', descPt: 'Nevertheless, whereas, worthwhile, take into account, embora.', descEn: 'Nevertheless, whereas, worthwhile, embora & tomara que.', minutes: 25, xp: 40, enDeck: 'U10 · B2 Nuance & Connectors (B2)', ptDeck: 'U10 · Conectores e Subjuntivo (B2)' },
      { kind: 'cards', titlePt: 'Cards: Estruturas Gramaticais B2', titleEn: 'Cards: Nuanced B2 Grammar Frames', descPt: 'Mixed Conditionals, causatives, passive reporting & infinitivo pessoal!', descEn: 'Mixed Conditionals, causatives & Portuguese Personal Infinitive!', minutes: 25, xp: 40, enDeck: 'B2 · Nuanced Grammar Frames', ptDeck: 'B2 · Subjuntivo & Argumentação' },
      { kind: 'grammar', titlePt: 'Grimório B2: Third & Mixed Conditionals / Imperfeito Subjuntivo', titleEn: 'Codex B2: Mixed Conditionals / Imperfeito Subjuntivo', descPt: 'A gramática exata que define um falante B2 confiante!', descEn: 'The exact grammar that defines confident B2 fluency!', minutes: 25, xp: 55, enGrammarId: 'gr-en-b2-1', ptGrammarId: 'gr-pt-b2-1' },
      { kind: 'story', titlePt: 'Ensaio B2: Montreal Subterrânea / Paraty', titleEn: 'B2 Essay: Underground Montreal / Paraty', descPt: 'Leitura rica em conectores e ritmo B2.', descEn: 'Rich B2 cultural essay packed with transitions.', minutes: 25, xp: 50, enStoryId: 'story-enca-2', ptStoryId: 'story-ptbr-u10' },
      { kind: 'ai', titlePt: 'Corretor IA: Reescreva 1 Texto de B1 para B2', titleEn: 'AI Coach: Upgrade a B1 Paragraph to B2', descPt: 'Escreva com conectores B2 e confira seu nível estimado!', descEn: 'Use 3 B2 connectors and test your CEFR estimate!', minutes: 25, xp: 50 },
      { kind: 'chest', titlePt: 'Baú da Aurora · Conectores de Ouro', titleEn: 'Aurora Peaks Chest', descPt: '+70 XP e fórmula de ouro para parecer B2 instantaneamente!', descEn: '+70 XP and an instant B2 fluency formula!', minutes: 5, xp: 70, treasureQuote: { en: 'Whereas Toronto freezes, Vancouver stays mild — nevertheless, both thrive!', pt: 'Apesar de morarmos longe, a gente tira o B2 de letra!', note: 'Contrast + concession = unmistakable B2 sophistication!' } },
    ],
  },
  {
    biome: 4,
    level: 'B2',
    zonePt: 'Zona 4.2 · Phrasal Verbs Avançados, Diplomacia & Hedging',
    zoneEn: 'Zone 4.2 · Advanced Phrasal Verbs & Diplomacy',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Phrasal Verbs de 3 Palavras B2', titleEn: 'Cards: Advanced B2 Phrasal Verbs', descPt: 'Put up with, come up with, face up to, brush up on, follow through.', descEn: 'Put up with, come up with, face up to & follow through.', minutes: 25, xp: 40, enDeck: 'B2 · Advanced Phrasal Verbs', ptDeck: 'B2 · Subjuntivo & Argumentação' },
      { kind: 'cards', titlePt: 'Cards: Diplomacia Canadense & Hedging', titleEn: 'Cards: Diplomacy & Polite Hedging', descPt: 'To a certain extent, I see where you’re coming from, bear in mind.', descEn: 'Master diplomatic disagreement & balanced B2 nuance.', minutes: 25, xp: 40, enDeck: 'B2 · Diplomacy & Hedging', ptDeck: 'U11 · Ideias, Futuro e Debate (B2)' },
      { kind: 'grammar', titlePt: 'Grimório B2: Causatives & Passiva de Relato', titleEn: 'Codex B2: Causatives & Reporting Passives', descPt: 'Get something done · It is widely believed that...', descEn: 'Sound objective, fluent, and crisp in B2 speech & writing.', minutes: 25, xp: 50, enGrammarId: 'gr-en-b2-2', ptGrammarId: 'gr-pt-b2-1' },
      { kind: 'voice', titlePt: 'Shadowing B2: Cadência Diplomática', titleEn: 'Shadowing B2: Diplomatic Cadence', descPt: 'Treine pausas e entonação de nível B2!', descEn: 'Practise calm B2 pacing and natural stress!', minutes: 20, xp: 45 },
      { kind: 'ai', titlePt: 'Roleplay IA: Discordar com Polidez Canadense', titleEn: 'AI Roleplay: Diplomatic Debate', descPt: 'Defenda sua opinião sem soar ríspido por 6 turnos!', descEn: 'Defend your opinion diplomatically over 6 turns!', minutes: 25, xp: 50 },
      { kind: 'video', titlePt: 'Vídeo Lab: Documentário CBC / Nexo (25m)', titleEn: 'Video Lab: CBC Docs / Nexo (25m)', descPt: 'Assista um mini-documentário e salve 5 palavras B2!', descEn: 'Watch a real mini-doc and capture 5 B2 terms!', minutes: 30, xp: 55 },
    ],
  },
  {
    biome: 4,
    level: 'B2',
    zonePt: 'Zona 4.3 · Psicologia, Sociedade, Ciência & Debates',
    zoneEn: 'Zone 4.3 · Psychology, Society & Modern Debates',
    quests: [
      { kind: 'cards', titlePt: 'Cards: Psicologia & Relacionamentos', titleEn: 'Cards: Psychology & Relationships', descPt: 'Empathy, resilient, hit it off, burnout, take for granted.', descEn: 'Empathy, resilient, hit it off & pace yourself.', minutes: 25, xp: 40, enDeck: 'B2 · Psychology & Relationships', ptDeck: 'U11 · Ideias, Futuro e Debate (B2)' },
      { kind: 'cards', titlePt: 'Cards: Ciência, Mídia & Mundo Moderno', titleEn: 'Cards: Society, Science & Media', descPt: 'Bias, breakthrough, trade-off, diversity, cost of living.', descEn: 'Bias, breakthrough, trade-off & multicultural life.', minutes: 25, xp: 40, enDeck: 'B2 · Society, Science & Media', ptDeck: 'B2 · Subjuntivo & Argumentação' },
      { kind: 'listening', titlePt: 'Podcast B2: Velocidade Nativa (1.0x–1.15x)', titleEn: 'B2 Podcast: Full Native Pace', descPt: 'Ouça em Blind Listening o debate sobre apps vs. amizade!', descEn: 'Listen blind to a full-speed B2 podcast debate!', minutes: 25, xp: 50, enListeningId: 'lis-en-b2', ptListeningId: 'lis-pt-b2' },
      { kind: 'story', titlePt: 'Ensaio B2: Mundos Conectados / Futuro das Cidades', titleEn: 'B2 Essay: Connected Worlds / Future Cities', descPt: 'Análise profunda de tecnologia, floresta e foco humano.', descEn: 'Deep essay balancing tech, nature & human focus.', minutes: 25, xp: 50, enStoryId: 'story-enca-u11', ptStoryId: 'story-ptbr-u11' },
      { kind: 'ai', titlePt: 'Chat IA Surpresa: Debate B2 de Atualidades', titleEn: 'Random AI B2 Debate', descPt: 'Sorteie um tema complexo e sustente seus argumentos!', descEn: 'Roll a B2 topic and defend your view with examples!', minutes: 25, xp: 55 },
      { kind: 'chest', titlePt: 'Baú da Cordilheira · Argumento Mestre', titleEn: 'Mountain Ridge Chest', descPt: '+75 XP + pacote secreto de expressões de debate!', descEn: '+75 XP + secret B2 debate phrase pack!', minutes: 5, xp: 75, treasureQuote: { en: 'I see where you’re coming from — to a certain extent!', pt: 'Em contrapartida, vale muito a pena pensar a longo prazo.', note: 'Polite nuance makes you sound effortlessly B2!' } },
    ],
  },
  {
    biome: 4,
    level: 'B2',
    zonePt: 'Zona 4.4 · Grandes Clássicos Literários B2',
    zoneEn: 'Zone 4.4 · Iconic B2 Literature & Thrillers',
    quests: [
      { kind: 'classic', titlePt: '★ Sherlock Holmes — O Chapéu e a Gema Azul', titleEn: '★ Sherlock Holmes — The Blue Gem (Scottish Author!)', descPt: 'Dedução afiada de Arthur Conan Doyle (Edimburgo!).', descEn: 'Edinburgh-born Arthur Conan Doyle’s crisp mystery!', minutes: 30, xp: 65, enStoryId: 'classic-sherlock-blue-carbuncle', ptStoryId: 'classic-dom-casmurro-pt' },
      { kind: 'classic', titlePt: '★ Jack London — Fogo no Yukon (Canadá)', titleEn: '★ Jack London — To Build a Fire (Yukon, Canada)', descPt: 'Sobrevivência extrema a -50°C no norte do Canadá!', descEn: 'Gripping -50°C survival classic in Canada’s Yukon!', minutes: 30, xp: 65, enStoryId: 'classic-jack-london-yukon', ptStoryId: 'classic-dom-casmurro-pt' },
      { kind: 'classic', titlePt: '★ The Gift of the Magi / Saudade B2', titleEn: '★ The Gift of the Magi / Saudade Essay', descPt: 'Um dos finais mais tocantes da literatura mundial.', descEn: 'One of world literature’s most poignant twists.', minutes: 30, xp: 65, enStoryId: 'classic-gift-of-magi', ptStoryId: 'story-ptbr-5' },
      { kind: 'cards', titlePt: 'Cards: Idioms & Storytelling B2', titleEn: 'Cards: B2 Idioms & Mastery', descPt: 'Cut corners, break the ice, knack for, tirar de letra.', descEn: 'Cut corners, break the ice, knack for & tirar de letra.', minutes: 25, xp: 45, enDeck: 'U12 · B2 Idioms & Mastery (B2)', ptDeck: 'U12 · Fluência e Expressividade (B2)' },
      { kind: 'voice', titlePt: 'Áudio ao Parceiro: Resumo de um Clássico (1 min)', titleEn: 'Partner Voice Note: Retell a Classic (1m)', descPt: 'Conte a história do seu clássico favorito com suas palavras!', descEn: 'Retell your favourite classic in your own words!', minutes: 20, xp: 55 },
      { kind: 'ai', titlePt: 'IA Gerador: Crie uma Continuação de um Clássico!', titleEn: 'AI Generator: Write a Classic Sequel!', descPt: 'Gere uma história B2 nova (ex.: O Pequeno Príncipe em Banff)!', descEn: 'Generate a custom B2 story and read it with audio!', minutes: 25, xp: 55 },
    ],
  },
  {
    biome: 4,
    level: 'B2',
    zonePt: 'Zona 4.5 · Reta Final B2 & Cidadela da Coroa (META DEZ 2027!)',
    zoneEn: 'Zone 4.5 · B2 Final Sprint & 2027 Crown Citadel',
    quests: [
      { kind: 'story', titlePt: 'Ensaio: Same Language, Three Worlds', titleEn: 'Essay: Same Language, Three Worlds', descPt: 'Canadá, Escócia e Brasil unidos na fluência real.', descEn: 'Canada, Scotland, and Brazil united in B2 fluency.', minutes: 25, xp: 55, enStoryId: 'story-enca-4', ptStoryId: 'story-ptbr-5' },
      { kind: 'cards', titlePt: 'Revisão Type Recall: 25 Cards B2', titleEn: 'B2 Active Recall: 25 Cards Typed', descPt: 'Ligue o Type Recall e teste vocabulário ativo B2!', descEn: 'Switch on Type Recall and crush 25 B2 cards!', minutes: 30, xp: 60, enDeck: 'U12 · B2 Idioms & Mastery (B2)', ptDeck: 'U12 · Fluência e Expressividade (B2)' },
      { kind: 'video', titlePt: 'Imersão Real: 30 min SEM Legenda!', titleEn: 'Real Immersion: 30m No Subtitles!', descPt: 'Assista um vídeo/podcast canadense ou brasileiro sem apoio.', descEn: 'Watch 30 min of native content completely subtitle-free!', minutes: 35, xp: 65 },
      { kind: 'sprint', titlePt: 'Sprint Campeão B2 (100% de Acerto!)', titleEn: 'B2 Champion Sprint', descPt: 'Acerte 5/5 no duelo rápido de nuances B2!', descEn: 'Aim for a flawless 5/5 B2 sprint run!', minutes: 15, xp: 60 },
      { kind: 'chest', titlePt: '👑 Baú da Meta 2027', titleEn: '👑 2027 Goal Treasure Chest', descPt: '+100 XP — vocês estão na porta do B2 fluente!', descEn: '+100 XP — standing right at the B2 Fluency Gate!', minutes: 5, xp: 100, treasureQuote: { en: 'Every single daily session paid off — B2 unlocked!', pt: 'Sem sombra de dúvida, vocês tiraram o B2 de letra!', note: 'Celebrate this massive milestone together!' } },
      { kind: 'boss', titlePt: '👑 CHEFE B2 · COROA DA FLUÊNCIA (META 2027!)', titleEn: '👑 B2 CROWN BOSS · 2027 GOAL COMPLETE!', descPt: 'Batalha épica B2 (5 perguntas · 3 corações) — vença para conquistar o B2 e abrir o C1!', descEn: 'Epic B2 Boss Fight — win to claim B2 Fluency and unlock Starlight C1!', minutes: 25, xp: 250 },
    ],
  },

  // ================= BIOME 5: C1 SUMMIT (20 ADVANCED QUESTS!) =================
  {
    biome: 5,
    level: 'C1',
    zonePt: 'Zona 5.1 · Retórica, Inversão & Subtexto',
    zoneEn: 'Zone 5.1 · Rhetoric, Inversion & Subtext',
    quests: [
      { kind: 'cards', titlePt: 'Cards C1: Subtexto & Precisão', titleEn: 'Cards C1: Subtext & Precision', descPt: 'Read between the lines, hallmark, caveat, ler nas entrelinhas.', descEn: 'Read between the lines, hallmark, caveat & ressalva.', minutes: 25, xp: 50, enDeck: 'U13 · C1 Stretch & Nuance (C1)', ptDeck: 'U13 · Bônus C1 e Sutilezas (C1)' },
      { kind: 'cards', titlePt: 'Cards C1: Retórica & Inversão', titleEn: 'Cards C1: Rhetoric & Inversion', descPt: 'Not only did..., Had I known..., Seldom have I..., focalização!', descEn: 'Not only did..., Had I known..., Seldom have I... & C1 syntax!', minutes: 25, xp: 50, enDeck: 'C1 · Rhetoric & Inversion', ptDeck: 'C1 · Estilística & Maestria' },
      { kind: 'grammar', titlePt: 'Grimório C1: Inversão Negativa / Focalização', titleEn: 'Codex C1: Negative Inversion / Register Mastery', descPt: 'Domine a sintaxe avançada que diferencia B2 de C1!', descEn: 'Master advanced syntax & stylistic register shifts!', minutes: 25, xp: 65, enGrammarId: 'gr-en-c1-1', ptGrammarId: 'gr-pt-c1-1' },
      { kind: 'listening', titlePt: 'Podcast C1: Ironia Seca & Sotaques Regionais', titleEn: 'C1 Podcast: Dry Wit & Regional Accents', descPt: 'Capte subtexto canadense/escocês e uai/oxente/bah no Brasil!', descEn: 'Catch understated wit and rich regional Brazilian melodies!', minutes: 25, xp: 60, enListeningId: 'lis-en-c1', ptListeningId: 'lis-pt-c1' },
      { kind: 'ai', titlePt: 'Corretor IA C1: Escreva um Mini-Ensaio com Inversão', titleEn: 'AI Coach C1: Polish an Analytical Essay', descPt: 'Use uma inversão C1 ou cleft sentence e peça avaliação!', descEn: 'Craft a nuanced C1 opinion paragraph for live AI review!', minutes: 25, xp: 60 },
    ],
  },
  {
    biome: 5,
    level: 'C1',
    zonePt: 'Zona 5.2 · Sinônimos Sutis & Expressões de Alto Nível',
    zoneEn: 'Zone 5.2 · Subtle Near-Synonyms & High Idioms',
    quests: [
      { kind: 'cards', titlePt: 'Cards C1: Sinônimos & Nuances Finas', titleEn: 'Cards C1: Nuance & Near-Synonyms', descPt: 'Glance vs gaze, meticulous vs fussy, serendipity, poignant.', descEn: 'Glance vs gaze, meticulous vs fussy, serendipity & poignant.', minutes: 25, xp: 50, enDeck: 'C1 · Nuance & Near-Synonyms', ptDeck: 'C1 · Estilística & Maestria' },
      { kind: 'cards', titlePt: 'Cards C1: Idioms Avançados', titleEn: 'Cards C1: High-Level Idioms', descPt: 'Grain of salt, play it by ear, silver lining, segunda natureza!', descEn: 'Grain of salt, play it by ear, silver lining & second nature!', minutes: 25, xp: 50, enDeck: 'C1 · High-Level Idioms', ptDeck: 'U13 · Bônus C1 e Sutilezas (C1)' },
      { kind: 'story', titlePt: 'Ensaio C1: Além do B2 / Sotaques do Brasil', titleEn: 'C1 Essay: Reading Between the Lines / Brazil’s Voices', descPt: 'Leitura de fluência avançada sem traduzir na mente.', descEn: 'Advanced essay to cement mental thinking in your target language.', minutes: 25, xp: 65, enStoryId: 'story-enca-c1', ptStoryId: 'story-ptbr-c1' },
      { kind: 'ai', titlePt: 'Debate C1 Aleatório com IA (Tema Filosófico)', titleEn: 'Random C1 Philosophical AI Debate', descPt: 'Sorteie um debate C1 e use ressalvas e exemplos precisos!', descEn: 'Roll a deep C1 debate topic and argue with nuance!', minutes: 25, xp: 65 },
      { kind: 'chest', titlePt: 'Baú Estelar C1 · Joias da Fluência', titleEn: 'Starlight C1 Treasure Chest', descPt: '+90 XP + citação de maestria C1!', descEn: '+90 XP + C1 fluency milestone reward!', minutes: 5, xp: 90, treasureQuote: { en: 'Not only did we hit B2 — switching languages is now second nature!', pt: 'Em última análise, cada idioma multiplicou nosso mundo!', note: 'Welcome to true C1 territory!' } },
    ],
  },
  {
    biome: 5,
    level: 'C1',
    zonePt: 'Zona 5.3 · Imersão Nativa Total & Criação',
    zoneEn: 'Zone 5.3 · Total Native Immersion & Creation',
    quests: [
      { kind: 'video', titlePt: 'TED / Podcast Nativo em 1.15x (30 min)', titleEn: 'TED / Native Podcast at 1.15x (30m)', descPt: 'Ouça uma palestra completa e anote 5 nuances novas.', descEn: 'Watch a full native talk & save 5 nuanced phrases.', minutes: 35, xp: 65 },
      { kind: 'ai', titlePt: 'Gerador IA C1: Crie seu Próprio Ensaio/Conto C1', titleEn: 'AI Generator: Create a C1 Story & Deck', descPt: 'Gere uma história C1 + pack de 5 cards sobre sua área!', descEn: 'Generate a C1 story + 5-card deck on your favourite field!', minutes: 30, xp: 65 },
      { kind: 'voice', titlePt: 'Áudio C1: Monólogo de 2 Minutos Sem Corte', titleEn: 'C1 Voice Note: 2-Minute Uncut Reflection', descPt: 'Grave 2 minutos defendendo uma ideia complexa para o parceiro!', descEn: 'Record 2 uncut minutes explaining a nuanced idea!', minutes: 25, xp: 70 },
      { kind: 'story', titlePt: 'Autoria Própria: Escreva uma História para o Parceiro', titleEn: 'Author Mode: Write a Story for Your Partner', descPt: 'Publique uma história real sua na Biblioteca Compartilhada!', descEn: 'Publish an original story in your shared library!', minutes: 30, xp: 75 },
      { kind: 'sprint', titlePt: 'Sprint C1: Reflexo Instantâneo', titleEn: 'C1 Lightning Sprint', descPt: 'Domine inversões, falsos cognatos e nuances sob pressão!', descEn: 'Master C1 inversions & subtleties against the clock!', minutes: 15, xp: 65 },
    ],
  },
  {
    biome: 5,
    level: 'C1',
    zonePt: 'Zona 5.4 · Ascensão Final ao Trono C1',
    zoneEn: 'Zone 5.4 · Final Ascent to the C1 Throne',
    quests: [
      { kind: 'ai', titlePt: 'Bate-Papo C1 com Personagem Histórico/Literário', titleEn: 'C1 Chat With Sherlock / Machado de Assis', descPt: 'Improviso literário de alto nível com ironia fina!', descEn: 'High-level literary improv with wit and style!', minutes: 25, xp: 70 },
      { kind: 'cards', titlePt: 'Revisão Suprema: 30 Cards Mistos (B2 + C1)', titleEn: 'Supreme Review: 30 Mixed B2 + C1 Cards', descPt: 'Mostre retenção afiada de vocabulário avançado!', descEn: 'Demonstrate crisp recall across B2 & C1 decks!', minutes: 30, xp: 75, enDeck: 'C1 · High-Level Idioms', ptDeck: 'C1 · Estilística & Maestria' },
      { kind: 'voice', titlePt: 'Call / Troca Bilíngue de 15 Min (Nic & Struam)', titleEn: 'Bilingual Exchange Session (Nic & Struam)', descPt: 'Metade em inglês canadense, metade em português do Brasil!', descEn: 'Half in Canadian English, half in Brazilian Portuguese!', minutes: 30, xp: 90 },
      { kind: 'chest', titlePt: 'Baú do Cume Estelar', titleEn: 'Summit Relic Chest', descPt: '+120 XP — apenas 1 batalha separa vocês do Trono C1!', descEn: '+120 XP — one final boss stands before the C1 Throne!', minutes: 5, xp: 120, treasureQuote: { en: 'From A1/A2 to C1 across the Atlantic — legends!', pt: 'Do Brasil à Escócia até o C1 — missão lendária!', note: 'Ready for the Final C1 Boss!' } },
      { kind: 'boss', titlePt: '🏆 CHEFE FINAL · TRONO C1 CONQUISTADO!', titleEn: '🏆 FINAL BOSS · C1 THRONE UNLOCKED!', descPt: 'A batalha suprema de C1! Vença e celebre a fluência avançada bilíngue!', descEn: 'The ultimate C1 Boss Fight — win to claim bilingual mastery!', minutes: 30, xp: 350 },
    ],
  },
];

// Flatten all 21 zones into 120 cleanly numbered quests!
export const GIANT_TRAIL: TrailNode[] = (() => {
  const list: TrailNode[] = [];
  let order = 1;
  for (const z of ZONES) {
    for (const q of z.quests) {
      list.push({
        ...q,
        id: `q-${z.level.toLowerCase()}-${order}`,
        order,
        level: z.level,
        biome: z.biome,
        zoneTitlePt: z.zonePt,
        zoneTitleEn: z.zoneEn,
      });
      order += 1;
    }
  }
  return list;
})();

// Pre-completed A1 + early A2 IDs for Nic (starts right at Quest #37 — end of A2!)
export const NIC_INITIAL_COMPLETED_IDS = GIANT_TRAIL.filter((n) => n.order <= 36).map((n) => n.id);

export function isTrailNodeCompleted(
  node: TrailNode,
  player: PlayerProfile,
  cardsReviewedInDeckCount: number
): boolean {
  if ((player.completedTrailNodeIds || []).includes(node.id)) return true;
  const isEn = player.targetLang === 'en-CA';
  if (node.kind === 'story' || node.kind === 'classic') {
    const sid = isEn ? node.enStoryId : node.ptStoryId;
    if (sid && player.completedStoryIds.includes(sid)) return true;
  }
  if (node.kind === 'listening') {
    const lid = isEn ? node.enListeningId : node.ptListeningId;
    if (lid && (player.completedListeningIds || []).includes(lid)) return true;
  }
  if (node.kind === 'cards' && cardsReviewedInDeckCount >= 5) {
    return true;
  }
  return false;
}
