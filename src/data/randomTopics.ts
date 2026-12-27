import { CefrLevel, LangCode } from '../types';

export interface RandomScenario {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  title: string;
  vibe: string;
  opener: string;
}

// Rich pool of surprising, funny, practical & deep AI conversation scenarios!
export const RANDOM_AI_SCENARIOS: RandomScenario[] = [
  // ============== EN-CA (18 scenarios A1 → C1) ==============
  {
    id: 'sc-en-1',
    lang: 'en-CA',
    level: 'A2',
    title: 'Lost Suitcase at Vancouver Airport',
    vibe: 'Travel Rescue',
    opener: 'Welcome to the Vancouver baggage desk! I’m really sorry your suitcase didn’t show up—could you describe what it looks like and what’s inside?',
  },
  {
    id: 'sc-en-2',
    lang: 'en-CA',
    level: 'A2',
    title: 'Ordering at a Snowed-In Montreal Café',
    vibe: 'Cosy Everyday',
    opener: 'Morning! Wild snowstorm out there, eh? Come warm up—what can I grab for you today?',
  },
  {
    id: 'sc-en-3',
    lang: 'en-CA',
    level: 'B1',
    title: 'Explaining Brazilian Churrasco to a Canadian',
    vibe: 'Culture Swap',
    opener: 'Wait—you told me a Brazilian barbecue starts at noon and ends after sunset?! Walk me through how that actually works!',
  },
  {
    id: 'sc-en-4',
    lang: 'en-CA',
    level: 'B1',
    title: 'Planning a Road Trip Through Banff & Jasper',
    vibe: 'Adventure',
    opener: 'Alright, we’ve got four days, a rental car, and our runners packed. Where should we head first in the Rockies?',
  },
  {
    id: 'sc-en-5',
    lang: 'en-CA',
    level: 'B1',
    title: 'Job Interview at a Friendly Toronto Tech Studio',
    vibe: 'Career',
    opener: 'Thanks so much for joining us today! Before we dive into technical stuff, tell me about a project you’re genuinely proud of.',
  },
  {
    id: 'sc-en-6',
    lang: 'en-CA',
    level: 'B1',
    title: 'Renting an Apartment in Halifax',
    vibe: 'Real Life',
    opener: 'Here’s the living room—great light facing the harbour! Do you have any questions about the neighbourhood, transit, or hydro bills?',
  },
  {
    id: 'sc-en-7',
    lang: 'en-CA',
    level: 'B1',
    title: 'Late-Night Movie Debate After the Cinema',
    vibe: 'Fun Debate',
    opener: 'Okay, be completely honest—did that plot twist actually work for you, or did the ending feel rushed?',
  },
  {
    id: 'sc-en-8',
    lang: 'en-CA',
    level: 'B2',
    title: 'Coffee With the Fox from The Little Prince',
    vibe: 'Imaginative',
    opener: 'Good afternoon! You arrived right at four o’clock—just as promised. Tell me, in your modern rushed world, how do people still make time to build real ties?',
  },
  {
    id: 'sc-en-9',
    lang: 'en-CA',
    level: 'B2',
    title: 'Settling a Friendly Bet: Tea vs. Coffee',
    vibe: 'Playful',
    opener: 'Struam swears Scottish tea wins every time, while half of Canada runs on double-doubles. Make your best B2 case—which drink rules?',
  },
  {
    id: 'sc-en-10',
    lang: 'en-CA',
    level: 'B2',
    title: 'Pitching a Wild App Idea to Investors in Ottawa',
    vibe: 'Creative',
    opener: 'You’ve got two minutes before our next meeting—pitch us your boldest idea and explain why people would actually use it in the long run!',
  },
  {
    id: 'sc-en-11',
    lang: 'en-CA',
    level: 'B2',
    title: 'Interviewing Sherlock Holmes About Modern Smartphones',
    vibe: 'Time Travel',
    opener: 'Fascinating glowing rectangle you carry there, my friend. Does this pocket machine make people sharper observers—or lazier thinkers?',
  },
  {
    id: 'sc-en-12',
    lang: 'en-CA',
    level: 'B2',
    title: 'Surviving -25°C in Winnipeg With Zero Winter Gear',
    vibe: 'Comedy',
    opener: 'Hold on—you stepped off the plane in Winnipeg wearing light sneakers and a hoodie?! Quick, what’s our emergency winter game plan?',
  },
  {
    id: 'sc-en-13',
    lang: 'en-CA',
    level: 'C1',
    title: 'C1 Debate: Will AI Translators Kill Language Learning?',
    vibe: 'Deep Debate',
    opener: 'Here’s a provocative premise: if earbuds translate live in real time by 2030, is learning another language still worthwhile—or even more human than before?',
  },
  {
    id: 'sc-en-14',
    lang: 'en-CA',
    level: 'C1',
    title: 'C1 Diplomacy: Delivering Tough Feedback Politely',
    vibe: 'Nuance',
    opener: 'Hey, I just finished my draft presentation for tomorrow’s executive review—be honest, is it ready, or should I rethink the structure?',
  },
  {
    id: 'sc-en-15',
    lang: 'en-CA',
    level: 'C1',
    title: 'C1 Podcast Guest: Living Between Three Cultures',
    vibe: 'Podcast',
    opener: 'Welcome to our show! You bridge Brazilian warmth, Canadian clarity, and Scottish wit—how does switching languages subtly change your personality?',
  },
  {
    id: 'sc-en-16',
    lang: 'en-CA',
    level: 'C1',
    title: 'C1 Philosophy: Does Happiness Come From Ambition or Contentment?',
    vibe: 'Reflection',
    opener: 'All things considered, do you lean toward chasing ambitious milestones or savouring understated everyday moments—or is there a sweet spot between the two?',
  },

  // ============== PT-BR (14 scenarios A1 → C1) ==============
  {
    id: 'sc-pt-1',
    lang: 'pt-BR',
    level: 'A1',
    title: 'Café da Manhã numa Padaria Paulista',
    vibe: 'Dia a Dia',
    opener: 'Bom dia! Tudo bem? O pão de queijo acabou de sair do forno—o que você gostaria de pedir hoje?',
  },
  {
    id: 'sc-pt-2',
    lang: 'pt-BR',
    level: 'A1',
    title: 'Comprando Frutas na Feira de Domingo',
    vibe: 'Mercado',
    opener: 'Oi, amigo! Chega mais! Tem manga docinha, maracujá e pastel frito na hora. O que você quer levar?',
  },
  {
    id: 'sc-pt-3',
    lang: 'pt-BR',
    level: 'A1',
    title: 'Pedindo Direções no Metrô do Rio',
    vibe: 'Cidade',
    opener: 'Oi! Vi que você está olhando o mapa—posso ajudar? Para qual praia ou estação você quer ir?',
  },
  {
    id: 'sc-pt-4',
    lang: 'pt-BR',
    level: 'A2',
    title: 'Primeiro Dia na Praia de Ipanema',
    vibe: 'Lazer',
    opener: 'Que dia lindo de sol, né? É sua primeira vez no Rio? Já provou água de coco gelada ou açaí?',
  },
  {
    id: 'sc-pt-5',
    lang: 'pt-BR',
    level: 'A2',
    title: 'Explicando o Clima da Escócia para um Brasileiro',
    vibe: 'Cultura',
    opener: 'Sério que na Escócia pode fazer sol, chuva e vento gelado tudo na mesma tarde?! Como é o tempo aí hoje?',
  },
  {
    id: 'sc-pt-6',
    lang: 'pt-BR',
    level: 'B1',
    title: 'Sobrevivendo a um Perrengue de Viagem em Salvador',
    vibe: 'Engraçado',
    opener: 'Nossa, começou uma chuva tropical do nada e meu guarda-chuva quebrou! Qual foi o maior perrengue engraçado que você já passou viajando?',
  },
  {
    id: 'sc-pt-7',
    lang: 'pt-BR',
    level: 'B1',
    title: 'Churrasco em Família no Sábado à Tarde',
    vibe: 'Amizade',
    opener: 'Puxa uma cadeira, fica à vontade! Já comeu pão de alho? Qual música você quer colocar na nossa playlist hoje?',
  },
  {
    id: 'sc-pt-8',
    lang: 'pt-BR',
    level: 'B1',
    title: 'Trocando Recomendações de Séries e Filmes',
    vibe: 'Cultura',
    opener: 'Terminei minha série ontem e estou sem nada para assistir no fim de semana—me indica um filme ou série imperdível!',
  },
  {
    id: 'sc-pt-9',
    lang: 'pt-BR',
    level: 'B2',
    title: 'Entrevista no Podcast "Café com Sotaque"',
    vibe: 'Podcast',
    opener: 'Bem-vindo ao nosso podcast! Embora você more na Escócia, já conversa super bem em português. Qual expressão brasileira conquistou seu coração?',
  },
  {
    id: 'sc-pt-10',
    lang: 'pt-BR',
    level: 'B2',
    title: 'Planejando uma Viagem Secreta pelo Brasil em 2028',
    vibe: 'Aventura',
    opener: 'Se você pudesse montar um roteiro de dez dias pelo Brasil sem se preocupar com o orçamento, que três lugares escolheria e por quê?',
  },
  {
    id: 'sc-pt-11',
    lang: 'pt-BR',
    level: 'C1',
    title: 'Debate C1: Trabalho 100% Remoto ou Escritório Híbrido?',
    vibe: 'Debate',
    opener: 'No fim das contas, trabalhar cem por cento de casa traz mais liberdade ou acaba isolando as pessoas a longo prazo? Qual é o seu ponto de vista?',
  },
  {
    id: 'sc-pt-12',
    lang: 'pt-BR',
    level: 'C1',
    title: 'Bate-Papo C1 com Machado de Assis no Século XXI',
    vibe: 'Literatura',
    opener: 'Ora, meu caro amigo escocês—vejo que hoje todos carregam espelhos luminosos no bolso. A vaidade humana mudou alguma coisa desde o meu tempo?',
  },
  // Second set: more B2 and C1
  { id: 'sc-en-13', lang: 'en-CA', level: 'B2', title: 'Asking for a Raise You Deserve', vibe: 'Work', opener: 'Come on in. You said you wanted to talk about your salary, so go ahead: why now?' },
  { id: 'sc-en-14', lang: 'en-CA', level: 'B2', title: 'Your Roommate Never Cleans', vibe: 'Everyday', opener: 'Hey, you’ve been a bit quiet with me all week. Did I do something?' },
  { id: 'sc-en-15', lang: 'en-CA', level: 'B2', title: 'Job Interview With a Sceptical Manager', vibe: 'Work', opener: 'Thanks for coming. I’ll be honest, your background isn’t what we usually look for. Why should I keep reading?' },
  { id: 'sc-en-16', lang: 'en-CA', level: 'B2', title: 'Is Moving Abroad Worth It?', vibe: 'Debate', opener: 'My cousin sold everything and moved to Halifax. Brave or reckless? I honestly can’t decide.' },
  { id: 'sc-en-17', lang: 'en-CA', level: 'B2', title: 'Returning a Broken Laptop', vibe: 'Everyday', opener: 'I can see it won’t turn on, but our records say it was dropped. How did this happen?' },
  { id: 'sc-en-18', lang: 'en-CA', level: 'C1', title: 'Defending an Unpopular Decision', vibe: 'Work', opener: 'With respect, half the team thinks you’ve got this wrong. Walk me through your reasoning.' },
  { id: 'sc-en-19', lang: 'en-CA', level: 'C1', title: 'Should Museums Give Things Back?', vibe: 'Debate', opener: 'I’ll say it plainly: if we returned everything, the museum would be empty. Convince me that’s fine.' },
  { id: 'sc-en-20', lang: 'en-CA', level: 'C1', title: 'Breaking Bad News to a Client', vibe: 'Work', opener: 'You sounded serious on the phone. The launch is still on for Monday, isn’t it?' },
  { id: 'sc-pt-13', lang: 'pt-BR', level: 'A1', title: 'Na feira: comprar frutas', vibe: 'Everyday', opener: 'Bom dia! A manga está docinha hoje. O que você vai querer?' },
  { id: 'sc-pt-14', lang: 'pt-BR', level: 'A1', title: 'Conhecendo alguém numa festa', vibe: 'People', opener: 'Oi! Eu sou a Bela, amiga da Ana. E você, como se chama?' },
  { id: 'sc-pt-15', lang: 'pt-BR', level: 'A2', title: 'Marcar uma consulta por telefone', vibe: 'Health', opener: 'Clínica Boa Vista, bom dia. O que você está sentindo?' },
  { id: 'sc-pt-16', lang: 'pt-BR', level: 'B1', title: 'O vizinho e o som alto', vibe: 'Everyday', opener: 'Oi, tudo bem? Você bateu aqui... A música está incomodando?' },
];

