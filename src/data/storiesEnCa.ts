import { Story } from '../types';

// 12 complete Canadian English graded stories — Units 1 through 12 (A1 → B2)
export const STORIES_EN_CA: Story[] = [
  {
    id: 'story-enca-a1',
    lang: 'en-CA',
    level: 'A1',
    title: 'U1 · Coffee and Maple Donuts in Ottawa',
    subtitle: 'Polite greetings, café orders, and Canadian coins by the Rideau Canal.',
    location: 'Ottawa, ON',
    readMinutes: 3,
    category: 'Dialogue',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'It is a bright Saturday morning in Ottawa. The sky is blue, and the air feels cool and fresh. Nic walks near the Rideau Canal and stops at a small neighbourhood coffee shop.',
        translation: 'É uma manhã ensolarada de sábado em Ottawa. O céu está azul e o ar está fresco. Nic caminha perto do Canal Rideau e para em uma pequena cafeteria de bairro.',
      },
      {
        text: '"Morning! How’s it going?" asks the clerk with a friendly smile. "Pretty good, thanks! Could I have a medium double-double and a maple donut, please?" says Nic. "Of course! Anything else today?" "No, that’s all, thank you."',
        translation: '"Bom dia! Como vai?" pergunta o atendente com um sorriso simpático. "Bem, obrigado! Eu poderia pedir um café médio double-double e um donut de maple, por favor?" diz Nic. "Claro! Mais alguma coisa hoje?" "Não, é só isso, obrigado."',
      },
      {
        text: 'Nic pays with a toonie and a loonie, then asks, "Excuse me, where is the washroom?" "Right around the corner on your left," says the clerk. "Awesome, thanks so much!" "No worries at all. Have a good one!"',
        translation: 'Nic paga com uma moeda de dois dólares e uma de um dólar, e pergunta: "Com licença, onde fica o banheiro?" "Logo virando a esquina à sua esquerda", diz o atendente. "Ótimo, muito obrigado!" "Sem problema nenhum. Tenha um ótimo dia!"',
      },
    ],
    glossary: {
      neighbourhood: { term: 'neighbourhood', meaning: 'bairro / vizinhança', note: 'Canadian "-our" spelling.', level: 'A1' },
      'double-double': { term: 'double-double', meaning: 'café com 2 cremes e 2 açúcares', note: 'Iconic Canadian café order.', level: 'A1' },
      toonie: { term: 'toonie', meaning: 'moeda de \$2 canadenses', note: 'Paired with the loonie (\$1).', level: 'A1' },
      washroom: { term: 'washroom', meaning: 'banheiro (público)', note: 'Standard Canadian English term.', level: 'A1' },
      'Have a good one': { term: 'Have a good one!', meaning: 'Tenha um ótimo dia!', note: 'Warm everyday Canadian goodbye.', level: 'A1' },
    },
    quiz: [
      {
        question: 'Which coins did Nic use to pay?',
        options: ['A toonie and a loonie', 'Only bills', 'Two dimes'],
        answerIndex: 0,
        explanation: 'Nic paid with a toonie (\$2) and a loonie (\$1).',
      },
    ],
  },
  {
    id: 'story-enca-u2',
    lang: 'en-CA',
    level: 'A1',
    title: 'U2 · Finding the Library in Toronto',
    subtitle: 'Catching the streetcar, running errands, and asking easy directions.',
    location: 'Toronto, ON',
    readMinutes: 3,
    category: 'Everyday',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Every Tuesday morning, Nic wakes up at seven-thirty, makes coffee, and checks his plan for the day. Today he needs to run errands in the city centre and visit the Toronto Reference Library.',
        translation: 'Toda terça de manhã, Nic acorda às sete e meia, faz café e checa o plano do dia. Hoje ele precisa resolver coisas no centro da cidade e visitar a Biblioteca de Referência de Toronto.',
      },
      {
        text: 'He leaves his apartment at eight-fifteen to catch the red streetcar on Queen Street. After fifteen minutes, he steps off and asks a local woman: "Excuse me, is the library far from here?"',
        translation: 'Ele sai do apartamento às oito e quinze para pegar o bonde vermelho na Queen Street. Quinze minutos depois, desce e pergunta a uma moradora: "Com licença, a biblioteca fica longe daqui?"',
      },
      {
        text: '"Not at all!" she smiles. "Walk two blocks north, then hang a right at the big theatre. It is right around the corner." Nic thanks her, reads for an hour in the quiet hall, and decides to head home before dinner.',
        translation: '"De jeito nenhum!" ela sorri. "Ande dois quarteirões para o norte e vire à direita no teatro grande. Fica logo virando a esquina." Nic agradece, lê por uma hora no salão silencioso e decide ir para casa antes do jantar.',
      },
    ],
    glossary: {
      'run errands': { term: 'run errands', meaning: 'resolver pendências na rua', note: 'Everyday routine expression.', level: 'A1' },
      'city centre': { term: 'city centre', meaning: 'centro da cidade', note: 'Canadian "-re" spelling.', level: 'A1' },
      'catch the': { term: 'catch the bus/streetcar', meaning: 'pegar o transporte a tempo', note: 'Very natural daily verb.', level: 'A1' },
      'hang a right': { term: 'hang a right', meaning: 'virar à direita', note: 'Friendly spoken direction.', level: 'A1' },
      'head home': { term: 'head home', meaning: 'ir para casa', note: 'Casual upgrade over "go home".', level: 'A1' },
    },
    quiz: [
      {
        question: 'Where should Nic turn right?',
        options: ['At the big theatre', 'At the river', 'At the train station'],
        answerIndex: 0,
        explanation: 'The woman told him to walk two blocks north and hang a right at the big theatre.',
      },
    ],
  },
  {
    id: 'story-enca-u3',
    lang: 'en-CA',
    level: 'A1',
    title: 'U3 · Lunch Market in Old Quebec',
    subtitle: 'Trying warm poutine, fresh fruit, and inviting a friend to grab a bite.',
    location: 'Quebec City, QC',
    readMinutes: 3,
    category: 'Dialogue',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'At noon, the cobblestones of Old Quebec smell like warm bread and roasted potatoes. Nic texts his friend: "Hey! I’m near the market. Want to grab a bite together?" His friend replies in ten seconds: "Sounds good, I’m in!"',
        translation: 'Ao meio-dia, os paralelepípedos da Velha Quebec cheiram a pão quentinho e batatas assadas. Nic manda mensagem para o amigo: "Oi! Estou perto do mercado. Quer comer algo juntos?" O amigo responde em dez segundos: "Fechou, eu topo!"',
      },
      {
        text: 'At the wooden counter, the cook asks, "Is this for here or to go?" "For here, please!" they say. They order a shared bowl of classic poutine, two cans of cold pop, and fresh strawberries from a local farm.',
        translation: 'No balcão de madeira, o cozinheiro pergunta: "É para comer aqui ou para viagem?" "Para aqui, por favor!" dizem eles. Pedem uma porção de poutine clássico para dividir, duas latas de refrigerante gelado e morangos frescos.',
      },
      {
        text: 'When the bill arrives, Nic smiles and says, "Put your wallet away—today is my treat!" Afterwards, they pick up groceries for dinner and watch street musicians perform by the river.',
        translation: 'Quando a conta chega, Nic sorri e diz: "Guarde a carteira—hoje é por minha conta!" Depois, passam para comprar mantimentos para o jantar e assistem músicos de rua perto do rio.',
      },
    ],
    glossary: {
      'grab a bite': { term: 'grab a bite', meaning: 'comer algo rápido', note: 'Natural casual invitation.', level: 'A1' },
      'Sounds good': { term: 'Sounds good, I’m in!', meaning: 'Fechou, eu topo!', note: 'Warm everyday agreement.', level: 'A1' },
      poutine: { term: 'poutine', meaning: 'batata frita, queijo coalho e molho', note: 'Classic Quebec dish.', level: 'A1' },
      pop: { term: 'pop', meaning: 'refrigerante', note: 'Standard Canadian word.', level: 'A1' },
      'my treat': { term: 'my treat', meaning: 'por minha conta', note: 'Friendly way to pay for a friend.', level: 'A1' },
    },
    quiz: [
      {
        question: 'What does "today is my treat" mean?',
        options: ['Nic is paying for lunch', 'They are eating candy', 'The market is free'],
        answerIndex: 0,
        explanation: '"My treat" means I am paying for you.',
      },
    ],
  },
  {
    id: 'story-enca-a2',
    lang: 'en-CA',
    level: 'A2',
    title: 'U4 · A Saturday Walk in Stanley Park',
    subtitle: 'Past-tense weekend storytelling along Vancouver’s scenic seawall.',
    location: 'Vancouver, BC',
    readMinutes: 4,
    category: 'Story',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Last long weekend, I decided to sleep in until nine, put on my favourite runners, and head out for a walk around Stanley Park. I had been looking forward to seeing the ocean all week, and the sky finally cleared up.',
        translation: 'No último feriadão, decidi dormir até as nove, coloquei meu tênis favorito e saí para caminhar pelo Stanley Park. Eu estava animado para ver o oceano a semana inteira, e o céu finalmente abriu.',
      },
      {
        text: 'Halfway along the seawall, I bumped into a classmate I used to sit next to in university. We caught up for almost an hour on a wooden bench while watching seaplanes take off over Vancouver harbour.',
        translation: 'Na metade da orla, encontrei um colega ao lado de quem eu costumava sentar na faculdade. Colocamos o papo em dia por quase uma hora em um banco de madeira enquanto víamos hidroaviões decolando sobre o porto de Vancouver.',
      },
      {
        text: 'Before heading back downtown, we stopped for ice cream—maple walnut was definitely the winning flavour. It was one of those unhurried Saturdays that stay in your memory for months.',
        translation: 'Antes de voltar ao centro, paramos para tomar sorvete—nozes com maple foi sem dúvida o sabor vencedor. Foi um daqueles sábados sem pressa que ficam na memória por meses.',
      },
    ],
    glossary: {
      'long weekend': { term: 'long weekend', meaning: 'feriadão / fim de semana prolongado', note: 'Big part of Canadian calendar.', level: 'A2' },
      'sleep in': { term: 'sleep in', meaning: 'dormir até mais tarde de propósito', note: 'Different from "oversleep".', level: 'A2' },
      'looking forward to': { term: 'looking forward to', meaning: 'animado / ansioso por', note: 'Followed by -ing.', level: 'A2' },
      'caught up': { term: 'catch up', meaning: 'colocar o papo em dia', note: 'Past tense: caught up.', level: 'A2' },
      harbour: { term: 'harbour', meaning: 'porto / baía', note: 'Canadian "-our" spelling.', level: 'A2' },
    },
    quiz: [
      {
        question: 'Who did the narrator meet along the seawall?',
        options: ['An old university classmate', 'A seaplane pilot', 'A barista from Ottawa'],
        answerIndex: 0,
        explanation: 'They bumped into a former university classmate and caught up for an hour.',
      },
    ],
  },
  {
    id: 'story-enca-u5',
    lang: 'en-CA',
    level: 'A2',
    title: 'U5 · First Snowfall in Banff',
    subtitle: 'Crisp mountain air, wool toques, and bundling up in the Canadian Rockies.',
    location: 'Banff, AB',
    readMinutes: 4,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'In late October, the Rocky Mountains wake up under a soft blanket of white snow. The air turns crisp and sharp, and the turquoise lakes mirror the snowy peaks like glass.',
        translation: 'No final de outubro, as Montanhas Rochosas acordam sob um manto macio de neve branca. O ar fica fresco e cortante, e os lagos azul-turquesa refletem os picos nevados como vidro.',
      },
      {
        text: 'Before stepping outside, locals always check the wind chill and bundle up in warm layers: thermal socks, waterproof boots, gloves, and a thick wool toque. Even when a cold breeze starts blowing, proper gear keeps the walk comfortable.',
        translation: 'Antes de sair, os moradores sempre conferem a sensação térmica e se agasalham em camadas: meias térmicas, botas impermeáveis, luvas e uma touca grossa de lã. Mesmo quando sopra um vento frio, a roupa certa mantém a caminhada confortável.',
      },
      {
        text: 'After hiking an easy trail through pine woods, hikers gather in timber lodges for hot chocolate by the fireplace. In Canada, people do not hide from winter—they dress for it and enjoy the scenery.',
        translation: 'Depois de fazer uma trilha leve por pinheiros, os caminhantes se reúnem em chalés de madeira para tomar chocolate quente perto da lareira. No Canadá, as pessoas não se escondem do inverno—elas se vestem para ele e aproveitam a paisagem.',
      },
    ],
    glossary: {
      crisp: { term: 'crisp', meaning: 'fresco, seco e revigorante', note: 'Great autumn/winter adjective.', level: 'A2' },
      'bundle up': { term: 'bundle up', meaning: 'se agasalhar bem em camadas', note: 'Essential Canadian winter verb.', level: 'A2' },
      toque: { term: 'toque', meaning: 'touca / gorro de lã', note: 'Pronounced "took".', level: 'A2' },
      'wind chill': { term: 'wind chill', meaning: 'sensação térmica do vento gelado', note: 'Common on Canadian weather reports.', level: 'A2' },
    },
    quiz: [
      {
        question: 'What advice does the passage give for enjoying Canadian winter walks?',
        options: ['Bundle up in proper warm layers', 'Stay inside until April', 'Only wear light runners'],
        answerIndex: 0,
        explanation: 'Dressing in layers with boots, gloves, and a toque makes winter hikes comfortable.',
      },
    ],
  },
  {
    id: 'story-enca-u6',
    lang: 'en-CA',
    level: 'A2',
    title: 'U6 · A Slow Sunday in Halifax',
    subtitle: 'Feeling under the weather, ocean breezes, and recharging your batteries.',
    location: 'Halifax, NS',
    readMinutes: 4,
    category: 'Story',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'By Friday evening, Maya felt completely stressed out after two busy weeks of deadlines. Worse still, she woke up Saturday morning feeling slightly under the weather with a scratchy throat.',
        translation: 'Na sexta à noite, Maya se sentia completamente estressada depois de duas semanas corridas de prazos. Pior ainda, acordou no sábado de manhã meio indisposta, com a garganta arranhando.',
      },
      {
        text: 'Instead of forcing herself to attend a noisy party, she stayed home in Halifax, brewed ginger tea with honey, and made sure she rested properly. Her friend dropped off homemade chicken soup at the front door to cheer her up.',
        translation: 'Em vez de se forçar a ir a uma festa barulhenta, ela ficou em casa em Halifax, fez chá de gengibre com mel e garantiu que descansasse direito. A amiga deixou sopa caseira na porta para animá-la.',
      },
      {
        text: 'By Sunday afternoon, Maya felt hugely relieved—her voice was back and the harbour looked calm and bright. Taking one quiet weekend had helped her get over the cold and recharge her batteries for Monday.',
        translation: 'No domingo à tarde, Maya se sentiu muito aliviada—sua voz voltou e o porto parecia calmo e iluminado. Tirar um fim de semana tranquilo ajudou a superar o resfriado e recarregar as energias para segunda.',
      },
    ],
    glossary: {
      'stressed out': { term: 'stressed out', meaning: 'muito estressado / esgotado', note: 'Everyday spoken phrasing.', level: 'A2' },
      'under the weather': { term: 'under the weather', meaning: 'meio indisposto / adoentado', note: 'Classic health idiom.', level: 'A2' },
      'cheer her up': { term: 'cheer up', meaning: 'animar alguém', note: 'Separable phrasal verb.', level: 'A2' },
      relieved: { term: 'relieved', meaning: 'aliviado', note: 'Key emotion word.', level: 'A2' },
      'recharge her batteries': { term: 'recharge your batteries', meaning: 'recarregar as energias', note: 'Great wellness idiom.', level: 'A2' },
    },
    quiz: [
      {
        question: 'What did Maya’s friend do to cheer her up?',
        options: ['Dropped off homemade soup', 'Invited her to a loud concert', 'Booked a flight to Toronto'],
        answerIndex: 0,
        explanation: 'Her friend thoughtfully left homemade chicken soup at her front door.',
      },
    ],
  },
  {
    id: 'story-enca-u7',
    lang: 'en-CA',
    level: 'B1',
    title: 'U7 · Remote Coffee Across Time Zones',
    subtitle: 'Touch-base calls, polite Canadian teamwork, and staying on the same page.',
    location: 'Toronto · Edinburgh · São Paulo',
    readMinutes: 4,
    category: 'Everyday',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Working or studying with people in different countries requires a bit of patience—especially when daylight saving time shifts twice a year and makes it tricky to keep track of who is three or four hours ahead.',
        translation: 'Trabalhar ou estudar com pessoas em países diferentes exige um pouco de paciência—especialmente quando o horário de verão muda duas vezes por ano e dificulta acompanhar quem está três ou quatro horas na frente.',
      },
      {
        text: 'Every Monday morning, our small remote team touches base for fifteen minutes. From my perspective, short honest check-ins keep everyone on the same page without filling the whole calendar with exhausting meetings.',
        translation: 'Toda segunda de manhã, nossa pequena equipe remota faz um alinhamento de quinze minutos. Do meu ponto de vista, conversas curtas e honestas mantêm todos alinhados sem lotar a agenda de reuniões cansativas.',
      },
      {
        text: 'What I appreciate most about Canadian workplace culture is how polite disagreements sound. Instead of saying "You’re wrong," colleagues say, "Fair enough—have we thought about trying it this way too?" Even on a tight schedule, that warmth keeps collaboration smooth.',
        translation: 'O que mais aprecio na cultura de trabalho canadense é como discordâncias soam educadas. Em vez de dizer "Você está errado", colegas dizem "Justo—já pensamos em tentar deste jeito também?" Mesmo com agenda apertada, essa gentileza mantém a colaboração fluida.',
      },
    ],
    glossary: {
      'keep track of': { term: 'keep track of', meaning: 'acompanhar / manter controle', note: 'Super useful B1 collocation.', level: 'B1' },
      'touches base': { term: 'touch base', meaning: 'falar rapidinho para alinhar', note: 'Very common in North America.', level: 'B1' },
      'on the same page': { term: 'on the same page', meaning: 'alinhados / de acordo', note: 'Essential teamwork idiom.', level: 'B1' },
      'Fair enough': { term: 'Fair enough', meaning: 'Justo / faz sentido', note: 'Diplomatic everyday agreement.', level: 'B1' },
      'tight schedule': { term: 'tight schedule', meaning: 'agenda apertada', note: 'Natural workplace phrase.', level: 'B1' },
    },
    quiz: [
      {
        question: 'How do Canadian colleagues typically soften a disagreement in the text?',
        options: [
          'By saying "Fair enough" and suggesting an alternative politely',
          'By cancelling the meeting immediately',
          'By avoiding giving any opinions',
        ],
        answerIndex: 0,
        explanation: 'Polite acknowledgement ("Fair enough") followed by a gentle question keeps dialogue friendly.',
      },
    ],
  },
  {
    id: 'story-enca-u8',
    lang: 'en-CA',
    level: 'B1',
    title: 'U8 · Jazz Nights & Indie Films in Victoria',
    subtitle: 'Exploring spots off the beaten path, catchy albums, and great storytelling.',
    location: 'Victoria, BC',
    readMinutes: 4,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Last month, we took the ferry across to Vancouver Island to spend a weekend in Victoria. Most visitors stick to the famous waterfront gardens, yet we wanted to discover bookshops and music venues completely off the beaten path.',
        translation: 'No mês passado, pegamos a balsa para a Ilha de Vancouver para passar um fim de semana em Victoria. A maioria dos visitantes fica nos jardins famosos da orla, mas queríamos descobrir livrarias e espaços musicais fora da rota turística.',
      },
      {
        text: 'On Saturday night, a local musician recommended a tiny indie cinema showing a Canadian comedy-drama. I wasn’t expecting much at first, yet the relatable characters and a clever plot twist completely won me over—the film easily lived up to the hype.',
        translation: 'No sábado à noite, um músico local recomendou um cinema independente passando uma comédia dramática canadense. Eu não esperava muito no começo, mas os personagens reais e uma reviravolta inteligente me conquistaram—o filme fez jus à fama.',
      },
      {
        text: 'Afterwards, we ducked into a candlelit café where a trio played acoustic jazz mixed with catchy bossa nova rhythms. Funny enough, that unexpected Brazilian sound on a quiet Pacific island really grew on everyone in the room.',
        translation: 'Depois, entramos em um café à luz de velas onde um trio tocava jazz acústico misturado com ritmos contagiantes de bossa nova. Curiosamente, aquele som brasileiro inesperado numa ilha calma do Pacífico conquistou todo mundo na sala.',
      },
    ],
    glossary: {
      'off the beaten path': { term: 'off the beaten path', meaning: 'fora da rota turística comum', note: 'Great B1 travel idiom.', level: 'B1' },
      relatable: { term: 'relatable', meaning: 'fácil de se identificar', note: 'High-frequency review word.', level: 'B1' },
      'plot twist': { term: 'plot twist', meaning: 'reviravolta na trama', note: 'Core storytelling term.', level: 'B1' },
      'lived up to the hype': { term: 'live up to the hype', meaning: 'fazer jus à fama', note: 'Natural B1→B2 phrase.', level: 'B1' },
      'grew on': { term: 'grow on someone', meaning: 'passar a gostar aos poucos', note: 'Past tense: grew on.', level: 'B1' },
    },
    quiz: [
      {
        question: 'What surprised the narrator inside the Victoria café?',
        options: [
          'A jazz trio blending catchy bossa nova rhythms',
          'A snowstorm blocking the ferry',
          'A famous Hollywood movie premiere',
        ],
        answerIndex: 0,
        explanation: 'A live trio blended acoustic jazz with Brazilian bossa nova rhythms.',
      },
    ],
  },
  {
    id: 'story-enca-1',
    lang: 'en-CA',
    level: 'B1',
    title: 'U9 · A Rainy Morning on Robson Street',
    subtitle: 'Canadianisms, phrasal verbs, and effortless small talk in downtown Vancouver.',
    location: 'Vancouver, BC',
    readMinutes: 4,
    category: 'Story',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'By eight in the morning, the steady Vancouver drizzle had already soaked the pavement along Robson Street. Lucas pulled his wool toque down over his ears and stepped into a quiet corner café, shaking out his umbrella near the doorway.',
        translation: 'Às oito da manhã, a garoa constante de Vancouver já tinha encharcado a calçada na Robson Street. Lucas puxou sua touca de lã sobre as orelhas e entrou em um café tranquilo de esquina.',
      },
      {
        text: '"Morning! Tough weather out there, eh?" the barista smiled. Lucas laughed and asked if he could grab a medium coffee and a toasted bagel. Even though he had only lived in Canada for three months, he was quickly figuring out how polite Canadian small talk works.',
        translation: '"Bom dia! Tempo difícil lá fora, né?" sorriu a barista. Lucas riu e pediu um café médio e um bagel torrado. Mesmo morando no Canadá há apenas três meses, estava entendendo rápido como funciona a conversa educada canadense.',
      },
      {
        text: 'Across from him, a woman in bright blue runners was sketching mountain silhouettes through the fog. They ended up chatting for twenty minutes about hiking trails, hydro bills, and why you should never put off exploring your own neighbourhood. The rainy morning turned out to be the highlight of his week.',
        translation: 'Na frente dele, uma mulher de tênis azuis desenhava a silhueta das montanhas na névoa. Eles acabaram conversando por vinte minutos sobre trilhas, contas de luz e por que nunca devemos adiar explorar nosso bairro. A manhã chuvosa acabou sendo o ponto alto da semana.',
      },
    ],
    glossary: {
      drizzle: { term: 'drizzle', meaning: 'garoa fina', note: 'Classic Vancouver & Scotland word.', level: 'B1' },
      'figuring out': { term: 'figure out', meaning: 'entender / descobrir', note: 'Core North American phrasal verb.', level: 'B1' },
      'ended up': { term: 'end up (+ -ing)', meaning: 'acabar fazendo', note: 'Always followed by -ing.', level: 'B1' },
      hydro: { term: 'hydro', meaning: 'conta de energia elétrica', note: 'Canadian regional word.', level: 'B1' },
      'put off': { term: 'put off', meaning: 'adiar', note: 'Followed by noun or -ing.', level: 'B1' },
      'turned out': { term: 'turn out', meaning: 'acabar sendo', note: 'Classic storytelling verb.', level: 'B1' },
    },
    quiz: [
      {
        question: 'Why did the rainy morning become the highlight of Lucas’s week?',
        options: [
          'He ended up having a warm 20-minute chat with a local artist',
          'The sun came out immediately',
          'He found a lost wallet on Robson Street',
        ],
        answerIndex: 0,
        explanation: 'A spontaneous, friendly café conversation turned a gloomy morning around.',
      },
    ],
  },
  {
    id: 'story-enca-2',
    lang: 'en-CA',
    level: 'B2',
    title: 'U10 · Underground Winter in Montreal',
    subtitle: 'B2 connectors, bilingual nuances, and thriving at minus twenty degrees.',
    location: 'Montreal, QC',
    readMinutes: 5,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Visitors arriving in Montreal for the first time in January are often taken aback by the crisp air. At minus eighteen degrees, walking ten blocks outdoors can feel formidable; nevertheless, thousands of commuters vanish down staircases into a bustling heated world underneath the streets.',
        translation: 'Visitantes que chegam a Montreal em janeiro costumam ficar impressionados com o ar gelado. A menos dezoito graus, andar dez quarteirões lá fora parece desafiador; mesmo assim, milhares de pessoas descem escadas para um mundo aquecido e movimentado sob as ruas.',
      },
      {
        text: 'Known locally as the RÉSO, Montreal’s underground city links more than thirty kilometres of walkways, metro stations, bookshops, and theatres. Whereas many cities slow down in harsh winters, Montreal adapts by taking the weather into account in its very architecture.',
        translation: 'Conhecida como RÉSO, a cidade subterrânea liga mais de trinta quilômetros de galerias, estações de metrô, livrarias e teatros. Ao passo que muitas cidades desaceleram no inverno rigoroso, Montreal se adapta levando o clima em conta na própria arquitetura.',
      },
      {
        text: 'What makes the city genuinely worthwhile, however, is its effortless bilingual rhythm. Cashiers greet you with "Bonjour-Hi," letting you choose whichever language feels more straightforward. I’d rather experience that welcoming blend in January snow than miss it altogether.',
        translation: 'O que torna a cidade realmente digna da visita, contudo, é seu ritmo bilíngue natural. Caixas cumprimentam com "Bonjour-Hi", deixando você escolher o idioma mais simples para você. Eu preferiria viver essa mistura acolhedora na neve de janeiro do que perdê-la.',
      },
    ],
    glossary: {
      'taken aback': { term: 'taken aback', meaning: 'surpreso / impressionado', note: 'B2 passive idiom.', level: 'B2' },
      nevertheless: { term: 'nevertheless', meaning: 'mesmo assim / contudo', note: 'Strong B2 contrast.', level: 'B2' },
      Whereas: { term: 'whereas', meaning: 'ao passo que / enquanto', note: 'Sharp B2 comparison.', level: 'B2' },
      'taking the weather into account': { term: 'take into account', meaning: 'levar em consideração', note: 'Essential B2 collocation.', level: 'B2' },
      worthwhile: { term: 'worthwhile', meaning: 'que vale a pena', note: 'Upgraded B2 adjective.', level: 'B2' },
      "I'd rather": { term: 'I’d rather (+ base verb)', meaning: 'eu preferiria', note: 'No "to" after would rather!', level: 'B2' },
    },
    quiz: [
      {
        question: 'Why does the author mention "Bonjour-Hi"?',
        options: [
          'It illustrates Montreal’s welcoming, effortless bilingual culture',
          'It is the official name of the metro train',
          'It is only spoken in summer',
        ],
        answerIndex: 0,
        explanation: 'It lets customers comfortably pick either French or English without pressure.',
      },
    ],
  },
  {
    id: 'story-enca-u11',
    lang: 'en-CA',
    level: 'B2',
    title: 'U11 · Connected Worlds, Quiet Minds',
    subtitle: 'Weighing the trade-offs of technology, AI translation, and human fluency.',
    location: 'Calgary · Remote',
    readMinutes: 5,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'It goes without saying that technology has transformed how we learn languages. Twenty years ago, a learner in Brazil rarely heard natural Canadian English outside imported movies. Today, live podcasts, voice notes, and real-time study hubs bridge oceans in seconds.',
        translation: 'Nem precisa dizer que a tecnologia transformou como aprendemos idiomas. Vinte anos atrás, um aprendiz no Brasil raramente ouvia inglês canadense natural fora de filmes. Hoje, podcasts, áudios e plataformas ao vivo cruzam oceanos em segundos.',
      },
      {
        text: 'Yet instant translation tools remain a double-edged sword. Relying on them too heavily carries a hidden trade-off: you may understand every sentence on screen while quietly overlooking the muscle memory needed to speak spontaneously. One major drawback of passive scrolling is mistaking recognition for real fluency.',
        translation: 'Contudo, tradutores instantâneos continuam sendo uma faca de dois gumes. Depender demais deles traz uma contrapartida oculta: você entende tudo na tela enquanto deixa passar a memória muscular necessária para falar espontaneamente. Uma grande desvantagem do consumo passivo é confundir reconhecimento com fluência real.',
      },
      {
        text: 'The most compelling research on adult language learning points to one sustainable secret: small, active daily interactions with another human being. In the long run, laughing over a funny mistake with a friend builds far stronger recall than any passive app ever could.',
        translation: 'As pesquisas mais convincentes sobre aprendizado de idiomas em adultos apontam para um segredo sustentável: pequenas interações diárias ativas com outro ser humano. A longo prazo, rir de um erro engraçado com um amigo cria uma memória muito mais forte que qualquer app passivo.',
      },
    ],
    glossary: {
      'It goes without saying': { term: 'It goes without saying', meaning: 'Nem precisa dizer / é óbvio', note: 'Polished B2 opener.', level: 'B2' },
      'double-edged sword': { term: 'double-edged sword', meaning: 'faca de dois gumes', note: 'Great B2 debate idiom.', level: 'B2' },
      'trade-off': { term: 'trade-off', meaning: 'contrapartida / prós e contras', note: 'Analytical B2 noun.', level: 'B2' },
      overlooking: { term: 'overlook', meaning: 'deixar passar / negligenciar', note: 'Nuanced B2 verb.', level: 'B2' },
      drawback: { term: 'drawback', meaning: 'desvantagem', note: 'Smooth synonym for disadvantage.', level: 'B2' },
      compelling: { term: 'compelling', meaning: 'convincente / forte', note: 'High-value B2 adjective.', level: 'B2' },
    },
    quiz: [
      {
        question: 'Why does the author call instant translation tools a "double-edged sword"?',
        options: [
          'They help comprehension, but overusing them can hold back spontaneous speaking',
          'They only work in two languages',
          'They are too expensive to install',
        ],
        answerIndex: 0,
        explanation: 'Over-reliance can make learners mistake passive recognition for active speaking skill.',
      },
    ],
  },
  {
    id: 'story-enca-4',
    lang: 'en-CA',
    level: 'B2',
    title: 'U12 · Same Language, Three Worlds',
    subtitle: 'Canadian English, Scottish wit, Brazilian warmth, and what true B2 mastery feels like.',
    location: 'Algonquin · Edinburgh · Brasil',
    readMinutes: 5,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Learning a language with a friend from another corner of the world reveals something textbooks almost always overlook: English is not a single uniform voice. While Canadian English shares much of its rhythm with North America, its spelling and understated humour still carry deep Scottish and British roots.',
        translation: 'Aprender um idioma com um amigo de outro canto do mundo revela algo que livros quase sempre deixam passar: o inglês não é uma voz única. Embora o inglês canadense compartilhe ritmo com a América do Norte, sua ortografia e humor discreto carregam raízes escocesas e britânicas.',
      },
      {
        text: 'A friend from Scotland might break the ice with "nae bother" or call a great afternoon "brilliant", whereas a Canadian is more likely to say "no worries at all" or "that’s a beauty". Both share a knack for softening direct requests so they never come across as rude.',
        translation: 'Um amigo da Escócia pode quebrar o gelo com "nae bother" ou chamar uma ótima tarde de "brilliant", enquanto um canadense tende a dizer "no worries at all". Ambos têm jeito natural para suavizar pedidos diretos.',
      },
      {
        text: 'Reaching B2 by December 2027 is never about cutting corners or erasing your accent. Once you get the hang of subtle humour, idioms, and steady daily dialogue, every five-minute session pays off: you stop translating in your head and simply live inside both languages.',
        translation: 'Chegar ao B2 até dezembro de 2027 não é sobre pular etapas nem apagar seu sotaque. Quando você pega o jeito do humor sutil, expressões idiomáticas e diálogo diário constante, cada sessão de cinco minutos dá frutos: você para de traduzir na cabeça e simplesmente vive nos dois idiomas.',
      },
    ],
    glossary: {
      understated: { term: 'understated', meaning: 'discreto / elegante sem exagero', note: 'Classic humour adjective.', level: 'B2' },
      'break the ice': { term: 'break the ice', meaning: 'quebrar o gelo', note: 'Social B2 idiom.', level: 'B2' },
      'a knack for': { term: 'have a knack for', meaning: 'ter talento natural para', note: 'Followed by -ing.', level: 'B2' },
      'cutting corners': { term: 'cut corners', meaning: 'pegar atalho prejudicando qualidade', note: 'B2 idiom.', level: 'B2' },
      'get the hang of': { term: 'get the hang of', meaning: 'pegar o jeito de', note: 'Encouraging B2 idiom.', level: 'B2' },
      'pays off': { term: 'pay off', meaning: 'dar frutos / compensar', note: 'Phrasal verb for effort rewarded.', level: 'B2' },
    },
    quiz: [
      {
        question: 'How does the author describe reaching true B2 fluency?',
        options: [
          'Stopping mental translation and naturally living inside both languages',
          'Erasing every trace of your native accent',
          'Memorizing grammar charts without speaking',
        ],
        answerIndex: 0,
        explanation: 'True B2 means expressing personality, catching nuance, and sustaining natural dialogue.',
      },
    ],
  },
  {
    id: 'story-enca-c1',
    lang: 'en-CA',
    level: 'C1',
    title: 'U13 · Beyond B2: Reading Between the Lines',
    subtitle: 'C1 Stretch: dry Canadian wit, subtle tone, and thinking effortlessly in two languages.',
    location: 'Ottawa · C1 Bonus',
    readMinutes: 5,
    category: 'Culture',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'There arrives a quiet, exhilarating afternoon in every dedicated learner’s journey when English stops sounding like a sequence of separate words to assemble and begins behaving like weather you simply step out into. You seldom notice the exact moment it happens; all things considered, it sneaks up after months of daily listening, reading, and fearless conversation.',
        translation: 'Chega uma tarde silenciosa e empolgante na jornada de todo aprendiz dedicado em que o inglês deixa de soar como uma sequência de palavras soltas para montar e passa a agir como o clima em que você simplesmente sai andando. Você raramente nota o instante exato; considerando tudo, isso chega de mansinho após meses de escuta, leitura e conversa sem medo.',
      },
      {
        text: 'What distinguishes C1 from strong B2 is rarely knowing obscure technical jargon—with the caveat that professional fields have their own terms. Rather, the hallmark of C1 is pragmatic agility: catching dry understatement during a Toronto meeting, calibrating humour in an Edinburgh pub, and reading between the lines when someone politely softens a critique.',
        translation: 'O que distingue o C1 de um B2 sólido raramente é conhecer jargões técnicos obscuros—com a ressalva de que áreas profissionais têm termos próprios. Em vez disso, a marca registrada do C1 é agilidade pragmática: captar discrição irônica numa reunião em Toronto, calibrar o humor num pub em Edimburgo e ler nas entrelinhas quando alguém suaviza uma crítica.',
      },
      {
        text: 'Even if your stated goal for December 2027 is solid B2 fluency, allowing curiosity to pull you toward nuanced C1 podcasts, classic literature, and unscripted chats has far-reaching rewards. Aim high, enjoy the daily thirty-minute ritual, and watch how quickly yesterday’s stretch goal becomes tomorrow’s comfort zone.',
        translation: 'Mesmo que sua meta para dezembro de 2027 seja uma fluência B2 sólida, deixar a curiosidade puxar você para podcasts cheios de nuances, literatura clássica e papos espontâneos traz frutos de longo alcance. Mire alto, aproveite o ritual diário de trinta minutos e veja como rápido o desafio de ontem vira sua zona de conforto amanhã.',
      },
    ],
    glossary: {
      seldom: { term: 'seldom', meaning: 'raramente (registro elegante)', note: 'C1 upgrade over "rarely".', level: 'C1' },
      'all things considered': { term: 'all things considered', meaning: 'considerando tudo / no balanço geral', note: 'Smooth C1 synthesis phrase.', level: 'C1' },
      caveat: { term: 'with the caveat that', meaning: 'com a ressalva de que', note: 'Sharp C1 qualifier.', level: 'C1' },
      hallmark: { term: 'hallmark of', meaning: 'marca registrada de', note: 'High-impact C1 noun.', level: 'C1' },
      'reading between the lines': { term: 'read between the lines', meaning: 'ler nas entrelinhas', note: 'Core C1 comprehension idiom.', level: 'C1' },
      'far-reaching': { term: 'far-reaching', meaning: 'de longo alcance / profundo', note: 'Polished C1 adjective.', level: 'C1' },
    },
    quiz: [
      {
        question: 'What does the essay identify as the true hallmark of C1 fluency?',
        options: [
          'Pragmatic agility: catching subtext, dry understatement, and calibrating tone naturally',
          'Memorizing rare technical dictionaries',
          'Never pausing to think during a conversation',
        ],
        answerIndex: 0,
        explanation: 'C1 is defined by effortless sensitivity to subtext, humour, and register.',
      },
    ],
  },
];
