import { CefrLevel, LangCode } from '../types';

export interface GrammarLesson {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  title: string;
  formula: string;
  explanation: string;
  examples: { target: string; translation: string }[];
  watchOut: string;
  quickQuiz: {
    question: string;
    options: string[];
    answerIndex: number;
    why: string;
  };
}

// Comprehensive CEFR A1 → C1 Grammar Codex for BOTH Canadian English & Brazilian Portuguese
export const GRAMMAR_CODEX: GrammarLesson[] = [
  // ================= EN-CA GRAMMAR CODEX =================
  {
    id: 'gr-en-a2-1',
    lang: 'en-CA',
    level: 'A2',
    title: 'Present Perfect vs. Past Simple',
    formula: 'Have/Has + Past Participle (life/unfinished) vs. Verb-ed (finished past time)',
    explanation: 'Use Past Simple when you mention a finished time ("yesterday", "last year", "in 2024"). Use Present Perfect for life experiences or results connected to NOW.',
    examples: [
      { target: 'I visited Montreal last January.', translation: 'Eu visitei Montreal em janeiro passado. (tempo fechado)' },
      { target: 'I have never seen the Northern Lights—yet!', translation: 'Eu nunca vi a aurora boreal—ainda! (experiência de vida)' },
    ],
    watchOut: 'Never say "I have visited Toronto yesterday" — drop "have" whenever a specific past time appears!',
    quickQuiz: {
      question: 'Pick the natural sentence:',
      options: ['I have moved to Ottawa two years ago.', 'I moved to Ottawa two years ago.', 'I was move to Ottawa two years ago.'],
      answerIndex: 1,
      why: '"Two years ago" is a finished time, so Past Simple ("moved") is required.',
    },
  },
  {
    id: 'gr-en-b1-1',
    lang: 'en-CA',
    level: 'B1',
    title: 'Past Modals (should have / might have / can’t have)',
    formula: 'Modal + have + Past Participle',
    explanation: 'Express regrets ("should have"), past guesses ("might/could have"), or strong past certainty ("must have" / "can’t have").',
    examples: [
      { target: 'I should have worn my toque—my ears are freezing!', translation: 'Eu deveria ter colocado minha touca!' },
      { target: 'He can’t have left already; his runners are by the door.', translation: 'Ele não pode ter saído ainda; o tênis dele está na porta.' },
    ],
    watchOut: 'Use "can’t have" (NOT "mustn’t have") to say something was impossible in the past!',
    quickQuiz: {
      question: 'Complete: "She isn’t at the café yet—she ___ missed the bus."',
      options: ['might have', 'might to', 'mustn’t have'],
      answerIndex: 0,
      why: '"Might have + past participle" expresses a polite guess about a past event.',
    },
  },
  {
    id: 'gr-en-b1-2',
    lang: 'en-CA',
    level: 'B1',
    title: 'Gerund vs. Infinitive (Meaning Changers)',
    formula: 'stop / remember / try + -ing vs. + to-verb',
    explanation: 'Some verbs completely shift meaning! "Stop smoking" = quit a habit. "Stop to smoke" = pause in order to do it.',
    examples: [
      { target: 'We stopped to grab a double-double on the way to Banff.', translation: 'Paramos para pegar um double-double no caminho.' },
      { target: 'I stopped translating every word in my head!', translation: 'Parei de traduzir cada palavra na minha cabeça!' },
    ],
    watchOut: 'After prepositions ("look forward to", "be used to", "instead of"), ALWAYS use -ing!',
    quickQuiz: {
      question: 'Choose the correct form: "I’m looking forward to ___ you in Toronto!"',
      options: ['meet', 'meeting', 'met'],
      answerIndex: 1,
      why: 'In "look forward to", "to" is a preposition, so it takes the -ing gerund ("meeting").',
    },
  },
  {
    id: 'gr-en-b1-3',
    lang: 'en-CA',
    level: 'B1',
    title: 'Second Conditional (Hypothetical Present/Future)',
    formula: 'If + Past Simple, ... would / could + base verb',
    explanation: 'Use for dreams, imaginary trips, or polite advice ("If I were you...").',
    examples: [
      { target: 'If I lived in Vancouver, I’d walk around Stanley Park every weekend.', translation: 'Se eu morasse em Vancouver, caminharia no Stanley Park todo fim de semana.' },
      { target: 'If I were you, I’d watch CBC Docs with English captions.', translation: 'No seu lugar, eu assistiria CBC Docs com legendas em inglês.' },
    ],
    watchOut: 'Never put "would" inside the "if" clause! Say "If I had time", NOT "If I would have time".',
    quickQuiz: {
      question: 'Fix the sentence: "If I ___ a free ticket, I would fly to Halifax tomorrow."',
      options: ['would get', 'got', 'get'],
      answerIndex: 1,
      why: 'Second conditional pairs "If + Past Simple (got)" with "would + verb".',
    },
  },
  {
    id: 'gr-en-b2-1',
    lang: 'en-CA',
    level: 'B2',
    title: 'Third & Mixed Conditionals',
    formula: 'If + had + V3, ... would have + V3 (past) OR would + base (present result)',
    explanation: 'Third conditional imagines a different past; Mixed conditional links a past choice to how life is RIGHT NOW!',
    examples: [
      { target: 'If we hadn’t started in December, we wouldn’t have built this streak.', translation: 'Se não tivéssemos começado em dezembro, não teríamos criado essa sequência.' },
      { target: 'If Nic hadn’t met Struam, they wouldn’t be racing to C1 together now.', translation: 'Se o Nic não tivesse conhecido o Struam, eles não estariam rumo ao C1 agora.' },
    ],
    watchOut: 'Notice the time clue "now" or "today" — that signals a Mixed Conditional!',
    quickQuiz: {
      question: 'Mixed Conditional: "If I had slept earlier last night, I ___ so tired right now."',
      options: ['wouldn’t be', 'wouldn’t have been', 'am not'],
      answerIndex: 0,
      why: 'Past condition ("had slept") + present result ("right now") uses "wouldn’t be".',
    },
  },
  {
    id: 'gr-en-b2-2',
    lang: 'en-CA',
    level: 'B2',
    title: 'Causatives & Advanced Reporting Passives',
    formula: 'have/get + object + V3 | It is said that... / He is believed to...',
    explanation: 'Use causatives when someone performs a service for you, and reporting passives to sound polished and objective in B2 discussions.',
    examples: [
      { target: 'I got my bike tuned up before riding along the Rideau Canal.', translation: 'Mandei regular minha bicicleta antes de pedalar no Canal Rideau.' },
      { target: 'Active daily recall is widely believed to double retention.', translation: 'Acredita-se amplamente que a revisão ativa diária dobra a retenção.' },
    ],
    watchOut: 'Use "get + thing + V3" in natural spoken Canadian English; "have + thing + V3" is slightly more formal.',
    quickQuiz: {
      question: 'How do you say you paid a barber to cut your hair?',
      options: ['I cut my hair at the barber.', 'I got my hair cut yesterday.', 'I had cutting my hair.'],
      answerIndex: 1,
      why: '"Get/have something done" shows a professional did it for you.',
    },
  },
  {
    id: 'gr-en-c1-1',
    lang: 'en-CA',
    level: 'C1',
    title: 'C1 Negative Inversion & Inverted Conditionals',
    formula: 'Not only + aux + subj + verb | Seldom have I... | Had I known...',
    explanation: 'Putting a negative or restrictive adverb first flips the subject and auxiliary—giving effortless C1 elegance and rhetorical punch!',
    examples: [
      { target: 'Not only did we reach B2, but we also unlocked C1!', translation: 'Não só chegamos ao B2, mas também desbloqueamos o C1!' },
      { target: 'Had I known about Canadian raising earlier, I would have spotted it instantly.', translation: 'Soubesse eu sobre o Canadian raising antes, teria percebido na hora.' },
    ],
    watchOut: 'Always flip auxiliary BEFORE subject: "Seldom have I heard" (NOT "Seldom I have heard").',
    quickQuiz: {
      question: 'Choose the authentic C1 inversion:',
      options: ['Seldom I have read such a poignant story.', 'Seldom have I read such a poignant story.', 'Seldom did I readed such a story.'],
      answerIndex: 1,
      why: 'Negative adverbial "Seldom" at the start triggers auxiliary-subject inversion ("have I").',
    },
  },
  {
    id: 'gr-en-b2-3',
    lang: 'en-CA',
    level: 'B2',
    title: 'Participle Clauses & Sentential "Which"',
    formula: 'Walking through Stanley Park, I... | ..., which turned out to be brilliant!',
    explanation: 'Use participle clauses to make storytelling crisp and fluid, and ", which" to comment on an ENTIRE previous clause!',
    examples: [
      { target: 'Built in 1893, the hotel towers over Old Quebec.', translation: 'Construído em 1893, o hotel domina a Velha Quebec.' },
      { target: 'Struam learned five Brazilian idioms, which made Nic laugh.', translation: 'Struam aprendeu cinco gírias, o que fez o Nic rir.' },
    ],
    watchOut: 'Always put a comma before sentential "which" (never "that") when referring to the whole previous idea!',
    quickQuiz: {
      question: 'Pick the natural B2 sentence:',
      options: ['We kept our streak all month, that felt amazing!', 'We kept our streak all month, which felt amazing!', 'We kept our streak all month, what felt amazing!'],
      answerIndex: 1,
      why: 'Use ", which" (never ", that" or ", what") to refer back to an entire clause.',
    },
  },
  {
    id: 'gr-en-c1-2',
    lang: 'en-CA',
    level: 'C1',
    title: 'C1 Cleft Sentences & Fronted Emphasis',
    formula: 'What really matters is... | It was only after X that... | Much as I...',
    explanation: 'C1 speakers steer the listener’s spotlight deliberately using cleft clauses—making explanations crystal clear and memorable.',
    examples: [
      { target: 'What truly bridges B2 to C1 is daily fluency practice under gentle time pressure.', translation: 'O que realmente liga o B2 ao C1 é praticar fluência todo dia com tempo.' },
      { target: 'Much as I love solo podcasts, talking with a friend is irreplaceable.', translation: 'Por mais que eu ame podcasts sozinho, falar com um amigo é insubstituível.' },
    ],
    watchOut: '"What + clause + IS" takes a singular verb even when the idea feels broad!',
    quickQuiz: {
      question: 'Complete the C1 cleft sentence: "___ sets Canadian English apart is its mix of politeness and humour."',
      options: ['What', 'That', 'Which'],
      answerIndex: 0,
      why: '"What + verb + is..." creates natural C1 emphasis.',
    },
  },

  // ================= PT-BR GRAMMAR CODEX =================
  {
    id: 'gr-pt-a1-1',
    lang: 'pt-BR',
    level: 'A1',
    title: 'Ser vs. Estar vs. Ficar (The Golden Trio)',
    formula: 'Ser (identity) · Estar (state/mood now) · Ficar (location / become / stay)',
    explanation: 'Mastering these three verbs unlocks 70% of everyday Brazilian Portuguese! Use "ficar" for permanent places AND sudden emotional reactions.',
    examples: [
      { target: 'Sou da Escócia, hoje estou animado, e a padaria fica na esquina.', translation: 'I’m from Scotland, today I’m excited, and the bakery is on the corner.' },
      { target: 'Fiquei muito feliz quando entendi o podcast!', translation: 'I got really happy when I understood the podcast!' },
    ],
    watchOut: 'For fixed buildings/cities say "Onde fica o parque?" (never "Onde está o parque?").',
    quickQuiz: {
      question: 'Pick the natural Brazilian sentence for "Where is the metro station?":',
      options: ['Onde fica a estação de metrô?', 'Onde faz a estação de metrô?', 'Onde sou a estação de metrô?'],
      answerIndex: 0,
      why: 'Fixed physical locations use "ficar" in Brazilian Portuguese.',
    },
  },
  {
    id: 'gr-pt-a2-1',
    lang: 'pt-BR',
    level: 'A2',
    title: 'Pretérito Perfeito vs. Imperfeito',
    formula: 'Perfeito (completed action: fui, fiz, vi) vs. Imperfeito (background/habit: ia, fazia, era)',
    explanation: 'Think of a movie: Imperfeito sets the background ("Estava chovendo e eu lia um livro"), and Perfeito is the action that happens ("quando o telefone tocou!").',
    examples: [
      { target: 'Enquanto eu caminhava no parque, vi três capivaras!', translation: 'While I was walking in the park, I saw three capybaras!' },
      { target: 'Quando eu era pequeno, tomava chá todo dia.', translation: 'When I was little, I used to drink tea every day.' },
    ],
    watchOut: 'Never mix up "eu fui" (I went once) with "eu ia" (I used to go / was going).',
    quickQuiz: {
      question: 'Complete: "Enquanto eu ___ café, meu amigo mandou um áudio."',
      options: ['tomava', 'tomei', 'tomarei'],
      answerIndex: 0,
      why: 'Ongoing background action interrupted by another event uses Imperfeito ("tomava").',
    },
  },
  {
    id: 'gr-pt-b1-1',
    lang: 'pt-BR',
    level: 'B1',
    title: 'Futuro do Subjuntivo (Brazil’s Everyday Superpower!)',
    formula: 'Quando / Se / Assim que + Future Subjunctive (for, vier, tiver, puder, falar)',
    explanation: 'Unlike English (which uses present simple after "when/if"), Brazilian Portuguese uses Futuro do Subjuntivo EVERY day for future conditions!',
    examples: [
      { target: 'Quando você vier ao Brasil, a gente vai tomar açaí!', translation: 'When you come to Brazil, we’re going to have açaí!' },
      { target: 'Se você tiver tempo hoje, bora fazer um sprint!', translation: 'If you have time today, let’s do a sprint!' },
    ],
    watchOut: 'Form it from the "eles" past tense minus "-ram" + endings: foram → for, vieram → vier, tiveram → tiver!',
    quickQuiz: {
      question: 'Complete naturally: "Quando eu ___ para São Paulo, vou visitar uma padaria!"',
      options: ['vou', 'for', 'fui'],
      answerIndex: 1,
      why: '"Quando" referring to a future action ALWAYS takes Future Subjunctive ("for").',
    },
  },
  {
    id: 'gr-pt-b1-2',
    lang: 'pt-BR',
    level: 'B1',
    title: 'Presente do Subjuntivo (Wishes, Doubts & "Embora")',
    formula: 'Quero que / Espero que / Tomara que / Embora + opposite vowel (-AR→-e, -ER/-IR→-a)',
    explanation: 'Whenever you express hopes, recommendations, emotions, or concession ("embora"), flip the verb vowel cleanly!',
    examples: [
      { target: 'Tomara que faça sol em Edimburgo no sábado!', translation: 'Hopefully it is sunny in Edinburgh on Saturday!' },
      { target: 'Embora pareça difícil, o subjuntivo vira hábito rapidinho.', translation: 'Although it seems tricky, the subjunctive quickly becomes a habit.' },
    ],
    watchOut: 'Key irregulars to memorize once: seja (ser), esteja (estar), vá (ir), tenha (ter), faça (fazer), dê (dar).',
    quickQuiz: {
      question: 'Complete: "Espero que você ___ uma semana incrível!"',
      options: ['tem', 'tenha', 'tinha'],
      answerIndex: 1,
      why: '"Espero que" triggers Present Subjunctive ("tenha").',
    },
  },
  {
    id: 'gr-pt-b2-1',
    lang: 'pt-BR',
    level: 'B2',
    title: 'Imperfeito do Subjuntivo + Condicional & Infinitivo Pessoal',
    formula: 'Se eu + -sse (soubesse / pudesse), eu + -ria (faria) | Apesar de + verb-mos',
    explanation: 'Two signature B2 / Celpe-Bras tools: hypotheticals ("Se eu pudesse, viajaria") and Portuguese’s unique conjugated Personal Infinitive ("para nós estudarmos").',
    examples: [
      { target: 'Se eu pudesse escolher agora, comeria pão de queijo em Minas!', translation: 'If I could choose right now, I’d eat cheese bread in Minas!' },
      { target: 'Apesar de morarmos longe, estudamos juntos todos os dias.', translation: 'Despite us living far apart, we study together every day.' },
    ],
    watchOut: 'Personal infinitive adds -mos for "nós" and -em for "eles/vocês" right onto the infinitive!',
    quickQuiz: {
      question: 'Pick the authentic B2 hypothetical:',
      options: ['Se eu posso, viajaria.', 'Se eu pudesse, viajaria para o Brasil.', 'Se eu pude, viajo.'],
      answerIndex: 1,
      why: 'Imperfect subjunctive ("pudesse") pairs naturally with conditional ("viajaria").',
    },
  },
  {
    id: 'gr-pt-c1-1',
    lang: 'pt-BR',
    level: 'C1',
    title: 'C1 Focalização, Coesão & Agilidade de Registro',
    formula: 'O que... é que... | Todavia / Contudo / Sob essa ótica',
    explanation: 'At C1 (Celpe-Bras Avançado Superior), you highlight key ideas with cleft focus ("O que realmente importa é que...") and pivot smoothly between warm spoken Brazil and crisp journalistic prose.',
    examples: [
      { target: 'O que realmente faz diferença é que a gente nunca quebra a corrente.', translation: 'What truly makes a difference is that we never break the chain.' },
      { target: 'A jornada é longa; contudo, cada passo na trilha traz resultados reais.', translation: 'The journey is long; nonetheless, every step on the trail brings real results.' },
    ],
    watchOut: 'In formal Brazilian writing, avoid starting sentences with object clitics like "Me disseram" — write "Disseram-me" or rephrase with a subject ("Eles me disseram").',
    quickQuiz: {
      question: 'Which sentence sounds polished for a formal C1/Celpe-Bras article?',
      options: ['Me falaram que o projeto é legal.', 'A equipe destacou que o projeto é altamente sustentável.', 'A gente achou bem massa o bagulho.'],
      answerIndex: 1,
      why: 'Formal writing uses clear subjects, reporting verbs ("destacou"), and elevated register.',
    },
  },
  {
    id: 'gr-pt-a2-2',
    lang: 'pt-BR',
    level: 'A2',
    title: 'Por vs. Para (Zero Confusão!)',
    formula: 'POR = motivo, duração, troca, caminho | PARA = destino, meta, prazo, destinatário',
    explanation: 'Think of PARA as an arrow pointing forward (destination, goal, recipient, deadline) and POR as the path, duration, or reason behind something.',
    examples: [
      { target: 'Estudo por 45 minutos todo dia para chegar ao C1!', translation: 'I study for 45 minutes daily in order to reach C1!' },
      { target: 'Comprei um cartão para o Nic e passei pelo parque.', translation: 'I bought a card for Nic and walked through the park.' },
    ],
    watchOut: 'Thanking someone is always "Obrigado POR..." ("Obrigado pela ajuda!").',
    quickQuiz: {
      question: 'Complete: "Muito obrigado ___ me ajudar com esse áudio!"',
      options: ['por', 'para', 'em'],
      answerIndex: 0,
      why: 'Expressing gratitude / reason ALWAYS uses "por"!',
    },
  },
  {
    id: 'gr-pt-b2-2',
    lang: 'pt-BR',
    level: 'B2',
    title: 'Crase (à / às) Descomplicada',
    formula: 'Preposição "a" + Artigo feminino "a" = à (teste rápido: troque por palavra masculina → se virar "ao", tem crase!)',
    explanation: 'Crase is simply a + a fused together! Use the 2-second masculine swap trick: "Vou à praia" → "Vou AO parque" (uses AO = needs crase!).',
    examples: [
      { target: 'A gente se fala às oito horas e vai à padaria.', translation: 'We’ll talk at eight o’clock and head to the bakery.' },
      { target: 'Fui a pé até a praia, depois fui à praia de Ipanema.', translation: 'Before verbs or masculine nouns ("a pé"), NEVER use crase!' },
    ],
    watchOut: 'Never put crase before masculine nouns ("a pé", "a cavalo") or verbs ("comecei a estudar")!',
    quickQuiz: {
      question: 'Which sentence uses crase correctly?',
      options: ['Comecei à estudar português ontem.', 'Vou à padaria às oito da manhã.', 'Fui à pé para o parque.'],
      answerIndex: 1,
      why: '"À padaria" (feminine destination → ao mercado) and exact hours ("às oito") take crase!',
    },
  },
];
