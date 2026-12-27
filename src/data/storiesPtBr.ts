import { Story } from '../types';

// 12 complete Brazilian Portuguese graded stories — Units 1 through 12 (A1 → B2)
export const STORIES_PT_BR: Story[] = [
  {
    id: 'story-ptbr-1',
    lang: 'pt-BR',
    level: 'A1',
    title: 'U1 · Um Café na Padaria',
    subtitle: 'Your very first warm morning order at a neighbourhood Brazilian bakery.',
    location: 'São Paulo, SP',
    readMinutes: 3,
    category: 'Dialogue',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Bom dia! Hoje faz sol em São Paulo. Struam entra em uma padaria pequena perto do parque. O cheiro de café fresco e pão quente é muito bom.',
        translation: 'Good morning! Today it is sunny in São Paulo. Struam walks into a small bakery near the park. The smell of fresh coffee and warm bread is really good.',
      },
      {
        text: 'O atendente sorri e pergunta: "Oi, tudo bem? O que você gostaria de pedir hoje?" Struam respira fundo e fala em português: "Oi, tudo ótimo! Eu gostaria de um pingado e dois pães de queijo, por favor."',
        translation: 'The clerk smiles and asks: "Hi, all good? What would you like to order today?" Struam takes a deep breath and speaks in Portuguese: "Hi, everything is great! I would like a coffee with milk and two cheese breads, please."',
      },
      {
        text: '"Que legal, você fala português muito bem!" diz o atendente. "Obrigado! Pode falar um pouco devagar, ainda estou aprendendo," responde Struam com um sorriso. Ele pega o pão de queijo quentinho e diz: "Valeu, bom dia!"',
        translation: '"How cool, you speak Portuguese very well!" says the clerk. "Thank you! Could you speak a little slowly, I’m still learning," replies Struam with a smile. He grabs the warm cheese bread and says: "Cheers, have a good day!"',
      },
    ],
    glossary: {
      padaria: { term: 'padaria', meaning: 'neighbourhood bakery & café', note: 'Where Brazilians love having breakfast.', level: 'A1' },
      'tudo bem': { term: 'Tudo bem?', meaning: 'All good? / How are you?', note: 'Universal Brazilian greeting.', level: 'A1' },
      gostaria: { term: 'gostaria de', meaning: 'would like to', note: 'Polite ordering frame.', level: 'A1' },
      'Que legal': { term: 'Que legal!', meaning: 'How cool! / Awesome!', note: 'Final "L" sounds like "w".', level: 'A1' },
      devagar: { term: 'devagar', meaning: 'slowly', note: 'Your A1 lifesaver word!', level: 'A1' },
      Valeu: { term: 'Valeu!', meaning: 'Thanks! / Cheers!', note: 'Just like Scottish "cheers!"', level: 'A1' },
    },
    quiz: [
      {
        question: 'What did Struam order at the padaria?',
        options: ['A pingado and two pães de queijo', 'Orange juice and cake', 'Two iced teas'],
        answerIndex: 0,
        explanation: 'He ordered "um pingado e dois pães de queijo".',
      },
    ],
  },
  {
    id: 'story-ptbr-u2',
    lang: 'pt-BR',
    level: 'A1',
    title: 'U2 · Um Dia Tranquilo em Belo Horizonte',
    subtitle: 'Daily routines, clock times, and asking "Onde fica...?" on the street.',
    location: 'Belo Horizonte, MG',
    readMinutes: 3,
    category: 'Everyday',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'De segunda a sexta, eu acordo às sete horas e tomo café da manhã em casa. Meu apartamento fica perto de uma praça arborizada, então quase sempre vou a pé para a aula.',
        translation: 'Monday to Friday, I wake up at seven o’clock and have breakfast at home. My apartment is near a tree-lined square, so I almost always walk to class.',
      },
      {
        text: 'Hoje preciso ir ao Mercado Central, mas não sei o caminho. Paro em uma banca de jornal e pergunto: "Com licença, onde fica o Mercado Central?"',
        translation: 'Today I need to go to the Central Market, but I don’t know the way. I stop at a newsstand and ask: "Excuse me, where is the Central Market?"',
      },
      {
        text: '"É bem pertinho!" responde o senhor. "Siga reto três quarteirões e vire à esquerda na avenida grande. A pé você chega em dez minutos." Muito obrigado! Todo dia eu aprendo um caminho novo na cidade.',
        translation: '"It’s really close!" replies the gentleman. "Go straight three blocks and turn left on the big avenue. On foot you’ll get there in ten minutes." Thank you very much! Every day I learn a new route in the city.',
      },
    ],
    glossary: {
      'tomo café': { term: 'tomar café', meaning: 'to have coffee / breakfast', note: 'Everyday routine verb.', level: 'A1' },
      'a pé': { term: 'a pé', meaning: 'on foot / walking', note: 'Contrast with "de ônibus / de metrô".', level: 'A1' },
      'onde fica': { term: 'Onde fica...?', meaning: 'Where is...? (location)', note: 'Always use ficar for places.', level: 'A1' },
      'Siga reto': { term: 'Siga reto', meaning: 'Go straight ahead', note: 'Classic direction phrase.', level: 'A1' },
      'vire à esquerda': { term: 'vire à esquerda', meaning: 'turn left', note: 'Right = à direita.', level: 'A1' },
    },
    quiz: [
      {
        question: 'How long does it take to walk to the Central Market?',
        options: ['Ten minutes on foot', 'One hour by bus', 'Half an hour by metro'],
        answerIndex: 0,
        explanation: 'The gentleman said "A pé você chega em dez minutos."',
      },
    ],
  },
  {
    id: 'story-ptbr-2',
    lang: 'pt-BR',
    level: 'A1',
    title: 'U3 · Domingo na Praia de Ipanema',
    subtitle: 'Coconut water, street snacks, "a gente", and inviting friends out.',
    location: 'Rio de Janeiro, RJ',
    readMinutes: 3,
    category: 'Everyday',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'No domingo, a avenida perto da praia fica fechada para carros. Muitas pessoas caminham, andam de bicicleta e conversam. A gente chega cedo com fome e com sede.',
        translation: 'On Sunday, the avenue near the beach closes to cars. Many people walk, cycle, and chat. We arrive early hungry and thirsty.',
      },
      {
        text: 'A gente para em um quiosque e pergunta: "Quanto custa a água de coco gelada?" O vendedor abre o coco na hora. "Está uma delícia! Eu gosto muito de água de coco," diz Struam.',
        translation: 'We stop at a kiosk and ask: "How much is the ice-cold coconut water?" The vendor opens the coconut right on the spot. "It’s delicious! I really like coconut water," says Struam.',
      },
      {
        text: 'No fim da tarde, todo mundo olha o pôr do sol no mar. "Bora comer um açaí agora?" pergunta Nic. "Bora! Vamos combinar de voltar no próximo domingo também!"',
        translation: 'In the late afternoon, everyone watches the sunset over the sea. "Let’s grab an açaí now?" asks Nic. "Let’s go! Let’s plan to come back next Sunday too!"',
      },
    ],
    glossary: {
      'A gente': { term: 'a gente', meaning: 'we (natural spoken Brazil)', note: 'Takes 3rd-person singular verb.', level: 'A1' },
      'com fome': { term: 'estar com fome', meaning: 'to be hungry', note: 'Thirsty = com sede.', level: 'A1' },
      'Quanto custa': { term: 'Quanto custa?', meaning: 'How much does it cost?', note: 'Essential shopping question.', level: 'A1' },
      'uma delícia': { term: 'Está uma delícia!', meaning: 'It’s delicious!', note: 'Warm food compliment.', level: 'A1' },
      Bora: { term: 'Bora!', meaning: 'Let’s go! / I’m in!', note: 'Short for "vamos embora".', level: 'A1' },
    },
    quiz: [
      {
        question: 'What does "Bora comer um açaí?" mean?',
        options: ['Let’s go eat an açaí!', 'We already ate açaí.', 'Where do they sell açaí?'],
        answerIndex: 0,
        explanation: '"Bora" is the friendly everyday Brazilian way to say "Let’s go!".',
      },
    ],
  },
  {
    id: 'story-ptbr-3',
    lang: 'pt-BR',
    level: 'A2',
    title: 'U4 · Um Fim de Semana em Curitiba',
    subtitle: 'Past-tense weekend trip, capybaras in the park, and Scottish-style weather.',
    location: 'Curitiba, PR',
    readMinutes: 4,
    category: 'Story',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Na semana passada, eu viajei para Curitiba pela primeira vez. Meu amigo tinha avisado que o clima lá muda muito rápido—quase como na Escócia! Mesmo assim, eu esqueci o guarda-chuva no hotel.',
        translation: 'Last week, I travelled to Curitiba for the first time. My friend had warned me the weather changes fast there—almost like in Scotland! Even so, I forgot my umbrella at the hotel.',
      },
      {
        text: 'No sábado de manhã, eu fui ao Jardim Botânico e vi várias capivaras descansando no Parque Barigui. Fiquei impressionado porque elas pareciam totalmente relaxadas!',
        translation: 'On Saturday morning, I went to the Botanical Garden and saw several capybaras resting in Barigui Park. I was amazed because they looked completely relaxed!',
      },
      {
        text: 'À tarde, consegui pedir bolo de cenoura com café sem usar inglês nenhuma vez. Voltei para casa cansado, mas já estou com vontade de conhecer mais cidades do sul do Brasil.',
        translation: 'In the afternoon, I managed to order carrot cake with coffee without using English once. I returned home tired, yet already feeling like exploring more cities in southern Brazil.',
      },
    ],
    glossary: {
      'pela primeira vez': { term: 'pela primeira vez', meaning: 'for the first time', note: 'Great storytelling phrase.', level: 'A2' },
      'Mesmo assim': { term: 'mesmo assim', meaning: 'even so / nevertheless', note: 'High-value A2 connector.', level: 'A2' },
      'eu fui': { term: 'eu fui / eu vi', meaning: 'I went / I saw', note: 'Irregular past tenses of ir & ver.', level: 'A2' },
      Fiquei: { term: 'ficar (+ adj)', meaning: 'got / felt / became', note: 'Natural Brazilian reaction verb.', level: 'A2' },
      consegui: { term: 'consegui', meaning: 'I managed to', note: 'Celebrates small wins!', level: 'A2' },
      'com vontade de': { term: 'estar com vontade de', meaning: 'to feel like doing', note: 'Very natural A2 phrase.', level: 'A2' },
    },
    quiz: [
      {
        question: 'What small win did the narrator celebrate in the café?',
        options: [
          'Ordering carrot cake and coffee completely in Portuguese',
          'Finding a free umbrella',
          'Seeing snow in Curitiba',
        ],
        answerIndex: 0,
        explanation: 'They managed to order completely in Portuguese ("sem usar inglês nenhuma vez").',
      },
    ],
  },
  {
    id: 'story-ptbr-u5',
    lang: 'pt-BR',
    level: 'A2',
    title: 'U5 · Trilha e Cachoeira em Florianópolis',
    subtitle: 'Sun, sudden drizzle, ocean trails, and talking smoothly about nature.',
    location: 'Florianópolis, SC',
    readMinutes: 4,
    category: 'Story',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Acordamos cedo na Ilha da Magia e olhamos pela janela: estava fazendo sol e o ar estava bem fresco. Colocamos tênis confortáveis e levamos um casaco leve na mochila, só por garantia.',
        translation: 'We woke up early on Magic Island and looked out the window: it was sunny and the air was nice and breezy. We put on comfortable trainers and packed a light jacket, just in case.',
      },
      {
        text: 'A trilha subia pela mata verde até uma vista incrível do mar azul. No meio do caminho, encontramos uma pequena cachoeira onde a água estava gelada e cristalina.',
        translation: 'The trail climbed through green forest to an incredible view of the blue ocean. Halfway there, we found a small waterfall where the water was icy cold and crystal clear.',
      },
      {
        text: 'Quando voltamos para a areia, começou a garoar e esfriou um pouco antes do pôr do sol. Mesmo com a chuva fina, ver as ondas brilhando no horizonte foi um presente.',
        translation: 'When we returned to the sand, it started to drizzle and cooled down a bit before sunset. Even with the light rain, watching the waves shimmer on the horizon was a gift.',
      },
    ],
    glossary: {
      'fazendo sol': { term: 'está fazendo sol', meaning: 'it is sunny', note: 'Also "fazendo calor / frio".', level: 'A2' },
      fresco: { term: 'fresco', meaning: 'cool and breezy', note: 'Opposite of "abafado" (muggy).', level: 'A2' },
      trilha: { term: 'trilha', meaning: 'hiking trail', note: 'Very popular weekend hobby in Brazil.', level: 'A2' },
      cachoeira: { term: 'cachoeira', meaning: 'waterfall', note: 'One of the prettiest Portuguese words!', level: 'A2' },
      garoar: { term: 'garoar', meaning: 'to drizzle', note: 'Noun: garoa.', level: 'A2' },
      esfriou: { term: 'esfriar', meaning: 'to cool down / get cold', note: 'Warm up = esquentar.', level: 'A2' },
    },
    quiz: [
      {
        question: 'What did the hikers discover halfway along the trail?',
        options: ['A small waterfall with clear cold water', 'A busy shopping mall', 'A closed highway'],
        answerIndex: 0,
        explanation: 'They found a small waterfall ("uma pequena cachoeira") in the forest.',
      },
    ],
  },
  {
    id: 'story-ptbr-u6',
    lang: 'pt-BR',
    level: 'A2',
    title: 'U6 · Chá, Saudade e Mensagens Boas',
    subtitle: 'Checking in on a sick friend, warm Brazilian empathy, and feeling better.',
    location: 'Porto Alegre ↔ Glasgow',
    readMinutes: 4,
    category: 'Dialogue',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Na quarta-feira, Struam mandou uma mensagem curta: "Oi Nic! Hoje estou meio cansado e peguei um resfriado forte aqui na Escócia. Acho que vou estudar só cinco minutos."',
        translation: 'On Wednesday, Struam sent a short message: "Hi Nic! Today I’m a bit tired and caught a bad cold here in Scotland. I think I’ll only study for five minutes."',
      },
      {
        text: 'Nic respondeu na hora com carinho: "Imagina, tranquilo! Descansa bastante, toma um chá quentinho e revisa só dois cards sem pressa. Melhoras e se cuida!"',
        translation: 'Nic replied right away warmly: "Don’t worry at all, all cool! Rest plenty, have a warm tea, and just review two cards with no rush. Get well soon and take care!"',
      },
      {
        text: 'No sábado, Struam já estava aliviado e muito animado de novo. "Valeu pelo apoio! Estava com saudade dos nossos desafios diários—bora voltar com tudo!"',
        translation: 'By Saturday, Struam was already relieved and really excited again. "Cheers for the support! I missed our daily challenges—let’s jump back in!"',
      },
    ],
    glossary: {
      Imagina: { term: 'Imagina!', meaning: 'Don’t mention it! / Not at all!', note: 'Warmest Brazilian reassurance.', level: 'A2' },
      tranquilo: { term: 'tranquilo', meaning: 'all good / relaxed / no stress', note: 'Matches Scottish "nae bother".', level: 'A2' },
      'sem pressa': { term: 'sem pressa', meaning: 'no rush / unhurried', note: 'Opposite: com pressa.', level: 'A2' },
      Melhoras: { term: 'Melhoras! / Se cuida!', meaning: 'Get well soon! / Take care!', note: 'Essential friendship words.', level: 'A2' },
      saudade: { term: 'saudade', meaning: 'missing someone or something warmly', note: 'Used with "estar com saudade de".', level: 'A2' },
    },
    quiz: [
      {
        question: 'What does "Melhoras e se cuida!" mean?',
        options: ['Get well soon and take care!', 'Hurry up and finish!', 'See you next year!'],
        answerIndex: 0,
        explanation: 'It is the warm, everyday Brazilian way to wish someone a quick recovery.',
      },
    ],
  },
  {
    id: 'story-ptbr-u7',
    lang: 'pt-BR',
    level: 'B1',
    title: 'U7 · Home Office e Fusos Horários',
    subtitle: 'Sharing opinions politely, work routines, and coordinating across oceans.',
    location: 'São Paulo · Remoto',
    readMinutes: 4,
    category: 'Everyday',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Muita gente hoje faz home office pelo menos alguns dias por semana. Na minha opinião, trabalhar de casa economiza horas de trânsito; por outro lado, exige disciplina para separar o trabalho do descanso.',
        translation: 'Many people work from home at least a few days a week nowadays. In my opinion, working from home saves hours of traffic; on the other hand, it takes discipline to separate work from rest.',
      },
      {
        text: 'Quando você conversa com colegas ou amigos na Europa, precisa sempre levar em conta o fuso horário. Às vezes são três horas de diferença, às vezes quatro—depende da época do ano.',
        translation: 'When you chat with colleagues or friends in Europe, you always have to take the time zone into account. Sometimes it’s three hours’ difference, sometimes four—it depends on the time of year.',
      },
      {
        text: 'Um colega meu disse uma frase que faz muito sentido: "Não tente estudar duas horas num dia só quando a semana estiver cheia de prazos. Quinze minutos todo dia funcionam muito melhor." Concordo totalmente com ele.',
        translation: 'A colleague of mine said something that makes a lot of sense: "Don’t try to study two hours in one day when the week is packed with deadlines. Fifteen minutes every day works way better." I completely agree with him.',
      },
    ],
    glossary: {
      'home office': { term: 'fazer home office', meaning: 'to work from home', note: 'Everyday modern Brazilian Portuguese.', level: 'B1' },
      'por outro lado': { term: 'por outro lado', meaning: 'on the other hand', note: 'Clean B1 contrast connector.', level: 'B1' },
      'levar em conta': { term: 'levar em conta', meaning: 'to take into account', note: 'Direct twin of English phrase.', level: 'B1' },
      'fuso horário': { term: 'fuso horário', meaning: 'time zone', note: 'Key Brazil ↔ Scotland phrase.', level: 'B1' },
      'faz muito sentido': { term: 'faz sentido', meaning: 'makes sense', note: 'Conversational anchor.', level: 'B1' },
    },
    quiz: [
      {
        question: 'What is one trade-off of working from home mentioned in the text?',
        options: [
          'It saves commute time, yet requires discipline to separate work and rest',
          'It eliminates all deadlines completely',
          'It makes time zones identical worldwide',
        ],
        answerIndex: 0,
        explanation: 'Saving traffic hours is balanced ("por outro lado") by needing clear boundaries.',
      },
    ],
  },
  {
    id: 'story-ptbr-4',
    lang: 'pt-BR',
    level: 'B1',
    title: 'U8 · Churrasco de Sábado e Música ao Vivo',
    subtitle: 'Brazilian weekend traditions, roda de conversa, and warm family hospitality.',
    location: 'Minas Gerais · Brasil',
    readMinutes: 4,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Se alguém te convidar para um churrasco ao meio-dia no Brasil, vale saber de um detalhe: ninguém come tudo de uma vez. É menos uma refeição rápida e mais uma tarde inteira de roda de conversa, música ao vivo no violão e risada.',
        translation: 'If someone invites you to a barbecue at noon in Brazil, it helps to know one detail: nobody eats everything at once. It is less a quick meal and more a whole afternoon of chatting, live acoustic guitar, and laughter.',
      },
      {
        text: 'Primeiro chegam o pão de alho e a farofa crocante. Todo mundo pega um pedacinho de cada vez e volta para conversar. Quando alguém pede para indicar uma música brasileira, sempre aparece alguém tocando samba ou MPB.',
        translation: 'First come garlic bread and crispy farofa. Everyone grabs a little bit at a time and returns to chat. When someone asks for a Brazilian song recommendation, someone always starts playing samba or MPB.',
      },
      {
        text: 'Lá pelas cinco da tarde, alguém passa um café fresquinho com bolo de milho—como numa pequena festa junina fora de época. Para qualquer amigo estrangeiro, uma tarde assim se torna inesquecível.',
        translation: 'Around five in the afternoon, someone brews fresh coffee with corn cake—like a mini Festa Junina out of season. For any foreign friend, an afternoon like that becomes unforgettable.',
      },
    ],
    glossary: {
      churrasco: { term: 'churrasco', meaning: 'Brazilian barbecue gathering', note: 'All-afternoon social event.', level: 'B1' },
      'roda de conversa': { term: 'roda de conversa', meaning: 'circle of friends chatting', note: 'Warm Brazilian social imagery.', level: 'B1' },
      'Todo mundo': { term: 'todo mundo', meaning: 'everyone / everybody', note: 'Uses singular verb.', level: 'B1' },
      indicar: { term: 'indicar', meaning: 'to recommend', note: 'Used for music, films, places.', level: 'B1' },
      inesquecível: { term: 'inesquecível', meaning: 'unforgettable', note: 'From "esquecer" (to forget).', level: 'B1' },
    },
    quiz: [
      {
        question: 'How does a Brazilian churrasco typically unfold?',
        options: [
          'Slowly over the entire afternoon with music, snacks, and conversation',
          'In 20 minutes sharp before everyone leaves',
          'Only indoors in complete silence',
        ],
        answerIndex: 0,
        explanation: 'It is an unhurried afternoon social gathering, often ending with fresh coffee and cake.',
      },
    ],
  },
  {
    id: 'story-ptbr-u9',
    lang: 'pt-BR',
    level: 'B1',
    title: 'U9 · Perrengue Chique em Salvador',
    subtitle: 'Real spoken Brazilian slang: dar um jeito, quebrar o galho, pois é, e fechou!',
    location: 'Salvador, BA',
    readMinutes: 4,
    category: 'Story',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Nossa, você não vai acreditar no perrengue que passei em Salvador! Cheguei no Pelourinho pronto para tirar mil fotos e, de repente, a bateria do meu celular morreu bem quando começou uma chuva tropical.',
        translation: 'Whoa, you won’t believe the mini-disaster I went through in Salvador! I arrived in Pelourinho ready to take a thousand photos and suddenly my phone battery died right as a tropical shower started.',
      },
      {
        text: '"Pois é, chuva de verão aqui não avisa," riu o dono de uma lojinha de acarajé. Sem pensar duas vezes, ele quebrou o maior galho: emprestou o carregador dele e ainda me ofereceu um banquinho para esperar o tempo abrir.',
        translation: '"Yeah, summer rain here gives no warning," laughed the owner of a little acarajé shop. Without thinking twice, he did me a huge favour: lent me his charger and even offered me a little stool to wait for the weather to clear.',
      },
      {
        text: 'Enquanto a gente conversava, a chuva passou e uma banda de percussão começou a tocar na ladeira. No Brasil, mesmo quando algo dá errado, a gente sempre dá um jeito—e a história vira a melhor lembrança da viagem!',
        translation: 'While we chatted, the rain stopped and a percussion band started playing on the steep street. In Brazil, even when something goes wrong, we always find a way—and the story becomes the best memory of the trip!',
      },
    ],
    glossary: {
      Nossa: { term: 'Nossa!', meaning: 'Whoa! / Wow!', note: 'Expressive everyday interjection.', level: 'B1' },
      perrengue: { term: 'perrengue', meaning: 'chaotic mini-disaster (funny later)', note: 'Beloved modern Brazilian slang.', level: 'B1' },
      'Pois é': { term: 'Pois é', meaning: 'Yeah, tell me about it / Indeed', note: 'Super natural conversational glue.', level: 'B1' },
      'quebrou o maior galho': { term: 'quebrar o galho', meaning: 'to do someone a huge favour / help out', note: 'Classic friendly idiom.', level: 'B1' },
      'dá um jeito': { term: 'dar um jeito', meaning: 'to find a way / sort it out', note: 'Signature Brazilian optimism.', level: 'B1' },
    },
    quiz: [
      {
        question: 'How did the shop owner "quebrar o galho" for the traveller?',
        options: [
          'He lent his phone charger and offered a seat out of the rain',
          'He sold him a brand-new phone',
          'He drove him straight to the airport',
        ],
        answerIndex: 0,
        explanation: 'He kindly helped out by sharing his charger and a place to sit.',
      },
    ],
  },
  {
    id: 'story-ptbr-u10',
    lang: 'pt-BR',
    level: 'B2',
    title: 'U10 · Ruas de Pedra em Paraty',
    subtitle: 'B2 connectors and natural subjunctive: embora, apesar de, caso, e tomara que.',
    location: 'Paraty, RJ',
    readMinutes: 5,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Embora Paraty fique a poucas horas entre o Rio e São Paulo, caminhar pelo centro histórico dá a impressão de viajar no tempo. As casas brancas com portas coloridas refletem na água sempre que a maré sobe pelas pedras.',
        translation: 'Although Paraty sits just a few hours between Rio and São Paulo, walking through the historic centre feels like travelling back in time. White houses with colourful doors reflect in the water whenever the tide rises over the cobblestones.',
      },
      {
        text: 'Apesar de ser uma cidade pequena, Paraty recebe leitores e escritores do mundo inteiro durante sua famosa feira literária. Caso você goste de livros, café artesanal e trilhas perto do mar, vale muito a pena passar três dias lá.',
        translation: 'Despite being a small town, Paraty welcomes readers and writers from around the world during its famous literary festival. In case you enjoy books, artisanal coffee, and trails near the sea, it is truly worth spending three days there.',
      },
      {
        text: 'No fim das contas, por mais que a viagem de ônibus seja cheia de curvas na serra, cada minuto compensa. Tomara que um dia a gente consiga tomar um café naquela praça e conversar sobre livros em português e inglês!',
        translation: 'At the end of the day, no matter how winding the bus ride down the mountain is, every minute pays off. Hopefully one day we manage to grab coffee in that square and talk about books in Portuguese and English!',
      },
    ],
    glossary: {
      Embora: { term: 'embora (+ subjuntivo)', meaning: 'although / even though', note: 'Triggers subjunctive ("fique").', level: 'B2' },
      'Apesar de': { term: 'apesar de', meaning: 'despite / in spite of', note: 'Smooth B2 contrast.', level: 'B2' },
      Caso: { term: 'caso (+ subjuntivo)', meaning: 'in case / if', note: 'Triggers subjunctive ("goste").', level: 'B2' },
      'No fim das contas': { term: 'no fim das contas', meaning: 'at the end of the day', note: 'Natural concluding phrase.', level: 'B2' },
      'por mais que': { term: 'por mais que (+ subjuntivo)', meaning: 'no matter how much', note: 'Expressive B2 structure.', level: 'B2' },
      'Tomara que': { term: 'tomara que (+ subjuntivo)', meaning: 'hopefully / I really hope', note: 'Warm Brazilian favourite.', level: 'B2' },
    },
    quiz: [
      {
        question: 'Which famous cultural event brings international visitors to Paraty?',
        options: ['Its literary festival (FLIP)', 'A winter ice-skating contest', 'A Formula 1 race'],
        answerIndex: 0,
        explanation: 'Paraty is internationally celebrated for its literary festival.',
      },
    ],
  },
  {
    id: 'story-ptbr-u11',
    lang: 'pt-BR',
    level: 'B2',
    title: 'U11 · O Futuro das Cidades e da Floresta',
    subtitle: 'B2 discussion: prós e contras, constância, hipóteses e diferentes perspectivas.',
    location: 'Brasília · Amazônia',
    readMinutes: 5,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Pensar no futuro do Brasil envolve equilibrar dois mundos impressionantes: metrópoles criativas cheias de tecnologia e a maior floresta tropical do planeta. Como em quase toda grande questão, existem prós e contras em cada projeto de desenvolvimento.',
        translation: 'Thinking about Brazil’s future involves balancing two remarkable worlds: creative metropolises full of technology and the largest rainforest on the planet. As in almost every major issue, there are pros and cons to each development project.',
      },
      {
        text: 'Do ponto de vista de muitos cientistas jovens, inovação e preservação não são inimigas—pelo contrário, podem caminhar juntas a longo prazo. Pequenas iniciativas locais já fazem toda a diferença quando recebem apoio e constância.',
        translation: 'From the perspective of many young scientists, innovation and preservation are not enemies—on the contrary, they can walk hand in hand in the long run. Small local initiatives already make all the difference when they receive steady support.',
      },
      {
        text: 'Se eu pudesse escolher um destino brasileiro para mostrar a um amigo escocês curioso, além das praias, incluiria um passeio de barco pelos rios da Amazônia. Conversar sobre o mundo sob outra perspectiva nos desafia a enxergar muito mais longe.',
        translation: 'If I could pick a Brazilian destination to show a curious Scottish friend, beyond the beaches, I’d include a boat journey along the rivers of the Amazon. Talking about the world from another perspective challenges us to see much further.',
      },
    ],
    glossary: {
      'prós e contras': { term: 'prós e contras', meaning: 'pros and cons', note: 'Balanced B2 debate phrase.', level: 'B2' },
      'ponto de vista': { term: 'ponto de vista', meaning: 'point of view', note: 'Great for opinions.', level: 'B2' },
      'a longo prazo': { term: 'a longo prazo', meaning: 'in the long run', note: 'Twin of English B2 phrase.', level: 'B2' },
      'fazem toda a diferença': { term: 'fazer toda a diferença', meaning: 'to make all the difference', note: 'Strong emphatic collocation.', level: 'B2' },
      'Se eu pudesse': { term: 'se eu pudesse (+ condicional)', meaning: 'if I could...', note: 'Gold-standard B2 hypothetical.', level: 'B2' },
    },
    quiz: [
      {
        question: 'How do young scientists in the text view innovation and forest preservation?',
        options: [
          'They can work together in the long run rather than being enemies',
          'Preservation makes technology impossible',
          'Only huge international projects matter',
        ],
        answerIndex: 0,
        explanation: 'The text highlights that innovation and preservation can walk together long term.',
      },
    ],
  },
  {
    id: 'story-ptbr-5',
    lang: 'pt-BR',
    level: 'B2',
    title: 'U12 · Saudade, Café e Conversa Boa',
    subtitle: 'B2 fluency & emotional nuance across Brazil, Scotland, and Canada.',
    location: 'Brasil ↔ Escócia',
    readMinutes: 5,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Costuma-se dizer que "saudade" não tem tradução exata em inglês. Embora "missing someone" chegue perto, a palavra carrega um sentimento agridoce: a dor leve da distância somada à gratidão por memórias marcantes.',
        translation: 'People often say "saudade" has no exact English translation. Although "missing someone" comes close, the word carries a bittersweet feeling: the gentle ache of distance paired with gratitude for meaningful memories.',
      },
      {
        text: 'Sem sombra de dúvida, aprender um idioma com um amigo do outro lado do Atlântico transforma a distância. Depois de meses trocando áudios, corrigindo frases e rindo de gírias, você pega o jeito do ritmo de primeira e a conversa simplesmente flui.',
        translation: 'Without a shadow of a doubt, learning a language with a friend across the Atlantic transforms distance. After months exchanging voice notes, polishing sentences, and laughing at slang, you get the hang of the rhythm right away and conversation simply flows.',
      },
      {
        text: 'Até o final de 2027, vocês dois vão tirar o nível B2 de letra! E no dia em que finalmente se encontrarem para matar a saudade com um café—em Edimburgo, Toronto ou São Paulo—ninguém nem vai perceber em qual idioma está falando.',
        translation: 'By the end of 2027, you two are going to breeze right through level B2! And on the day you finally meet to catch up properly over coffee—in Edinburgh, Toronto, or São Paulo—neither of you will even notice which language you are speaking.',
      },
    ],
    glossary: {
      agridoce: { term: 'agridoce', meaning: 'bittersweet', note: 'Used for emotions & flavours.', level: 'B2' },
      'Sem sombra de dúvida': { term: 'sem sombra de dúvida', meaning: 'without a shadow of a doubt', note: 'Confident B2 emphasis.', level: 'B2' },
      'pega o jeito': { term: 'pegar o jeito', meaning: 'to get the hang of', note: 'Idiomatic B2 verb.', level: 'B2' },
      flui: { term: 'fluir', meaning: 'to flow smoothly', note: 'Great for describing natural talk.', level: 'B2' },
      'tirar o nível B2 de letra': { term: 'tirar de letra', meaning: 'to breeze through / nail effortlessly', note: 'Upbeat Brazilian idiom.', level: 'B2' },
      'matar a saudade': { term: 'matar a saudade', meaning: 'to finally reunite and cure the longing', note: 'Beloved Brazilian phrase.', level: 'B2' },
    },
    quiz: [
      {
        question: 'What does "tirar de letra" mean in the last paragraph?',
        options: [
          'To breeze through and handle something effortlessly',
          'To write a physical letter by hand',
          'To skip learning vocabulary',
        ],
        answerIndex: 0,
        explanation: '"Tirar de letra" means succeeding smoothly and confidently.',
      },
    ],
  },
  {
    id: 'story-ptbr-c1',
    lang: 'pt-BR',
    level: 'C1',
    title: 'U13 · Bônus C1: Os Muitos Sotaques do Brasil',
    subtitle: 'C1 Stretch: captando sutilezas, regionalismos e fluidez literária pelo país inteiro.',
    location: 'Brasil Inteiro · Bônus C1',
    readMinutes: 5,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Quem aprende português até o nível B2 descobre rapidamente que o Brasil não fala com uma única melodia. Contudo, é na travessia rumo ao C1 que a riqueza dos sotaques regionais deixa de assustar e passa a encantar: o "uai" acolhedor de Minas Gerais, o "oxente" musical do Nordeste, o "bah" expressivo do Sul e o ritmo acelerado das grandes metrópoles convivem em perfeita harmonia.',
        translation: 'Anyone who learns Portuguese up to B2 quickly discovers Brazil does not speak in a single melody. Nonetheless, it is on the crossing toward C1 that the richness of regional accents stops intimidating and starts delighting: the welcoming "uai" of Minas Gerais, the musical "oxente" of the Northeast, the expressive "bah" of the South, and the brisk pace of major metropolises coexist in harmony.',
      },
      {
        text: 'Nesse patamar avançado, ler nas entrelinhas torna-se tão natural quanto entender o sentido literal. Você capta sutilezas de ironia fina, percebe quando um diminutivo expressa carinho ou humor, e consegue fazer uma ressalva diplomática sem perder a leveza típica da conversa brasileira.',
        translation: 'At this advanced stage, reading between the lines becomes as natural as grasping literal meaning. You catch nuances of subtle irony, notice when a diminutive expresses affection or humour, and can add a diplomatic caveat without losing the lightness of Brazilian conversation.',
      },
      {
        text: 'Com trinta a sessenta minutos de escuta ativa, leitura e troca real com um amigo todo dia, o B2 fluente deixa de ser sonho distante—e até o C1 passa a ficar ao alcance antes mesmo de você perceber.',
        translation: 'With thirty to sixty minutes of active listening, reading, and real exchange with a friend every day, fluent B2 stops being a distant dream—and even C1 comes within reach before you even realize it.',
      },
    ],
    glossary: {
      Contudo: { term: 'contudo', meaning: 'nonetheless / however (polished register)', note: 'Great C1 connector.', level: 'C1' },
      'ler nas entrelinhas': { term: 'ler nas entrelinhas', meaning: 'to read between the lines', note: 'Core C1 idiom.', level: 'C1' },
      'capta sutilezas': { term: 'captar sutilezas', meaning: 'to pick up subtle nuances', note: 'Listening mastery phrase.', level: 'C1' },
      ressalva: { term: 'fazer uma ressalva', meaning: 'to add a caveat / qualification', note: 'Polished debate vocabulary.', level: 'C1' },
      'ao alcance': { term: 'estar ao alcance', meaning: 'to be within reach', note: 'Motivational C1 idiom.', level: 'C1' },
    },
    quiz: [
      {
        question: 'Which three Brazilian regional expressions are celebrated in the essay?',
        options: ['"Uai", "oxente", and "bah"', '"Olá", "tchau", and "obrigado"', '"Café", "praia", and "sol"'],
        answerIndex: 0,
        explanation: 'Minas Gerais ("uai"), the Northeast ("oxente"), and the South ("bah").',
      },
    ],
  },
];
