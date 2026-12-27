import { CefrLevel, LangCode, ListeningEpisode } from '../types';

// 12 Multi-Speaker Interactive Audio Listening Episodes (EN-CA A2→C1 & PT-BR A1→C1)
export const LISTENING_EPISODES: ListeningEpisode[] = [
  // ================= CANADIAN ENGLISH (A2 → C1) =================
  {
    id: 'lis-en-a2',
    lang: 'en-CA',
    level: 'A2',
    unitTag: 'U4 · A2+',
    title: 'Weekend Plans in Toronto',
    subtitle: 'Two friends plan a sunny Saturday around Kensington Market & Harbourfront.',
    durationLabel: '2 min audio',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Liam (Toronto)',
        text: 'Hey! How’s it going? Any big plans for the long weekend?',
        translation: 'Oi! Como vai? Algum plano grande para o feriadão?',
      },
      {
        speaker: 'B',
        speakerName: 'Claire (Toronto)',
        text: 'Pretty good, thanks! Honestly, I’m going to sleep in on Saturday, then grab a coffee near Kensington Market.',
        translation: 'Bem, obrigada! Sinceramente, vou dormir até tarde no sábado e depois pegar um café perto do Kensington Market.',
      },
      {
        speaker: 'A',
        speakerName: 'Liam (Toronto)',
        text: 'Nice! The forecast says the drizzle should clear up by noon. Want to walk down to the harbour afterwards?',
        translation: 'Legal! A previsão diz que a garoa deve abrir até o meio-dia. Quer caminhar até o porto depois?',
      },
      {
        speaker: 'B',
        speakerName: 'Claire (Toronto)',
        text: 'Sounds good, I’m in! I’ll wear my runners—let’s meet right around the corner from the library at one.',
        translation: 'Fechou, eu topo! Vou de tênis—vamos nos encontrar logo na esquina da biblioteca à uma.',
      },
    ],
    keyPhrases: [
      { phrase: 'sleep in', meaning: 'dormir até mais tarde de propósito' },
      { phrase: 'clear up', meaning: 'abrir o tempo / parar a chuva' },
      { phrase: 'Sounds good, I’m in!', meaning: 'Fechou, eu topo!' },
    ],
    quiz: [
      {
        question: 'When does the weather forecast say the drizzle will clear up?',
        options: ['By noon', 'At midnight', 'Only on Monday'],
        answerIndex: 0,
        explanation: 'Liam mentions the drizzle should clear up by noon.',
      },
      {
        question: 'Where will they meet at one o’clock?',
        options: ['Right around the corner from the library', 'At the airport', 'Inside a cinema'],
        answerIndex: 0,
        explanation: 'Claire suggests meeting right around the corner from the library at one.',
      },
    ],
  },
  {
    id: 'lis-en-b1-1',
    lang: 'en-CA',
    level: 'B1',
    unitTag: 'U7 · B1',
    title: 'Remote Stand-Up Across Time Zones',
    subtitle: 'Polite Canadian workplace communication, deadlines, and staying on the same page.',
    durationLabel: '3 min audio',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Hannah (Vancouver)',
        text: 'Morning everyone! Thanks for jumping on early—I know we have to take the time difference into account this week.',
        translation: 'Bom dia pessoal! Obrigada por entrar cedo—sei que precisamos levar o fuso horário em conta esta semana.',
      },
      {
        speaker: 'B',
        speakerName: 'Nic (Brazil)',
        text: 'No worries at all! I wanted to touch base on the design update so we stay on the same page before Friday’s deadline.',
        translation: 'Sem problema nenhum! Queria alinhar rapidinho a atualização do design para ficarmos na mesma página antes do prazo de sexta.',
      },
      {
        speaker: 'A',
        speakerName: 'Hannah (Vancouver)',
        text: 'From my perspective, the new layout looks much more straightforward. The only drawback is that the mobile menu still feels slightly crowded.',
        translation: 'Do meu ponto de vista, o novo layout ficou bem mais claro. A única desvantagem é que o menu mobile ainda parece um pouco apertado.',
      },
      {
        speaker: 'B',
        speakerName: 'Nic (Brazil)',
        text: 'Fair enough! Let’s not put off fixing that—I’ll simplify the tabs today and share a quick demo tomorrow morning.',
        translation: 'Justo! Não vamos adiar esse ajuste—vou simplificar as abas hoje e mostrar uma demo amanhã de manhã.',
      },
    ],
    keyPhrases: [
      { phrase: 'touch base', meaning: 'falar rapidinho para alinhar' },
      { phrase: 'Fair enough', meaning: 'Justo / faz sentido' },
      { phrase: 'put off (+ -ing)', meaning: 'adiar algo' },
    ],
    quiz: [
      {
        question: 'What small drawback did Hannah point out?',
        options: [
          'The mobile menu still felt slightly crowded',
          'The colours were too bright',
          'The deadline had already passed',
        ],
        answerIndex: 0,
        explanation: 'Hannah liked the straightforward layout but politely flagged the mobile menu.',
      },
    ],
  },
  {
    id: 'lis-en-b1-2',
    lang: 'en-CA',
    level: 'B1',
    unitTag: 'U9 · B1+',
    title: 'Surviving Your First Canadian Winter',
    subtitle: 'Natural spoken rhythm, Canadianisms (toque, hydro, double-double) & winter hacks.',
    durationLabel: '3 min audio',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Marc (Montreal)',
        text: 'So, how are you holding up in your first January snowstorm? Still regretting leaving the Brazilian sun?',
        translation: 'E aí, como você está aguentando sua primeira nevasca de janeiro? Ainda se arrependendo de deixar o sol do Brasil?',
      },
      {
        speaker: 'B',
        speakerName: 'Sofia (São Paulo)',
        text: 'Honestly, I was taken aback by the wind chill at first! Yesterday I forgot my toque and ended up buying one at the corner shop.',
        translation: 'Sinceramente, fiquei surpresa com a sensação térmica no começo! Ontem esqueci minha touca e acabei comprando uma na loja da esquina.',
      },
      {
        speaker: 'A',
        speakerName: 'Marc (Montreal)',
        text: 'Classic rookie move! Wait until you see your first winter hydro bill. Still, once you bundle up properly and grab a hot double-double, winter actually grows on you.',
        translation: 'Erro clássico de iniciante! Espere ver sua primeira conta de luz no inverno. Ainda assim, quando você se agasalha direito e pega um double-double quente, acaba gostando do inverno.',
      },
      {
        speaker: 'B',
        speakerName: 'Sofia (São Paulo)',
        text: 'You’re right—we went skating on the canal last night and it turned out to be one of the coolest evenings I’ve ever had.',
        translation: 'Você tem razão—fomos patinar no canal ontem à noite e acabou sendo uma das noites mais legais que já vivi.',
      },
    ],
    keyPhrases: [
      { phrase: 'How are you holding up?', meaning: 'Como você está aguentando?' },
      { phrase: 'grows on you', meaning: 'você passa a gostar aos poucos' },
      { phrase: 'turned out to be', meaning: 'acabou se revelando / acabou sendo' },
    ],
    quiz: [
      {
        question: 'What made Sofia start enjoying Canadian winter?',
        options: [
          'Going skating on the canal the night before',
          'Staying indoors without ever going out',
          'Moving to a tropical island',
        ],
        answerIndex: 0,
        explanation: 'Skating on the canal turned out to be one of her coolest evenings.',
      },
    ],
  },
  {
    id: 'lis-en-b2',
    lang: 'en-CA',
    level: 'B2',
    unitTag: 'U11 · B2',
    title: 'Podcast: Does Learning With a Friend Beat Apps?',
    subtitle: 'B2 debate cadence, trade-offs, subtle hedging, and natural discourse markers.',
    durationLabel: '3 min podcast',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Host (CBC-Style Pod)',
        text: 'Welcome back to Maple & Mind. Today we’re exploring a compelling question: with AI and slick apps everywhere, is studying with a real friend still worthwhile?',
        translation: 'Bem-vindos ao Maple & Mind. Hoje exploramos uma questão convincente: com IA e apps por todo lado, estudar com um amigo real ainda vale a pena?',
      },
      {
        speaker: 'B',
        speakerName: 'Dr. Patel (Linguist)',
        text: 'It goes without saying that apps are fantastic for consistency and spaced repetition. Nevertheless, solo apps carry a quiet trade-off: they rarely replicate the genuine stakes of real conversation.',
        translation: 'Nem precisa dizer que apps são ótimos para constância e repetição espaçada. Mesmo assim, apps sozinhos trazem uma contrapartida: raramente reproduzem a espontaneidade de uma conversa real.',
      },
      {
        speaker: 'A',
        speakerName: 'Host (CBC-Style Pod)',
        text: 'Whereas when a friend in Scotland is waiting for your voice note or daily challenge, you don’t want to break the chain.',
        translation: 'Ao passo que quando um amigo na Escócia está esperando seu áudio ou desafio diário, você não quer quebrar a corrente.',
      },
      {
        speaker: 'B',
        speakerName: 'Dr. Patel (Linguist)',
        text: 'Precisely! In the long run, combining structured daily tools with human warmth is unbeatable—people get the hang of subtle humour and natural pacing twice as fast.',
        translation: 'Exatamente! A longo prazo, combinar ferramentas estruturadas com calor humano é imbatível—as pessoas pegam humor sutil e ritmo natural duas vezes mais rápido.',
      },
    ],
    keyPhrases: [
      { phrase: 'genuine stakes', meaning: 'envolvimento / contexto real' },
      { phrase: 'trade-off', meaning: 'contrapartida / prós e contras' },
      { phrase: 'in the long run', meaning: 'a longo prazo' },
    ],
    quiz: [
      {
        question: 'What combination does Dr. Patel call "unbeatable"?',
        options: [
          'Structured daily study tools paired with real human friendship',
          'Only memorizing dictionary definitions alone',
          'Waiting until you live abroad to speak',
        ],
        answerIndex: 0,
        explanation: 'Combining consistent tools with genuine human exchange builds nuance twice as fast.',
      },
    ],
  },
  {
    id: 'lis-en-c1',
    lang: 'en-CA',
    level: 'C1',
    unitTag: 'U13 · C1 Stretch',
    title: 'C1 Deep Dive · The Art of Understated Humour',
    subtitle: 'Advanced listening: irony, nuance, cultural subtext, and high-level C1 idioms.',
    durationLabel: '3 min podcast',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Nadia (Ottawa)',
        text: 'Have you noticed how often newcomers misread Canadian politeness? When a colleague says, "That’s certainly an interesting approach," they’re seldom offering unconditional praise.',
        translation: 'Você já reparou com que frequência recém-chegados interpretam mal a polidez canadense? Quando um colega diz "Essa é certamente uma abordagem interessante", raramente é um elogio incondicional.',
      },
      {
        speaker: 'B',
        speakerName: 'Callum (Edinburgh)',
        text: 'Tell me about it! It’s practically identical in Scotland. We wrap disagreement in layers of understatement so nobody loses face, yet anyone tuned into the subtext picks up the cue immediately.',
        translation: 'Nem me fale! É praticamente idêntico na Escócia. Embrulhamos discordâncias em camadas de discrição para ninguém ficar sem graça, mas quem capta o subtexto entende o recado na hora.',
      },
      {
        speaker: 'A',
        speakerName: 'Nadia (Ottawa)',
        text: 'That’s really the hallmark of stepping beyond B2 into C1: you’re no longer merely decoding literal vocabulary—you’re reading between the lines, catching dry wit, and calibrating your tone effortlessly.',
        translation: 'Essa é de fato a marca de ir além do B2 rumo ao C1: você não está mais apenas decodificando vocabulário literal—está lendo nas entrelinhas, captando ironia sutil e calibrando seu tom sem esforço.',
      },
    ],
    keyPhrases: [
      { phrase: 'lose face', meaning: 'ficar sem graça / perder prestígio' },
      { phrase: 'read between the lines', meaning: 'ler nas entrelinhas' },
      { phrase: 'hallmark of', meaning: 'marca registrada de' },
    ],
    quiz: [
      {
        question: 'According to Nadia, what defines stepping from B2 into C1?',
        options: [
          'Reading between the lines, catching subtle wit, and calibrating tone naturally',
          'Speaking as loudly and fast as possible',
          'Avoiding polite expressions altogether',
        ],
        answerIndex: 0,
        explanation: 'C1 listening & speaking involves catching subtext, irony, and tone.',
      },
    ],
  },
  {
    id: 'lis-en-b2-2',
    lang: 'en-CA',
    level: 'B2',
    unitTag: 'U10 · B2 Career',
    title: 'Job Interview & Polite Negotiation in Toronto',
    subtitle: 'B2 workplace listening: diplomacy, work-life balance, and confident hedging.',
    durationLabel: '3 min dialogue',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Elena (Hiring Lead, Toronto)',
        text: 'We loved your portfolio! Before we wrap up, I wanted to ask what kind of team culture brings out your best work.',
        translation: 'Adoramos seu portfólio! Antes de encerrarmos, queria perguntar que tipo de cultura de equipe traz o melhor do seu trabalho.',
      },
      {
        speaker: 'B',
        speakerName: 'Nic',
        text: 'Thanks so much—honestly, I thrive on teams where people give constructive feedback openly while still respecting work-life balance.',
        translation: 'Muito obrigado—sinceramente, me destaco em equipes onde as pessoas dão feedback construtivo abertamente respeitando o equilíbrio vida-trabalho.',
      },
      {
        speaker: 'A',
        speakerName: 'Elena (Hiring Lead, Toronto)',
        text: 'That aligns closely with how we operate. With that caveat that crunch weeks happen occasionally, our schedule stays flexible and remote-friendly.',
        translation: 'Isso alinha muito com como trabalhamos. Com a ressalva de que semanas corridas acontecem de vez em quando, nossa agenda é flexível e remota.',
      },
      {
        speaker: 'B',
        speakerName: 'Nic',
        text: 'Fair enough—that sounds completely reasonable. I’m really looking forward to the next steps!',
        translation: 'Justo—parece totalmente razoável. Estou muito animado para os próximos passos!',
      },
    ],
    keyPhrases: [
      { phrase: 'thrive on', meaning: 'se destacar / florescer em' },
      { phrase: 'wrap up', meaning: 'encerrar / concluir' },
      { phrase: 'aligns closely with', meaning: 'alinha muito bem com' },
    ],
    quiz: [
      {
        question: 'What small caveat did the hiring lead mention?',
        options: [
          'Busy crunch weeks still happen occasionally despite the flexible schedule',
          'Nobody is allowed to work remotely',
          'Everyone must move to Montreal immediately',
        ],
        answerIndex: 0,
        explanation: 'Elena politely noted that occasional busy weeks happen even on a flexible team.',
      },
    ],
  },
  {
    id: 'lis-en-c1-2',
    lang: 'en-CA',
    level: 'C1',
    unitTag: 'U13 · C1 Science',
    title: 'C1 Podcast · How Bilingual Brains Rewire Perception',
    subtitle: 'Fast natural C1 podcast exploring cognition, serendipity, and dual identity.',
    durationLabel: '3 min podcast',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Dr. Chen (McGill Univ.)',
        text: 'Not only does bilingualism strengthen executive focus, but mounting evidence suggests it subtly shifts how we frame memories and emotions.',
        translation: 'O bilinguismo não só fortalece o foco executivo, como evidências crescentes sugerem que ele muda sutilmente como enquadramos memórias e emoções.',
      },
      {
        speaker: 'B',
        speakerName: 'Host',
        text: 'Wait—so someone switching between Portuguese and Canadian English might literally notice different emotional nuances in the exact same room?',
        translation: 'Espera—então alguém alternando entre português e inglês canadense pode literalmente perceber nuances emocionais diferentes na mesma sala?',
      },
      {
        speaker: 'A',
        speakerName: 'Dr. Chen (McGill Univ.)',
        text: 'Precisely! Words like "saudade" or understated Canadian hedging give your mind extra lenses. Once those lenses become second nature, your world feels measurably wider.',
        translation: 'Exatamente! Palavras como "saudade" ou a polidez discreta canadense dão lentes extras à mente. Quando viram segunda natureza, seu mundo fica visivelmente maior.',
      },
    ],
    keyPhrases: [
      { phrase: 'mounting evidence', meaning: 'evidências crescentes' },
      { phrase: 'second nature', meaning: 'segunda natureza / automático' },
      { phrase: 'Not only does...', meaning: 'Não apenas... (inversão C1)' },
    ],
    quiz: [
      {
        question: 'How does Dr. Chen describe learning words like "saudade" and Canadian hedging?',
        options: [
          'They give the mind extra lenses that widen how we experience the world',
          'They confuse long-term memory',
          'They only help children under five',
        ],
        answerIndex: 0,
        explanation: 'Each language offers fresh cognitive and emotional lenses.',
      },
    ],
  },

  // ================= BRAZILIAN PORTUGUESE (A1 → C1) =================
  {
    id: 'lis-pt-a1',
    lang: 'pt-BR',
    level: 'A1',
    unitTag: 'U1 · A1',
    title: 'Pedindo Café na Padaria',
    subtitle: 'Slow, super clear A1 dialogue at a neighbourhood Brazilian padaria.',
    durationLabel: '2 min audio',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Atendente (SP)',
        text: 'Bom dia! Tudo bem? O que você gostaria de pedir hoje?',
        translation: 'Good morning! All good? What would you like to order today?',
      },
      {
        speaker: 'B',
        speakerName: 'Struam',
        text: 'Oi, tudo ótimo! Eu gostaria de um café com leite e dois pães de queijo, por favor.',
        translation: 'Hi, everything’s great! I would like a coffee with milk and two cheese breads, please.',
      },
      {
        speaker: 'A',
        speakerName: 'Atendente (SP)',
        text: 'Na hora! O pão de queijo acabou de sair do forno, está bem quentinho. Vai comer aqui?',
        translation: 'Right away! The cheese bread just came out of the oven, nice and warm. Eating here?',
      },
      {
        speaker: 'B',
        speakerName: 'Struam',
        text: 'Sim, por favor! Muito obrigado!',
        translation: 'Yes, please! Thank you very much!',
      },
    ],
    keyPhrases: [
      { phrase: 'Na hora!', meaning: 'Right away! / Coming right up!' },
      { phrase: 'acabou de sair', meaning: 'just came out' },
      { phrase: 'bem quentinho', meaning: 'nice and warm' },
    ],
    quiz: [
      {
        question: 'Why did the clerk say the pão de queijo is "bem quentinho"?',
        options: ['It just came out of the oven', 'It has been there since yesterday', 'It is served with ice'],
        answerIndex: 0,
        explanation: '"Acabou de sair do forno" = just came out of the oven!',
      },
    ],
  },
  {
    id: 'lis-pt-a2',
    lang: 'pt-BR',
    level: 'A2',
    unitTag: 'U4 · A2',
    title: 'Planos para o Fim de Semana',
    subtitle: 'Two friends chatting about weather, beaches, and weekend plans using "a gente".',
    durationLabel: '2 min audio',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Nic',
        text: 'E aí, Struam! Como está o tempo aí na Escócia hoje? Vai chover de novo?',
        translation: 'Hey Struam! How’s the weather over in Scotland today? Gonna rain again?',
      },
      {
        speaker: 'B',
        speakerName: 'Struam',
        text: 'Pois é, de manhã garoou um pouco, mas agora abriu o sol! No sábado eu vou fazer uma trilha perto das montanhas.',
        translation: 'Yeah, it drizzled a little this morning, yet now the sun came out! On Saturday I’m going on a hike near the mountains.',
      },
      {
        speaker: 'A',
        speakerName: 'Nic',
        text: 'Que legal! Aqui no Brasil está bem quente. No domingo a gente vai almoçar fora e tomar um açaí gelado.',
        translation: 'How cool! Here in Brazil it’s pretty hot. On Sunday we’re going out for lunch and grabbing a cold açaí.',
      },
      {
        speaker: 'B',
        speakerName: 'Struam',
        text: 'Nossa, que inveja boa! Tira foto para mim depois—valeu!',
        translation: 'Whoa, happy jealousy! Take a photo for me later—cheers!',
      },
    ],
    keyPhrases: [
      { phrase: 'abriu o sol', meaning: 'the sun came out / cleared up' },
      { phrase: 'inveja boa', meaning: 'friendly/playful jealousy' },
      { phrase: 'almoçar fora', meaning: 'eat lunch out' },
    ],
    quiz: [
      {
        question: 'What is Struam planning to do on Saturday?',
        options: ['Go on a hike near the mountains', 'Stay inside all day', 'Fly to Rio de Janeiro'],
        answerIndex: 0,
        explanation: 'He says "No sábado eu vou fazer uma trilha perto das montanhas."',
      },
    ],
  },
  {
    id: 'lis-pt-b1',
    lang: 'pt-BR',
    level: 'B1',
    unitTag: 'U8 · B1',
    title: 'Indicando Música e Filmes Brasileiros',
    subtitle: 'Natural B1 speed: recommending music, slang, and listening habits.',
    durationLabel: '3 min audio',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Struam',
        text: 'Nic, você pode me indicar uma banda ou um filme brasileiro legal para eu treinar meu ouvido essa semana?',
        translation: 'Nic, can you recommend a cool Brazilian band or movie for me to train my ear this week?',
      },
      {
        speaker: 'B',
        speakerName: 'Nic',
        text: 'Com certeza! Se você quer ritmo tranquilo com pronúncia bem clara, escuta Seu Jorge ou Marisa Monte. E para rir bastante, assiste "O Auto da Compadecida" com legenda em português!',
        translation: 'Definitely! If you want a relaxed rhythm with very clear pronunciation, listen to Seu Jorge or Marisa Monte. And for lots of laughs, watch "O Auto da Compadecida" with Portuguese subtitles!',
      },
      {
        speaker: 'A',
        speakerName: 'Struam',
        text: 'Faz muito sentido usar legenda em português em vez de inglês, né? No começo eu travava um pouco, mas agora estou pegando o jeito!',
        translation: 'It makes a lot of sense to use Portuguese subtitles instead of English, right? At first I got stuck a bit, yet now I’m getting the hang of it!',
      },
    ],
    keyPhrases: [
      { phrase: 'treinar o ouvido', meaning: 'to train your ear (listening)' },
      { phrase: 'travar', meaning: 'to freeze / get stuck while speaking or listening' },
      { phrase: 'pegar o jeito', meaning: 'to get the hang of it' },
    ],
    quiz: [
      {
        question: 'Why did Nic recommend Seu Jorge or Marisa Monte?',
        options: [
          'Relaxed rhythm and very clear Brazilian pronunciation',
          'They sing exclusively in English',
          'Their songs have no lyrics',
        ],
        answerIndex: 0,
        explanation: 'Clear vocals and steady rhythm are ideal for training B1 listening.',
      },
    ],
  },
  {
    id: 'lis-pt-b2',
    lang: 'pt-BR',
    level: 'B2',
    unitTag: 'U11 · B2',
    title: 'Podcast: Constância vs. Perfeição',
    subtitle: 'Natural Brazilian podcast dialogue with subjunctive and B2 nuance.',
    durationLabel: '3 min podcast',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Apresentadora',
        text: 'Embora muita gente comece o ano super empolgada para aprender um idioma, poucos mantêm o ritmo depois de fevereiro. O que realmente faz diferença a longo prazo?',
        translation: 'Although many people start the year super excited to learn a language, few keep up the pace after February. What really makes a difference long term?',
      },
      {
        speaker: 'B',
        speakerName: 'Convidado',
        text: 'No fim das contas, constância vence intensidade. Meia hora por dia ouvindo histórias reais, revisando vocabulário e conversando com um parceiro vale muito mais do que estudar cinco horas só no domingo.',
        translation: 'At the end of the day, consistency beats intensity. Half an hour a day listening to real stories, reviewing vocab, and chatting with a partner is worth far more than studying five hours only on Sunday.',
      },
      {
        speaker: 'A',
        speakerName: 'Apresentadora',
        text: 'Tomara que quem está ouvindo hoje dê o primeiro passo sem medo de errar—porque cada erro é só parte do caminho até a fluência.',
        translation: 'Hopefully whoever is listening today takes the first step without fear of mistakes—because every mistake is just part of the path to fluency.',
      },
    ],
    keyPhrases: [
      { phrase: 'constância vence intensidade', meaning: 'consistency beats intensity' },
      { phrase: 'sem medo de errar', meaning: 'without fear of making mistakes' },
      { phrase: 'No fim das contas', meaning: 'At the end of the day' },
    ],
    quiz: [
      {
        question: 'What is the main takeaway of the Brazilian podcast?',
        options: [
          'Consistent daily 30-minute practice beats occasional marathon sessions',
          'You should never speak until your grammar is 100% perfect',
          'Studying once a month is enough for B2',
        ],
        answerIndex: 0,
        explanation: '"Constância vence intensidade"—steady daily contact builds lasting fluency.',
      },
    ],
  },
  {
    id: 'lis-pt-c1',
    lang: 'pt-BR',
    level: 'C1',
    unitTag: 'U13 · C1 Stretch',
    title: 'C1 · A Musicalidade do Português Falado',
    subtitle: 'Advanced listening exploring regional accents, diminutives, and expressive C1 fluency.',
    durationLabel: '3 min podcast',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Prof. Beatriz (RJ)',
        text: 'Quem chega ao nível C1 em português brasileiro descobre um universo fascinante: o mesmo país abriga o "oxente" do Nordeste, o "uai" mineiro, o "bah" gaúcho e o ritmo acelerado de São Paulo.',
        translation: 'Whoever reaches C1 in Brazilian Portuguese discovers a fascinating universe: the same country holds the Northeast’s "oxente", Minas Gerais’s "uai", Rio Grande do Sul’s "bah", and São Paulo’s brisk pace.',
      },
      {
        speaker: 'B',
        speakerName: 'Entrevistador',
        text: 'E não é só vocabulário regional, certo? É também perceber quando um simples "tá bom, então" carrega carinho, ironia leve ou pura impaciência dependendo da melodia da frase.',
        translation: 'And it’s not just regional vocabulary, right? It’s also sensing when a simple "alright then" carries warmth, light irony, or pure impatience depending on the sentence’s melody.',
      },
      {
        speaker: 'A',
        speakerName: 'Prof. Beatriz (RJ)',
        text: 'Exatamente! Quando você capta essas sutilezas sem precisar pausar para traduzir, o idioma deixa de ser uma matéria de estudo e vira parte de quem você é.',
        translation: 'Exactly! When you catch those subtleties without pausing to translate, the language stops being a school subject and becomes part of who you are.',
      },
    ],
    keyPhrases: [
      { phrase: 'captar sutilezas', meaning: 'to catch subtle nuances' },
      { phrase: 'abrigar', meaning: 'to house / contain / embrace' },
      { phrase: 'matéria de estudo', meaning: 'school/study subject' },
    ],
    quiz: [
      {
        question: 'What marks C1 fluency according to Prof. Beatriz?',
        options: [
          'Catching regional richness and emotional melody naturally without pausing to translate',
          'Speaking only textbook formal Portuguese',
          'Memorizing every city name in Brazil',
        ],
        answerIndex: 0,
        explanation: 'At C1, tone, regional variety, and nuance feel intuitive.',
      },
    ],
  },
  {
    id: 'lis-pt-b1-2',
    lang: 'pt-BR',
    level: 'B1',
    unitTag: 'U9 · B1 Travel',
    title: 'Montando um Roteiro pelo Nordeste',
    subtitle: 'Natural Brazilian planning dialogue using Futuro do Subjuntivo ("quando você vier").',
    durationLabel: '3 min audio',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Struam',
        text: 'Nic, quando eu for ao Brasil, você acha melhor começar por Salvador ou por Recife e Olinda?',
        translation: 'Nic, when I go to Brazil, do you think it’s better to start in Salvador or Recife and Olinda?',
      },
      {
        speaker: 'B',
        speakerName: 'Nic',
        text: 'Olha, depende do que você quiser curtir! Salvador tem o Pelourinho e música em cada esquina; por outro lado, Olinda tem ladeiras coloridas e frevo incrível.',
        translation: 'Look, it depends on what you want to enjoy! Salvador has Pelourinho and music on every corner; on the other hand, Olinda has colourful hills and amazing frevo.',
      },
      {
        speaker: 'A',
        speakerName: 'Struam',
        text: 'Beleza! Se eu tiver duas semanas de férias, a gente dá um jeito de visitar as duas cidades sem pressa!',
        translation: 'Awesome! If I have two weeks off, we’ll find a way to visit both cities with no rush!',
      },
    ],
    keyPhrases: [
      { phrase: 'quando eu for', meaning: 'when I go (Futuro do Subjuntivo)' },
      { phrase: 'se eu tiver', meaning: 'if I have (Futuro do Subjuntivo)' },
      { phrase: 'sem pressa', meaning: 'unhurried / with no rush' },
    ],
    quiz: [
      {
        question: 'What future subjunctive forms did Struam use cleanly in the dialogue?',
        options: ['"quando eu for" and "se eu tiver"', '"quando eu vou" and "se eu tenho"', '"quando eu fui" and "se eu tive"'],
        answerIndex: 0,
        explanation: 'Both "for" (ir) and "tiver" (ter) are core Futuro do Subjuntivo forms!',
      },
    ],
  },
];

