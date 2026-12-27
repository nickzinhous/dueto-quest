import { Story } from '../types';

// Real literary classics & historical stories — graded for A2 → B2 with tap-to-translate vocabulary
export const CLASSIC_STORIES: Story[] = [
  {
    id: 'classic-little-prince-en',
    lang: 'en-CA',
    level: 'B1',
    title: 'The Little Prince — The Fox’s Secret',
    subtitle: 'Graded adaptation inspired by Antoine de Saint-Exupéry’s timeless chapter on friendship.',
    location: 'Classic Literature · Earth',
    readMinutes: 5,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'After travelling across tiny asteroids and wandering through a quiet desert on Earth, the Little Prince sat down in the grass and wept. He had believed his rose back home was the only flower of its kind in the whole universe, yet he had just walked past a garden filled with five thousand roses that looked almost identical.',
        translation: 'Depois de viajar por pequenos asteroides e vagar por um deserto silencioso na Terra, o Pequeno Príncipe sentou-se na grama e chorou. Ele acreditava que sua rosa lá em casa era única no universo inteiro, mas acabara de passar por um jardim com cinco mil rosas quase idênticas.',
      },
      {
        text: 'Just then, a small fox appeared under an apple tree. "Come and play with me," the prince asked. "I am so unhappy." "I cannot play with you," the fox replied gently. "I am not tamed." Puzzled, the prince asked what "tame" meant. "It is something too often overlooked," said the fox. "It means to establish ties."',
        translation: 'Bem naquele momento, uma pequena raposa apareceu sob uma macieira. "Venha brincar comigo", pediu o príncipe. "Estou tão triste." "Não posso brincar com você", respondeu a raposa gentilmente. "Não sou cativada." Intrigado, o príncipe perguntou o que significava "cativar". "É algo esquecido demais", disse a raposa. "Significa criar laços."',
      },
      {
        text: '"To me, you are still just a little boy like a hundred thousand other little boys," the fox explained. "And to you, I am nothing more than a fox like a hundred thousand other foxes. Yet if you tame me, we will need each other. You will be unique in all the world to me, and I will be unique in all the world to you."',
        translation: '"Para mim, você ainda é apenas um menino igual a cem mil outros meninos", explicou a raposa. "E para você, sou apenas uma raposa igual a cem mil outras raposas. Mas se você me cativar, precisaremos um do outro. Você será único no mundo para mim, e eu serei única no mundo para você."',
      },
      {
        text: 'The prince asked how to tame a friend. "You must be very patient," the fox answered. "Sit a little distance away at first, and each day sit a little closer. And come at the same hour—if you arrive at four in the afternoon, then at three I will already begin to feel happy."',
        translation: 'O príncipe perguntou como cativar um amigo. "É preciso ter muita paciência", respondeu a raposa. "Sente-se um pouco longe no começo e, a cada dia, um pouco mais perto. E venha sempre na mesma hora—se você chegar às quatro da tarde, às três eu já começarei a me sentir feliz."',
      },
      {
        text: 'When the time came to say goodbye, the fox shared a simple gift: "Here is my secret. It is very straightforward: one sees clearly only with the heart. What is essential is invisible to the eye. It is the time you have devoted to your rose that makes your rose so important."',
        translation: 'Quando chegou a hora de dizer adeus, a raposa compartilhou um presente simples: "Eis o meu segredo. É muito simples: só se vê bem com o coração. O essencial é invisível aos olhos. Foi o tempo que dedicaste à tua rosa que a tornou tão importante."',
      },
    ],
    glossary: {
      wept: { term: 'weep (past: wept)', meaning: 'chorar profundamente', note: 'Literary, expressive verb.', level: 'B2' },
      tamed: { term: 'tame', meaning: 'cativar / criar laço de confiança', note: 'Famous translation of French "apprivoiser".', level: 'B1' },
      overlooked: { term: 'overlook', meaning: 'esquecer / deixar passar despercebido', note: 'Strong B2 verb.', level: 'B2' },
      'establish ties': { term: 'establish ties', meaning: 'criar laços / construir vínculo', note: 'Formal & poetic collocation.', level: 'B2' },
      devoted: { term: 'devote (time to)', meaning: 'dedicar (tempo/cuidado a)', note: 'Followed by "to + noun / -ing".', level: 'B2' },
    },
    quiz: [
      {
        question: 'Why did the fox say coming at the same hour every day matters?',
        options: [
          'Because anticipation and rituals make friendship meaningful',
          'Because foxes sleep at four in the afternoon',
          'Because the desert gets too hot at noon',
        ],
        answerIndex: 0,
        explanation: 'Looking forward to a friend’s arrival turns ordinary hours into happy rituals.',
      },
      {
        question: 'What made the Little Prince’s rose truly unique?',
        options: [
          'She was bigger than the other five thousand roses',
          'The time, care, and attention he had devoted to her',
          'She could speak French and English',
        ],
        answerIndex: 1,
        explanation: 'Love and time invested—not mere appearance—make someone irreplaceable.',
      },
    ],
  },
  {
    id: 'classic-little-prince-pt',
    lang: 'pt-BR',
    level: 'A2',
    title: 'O Pequeno Príncipe — A Raposa e o Segredo',
    subtitle: 'Adapted Brazilian Portuguese edition of the unforgettable meeting with the fox.',
    location: 'Literatura Clássica · Terra',
    readMinutes: 5,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Depois de visitar vários planetas pequenos, o Pequeno Príncipe chegou à Terra e encontrou um jardim com cinco mil rosas. Ele ficou muito triste, porque achava que a sua flor lá no seu planeta era única no universo inteiro.',
        translation: 'After visiting several tiny planets, the Little Prince arrived on Earth and found a garden with five thousand roses. He became very sad, because he thought his flower back on his planet was the only one in the whole universe.',
      },
      {
        text: 'Então apareceu uma pequena raposa debaixo de uma árvore. "Vem brincar comigo", pediu o príncipe. "Eu não posso brincar com você", disse a raposa com calma. "Eu ainda não fui cativada." O menino perguntou o que significa cativar. "Significa criar laços", respondeu ela.',
        translation: 'Then a small fox appeared under a tree. "Come play with me," asked the prince. "I cannot play with you," said the fox calmly. "I have not been tamed yet." The boy asked what taming means. "It means to create ties," she answered.',
      },
      {
        text: '"Para mim, você ainda é só um menino igual a cem mil outros meninos", explicou a raposa. "Mas, se você me cativar, nós vamos precisar um do outro. Você vai ser único no mundo para mim, e eu vou ser única no mundo para você."',
        translation: '"To me, you are still just a boy like a hundred thousand other boys," the fox explained. "Yet if you tame me, we will need each other. You will be unique in the world to me, and I will be unique in the world to you."',
      },
      {
        text: '"É preciso ter muita paciência", continuou a raposa. "Primeiro você se senta um pouco longe de mim na grama. A cada dia, pode sentar um pouquinho mais perto. E venha sempre na mesma hora: se você vier às quatro da tarde, desde as três eu já começo a ficar feliz."',
        translation: '"One must be very patient," continued the fox. "First you sit a little far from me in the grass. Each day, you may sit a little bit closer. And always come at the same hour: if you come at four in the afternoon, from three onward I already start feeling happy."',
      },
      {
        text: 'Na hora da despedida, a raposa contou seu segredo: "Só se vê bem com o coração. O essencial é invisível aos olhos. Foi o tempo que você dedicou à sua rosa que a deixou tão especial."',
        translation: 'At the moment of farewell, the fox told her secret: "One sees clearly only with the heart. What is essential is invisible to the eyes. It was the time you dedicated to your rose that made her so special."',
      },
    ],
    glossary: {
      cativar: { term: 'cativar', meaning: 'to tame / win over / build a deep bond', note: 'Iconic Brazilian Portuguese word from O Pequeno Príncipe.', level: 'A2' },
      'criar laços': { term: 'criar laços', meaning: 'to establish ties / build bonds', note: 'Warm everyday expression too.', level: 'B1' },
      paciência: { term: 'paciência', meaning: 'patience', note: 'Key virtue in both friendship and learning a language!', level: 'A2' },
      'pouquinho': { term: 'um pouquinho', meaning: 'a tiny bit (affectionate diminutive)', note: 'Classic warm Brazilian phrasing.', level: 'A2' },
      despedida: { term: 'despedida', meaning: 'farewell / goodbye', note: 'Verb: despedir-se.', level: 'B1' },
      invisível: { term: 'invisível', meaning: 'invisible', note: 'Easy cognate with clear stress on "-ví-".', level: 'A2' },
    },
    quiz: [
      {
        question: 'According to the fox, what does "cativar" mean?',
        options: ['Criar laços (to build bonds)', 'Viajar sozinho', 'Esquecer os amigos'],
        answerIndex: 0,
        explanation: 'The fox defines "cativar" simply and beautifully as "criar laços".',
      },
    ],
  },
  {
    id: 'classic-anne-green-gables',
    lang: 'en-CA',
    level: 'B1',
    title: 'Anne of Green Gables — The Road to Avonlea',
    subtitle: 'Canada’s most beloved classic novel by Lucy Maud Montgomery (Prince Edward Island, 1908).',
    location: 'Prince Edward Island, Canada',
    readMinutes: 5,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'At the tiny railway station in Bright River, Matthew Cuthbert stood awkwardly beside his horse and buggy. He and his sister Marilla had asked the orphanage to send a quiet boy to help on their farm at Green Gables. Instead, sitting alone on a battered carpetbag was an eleven-year-old girl with bright red braids and eyes shining with imagination.',
        translation: 'Na pequena estação ferroviária de Bright River, Matthew Cuthbert esperava sem jeito ao lado de sua charrete. Ele e a irmã Marilla tinham pedido ao orfanato um garoto calado para ajudar na fazenda em Green Gables. Em vez disso, sentada sozinha em uma mala gasta estava uma menina de onze anos de tranças ruivas e olhos brilhando de imaginação.',
      },
      {
        text: 'Too shy to tell the girl a mistake had been made, Matthew offered to drive her home himself. As soon as the carriage rolled onto the red-clay road of Prince Edward Island, Anne began talking in a joyful stream—delighted by every apple orchard, brook, and breeze along the way.',
        translation: 'Tímido demais para dizer à menina que houvera um engano, Matthew ofereceu-se para levá-la para casa. Assim que a carruagem pegou a estrada de barro vermelho da Ilha do Príncipe Eduardo, Anne começou a falar num fluxo alegre—encantada com cada pomar de maçãs, riacho e brisa no caminho.',
      },
      {
        text: 'When they drove underneath a long tunnel of white apple blossoms, Anne fell suddenly silent, leaning back to stare at the petals drifting overhead. "Oh, isn’t it wonderful?" she whispered. "They shouldn’t call this plain ‘the Avenue’—they should name it the White Way of Delight! There is so much scope for the imagination here."',
        translation: 'Quando passaram sob um longo túnel de macieiras floridas de branco, Anne ficou subitamente em silêncio, olhando as pétalas flutuando acima. "Ah, não é maravilhoso?", sussurrou ela. "Não deviam chamar isso de simples ‘Avenida’—deviam chamar de Caminho Branco do Encanto! Há tanto espaço para a imaginação aqui."',
      },
      {
        text: 'Matthew, who had rarely spoken ten words to a stranger in his entire life, realized he was quietly smiling. Though he had expected a practical farmhand, he was already hoping Marilla would let this extraordinary girl stay—because the quiet road to Green Gables had never looked so alive.',
        translation: 'Matthew, que raramente dissera dez palavras a um estranho na vida inteira, percebeu que estava sorrindo em silêncio. Embora esperasse um ajudante prático para a fazenda, já torcia para que Marilla deixasse essa menina extraordinária ficar—pois a estrada calma para Green Gables nunca parecera tão viva.',
      },
    ],
    glossary: {
      awkwardly: { term: 'awkwardly', meaning: 'sem jeito / constrangido', note: 'Great B1/B2 adverb.', level: 'B1' },
      battered: { term: 'battered', meaning: 'surrado / gasto pelo tempo', note: 'Vivid descriptive adjective.', level: 'B2' },
      orchard: { term: 'orchard', meaning: 'pomar (árvores frutíferas)', note: 'Classic Canadian countryside word.', level: 'B1' },
      blossoms: { term: 'blossoms', meaning: 'flores de árvores (especialmente frutíferas)', note: 'Springtime imagery.', level: 'B1' },
      'scope for the imagination': { term: 'scope for the imagination', meaning: 'espaço livre para imaginar / sonhar', note: 'Anne’s signature catchphrase across Canada!', level: 'B2' },
    },
    quiz: [
      {
        question: 'Why did Matthew secretly hope Anne could stay at Green Gables?',
        options: [
          'Her infectious wonder made the familiar road feel alive and joyful',
          'She promised to build a brand-new train station',
          'She never spoke a single word during the ride',
        ],
        answerIndex: 0,
        explanation: 'Anne’s imagination and warmth melted shy Matthew’s heart on the very first drive.',
      },
    ],
  },
  {
    id: 'classic-sherlock-blue-carbuncle',
    lang: 'en-CA',
    level: 'B2',
    title: 'Sherlock Holmes — The Hat & the Blue Gem',
    subtitle: 'Adapted from Scottish author Arthur Conan Doyle’s clever winter mystery (1892).',
    location: 'London · By Scottish Author A. Conan Doyle',
    readMinutes: 5,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'On the second morning after Christmas, I dropped in on Sherlock Holmes at Baker Street to wish him the compliments of the season. I found him lounging beside a pile of newspapers, examining an exceedingly worn felt hat resting on the back of a wooden chair, magnifying glass in hand.',
        translation: 'Na segunda manhã depois do Natal, passei na casa de Sherlock Holmes na Baker Street para desejar boas festas. Encontrei-o recostado perto de uma pilha de jornais, examinando um chapéu de feltro muito gasto apoiado numa cadeira de madeira, com uma lupa na mão.',
      },
      {
        text: '"What can you gather about the owner of this hat, Watson?" Holmes asked with dry amusement. I turned the dusty brim over carefully and admitted I saw nothing remarkable at all. Holmes smiled. "On the contrary, Watson—you see everything, yet you fail to reason from what you see."',
        translation: '"O que você consegue deduzir sobre o dono deste chapéu, Watson?", perguntou Holmes com humor seco. Virei a aba empoeirada com cuidado e admiti que não via nada de especial. Holmes sorriu: "Pelo contrário, Watson—você vê tudo, mas deixa de raciocinar a partir do que vê."',
      },
      {
        text: 'In sixty seconds, Holmes laid out a startling portrait: the hat was unusually large, hinting at a sharp intellect; its silk lining had once been expensive, yet it was three years out of fashion, suggesting recent financial misfortune; tiny drops of tallow wax showed the man walked upstairs by candlelight at night.',
        translation: 'Em sessenta segundos, Holmes traçou um retrato surpreendente: o chapéu era grande, indicando intelecto aguçado; o forro de seda já fora caro, mas estava fora de moda havia três anos, sugerindo dificuldade financeira recente; gotículas de cera revelavam que ele subia as escadas à luz de velas.',
      },
      {
        text: 'Before I could question a single deduction, the door flew open. A breathless commissionaire burst in holding a dazzling blue gem that had just been discovered—of all unlikely places—inside the goose left behind alongside the very same hat. Instantly, Holmes’s playful puzzle turned into a thrilling London treasure hunt.',
        translation: 'Antes que eu pudesse questionar uma única dedução, a porta se abriu de golpe. Um mensageiro ofegante entrou segurando uma gema azul deslumbrante que acabara de ser encontrada—no lugar mais improvável—dentro do ganso deixado junto com aquele mesmo chapéu. Na hora, o passatempo de Holmes virou uma caçada eletrizante por Londres.',
      },
    ],
    glossary: {
      'dropped in on': { term: 'drop in on (someone)', meaning: 'fazer uma visita rápida / dar uma passada', note: 'Very natural everyday English phrasal verb.', level: 'B1' },
      'On the contrary': { term: 'On the contrary', meaning: 'Pelo contrário', note: 'Polished B2 discourse marker.', level: 'B2' },
      'laid out': { term: 'lay out', meaning: 'expor claramente / apresentar ponto a ponto', note: 'Great for presentations & arguments.', level: 'B2' },
      startling: { term: 'startling', meaning: 'surpreendente / espantoso', note: 'Strong B2 adjective.', level: 'B2' },
      misfortune: { term: 'misfortune', meaning: 'revés / má sorte / dificuldade', note: 'Refined B2 noun.', level: 'B2' },
    },
    quiz: [
      {
        question: 'What difference did Holmes highlight between Watson and himself?',
        options: [
          'Watson saw the exact same clues, yet didn’t connect them through reasoning',
          'Watson forgot his glasses at home',
          'Holmes had already met the owner of the hat yesterday',
        ],
        answerIndex: 0,
        explanation: 'Holmes’s famous principle: careful observation must be paired with active reasoning.',
      },
    ],
  },
  {
    id: 'classic-gift-of-magi',
    lang: 'en-CA',
    level: 'B2',
    title: 'The Gift of the Magi — Two Treasures',
    subtitle: 'O. Henry’s beloved short story about quiet sacrifice, love, and an unforgettable twist (1905).',
    location: 'Classic Literature · New York',
    readMinutes: 5,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'One dollar and eighty-seven cents. Della counted the coins three times, and there was no getting around it: tomorrow was Christmas, and that tiny sum was everything she had managed to save over months of careful budgeting. Yet she was determined to buy something worthy of her husband, Jim.',
        translation: 'Um dólar e oitenta e sete centavos. Della contou as moedas três vezes e não havia jeito: amanhã era Natal e aquela pequena quantia era tudo o que conseguira economizar em meses de cuidado. Mesmo assim, estava decidida a comprar algo digno de seu marido, Jim.',
      },
      {
        text: 'The couple owned only two things they took real pride in: Jim’s gold pocket watch, handed down from his grandfather, and Della’s knee-length chestnut hair, which rippled like a cascade of brown waters. Suddenly, Della glanced in the narrow mirror, put on her old brown coat, and hurried down the stairs into the winter chill.',
        translation: 'O casal tinha apenas dois bens de que realmente se orgulhava: o relógio de bolso de ouro de Jim, herdado do avô, e os longos cabelos castanhos de Della, que ondulavam como uma cascata. De repente, Della olhou no espelho estreito, vestiu seu casaco velho e desceu correndo para o frio de inverno.',
      },
      {
        text: 'An hour later, with twenty dollars in her palm and short curls framing her face, she searched shop after shop until she found a simple platinum watch chain—understated, dignified, and worthy of Jim’s treasured watch. When Jim walked through the door that evening, he stopped dead in his tracks and stared at her with an expression she could not quite figure out.',
        translation: 'Uma hora depois, com vinte dólares na mão e cachos curtos emoldurando o rosto, procurou de loja em loja até achar uma corrente de platina simples—discreta, elegante e digna do relógio de Jim. Quando Jim entrou pela porta à noite, parou estático e olhou para ela com uma expressão que ela não soube decifrar.',
      },
      {
        text: 'Slowly, he placed a small wrapped parcel on the table. Inside lay a set of jewelled tortoiseshell combs—the very ones Della had admired through a shop window for months, now useless for her cropped hair. Smiling through tears, Della held out the platinum chain. Jim laughed softly and leaned back on the couch: "Let’s put our Christmas presents away for a while, Della. I sold my watch to get the money for your combs."',
        translation: 'Devagar, ele colocou um pequeno pacote na mesa. Dentro havia um conjunto de pentes adornados—exatamente os que Della admirara numa vitrine por meses, agora inúteis para o cabelo curto. Sorrindo entre lágrimas, Della mostrou a corrente de platina. Jim riu baixinho e encostou-se no sofá: "Vamos guardar nossos presentes por um tempo, Della. Eu vendi meu relógio para comprar seus pentes."',
      },
    ],
    glossary: {
      'no getting around it': { term: 'there’s no getting around it', meaning: 'não há como escapar disso / não tem jeito', note: 'Natural idiomatic B2 expression.', level: 'B2' },
      'handed down': { term: 'hand down', meaning: 'passar de geração em geração', note: 'Great phrasal verb for family traditions.', level: 'B2' },
      'stopped dead in his tracks': { term: 'stop dead in one’s tracks', meaning: 'parar completamente estático de surpresa', note: 'Vivid storytelling idiom.', level: 'B2' },
      parcel: { term: 'parcel', meaning: 'pacote / embrulho', note: 'Common in Canada & Scotland!', level: 'B1' },
      worthy: { term: 'worthy of', meaning: 'digno de / à altura de', note: 'Elevated B2 adjective.', level: 'B2' },
    },
    quiz: [
      {
        question: 'Why does the story’s twist feel so deeply touching rather than merely unlucky?',
        options: [
          'Because each gave up their most prized possession purely out of love for the other',
          'Because they could easily return both gifts for double the price',
          'Because Jim never liked pocket watches anyway',
        ],
        answerIndex: 0,
        explanation: 'O. Henry called them the wisest gift-givers because their generosity mattered far more than the objects.',
      },
    ],
  },
  {
    id: 'classic-machado-agulha-linha',
    lang: 'pt-BR',
    level: 'B1',
    title: 'Machado de Assis — A Agulha e a Linha',
    subtitle: 'Adaptation of Brazil’s most famous literary fable ("Um Apólogo", 1885) with sharp wit.',
    location: 'Clássico Brasileiro · Rio de Janeiro',
    readMinutes: 4,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Era uma vez uma agulha de aço que disse a um novelo de linha: "Por que você está com esse ar tão orgulhoso, cheio de si, fingindo que vale alguma coisa neste mundo?" A linha, calma, pediu licença para trabalhar em paz.',
        translation: 'Once upon a time there was a steel needle who said to a spool of thread: "Why do you carry yourself with such a proud air, full of yourself, pretending you are worth something in this world?" The thread calmly asked to work in peace.',
      },
      {
        text: 'Mas a agulha continuou a provocar: "Quem fura o pano duro? Quem abre o caminho na frente? Sou eu! Você só vem atrás, obedecendo a tudo o que eu faço." A linha continuou costurando o belo vestido de festa sem discutir.',
        translation: 'Yet the needle kept teasing: "Who pierces the tough cloth? Who opens the path ahead? I do! You only follow behind, obeying everything I do." The thread kept stitching the gorgeous party dress without arguing.',
      },
      {
        text: 'Quando a costureira terminou o vestido brilhante para o baile, guardou a agulha dentro da caixinha de costura e dobrou o vestido pronto. Antes de partir, a linha sussurrou com um sorriso elegante: "E agora, quem vai ao baile com a baronesa? Você fica na caixa, enquanto eu vou dançar entre luzes e música!"',
        translation: 'When the seamstress finished the shimmering gown for the ball, she tucked the needle back inside the sewing box and folded the finished dress. Before leaving, the thread whispered with an elegant smile: "And now, who is going to the ball with the baroness? You stay in the box, while I go dancing among lights and music!"',
      },
      {
        text: 'A agulha ficou muda, sem resposta. Como escreveu Machado de Assis com sua ironia fina: no mundo, muitas vezes quem abre o caminho com esforço silencioso vê outro colher o aplauso da festa—e vale sempre lembrar quem tornou a obra possível.',
        translation: 'The needle fell silent, speechless. As Machado de Assis wrote with his sharp irony: in the world, often the one who opens the path through quiet effort watches another collect the applause—and it is always worth remembering who made the work possible.',
      },
    ],
    glossary: {
      'cheio de si': { term: 'cheio de si', meaning: 'full of oneself / overly proud', note: 'Great real Brazilian idiom!', level: 'B1' },
      'abrir caminho': { term: 'abrir caminho', meaning: 'to blaze a trail / open the way', note: 'Used both literally and metaphorically.', level: 'B1' },
      costureira: { term: 'costureira', meaning: 'seamstress / dressmaker', note: 'Verb: costurar (to sew).', level: 'B1' },
      ironia: { term: 'ironia fina', meaning: 'subtle wit / dry irony', note: 'Machado de Assis’s signature literary style.', level: 'B2' },
      'colher o aplauso': { term: 'colher (frutos / aplausos)', meaning: 'to reap rewards or applause', note: 'Refined B2 verb.', level: 'B2' },
    },
    quiz: [
      {
        question: 'Why did the thread have the last laugh at the end of Machado de Assis’s fable?',
        options: [
          'The thread went to the grand ball sewn into the dress while the needle stayed in the box',
          'The needle broke in half before finishing the dress',
          'The seamstress forgot to go to the party',
        ],
        answerIndex: 0,
        explanation: 'Even though the needle opened every stitch, the thread stayed part of the finished gown.',
      },
    ],
  },
  {
    id: 'classic-santos-dumont',
    lang: 'pt-BR',
    level: 'A2',
    title: 'História Real · Santos Dumont e o 14-Bis',
    subtitle: 'The inspiring true story of Brazil’s aviation pioneer flying over Paris in 1906.',
    location: 'História Real · Minas Gerais & Paris',
    readMinutes: 4,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Quando era criança em Minas Gerais, Alberto Santos Dumont passava horas olhando os pássaros e as nuvens no céu. Ele lia os livros de ficção de Júlio Verne e sonhava com uma ideia que quase todo mundo achava impossível: fazer o ser humano voar.',
        translation: 'When he was a child in Minas Gerais, Alberto Santos Dumont spent hours watching birds and clouds in the sky. He read Jules Verne’s adventure books and dreamed of an idea almost everyone thought impossible: making human beings fly.',
      },
      {
        text: 'Mais tarde, em Paris, ele construiu pequenos balões dirigíveis que podiam virar à esquerda, à direita e contornar a Torre Eiffel! Os moradores da cidade adoravam vê-lo pousar calmamente na rua para tomar um café.',
        translation: 'Later, in Paris, he built small steerable airships that could turn left, turn right, and circle the Eiffel Tower! City residents loved watching him land calmly in the street to grab a coffee.',
      },
      {
        text: 'Em 23 de outubro de 1906, diante de uma multidão curiosa no campo de Bagatelle, Santos Dumont subiu no 14-Bis—um avião mais pesado que o ar que decolou com suas próprias rodas. Ele voou sessenta metros a cerca de três metros de altura, e o público explodiu em aplausos.',
        translation: 'On October 23, 1906, before a curious crowd at Bagatelle field, Santos Dumont climbed into the 14-Bis—a heavier-than-air airplane that took off on its own wheels. He flew sixty metres about three metres off the ground, and the crowd burst into applause.',
      },
      {
        text: 'O detalhe mais bonito da história? Santos Dumont nunca patenteou suas invenções. Ele publicou os desenhos abertamente para que qualquer pessoa no mundo pudesse aprender, melhorar os aviões e aproximar países distantes.',
        translation: 'The most beautiful detail of the story? Santos Dumont never patented his inventions. He published his designs openly so anyone in the world could learn, improve airplanes, and bring distant countries closer together.',
      },
    ],
    glossary: {
      sonhava: { term: 'sonhar com', meaning: 'to dream of', note: 'Always pair "sonhar" with "com" in Portuguese!', level: 'A2' },
      pousar: { term: 'pousar', meaning: 'to land (plane/bird)', note: 'Take off = decolar.', level: 'A2' },
      multidão: { term: 'multidão', meaning: 'crowd of people', note: 'Notice the nasal "-ão" ending.', level: 'B1' },
      decolou: { term: 'decolar', meaning: 'to take off (aircraft)', note: 'Also means "to take off / succeed fast"!', level: 'B1' },
      aproximar: { term: 'aproximar', meaning: 'to bring closer together', note: 'Opposite: afastar.', level: 'B1' },
    },
    quiz: [
      {
        question: 'Why did Santos Dumont refuse to patent his aircraft designs?',
        options: [
          'He wanted to share them openly so anyone worldwide could learn and advance aviation',
          'He lost all his notebooks in the park',
          'Patents did not exist in Europe in 1906',
        ],
        answerIndex: 0,
        explanation: 'He believed aviation belonged to humanity and published his blueprints openly.',
      },
    ],
  },
  {
    id: 'classic-terry-fox-canada',
    lang: 'en-CA',
    level: 'B1',
    title: 'True Story · Terry Fox & the Marathon of Hope',
    subtitle: 'One of Canada’s most moving real-life heroes who ran across the country in 1980.',
    location: 'True Canadian History · St. John’s → Thunder Bay',
    readMinutes: 5,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'On a cold, foggy morning in April 1980, a twenty-one-year-old athlete from British Columbia dipped his prosthetic right leg into the icy Atlantic Ocean at St. John’s, Newfoundland. His name was Terry Fox, and after losing his leg to cancer three years earlier, he had made a breathtaking decision: he was going to run a full marathon every single day across Canada to raise money for cancer research.',
        translation: 'Em uma manhã fria e enevoada de abril de 1980, um atleta de vinte e um anos da Colúmbia Britânica mergulhou sua prótese da perna direita nas águas geladas do Atlântico em St. John’s. Seu nome era Terry Fox e, após perder a perna para o câncer três anos antes, tomara uma decisão de tirar o fôlego: correr uma maratona inteira todo dia atravessando o Canadá para arrecadar fundos para pesquisa.',
      },
      {
        text: 'At first, scarcely anyone noticed. Terry ran forty-two kilometres a day through pouring rain, fierce headwinds, and blistering summer heat, accompanied only by his best friend Doug driving an old van behind him. Nevertheless, word slowly caught on across small Maritime towns and Quebec highways—people began lining the roads, cheering and tossing loonies and bills into buckets.',
        translation: 'No começo, quase ninguém notou. Terry corria quarenta e dois quilômetros por dia sob chuva torrencial, ventos fortes e calor intenso, acompanhado apenas do melhor amigo Doug dirigindo uma van velha atrás. Mesmo assim, a notícia se espalhou pelas cidades do Atlântico e estradas de Quebec—pessoas começaram a encher as margens das estradas aplaudindo e doando.',
      },
      {
        text: 'By the time Terry reached Ontario, thousands crowded city centres just to clap as he passed. Tragically, after 143 relentless days and 5,373 kilometres, the cancer returned to his lungs near Thunder Bay, forcing him to stop. Yet his dream did not fall through—not even slightly. Every September since 1981, millions of Canadians and students worldwide run in the Terry Fox Run, having raised over 850 million dollars in his honour.',
        translation: 'Quando Terry chegou a Ontário, milhares lotavam os centros das cidades só para aplaudir sua passagem. Tragicamente, após 143 dias incansáveis e 5.373 quilômetros, o câncer voltou aos pulmões perto de Thunder Bay, obrigando-o a parar. Contudo, seu sonho não falhou—nem de longe. Todo setembro desde 1981, milhões de canadenses e estudantes no mundo correm na Terry Fox Run, arrecadando mais de 850 milhões de dólares em sua homenagem.',
      },
    ],
    glossary: {
      breathtaking: { term: 'breathtaking', meaning: 'de tirar o fôlego / impressionante', note: 'Vivid B1/B2 adjective.', level: 'B1' },
      scarcely: { term: 'scarcely', meaning: 'mal / quase ninguém', note: 'Elevated B2/C1 adverb.', level: 'C1' },
      'caught on': { term: 'catch on', meaning: 'pegar / ganhar força e popularidade', note: 'Phrasal verb.', level: 'B2' },
      relentless: { term: 'relentless', meaning: 'incansável / implacável', note: 'Strong B2 adjective.', level: 'B2' },
      honour: { term: 'in one’s honour', meaning: 'em homenagem a alguém (ortografia canadense)', note: 'Canadian "-our" spelling!', level: 'B1' },
    },
    quiz: [
      {
        question: 'How far did Terry Fox run every single day during his Marathon of Hope?',
        options: ['A full marathon (42 km) every day for 143 days', '5 kilometres on weekends', 'Only across Vancouver'],
        answerIndex: 0,
        explanation: 'He ran 42 km every day, covering 5,373 kilometres across eastern and central Canada.',
      },
    ],
  },
  {
    id: 'classic-jack-london-yukon',
    lang: 'en-CA',
    level: 'B2',
    title: 'Jack London — To Build a Fire (Yukon, Canada)',
    subtitle: 'Gripping adaptation of the legendary survival classic set in Canada’s frozen Yukon Territory.',
    location: 'Yukon, Northern Canada · Classic (1908)',
    readMinutes: 5,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Day had broken cold and grey—exceedingly cold and grey—when the man turned aside from the main Yukon trail and climbed the high earth-bank where a dim snowshoe track led eastward through the spruce timber. It was fifty degrees below zero. An old-timer back at Sulphur Creek had warned him that no traveller should ever walk the Klondike alone below minus fifty, yet the newcomer had brushed off the advice with quiet confidence.',
        translation: 'O dia amanhecera frio e cinzento—extremamente frio—quando o homem saiu da trilha principal do Yukon e subiu o barranco onde uma trilha tênue de raquetes de neve seguia para leste entre os pinheiros. Fazia cinquenta graus abaixo de zero. Um veterano em Sulphur Creek o avisara para nunca caminhar sozinho abaixo de menos cinquenta, mas o recém-chegado ignorara o conselho com confiança.',
      },
      {
        text: 'At his heels trotted a big native husky, its instincts far sharper than the man’s calculations. The dog did not know thermometers, yet it sensed the brutal stillness of the Arctic air and wanted only to burrow into the snow beside a crackling fire. Every breath froze instantly into white frost on the man’s beard, and his mittens felt stiff as wood.',
        translation: 'Nos seus calcanhares trotava um grande husky nativo, com instintos bem mais afiados que os cálculos do homem. O cão não conhecia termômetros, mas sentia a quietude brutal do ar ártico e só desejava se encolher perto de uma fogueira. Cada respiração congelava na hora na barba do homem.',
      },
      {
        text: 'Everything depended on avoiding hidden springs beneath the snow. Suddenly, the thin crust gave way and his boots plunged shin-deep into icy water. Instantly he realized what was at stake: wet feet at minus fifty meant frostbite within minutes unless he built a fire at once. With trembling fingers, he gathered dry twigs, struck a single trembling match, and watched a tiny golden flame catch—reminding him that in Canada’s vast northern wilderness, respect for nature always outweighs pride.',
        translation: 'Tudo dependia de evitar nascentes escondidas sob a neve. De repente, a crosta fina cedeu e suas botas afundaram até a canela na água gelada. Na hora percebeu o que estava em jogo: pés molhados a menos cinquenta significavam congelamento em minutos a menos que acendesse uma fogueira imediatamente. Com dedos trêmulos, juntou gravetos secos, riscou um fósforo e viu uma pequena chama dourada acender—lembrando-o de que na vastidão do norte canadense, respeito pela natureza sempre supera o orgulho.',
      },
    ],
    glossary: {
      'brushed off': { term: 'brush off (advice)', meaning: 'ignorar / descartar sem dar bola', note: 'Sharp B2 phrasal verb.', level: 'B2' },
      instincts: { term: 'instincts', meaning: 'instintos', note: 'Pronounced IN-stincts.', level: 'B1' },
      'gave way': { term: 'give way', meaning: 'ceder / quebrar sob pressão', note: 'Dramatic storytelling verb.', level: 'B2' },
      'what was at stake': { term: 'at stake', meaning: 'em jogo / em risco', note: 'High-impact B2/C1 idiom.', level: 'B2' },
      outweighs: { term: 'outweigh', meaning: 'superar / pesar mais do que', note: 'Polished B2/C1 verb.', level: 'C1' },
    },
    quiz: [
      {
        question: 'Why was the husky wiser than the traveller in the Yukon frost?',
        options: [
          'The dog instinctively respected the extreme cold instead of relying on overconfidence',
          'The dog carried an extra map and compass',
          'The dog had a warmer cabin nearby',
        ],
        answerIndex: 0,
        explanation: 'Jack London contrasts human pride with animal instinct and respect for nature.',
      },
    ],
  },
  {
    id: 'classic-dom-casmurro-pt',
    lang: 'pt-BR',
    level: 'B2',
    title: 'Machado de Assis — Os Olhos de Ressaca (Dom Casmurro)',
    subtitle: 'A cena mais célebre da literatura brasileira (1899), adaptada com notas claras.',
    location: 'Clássico Brasileiro · Rio de Janeiro',
    readMinutes: 5,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Em Dom Casmurro, o romance mais debatido da literatura brasileira, Bentinho passa a vida inteira tentando decifrar o olhar misterioso de sua vizinha e grande amor de infância, Capitu. Desde adolescente, ela era curiosa, esperta e sempre enxergava duas jogadas à frente de todo mundo.',
        translation: 'In Dom Casmurro, the most debated novel in Brazilian literature, Bentinho spends his entire life trying to decipher the mysterious gaze of his neighbour and childhood love, Capitu. From adolescence, she was curious, sharp, and always saw two moves ahead of everyone else.',
      },
      {
        text: 'Um amigo da família, José Dias, certa vez chamou os olhos dela de "olhos de cigana oblíqua e dissimulada". Bentinho, curioso, parou para observar Capitu de perto numa tarde silenciosa—e descobriu uma metáfora que ficaria eterna na língua portuguesa: ela tinha "olhos de ressaca".',
        translation: 'A family friend, José Dias, once called her eyes "oblique and sly gypsy eyes." Bentinho, curious, stopped to observe Capitu closely one quiet afternoon—and discovered a metaphor that would remain eternal in Portuguese: she had "undertow eyes" (olhos de ressaca).',
      },
      {
        text: 'Como as ondas fortes do mar que puxam tudo para dentro quando recuam na areia, o olhar de Capitu trazia uma energia magnética impossível de ignorar. Mais de um século depois, leitores no Brasil inteiro ainda debatem o maior mistério do livro—e essa ambiguidade genial é exatamente o que torna Machado de Assis um mestre eterno.',
        translation: 'Like strong ocean waves that pull everything inward as they draw back across the sand, Capitu’s gaze carried a magnetic energy impossible to ignore. Over a century later, readers across Brazil still debate the book’s greatest mystery—and that brilliant ambiguity is precisely what makes Machado de Assis an eternal master.',
      },
    ],
    glossary: {
      decifrar: { term: 'decifrar', meaning: 'to decipher / figure out', note: 'Great B2 verb.', level: 'B2' },
      'olhos de ressaca': { term: 'olhos de ressaca', meaning: 'undertow eyes (pulling you in like ocean tide)', note: 'Brazil’s most famous literary metaphor!', level: 'C1' },
      recuam: { term: 'recuar', meaning: 'to pull back / retreat', note: 'Used for waves, armies, and arguments.', level: 'B2' },
      ambiguidade: { term: 'ambiguidade', meaning: 'ambiguity / open mystery', note: 'Core C1 literary word.', level: 'C1' },
    },
    quiz: [
      {
        question: 'Why did Bentinho compare Capitu’s eyes to an ocean "ressaca" (undertow)?',
        options: [
          'Because her gaze had a powerful, magnetic pull impossible to ignore',
          'Because she lived on a fishing boat',
          'Because her eyes were bright green like seaweed',
        ],
        answerIndex: 0,
        explanation: '"Ressaca" refers to the strong ocean current that pulls everything inward.',
      },
    ],
  },
  {
    id: 'classic-alice-wonderland',
    lang: 'en-CA',
    level: 'B1',
    title: 'Alice in Wonderland — Down the Rabbit-Hole',
    subtitle: 'Lewis Carroll’s playful classic opening, adapted for B1→B2 wordplay & curiosity (1865).',
    location: 'Classic Literature · Wonderland',
    readMinutes: 4,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Alice was beginning to get exceedingly tired of sitting beside her sister on the riverbank with nothing whatsoever to do. Once or twice she had glanced into the book her sister was reading, yet it had neither pictures nor conversations in it—"and what is the use of a book," thought Alice, "without pictures or conversations?"',
        translation: 'Alice começava a ficar cansadíssima de sentar ao lado da irmã na margem do rio sem absolutamente nada para fazer. Uma ou duas vezes espiou o livro que a irmã lia, mas ele não tinha figuras nem diálogos—"e de que serve um livro", pensou Alice, "sem figuras nem conversas?"',
      },
      {
        text: 'Suddenly a White Rabbit with pink eyes trotted right past her. There was nothing terribly remarkable in that—nor did Alice think it so out of the ordinary to hear the Rabbit mutter to itself, "Oh dear! Oh dear! I shall be late!" Yet when the Rabbit actually pulled a pocket watch out of its waistcoat-pocket, glanced at it, and hurried on, Alice jumped to her feet burning with curiosity.',
        translation: 'De repente um Coelho Branco de olhos rosados passou correndo bem perto dela. Não havia nada de tão extraordinário nisso—nem pareceu tão fora do comum ouvir o Coelho resmungar: "Ai de mim! Vou me atrasar!" Mas quando o Coelho de fato tirou um relógio do bolso do colete, olhou para ele e disparou, Alice deu um pulo ardendo de curiosidade.',
      },
      {
        text: 'Without taking a second to consider how in the world she was going to get back out again, she dashed after him straight down a large rabbit-hole under the hedge. Either the well was extraordinarily deep, or she fell remarkably slowly—for she had plenty of time as she drifted downward to gaze at bookshelves, maps, and marmalade jars lining the walls, wondering if she might fall clean through the centre of the Earth!',
        translation: 'Sem parar um segundo para pensar em como sairia de lá depois, ela correu atrás dele toca adentro sob a cerca viva. Ou o poço era incrivelmente fundo, ou ela caía bem devagar—pois teve tempo de sobra enquanto flutuava para baixo para observar estantes, mapas e potes de geleia nas paredes, imaginando se atravessaria o centro da Terra!',
      },
    ],
    glossary: {
      glanced: { term: 'glance', meaning: 'dar uma olhada rápida', note: 'Vivid alternative to "look".', level: 'B2' },
      'out of the ordinary': { term: 'out of the ordinary', meaning: 'fora do comum / incomum', note: 'Polished B2 expression.', level: 'B2' },
      mutter: { term: 'mutter', meaning: 'resmungar / falar baixinho consigo mesmo', note: 'Great descriptive speaking verb.', level: 'B2' },
      'burning with curiosity': { term: 'burning with curiosity', meaning: 'morrendo de curiosidade', note: 'Expressive literary collocation.', level: 'B2' },
      centre: { term: 'centre', meaning: 'centro (ortografia canadense)', note: 'Canadian "-re" spelling!', level: 'B1' },
    },
    quiz: [
      {
        question: 'What exact detail finally made Alice jump up and chase the White Rabbit?',
        options: [
          'The Rabbit pulled a real pocket watch out of its waistcoat pocket',
          'The Rabbit invited her for tea',
          'The Rabbit stole her sister’s book',
        ],
        answerIndex: 0,
        explanation: 'Seeing a rabbit check a pocket watch sparked her unstoppable curiosity.',
      },
    ],
  },
  {
    id: 'classic-cronica-cafezinho-pt',
    lang: 'pt-BR',
    level: 'B1',
    title: 'Crônica Brasileira · O Ritual do Cafezinho às Quatro',
    subtitle: 'Original literary crônica celebrating Brazil’s favourite everyday pause and warm humour.',
    location: 'Crônica · Brasil',
    readMinutes: 4,
    category: 'Classic',
    createdBy: 'system',
    paragraphs: [
      {
        text: 'Existe uma lei não escrita no Brasil que nenhum relógio suíço consegue explicar: por volta das quatro da tarde, em escritórios, casas de avó e pequenas oficinas pelo país inteiro, o ar muda sutilmente de perfume. Alguém acabou de passar um café fresquinho.',
        translation: 'There is an unwritten law in Brazil that no Swiss watch can explain: around four in the afternoon, in offices, grandmothers’ homes, and little workshops across the country, the air subtly changes scent. Someone has just brewed fresh coffee.',
      },
      {
        text: 'Note que o brasileiro raramente oferece "um café". Oferece "um cafezinho"—esse diminutivo mágico que não mede o tamanho da xícara, e sim o tamanho do carinho. Aceitar um cafezinho nunca é apenas sobre cafeína: é um convite oficial para largar a pressa por cinco minutos e perguntar de verdade como o outro está.',
        translation: 'Notice that Brazilians rarely offer "a coffee." They offer "um cafezinho"—that magical diminutive that doesn’t measure the cup’s size, but rather the size of the affection. Accepting a cafezinho is never just about caffeine: it is an official invitation to drop the rush for five minutes and genuinely ask how the other person is doing.',
      },
      {
        text: 'Quando um amigo estrangeiro aprende a responder "aceito, sim, por favor!" e puxa uma cadeira sem olhar o relógio, acontece um pequeno milagre silencioso: o português deixa de ser gramática de caderno e vira conversa viva, quentinha e acolhedora.',
        translation: 'When a foreign friend learns to reply "I’d love one, yes please!" and pulls up a chair without checking the clock, a quiet little miracle happens: Portuguese stops being notebook grammar and turns into living, warm, welcoming conversation.',
      },
    ],
    glossary: {
      'acabou de passar': { term: 'passar café', meaning: 'to brew filter coffee', note: 'Signature Brazilian verb for brewing coffee!', level: 'B1' },
      diminutivo: { term: 'diminutivo (-inho/-zinho)', meaning: 'affectionate diminutive suffix', note: 'Expresses warmth & friendliness in Brazil.', level: 'B1' },
      'largar a pressa': { term: 'largar a pressa', meaning: 'to drop the hurry / slow down', note: 'Natural expressive phrasing.', level: 'B2' },
      acolhedora: { term: 'acolhedor / acolhedora', meaning: 'warm, cozy, and welcoming', note: 'Beautiful B1/B2 adjective.', level: 'B1' },
    },
    quiz: [
      {
        question: 'According to the crônica, what does the diminutive in "cafezinho" really measure?',
        options: [
          'Affection and a warm pause to connect—not merely the cup size',
          'How much sugar is inside',
          'The price of the coffee beans',
        ],
        answerIndex: 0,
        explanation: 'In Brazilian culture, "-zinho" expresses care, hospitality, and closeness.',
      },
    ],
  },
];