export const RANDOM_STORY_TOPICS: Record<LangCode, string[]> = {
  'en-CA': [
    'A midnight train through the snowy Canadian Rockies',
    'Two friends from Brazil and Scotland meeting in Banff for the first time',
    'A mysterious old bookshop hidden under Montreal’s winter streets',
    'The barista in Vancouver who remembers every customer’s dream',
    'A canoe race across a foggy Algonquin lake at sunrise',
    'An unexpected conversation with a talkative squirrel in Stanley Park',
    'A software developer who quits screens for one week on Prince Edward Island',
    'A cosy jazz night in Halifax during an Atlantic storm',
    'A time-traveller from 1920 trying a Tim Hortons double-double',
    'How a tiny misunderstanding over Canadian slang started a lifelong friendship',
  ],
  'pt-BR': [
    'Um escocês tentando pedir pão de queijo em Minas Gerais pela primeira vez',
    'O mistério do violão desaparecido numa roda de samba no Rio',
    'Uma tarde de chuva e café fresquinho em Paraty',
    'Duas capivaras filosóficas observando corredores em Curitiba',
    'Uma viagem de barco inesquecível pelo encontro das águas na Amazônia',
    'O dia em que um bolo de cenoura salvou uma segunda-feira caótica',
    'Dois amigos se encontrando em São Paulo depois de um ano de áudios',
    'Um festival de música ao vivo sob as estrelas em Florianópolis',
  ],
};