export interface VideoResource {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  title: string;
  channel: string;
  description: string;
  searchUrl: string;
  durationHint: string;
}

// Verified, always-live YouTube channels & curated topic searches (never break!)
export const CURATED_VIDEO_RESOURCES: VideoResource[] = [
  {
    id: 'vid-en-1',
    lang: 'en-CA',
    level: 'A2',
    title: 'Everyday Canadian English & Accent Guide',
    channel: 'YouTube · Canadian English Immersion',
    description: 'Clear spoken Canadian English, everyday phrases, and Canadian vs. US/UK differences.',
    searchUrl: 'https://www.youtube.com/results?search_query=Canadian+English+conversation+listening+practice+A2+B1',
    durationHint: '10–15 min',
  },
  {
    id: 'vid-en-2',
    lang: 'en-CA',
    level: 'B1',
    title: 'CBC News: The National (Canadian Daily News)',
    channel: 'CBC News (Official Canada)',
    description: 'Real Canadian anchors, authentic en-CA accents, clear pacing, and great English captions.',
    searchUrl: 'https://www.youtube.com/@CBCNews/videos',
    durationHint: '10–20 min',
  },
  {
    id: 'vid-en-3',
    lang: 'en-CA',
    level: 'B2',
    title: 'CBC Docs & Explore Canada Mini-Documentaries',
    channel: 'CBC Docs / Destination Canada',
    description: 'Rich B2 storytelling on Vancouver, Montreal, Banff, and Canadian culture & nature.',
    searchUrl: 'https://www.youtube.com/results?search_query=CBC+short+documentary+Canada+culture+nature',
    durationHint: '15–25 min',
  },
  {
    id: 'vid-en-4',
    lang: 'en-CA',
    level: 'C1',
    title: 'TED Talks & Long-Form Canadian Podcasts',
    channel: 'TED / CBC Ideas',
    description: 'Nuanced B2→C1 discussions on science, society, psychology, and storytelling.',
    searchUrl: 'https://www.youtube.com/results?search_query=TED+talk+Canadian+speaker+ideas+English',
    durationHint: '15–30 min',
  },
  {
    id: 'vid-pt-1',
    lang: 'pt-BR',
    level: 'A1',
    title: 'Easy Portuguese (Street Interviews with Dual Subs)',
    channel: 'Easy Portuguese',
    description: 'Real Brazilians speaking naturally on the streets with both Portuguese & English subtitles.',
    searchUrl: 'https://www.youtube.com/results?search_query=Easy+Portuguese+street+interviews+Brazil',
    durationHint: '8–12 min',
  },
  {
    id: 'vid-pt-2',
    lang: 'pt-BR',
    level: 'A2',
    title: 'Speaking Brazilian — Natural Listening & Vlog',
    channel: 'Speaking Brazilian',
    description: 'Crystal-clear Brazilian Portuguese designed for learners moving from A1→A2→B1.',
    searchUrl: 'https://www.youtube.com/results?search_query=Speaking+Brazilian+Portuguese+listening+practice',
    durationHint: '10–15 min',
  },
  {
    id: 'vid-pt-3',
    lang: 'pt-BR',
    level: 'B1',
    title: 'Viagens pelo Brasil (Vlogs Reais em PT-BR)',
    channel: 'YouTube · Brasil Turismo & Cultura',
    description: 'Travel vlogs in Rio, São Paulo, Curitiba, and Florianópolis with natural spoken Portuguese.',
    searchUrl: 'https://www.youtube.com/results?search_query=vlog+viagem+Brasil+Florianopolis+Curitiba+portugues',
    durationHint: '15–20 min',
  },
  {
    id: 'vid-pt-4',
    lang: 'pt-BR',
    level: 'B2',
    title: 'Podcasts & Documentários Brasileiros (B2→C1)',
    channel: 'Nexo Jornal / Podcasts BR',
    description: 'Clear, thoughtful Brazilian journalism & cultural stories for upper-intermediate to C1 ears.',
    searchUrl: 'https://www.youtube.com/results?search_query=Nexo+Jornal+explicado+documentario+curto',
    durationHint: '10–25 min',
  },
];