export const RANDOM_COACH_PROMPTS: Record<LangCode, string[]> = {
  'en-CA': [
    'Describe a tiny everyday moment that unexpectedly made your week better.',
    'Explain why your favourite movie or game deserves a 10/10 rating.',
    'Compare a hot Brazilian summer afternoon with a snowy Canadian evening.',
    'Write a polite message rescheduling a meeting across three time zones.',
    'Share one unpopular opinion about food, music, or technology and defend it politely.',
    'Tell a 4-sentence story about a funny mistake you made while learning English.',
    'Your flight was cancelled and nobody helped. Write a firm, polite complaint and say what you want.',
    'Should companies be allowed to read employees’ messages? Give your view and answer one objection.',
    'Describe a rule you disagree with and propose something better.',
    'Explain your job to a curious ten-year-old, then to an expert.',
    'Some people say talent matters more than practice. How far do you agree?',
    'Write to a friend who is thinking of quitting a safe job. Be honest and kind.',
  ],
  'pt-BR': [
    'Conte em 3 frases o que você fez de mais legal nesta semana.',
    'Descreva o clima da Escócia hoje como se fosse um repórter de TV!',
    'Explique qual comida brasileira você tem mais vontade de experimentar.',
    'Escreva um convite animado para o Nic jogar um desafio neste sábado.',
    'Conte uma pequena história usando "apesar de" ou "embora".',
  ],
};

export function pickRandom<T>(arr: T[], exclude?: T): T {
  if (arr.length <= 1) return arr[0];
  const pool = exclude !== undefined ? arr.filter((x) => x !== exclude) : arr;
  return pool[Math.floor(Math.random() * pool.length)] || arr[0];
}
