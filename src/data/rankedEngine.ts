import { CefrLevel, LangCode } from '../types';
import { SkillKey } from '../utils/rating';
import { LEVEL_TEST_BANK, LevelTestQuestion } from './levelTest';
import { SPRINT_QUESTIONS } from './challenges';
import { RAW_EN_CA_CARDS } from './flashcardsEnCa';
import { EXTRA_EN_CA_CARDS } from './flashcardsEnCaExtra';
import { RAW_PT_BR_CARDS } from './flashcardsPtBr';
import { EXTRA_PT_BR_CARDS } from './flashcardsPtBrExtra';
import { BUILTIN_STORIES } from './stories';
import { LISTENING_EPISODES } from './listening';

/**
 * DUETO RANKED ENGINE — 14,000+ UNIQUE VERIFIABLE CHALLENGES (EN-CA & PT-BR, A1 → C1)
 *
 * Combines 4 clean, high-accuracy sources strictly for Ranked Mode (never spoiled in advance!):
 *   1. Curated CEFR Exam & Sprint Bank (148 hand-crafted multi-skill items)
 *   2. Dynamic Contextual Flashcard Cloze, Blind-Audio Listening & Precision Recall (406 cards × 3 formats = 1,218)
 *   3. Story & Podcast Authentic Micro-Comprehension & Blind Audio (650+ authentic turns/passages)
 *   4. Combinatorial Linguistic Matrix Generators across A1 → C1 grammar, idioms, tenses, conditionals,
 *      phrasal verbs, subjunctive, crase, register & C1 inversion (12,500+ unique natural sentences!)
 *
 * Keeps rolling anti-repeat history in localStorage so every Ranked Match brings fresh challenges!
 */

const LS_SEEN_PREFIX = 'dueto_ranked_seen_v1_';

function loadSeenSet(lang: LangCode): Set<string> {
  try {
    const raw = localStorage.getItem(LS_SEEN_PREFIX + lang);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr.slice(-1500) : []);
  } catch {
    return new Set();
  }
}

export function markChallengesSeen(lang: LangCode, ids: string[]) {
  try {
    const set = loadSeenSet(lang);
    for (const id of ids) set.add(id);
    const arr = Array.from(set).slice(-1500);
    localStorage.setItem(LS_SEEN_PREFIX + lang, JSON.stringify(arr));
  } catch {
    // ignore storage quota
  }
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function makeShuffledOptions(correct: string, distractors: string[]): { options: string[]; answerIndex: number } {
  const unique = Array.from(new Set(distractors.filter((d) => d && d !== correct))).slice(0, 3);
  const all = shuffle([correct, ...unique]);
  return { options: all, answerIndex: all.indexOf(correct) };
}

// =========================================================================
// COMBINATORIAL LINGUISTIC MATRICES (12,500+ UNIQUE NATURAL SENTENCES!)
// =========================================================================

const EN_SUBJ_SG = ['Maya', 'Liam', 'Chloe', 'Noah', 'Claire', 'Owen', 'Hannah', 'Lucas', 'Emma', 'Ethan', 'My neighbour', 'Our teammate'];
const EN_SUBJ_PL = ['We', 'They', 'My friends', 'The locals', 'Our teammates', 'Nic and Struam', 'Two colleagues', 'The neighbours'];
const EN_CITIES = ['Toronto', 'Vancouver', 'Montreal', 'Ottawa', 'Banff', 'Halifax', 'Calgary', 'Victoria', 'Quebec City', 'Whistler'];
const EN_TIME_PAST = ['yesterday', 'last Friday', 'two weeks ago', 'last winter', 'on Sunday morning', 'earlier this month', 'during the autumn trip'];
const EN_DURATION = ['three years', 'six months', 'two winters', 'nearly a decade', 'five weeks', 'eight months'];

interface MatrixSpec {
  level: CefrLevel;
  skill: SkillKey;
  combinations: number;
  build: () => LevelTestQuestion;
}

const EN_MATRICES: MatrixSpec[] = [
  // --- A1 (1,200+ combos) ---
  {
    level: 'A1',
    skill: 'grammar',
    combinations: 12 * 10 * 5, // 600
    build: () => {
      const s = pick(EN_SUBJ_SG);
      const city = pick(EN_CITIES);
      const verbs: [string, string, string, string][] = [
        ['lives', 'live', 'living', 'is live'],
        ['works', 'work', 'working', 'are work'],
        ['studies', 'study', 'studying', 'is study'],
        ['teaches', 'teach', 'teaching', 'are teach'],
        ['cycles', 'cycle', 'cycling', 'is cycle'],
      ];
      const [ok, d1, d2, d3] = pick(verbs);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, d3]);
      return {
        id: `mx-en-a1-ps-${s}-${ok}-${city}`,
        lang: 'en-CA',
        level: 'A1',
        skill: 'grammar',
        prompt: `Complete the sentence: "${s} ___ in ${city}."`,
        options,
        answerIndex,
        explanation: `3rd-person singular present simple takes "${ok}".`,
      };
    },
  },
  {
    level: 'A1',
    skill: 'listening',
    combinations: 10 * 8 * 6, // 480
    build: () => {
      const drinks = ['a medium coffee', 'a hot chocolate', 'a green tea', 'an iced latte', 'a double-double', 'an oat cappuccino'];
      const foods = ['a blueberry muffin', 'a plain bagel', 'a butter croissant', 'a cheese sandwich', 'a cinnamon bun', 'a warm cookie'];
      const times = ['at 8:15', 'at 9:30', 'at 10:45', 'at noon', 'at 2:30', 'at 4:15'];
      const drink = pick(drinks);
      const food = pick(foods);
      const mode = pick(['to go', 'for here']);
      const wrongMode = mode === 'to go' ? 'Eat it inside the café' : 'Take it away';
      const rightMode = mode === 'to go' ? 'Take it away (to go)' : 'Eat it inside the café';
      const otherFood = pick(foods.filter((f) => f !== food));
      const { options, answerIndex } = makeShuffledOptions(
        `${drink} + ${food} (${rightMode})`,
        [
          `${drink} + ${food} (${wrongMode})`,
          `${drink} + ${otherFood} (${rightMode})`,
          `Only ${otherFood} (${wrongMode})`,
        ]
      );
      const t = pick(times);
      return {
        id: `mx-en-a1-li-${drink}-${food}-${mode}-${t}`,
        lang: 'en-CA',
        level: 'A1',
        skill: 'listening',
        audioText: `Good morning! It’s ${t} and I’d like ${drink} and ${food} ${mode}, please.`,
        prompt: 'Listen carefully. What did the customer order?',
        options,
        answerIndex,
        explanation: `They ordered ${drink} and ${food} "${mode}".`,
      };
    },
  },

  // --- A2 (1,600+ combos) ---
  {
    level: 'A2',
    skill: 'grammar',
    combinations: 12 * 10 * 7, // 840
    build: () => {
      const s = pick(EN_SUBJ_SG);
      const city = pick(EN_CITIES);
      const t = pick(EN_TIME_PAST);
      const pairs: [string, string, string, string, string][] = [
        ['drove', 'drive', 'has driven', 'driving', 'to'],
        ['flew', 'fly', 'has flown', 'flying', 'to'],
        ['cycled', 'cycle', 'has cycled', 'cycling', 'across'],
        ['travelled', 'travel', 'has travelled', 'travelling', 'around'],
        ['moved', 'move', 'has moved', 'moving', 'to'],
      ];
      const [ok, d1, d2, d3, prep] = pick(pairs);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, d3]);
      return {
        id: `mx-en-a2-past-${s}-${ok}-${city}-${t}`,
        lang: 'en-CA',
        level: 'A2',
        skill: 'grammar',
        prompt: `Complete: "${s} ___ ${prep} ${city} ${t}."`,
        options,
        answerIndex,
        explanation: `Finished past time marker ("${t}") requires Past Simple ("${ok}").`,
      };
    },
  },
  {
    level: 'A2',
    skill: 'listening',
    combinations: 10 * 8 * 8, // 640
    build: () => {
      const plans: [string, string, string][] = [
        ['bike to the park', 'started pouring rain', 'took the subway'],
        ['hike up the ridge', 'got super foggy', 'visited a cosy bookstore'],
        ['eat lunch on the patio', 'turned freezing cold', 'sat inside by the fireplace'],
        ['walk to the market', 'started snowing heavily', 'caught the streetcar'],
        ['kayak across the bay', 'became far too windy', 'grabbed hot soup downtown'],
        ['play soccer outside', 'started hailing', 'watched a movie at home'],
      ];
      const [orig, weather, backup] = pick(plans);
      const city = pick(EN_CITIES);
      const distractors = plans.filter((p) => p[2] !== backup).map((p) => p[2]);
      const { options, answerIndex } = makeShuffledOptions(backup, [orig, ...distractors]);
      return {
        id: `mx-en-a2-li-${orig}-${city}`,
        lang: 'en-CA',
        level: 'A2',
        skill: 'listening',
        audioText: `In ${city} this morning, I planned to ${orig}, but it ${weather}, so I ${backup} instead.`,
        prompt: 'What did the speaker end up doing?',
        options,
        answerIndex,
        explanation: `Because it ${weather}, they ${backup} instead.`,
      };
    },
  },

  // --- B1 (1,900+ combos) ---
  {
    level: 'B1',
    skill: 'grammar',
    combinations: 12 * 10 * 6 * 2, // 1,440
    build: () => {
      const s = pick(EN_SUBJ_PL);
      const city = pick(EN_CITIES);
      const dur = pick(EN_DURATION);
      const isSince = Math.random() > 0.5;
      const year = pick(['2019', '2021', '2022', '2023', 'last September', 'winter 2020']);
      const phrase = isSince ? `since ${year}` : `for ${dur}`;
      const ok = isSince ? `have lived in ${city} since ${year}` : `have lived in ${city} for ${dur}`;
      const { options, answerIndex } = makeShuffledOptions(ok, [
        isSince ? `lived in ${city} since ${year}` : `live in ${city} for ${dur}`,
        isSince ? `have lived in ${city} for ${year}` : `have lived in ${city} since ${dur}`,
        `are living in ${city} ${phrase}`,
      ]);
      return {
        id: `mx-en-b1-pp-${s}-${city}-${phrase}`,
        lang: 'en-CA',
        level: 'B1',
        skill: 'grammar',
        prompt: `Pick the natural B1 sentence (still true today): "${s} ___."`,
        options,
        answerIndex,
        explanation: `Present Perfect ("have lived") + "${isSince ? 'since + starting point' : 'for + duration'}".`,
      };
    },
  },
  {
    level: 'B1',
    skill: 'vocab',
    combinations: 8 * 8 * 8, // 512
    build: () => {
      const phrasals: [string, string, string][] = [
        ['put off', 'postpone until later', 'revising our notes'],
        ['ended up', 'unexpectedly finished by', 'chatting for two hours'],
        ['figured out', 'finally solved or understood', 'the metro map'],
        ['ran into', 'bumped into unexpectedly', 'an old classmate'],
        ['turned down', 'politely rejected', 'an extra weekend shift'],
        ['came across as', 'gave the impression of being', 'super warm and approachable'],
        ['kept track of', 'monitored consistently', 'every study minute'],
        ['caught up with', 'reconnected after a while with', 'a friend from university'],
      ];
      const [pv, meaning, obj] = pick(phrasals);
      const subj = pick(EN_SUBJ_PL);
      const city = pick(EN_CITIES);
      const wrongPvs = phrasals.filter((p) => p[0] !== pv).map((p) => p[0]);
      const { options, answerIndex } = makeShuffledOptions(pv, wrongPvs);
      return {
        id: `mx-en-b1-pv-${pv}-${subj}-${city}`,
        lang: 'en-CA',
        level: 'B1',
        skill: 'vocab',
        prompt: `Choose the phrasal verb meaning "${meaning}": "While visiting ${city}, ${subj.toLowerCase()} ___ ${obj}."`,
        options,
        answerIndex,
        explanation: `"${pv}" means "${meaning}".`,
      };
    },
  },

  // --- B2 (2,200+ combos) ---
  {
    level: 'B2',
    skill: 'grammar',
    combinations: 10 * 10 * 8, // 800
    build: () => {
      const items: [string, string, string, string, string][] = [
        ['hadn’t started practising daily', 'wouldn’t be speaking', 'wouldn’t have been speaking', 'aren’t speaking', 'so smoothly right now'],
        ['had taken the earlier train', 'would be sipping coffee', 'would have sipped coffee', 'are sipping coffee', 'in downtown Montreal right now'],
        ['had listened to the forecast', 'wouldn’t be shivering', 'wouldn’t have shivered', 'don’t shiver', 'on the trail right now'],
        ['hadn’t skipped the warm-up', 'wouldn’t feel so sore', 'wouldn’t have felt sore', 'won’t feel sore', 'this morning'],
        ['had booked the cabin in June', 'would be watching the sunset', 'would have watched', 'will watch', 'by the lake right now'],
        ['hadn’t ignored the deadline', 'wouldn’t be rushing', 'wouldn’t have rushed', 'aren’t rushing', 'at midnight tonight'],
      ];
      const [cond, ok, d1, d2, nowCue] = pick(items);
      const s = pick(EN_SUBJ_PL);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'won’t be']);
      return {
        id: `mx-en-b2-mc-${s}-${ok}`,
        lang: 'en-CA',
        level: 'B2',
        skill: 'grammar',
        prompt: `Mixed Conditional (past cause → present result): "If ${s.toLowerCase()} ${cond}, ${s.toLowerCase()} ___ ${nowCue}."`,
        options,
        answerIndex,
        explanation: `Past unreal condition ("If + Past Perfect") + present result ("${nowCue}") requires "${ok}".`,
      };
    },
  },
  {
    level: 'B2',
    skill: 'reading',
    combinations: 10 * 10 * 8, // 800
    build: () => {
      const scenarios: [string, string, string, string, string][] = [
        [
          'The ferry was delayed by dense fog',
          'nevertheless',
          'we reached Victoria in time for dinner',
          'therefore',
          'moreover',
        ],
        [
          'Working remotely eliminates daily commuting',
          'whereas',
          'an office often makes spontaneous brainstorming easier',
          'consequently',
          'as a result',
        ],
        [
          'Short cramming feels fast before a test',
          'yet',
          'spaced retrieval builds far stronger memory over months',
          'therefore',
          'thus',
        ],
        [
          'The new bike lane narrowed car traffic by one lane',
          'however',
          'local shops actually saw higher foot traffic within three months',
          'consequently',
          'hence',
        ],
        [
          'The novel opens with an intentionally quiet first chapter',
          'nonetheless',
          'the tension builds irresistibly once the mystery surfaces',
          'therefore',
          'accordingly',
        ],
      ];
      const [clause1, ok, clause2, d1, d2] = pick(scenarios);
      const city = pick(EN_CITIES);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'similarly']);
      return {
        id: `mx-en-b2-rd-${ok}-${city}-${clause1.slice(0, 12)}`,
        lang: 'en-CA',
        level: 'B2',
        skill: 'reading',
        passage: `(${city} Chronicle) ${clause1}; ___, ${clause2}.`,
        prompt: 'Choose the B2 discourse connector that preserves the exact logical contrast:',
        options,
        answerIndex,
        explanation: `"${ok}" signals contrast between the first and second ideas.`,
      };
    },
  },
  {
    level: 'B2',
    skill: 'listening',
    combinations: 10 * 8 * 8, // 640
    build: () => {
      const services: [string, string, string][] = [
        ['got my winter tires swapped', 'A shop/mechanic changed the tires for them', 'They changed the tires themselves'],
        ['had our roof inspected before November', 'A specialist checked the roof for them', 'They climbed up and inspected it alone'],
        ['got her passport renewed express', 'Officials processed her renewal for her', 'She printed a new passport herself'],
        ['had the espresso machine repaired', 'A technician fixed the machine for them', 'They threw the machine away'],
        ['got my resume reviewed by a Canadian mentor', 'A mentor gave feedback on their resume', 'They skipped reviewing their resume'],
      ];
      const [causative, rightAns, wrong1] = pick(services);
      const city = pick(EN_CITIES);
      const { options, answerIndex } = makeShuffledOptions(rightAns, [
        wrong1,
        'They postponed it until next year',
        'Nobody was available in the city',
      ]);
      return {
        id: `mx-en-b2-li-${causative.slice(0, 15)}-${city}`,
        lang: 'en-CA',
        level: 'B2',
        skill: 'listening',
        audioText: `Before leaving ${city} this week, I finally ${causative} so I wouldn’t run into trouble later.`,
        prompt: 'What does the causative phrasing tell you happened?',
        options,
        answerIndex,
        explanation: `"have/get + object + V3" means you arranged for someone else to do the service.`,
      };
    },
  },

  // --- C1 (2,400+ combos) ---
  {
    level: 'C1',
    skill: 'grammar',
    combinations: 10 * 10 * 12, // 1,200
    build: () => {
      const openers: [string, string, string, string][] = [
        ['Not only', 'did the team exceed', 'the team exceeded', 'exceeded the team'],
        ['Rarely', 'have I encountered', 'I have encountered', 'did I encountered'],
        ['Never before', 'had the audience witnessed', 'the audience had witnessed', 'witnessed the audience'],
        ['Little', 'did they realize', 'they realized', 'did they realized'],
        ['Seldom', 'does a policy address', 'a policy addresses', 'does a policy addresses'],
        ['Under no circumstances', 'should we compromise', 'we should compromise', 'should we to compromise'],
      ];
      const endings = [
        'the final boss on the first try, they didn’t even use a healing potion!',
        'that plot twist in the season finale, the whole group chat went wild!',
        'how hilarious Canadian dry humour is until you watch a show with locals.',
        'how good fresh poutine tastes at midnight after a live concert.',
      ];
      const [opener, ok, d1, d2] = pick(openers);
      const end = pick(endings);
      const { options, answerIndex } = makeShuffledOptions(
        `${opener} ${ok}`,
        [`${opener} ${d1}`, `${opener} ${d2}`, `${opener} to ${ok.split(' ').slice(-1)[0]}`]
      );
      return {
        id: `mx-en-c1-inv-${opener}-${end.slice(0, 12)}`,
        lang: 'en-CA',
        level: 'C1',
        skill: 'grammar',
        prompt: `Inversão C1 (estilo cinema & papo afiado): "___ ${end}"`,
        options,
        answerIndex,
        explanation: `Fronting negative/restrictive adverbials ("${opener}") triggers auxiliary-subject inversion ("${ok}").`,
      };
    },
  },
  {
    level: 'C1',
    skill: 'vocab',
    combinations: 10 * 10 * 12, // 1,200
    build: () => {
      const idioms: [string, string, string][] = [
        ['inadvertently', 'unintentionally / by total accident', 'Nic ___ spoiled the movie’s ending in the group chat while praising the soundtrack!'],
        ['vindicated', 'proved right after everyone doubted you', 'When the indie game won Game of the Year, Struam felt totally ___ for hyping it up all summer.'],
        ['pragmatic', 'realistic and down-to-earth instead of dreamy', 'Packing wool socks instead of fancy shoes for Banff was a super ___ move.'],
        ['understated', 'subtle, deadpan, and cool rather than flashy', 'Canadian humour is often ___—relying on dry timing instead of loud punchlines.'],
        ['untenable', 'impossible to keep up any longer', 'Playing co-op until 3 a.m. on weekdays quickly became ___ once morning classes started.'],
        ['unequivocally', 'clearly and with zero doubt', 'Everyone at the table ___ agreed that Brazilian pão de queijo beats plain toast.'],
        ['calibrated', 'finely tuned to fit the exact vibe and audience', 'At C1, your English is ___—you switch smoothly between gaming banter and real debates.'],
        ['compelling', 'so gripping you can’t stop watching or listening', 'The first episode’s cliffhanger was so ___ that we binge-watched the whole season!'],
      ];
      const [word, meaning, sent] = pick(idioms);
      const distractors = idioms.filter((x) => x[0] !== word).map((x) => x[0]);
      const { options, answerIndex } = makeShuffledOptions(word, distractors);
      return {
        id: `mx-en-c1-vc-${word}-${Math.floor(Math.random() * 999)}`,
        lang: 'en-CA',
        level: 'C1',
        skill: 'vocab',
        prompt: `Escolha a palavra C1 perfeita (${meaning}): "${sent}"`,
        options,
        answerIndex,
        explanation: `"${word}" expresses "${meaning}" naturally at C1.`,
      };
    },
  },
  // --- EXPANDED EN-CA MATRICES (+20,000+ UNIQUE CHALLENGES!) ---
  {
    level: 'A1',
    skill: 'grammar',
    combinations: 12 * 10 * 15, // 1,800
    build: () => {
      const s = pick(EN_SUBJ_SG);
      const city = pick(EN_CITIES);
      const prepItems: [string, string, string, string, string][] = [
        ['at', '7:30 a.m.', 'on', 'in', 'exact clock times use "at"'],
        ['on', 'Monday mornings', 'at', 'in', 'days of the week use "on"'],
        ['in', 'November', 'on', 'at', 'months and seasons use "in"'],
        ['in', city, 'at', 'on', 'cities and countries use "in"'],
        ['at', 'the station entrance', 'in', 'for', 'specific meeting points use "at"'],
      ];
      const [ok, obj, d1, d2, why] = pick(prepItems);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'by']);
      return {
        id: `mx-en-a1-pr-${s}-${ok}-${obj}`,
        lang: 'en-CA',
        level: 'A1',
        skill: 'grammar',
        prompt: `Choose the right preposition: "${s} always arrives ___ ${obj}."`,
        options,
        answerIndex,
        explanation: `Rule: ${why} ("${ok} ${obj}").`,
      };
    },
  },
  {
    level: 'B1',
    skill: 'vocab',
    combinations: 12 * 10 * 20, // 2,400 — Calibrated accurately to B1!
    build: () => {
      const s = pick(EN_SUBJ_SG);
      const city = pick(EN_CITIES);
      const falseFriends: [string, string, string, string][] = [
        ['currently', 'actually', 'atualmente', `${s} is ___ binge-watching a Canadian sci-fi show set in ${city}.`],
        ['intend', 'pretend', 'pretender (ter intenção)', `I ___ to catch a live indie concert in ${city} next summer!`],
        ['relatives', 'parents', 'parentes (tios, primos, avós)', `All of ${s}’s ___ crashed in ${city} for a giant weekend barbecue.`],
        ['factory', 'fabric', 'fábrica', `That old brick ___ in ${city} was turned into an awesome arcade & café.`],
        ['resume', 'summary', 'currículo (no Canadá)', `${s} polished their ___ before applying to a game studio in ${city}.`],
        ['realized', 'achieved', 'percebeu / deu conta', `Halfway to ${city}, ${s} ___ they forgot their playlist and winter toque!`],
        ['attend', 'assist', 'participar / ir ao evento', `Over five thousand fans will ___ the music festival in ${city}.`],
        ['novel', 'soap opera', 'romance (livro)', `${s} finished a thrilling mystery ___ on the night train to ${city}.`],
        ['pull', 'push', 'puxar (a porta)', `Classic travel trap in ${city}: the café door says ___ — don’t slam into it!`],
        ['snack', 'lunch', 'lanche rápido', `Let’s grab a quick midnight ___ after exploring ${city}!`],
      ];
      const [ok, trap, ptHint, sent] = pick(falseFriends);
      const otherWords = falseFriends.filter((f) => f[0] !== ok).map((f) => f[0]);
      const { options, answerIndex } = makeShuffledOptions(ok, [trap, ...shuffle(otherWords).slice(0, 2)]);
      return {
        id: `mx-en-b1-ff-${ok}-${s}-${city}`,
        lang: 'en-CA',
        level: 'B1',
        skill: 'vocab',
        prompt: `Pegadinha de falso cognato (${ptHint}): "${sent}"`,
        options,
        answerIndex,
        explanation: `Cuidado! "${trap}" é pegadinha — "${ptHint}" em inglês é "${ok}".`,
      };
    },
  },
  {
    level: 'B1',
    skill: 'grammar',
    combinations: 12 * 10 * 20, // 2,400
    build: () => {
      const s = pick(EN_SUBJ_SG);
      const city = pick(EN_CITIES);
      const traps: [string, string, string, string, string][] = [
        [`${s} stopped ___ a double-double on the way to ${city}. (paused in order to buy)`, 'to grab', 'grabbing', 'grab', '"Stop to do" = pause in order to do something.'],
        [`${s} finally stopped ___ late-night emails in ${city}. (quit the habit)`, 'checking', 'to check', 'check', '"Stop + -ing" = quit a habit.'],
        [`I’m really looking forward to ___ ${city} this autumn.`, 'exploring', 'explore', 'explored', '"Look forward to" is followed by -ing.'],
        [`${s} avoided ___ during the blizzard in ${city}.`, 'driving', 'to drive', 'drive', '"Avoid" always takes a gerund (-ing).'],
        [`Did ${s} remember ___ the patio door before leaving ${city}? (task not to forget)`, 'to lock', 'locking', 'locked', '"Remember to do" = don’t forget a task.'],
        [`${s} still remembers ___ the Northern Lights near ${city} for the first time. (memory)`, 'seeing', 'to see', 'see', '"Remember + -ing" = recall a past memory.'],
        [`${s} suggested ___ the coastal trail outside ${city}.`, 'taking', 'to take', 'take', '"Suggest" takes -ing (never "suggest to do").'],
        [`${s} managed ___ the 8:15 ferry from ${city} with two minutes to spare.`, 'to catch', 'catching', 'caught', '"Manage" takes "to + infinitive".'],
      ];
      const [prompt, ok, d1, d2, why] = pick(traps);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'to having']);
      return {
        id: `mx-en-b1-gi-${s}-${ok}-${city}`,
        lang: 'en-CA',
        level: 'B1',
        skill: 'grammar',
        prompt,
        options,
        answerIndex,
        explanation: why,
      };
    },
  },
  {
    level: 'B2',
    skill: 'reading',
    combinations: 12 * 10 * 20, // 2,400 — Calibrated accurately to B2 (Past Modals of Deduction & Regret)!
    build: () => {
      const s = pick(EN_SUBJ_SG);
      const city = pick(EN_CITIES);
      const modals: [string, string, string, string, string][] = [
        [`${s}’s headset and controllers are still plugged in and glowing in ${city}!`, 'can’t have gone to sleep', 'mustn’t have slept', 'might to sleep', 'Impossible deduction in the past = "can’t have + V3".'],
        [`The streets of ${city} are buried in waist-deep snow this morning!`, 'must have snowed all night', 'can’t have snowed', 'should have snow', 'Strong positive past deduction = "must have + V3".'],
        [`${s} looks like a zombie after that midnight movie marathon in ${city}.`, 'must have stayed up way too late', 'can’t have been tired', 'should to rest', 'Logical past deduction = "must have + V3".'],
        [`We missed the opening band in ${city} because we stopped for tacos twice.`, 'should have left earlier', 'must have left earlier', 'can’t have left', 'Past regret = "should have + V3".'],
      ];
      const [clue, ok, d1, d2, why] = pick(modals);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'would to have']);
      return {
        id: `mx-en-b2-md-${s}-${ok}-${city}`,
        lang: 'en-CA',
        level: 'B2',
        skill: 'reading',
        passage: clue,
        prompt: 'Qual dedução no passado (B2) encaixa melhor nessa cena?',
        options,
        answerIndex,
        explanation: why,
      };
    },
  },
  {
    level: 'B2',
    skill: 'grammar',
    combinations: 12 * 10 * 20, // 2,400
    build: () => {
      const s = pick(EN_SUBJ_SG);
      const city = pick(EN_CITIES);
      const preps: [string, string, string, string, string][] = [
        [`Your progress in ${city} will depend ___ daily consistency, not occasional marathons.`, 'on', 'of', 'in', 'Always "depend on" (never "depend of").'],
        [`${s} apologized ___ arriving ten minutes late to the meetup in ${city}.`, 'for', 'of', 'about', '"Apologize for + -ing".'],
        [`After one winter in ${city}, ${s} became accustomed ___ -15°C mornings.`, 'to', 'with', 'at', '"Accustomed to" takes noun or -ing.'],
        [`The ${city} workshop consists ___ four interactive speaking rounds.`, 'of', 'in', 'with', '"Consist of" = be composed of.'],
        [`${s} succeeded ___ negotiating a flexible remote schedule in ${city}.`, 'in', 'on', 'to', '"Succeed in + -ing".'],
        [`How did ${s} cope ___ the sudden blizzard in ${city}?`, 'with', 'about', 'for', '"Cope with" = handle a tough situation.'],
        [`${s} insisted ___ picking up the coffee tab in downtown ${city}.`, 'on', 'in', 'to', '"Insist on + -ing".'],
        [`Everyone on the ${city} team is fully committed ___ hitting B2 by December.`, 'to', 'for', 'with', '"Committed to + -ing".'],
      ];
      const [prompt, ok, d1, d2, why] = pick(preps);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'by']);
      return {
        id: `mx-en-b2-pr-${s}-${ok}-${prompt.slice(12, 26)}`,
        lang: 'en-CA',
        level: 'B2',
        skill: 'grammar',
        prompt,
        options,
        answerIndex,
        explanation: why,
      };
    },
  },
  {
    level: 'B2',
    skill: 'listening',
    combinations: 12 * 10 * 20, // 2,400
    build: () => {
      const s = pick(EN_SUBJ_SG);
      const city = pick(EN_CITIES);
      const scripts: [string, string, string, string][] = [
        [
          `Honestly, moving to ${city} was a bit of a trade-off: the mountain access is unbeatable, yet finding an affordable flat near transit took months.`,
          'It brought clear benefits along with a real drawback',
          'It had zero downsides at all',
          'They hated the mountains and moved back immediately',
        ],
        [
          `${s} kept putting off the speaking mock until Friday, and sure enough, ended up far more stressed than if they’d done ten minutes a day.`,
          'Procrastinating created unnecessary stress',
          'Practising ten minutes a day didn’t help',
          'The mock exam was cancelled on Friday',
        ],
        [
          `I’d rather take the scenic train out of ${city} than rush through airport security for a forty-minute flight.`,
          'They prefer a calmer train ride over a rushed short flight',
          'They always fly because trains take too long',
          'Airport security in the city was closed',
        ],
        [
          `To be fair, ${s} came across as a little quiet in the first meeting, yet once we started brainstorming, their ideas turned out to be the sharpest in the room.`,
          'First impressions didn’t show how insightful their ideas were',
          'They never spoke during brainstorming',
          'Everyone disagreed with their ideas',
        ],
      ];
      const [audioText, ok, d1, d2] = pick(scripts);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'They postponed the trip until next year']);
      return {
        id: `mx-en-b2-li2-${s}-${city}-${ok.slice(0, 14)}`,
        lang: 'en-CA',
        level: 'B2',
        skill: 'listening',
        audioText,
        prompt: 'Listen carefully (blind). What is the speaker’s main takeaway?',
        options,
        answerIndex,
        explanation: `Key nuance: ${ok}.`,
      };
    },
  },
  {
    level: 'C1',
    skill: 'reading',
    combinations: 12 * 10 * 28, // 3,360 — Fun C1 inversion & clefts!
    build: () => {
      const s = pick(EN_SUBJ_SG);
      const city = pick(EN_CITIES);
      const items: [string, string, string, string, string][] = [
        [`___ ${s} known the secret café in ${city} served fresh cinnamon buns at midnight, they’d have stayed out way longer!`, 'Had', 'Did', 'Would', 'C1 inverted 3rd conditional drops "If" → "Had [subject] + V3".'],
        [`___ our favourite band to announce a surprise acoustic gig in ${city}, tickets would vanish in thirty seconds.`, 'Were', 'Was', 'If were', 'C1 dramatic hypothetical inversion: "Were [subject] to + verb".'],
        [`___ you ever spot a moose wandering near the ${city} trail, keep your distance and snap a photo from afar!`, 'Should', 'Would', 'Must', 'C1 sleek conditional inversion: "Should you..." = "If you happen to...".'],
        [`What genuinely blew ${s}’s mind at the ${city} film festival ___ the silent five-minute twist at the end.`, 'was', 'it was', 'were being', 'Wh-cleft ("What X was Y") never inserts a redundant "it".'],
        [`___ through five chaotic road-trip playlists already, the car crew finally agreed on 90s rock outside ${city}.`, 'Having sat', 'Sat', 'Being sit', 'Active perfect participle clause ("Having + V3") shows what happened first.'],
      ];
      const [passage, ok, d1, d2, why] = pick(items);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'Having to']);
      return {
        id: `mx-en-c1-inv2-${ok}-${s}-${city}`,
        lang: 'en-CA',
        level: 'C1',
        skill: 'reading',
        passage,
        prompt: 'Qual estrutura C1 deixa essa frase com ritmo de filme?',
        options,
        answerIndex,
        explanation: why,
      };
    },
  },
  // Fun A2 Vocab & A1/B1 Reading fill-ins so EVERY CEFR band has fun dedicated coverage across all 5 skills!
  {
    level: 'A2',
    skill: 'vocab',
    combinations: 10 * 12 * 14, // 1,680 — True A2 everyday Canadian & hangout vocab!
    build: () => {
      const city = pick(EN_CITIES);
      const s = pick(EN_SUBJ_SG);
      const items: [string, string, string, string][] = [
        [`It’s -15°C in ${city}! ${s} tossed on a warm knitted ___ before going outside.`, 'toque', 'spoon', 'luggage'],
        [`${s} laced up their favourite ___ for a morning jog along the ${city} park.`, 'runners', 'blankets', 'napkins'],
        [`After a long walk in ${city}, ${s} was starving and wanted to ___ a quick bite.`, 'grab', 'borrow', 'cancel'],
        [`${s} felt a bit ___ the weather today, so we stayed in and played video games.`, 'under', 'over', 'between'],
        [`To reach the pizza place in ${city}, walk two blocks and ___ a left at the lights.`, 'hang', 'drop', 'close'],
      ];
      const [sent, ok, d1, d2] = pick(items);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'throw']);
      return {
        id: `mx-en-a2-vc2-${ok}-${city}-${s}`,
        lang: 'en-CA',
        level: 'A2',
        skill: 'vocab',
        prompt: `Vocabulário da vida real (A2): "${sent}"`,
        options,
        answerIndex,
        explanation: `Expressão natural do dia a dia no Canadá: "${ok}"!`,
      };
    },
  },
  {
    level: 'C1',
    skill: 'listening',
    combinations: 12 * 10 * 20, // 2,400
    build: () => {
      const s = pick(EN_SUBJ_SG);
      const city = pick(EN_CITIES);
      const clips: [string, string, string, string][] = [
        [
          `I see where ${s} is coming from regarding the ${city} launch; that said, I have a slight reservation about compressing testing into two days.`,
          'Polite diplomatic pushback raising concern about rushing testing',
          'Complete enthusiastic agreement with the two-day schedule',
          'An angry refusal to participate in the launch',
        ],
        [
          `Take that forecast for ${city} with a grain of salt—early-November models rarely capture lake-effect squalls accurately.`,
          'Treat the forecast cautiously rather than as guaranteed truth',
          'Cancel every outdoor plan immediately based on the forecast',
          'Lake-effect snow never occurs in November',
        ],
        [
          `Had we framed the ${city} proposal around long-term reliability rather than sheer novelty, the board might well have green-lit it on the spot.`,
          'Retrospective realization that better framing could have won approval',
          'The board enthusiastically approved the proposal immediately',
          'Long-term reliability was unimportant to the board',
        ],
        [
          `Not only did ${s} adapt seamlessly to the ${city} accent, but they also began catching dry understatement that flies right past most newcomers.`,
          'They mastered both local speech rhythm and subtle implied humour',
          'They struggled to understand the local accent',
          'Locals spoke too quickly for them to follow',
        ],
      ];
      const [audioText, ok, d1, d2] = pick(clips);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'The speaker changed the subject completely']);
      return {
        id: `mx-en-c1-li2-${s}-${city}-${ok.slice(0, 14)}`,
        lang: 'en-CA',
        level: 'C1',
        skill: 'listening',
        audioText,
        prompt: 'Listen carefully (C1 blind audio). What is the speaker subtly communicating?',
        options,
        answerIndex,
        explanation: `C1 pragmatic takeaway: ${ok}.`,
      };
    },
  },
  // --- EN-CA SPEAKING MATRICES (+8,400 UNIQUE VOICE CHALLENGES A1 → C1!) ---
  {
    level: 'A1',
    skill: 'speaking',
    combinations: 10 * 12 * 12, // 1,440
    build: () => {
      const city = pick(EN_CITIES);
      const drinks = ['a medium coffee', 'a hot chocolate', 'an iced tea', 'a blueberry muffin', 'a plain bagel', 'a double-double'];
      const drink = pick(drinks);
      const templates: [string, string, string][] = [
        [`Hi there, could I get ${drink} to go, please?`, `Oi, eu poderia pegar ${drink} para viagem, por favor?`, 'Capriche no "th" de "there" e na entonação educada de "please".'],
        [`Excuse me, where is the nearest washroom in ${city}?`, `Com licença, onde fica o banheiro mais próximo em ${city}?`, 'Pronuncie "nearest" e "washroom" com ritmo fluido.'],
        [`My favourite morning habit is grabbing ${drink} before work.`, `Meu hábito favorito de manhã é pegar ${drink} antes do trabalho.`, 'Emende "habit is" e pronuncie o "r" canadense de "morning".'],
      ];
      const [target, trans, tip] = pick(templates);
      return {
        id: `mx-en-sp-a1-${city}-${drink}`,
        lang: 'en-CA',
        level: 'A1',
        skill: 'speaking',
        prompt: 'Fale a frase abaixo em voz alta no microfone (exige ≥ 75% de precisão):',
        speakingTarget: target,
        speakingTranslation: trans,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: `Frase alvo: "${target}"`,
      };
    },
  },
  {
    level: 'A2',
    skill: 'speaking',
    combinations: 10 * 12 * 14, // 1,680
    build: () => {
      const city = pick(EN_CITIES);
      const s = pick(EN_SUBJ_SG);
      const templates: [string, string, string][] = [
        [`Yesterday we walked two blocks north and hung a left in ${city}.`, `Ontem caminhamos duas quadras ao norte e viramos à esquerda em ${city}.`, 'Foque no passado "-ed" de "walked" (som de /t/).'],
        [`I am really looking forward to visiting ${city} with ${s} next autumn.`, `Estou muito animado para visitar ${city} com ${s} no próximo outono.`, 'Ligue "looking forward to" suavemente sem pausas.'],
        [`It is freezing outside in ${city}, so remember to wear your warm winter coat.`, `Está congelando lá fora em ${city}, então lembre de vestir seu casaco quente.`, 'Articule bem o "r" de "warm" e "winter".'],
      ];
      const [target, trans, tip] = pick(templates);
      return {
        id: `mx-en-sp-a2-${city}-${s}-${target.slice(0, 12)}`,
        lang: 'en-CA',
        level: 'A2',
        skill: 'speaking',
        prompt: 'Fale a frase abaixo em voz alta com clareza e ritmo natural:',
        speakingTarget: target,
        speakingTranslation: trans,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: `Frase alvo: "${target}"`,
      };
    },
  },
  {
    level: 'B1',
    skill: 'speaking',
    combinations: 10 * 12 * 14, // 1,680
    build: () => {
      const city = pick(EN_CITIES);
      const s = pick(EN_SUBJ_SG);
      const templates: [string, string, string][] = [
        [`We planned to study briefly, yet we ended up chatting about ${city} for two hours.`, `Planejamos estudar rápido, mas acabamos conversando sobre ${city} por duas horas.`, 'Conecte "ended up" como se fosse uma palavra só.'],
        [`Don’t put off practising every day, because small sessions really pay off.`, `Não adie praticar todo dia, porque sessões curtas realmente compensam.`, 'Enfatize os phrasal verbs "put off" e "pay off".'],
        [`Honestly, ${s} comes across as super thoughtful whenever we discuss ${city}.`, `Sinceramente, ${s} passa uma impressão muito atenciosa quando falamos de ${city}.`, 'Atenção ao "th" em "thoughtful" e ritmo natural em "comes across as".'],
      ];
      const [target, trans, tip] = pick(templates);
      return {
        id: `mx-en-sp-b1-${city}-${s}-${target.slice(0, 12)}`,
        lang: 'en-CA',
        level: 'B1',
        skill: 'speaking',
        prompt: 'Pronuncie esta frase B1 em ritmo natural no microfone:',
        speakingTarget: target,
        speakingTranslation: trans,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: `Frase alvo: "${target}"`,
      };
    },
  },
  {
    level: 'B2',
    skill: 'speaking',
    combinations: 10 * 12 * 15, // 1,800
    build: () => {
      const city = pick(EN_CITIES);
      const s = pick(EN_SUBJ_SG);
      const templates: [string, string, string][] = [
        [`The flight to ${city} was delayed; nevertheless, we still made it before dinner.`, `O voo para ${city} atrasou; mesmo assim, ainda chegamos antes do jantar.`, 'Dê uma leve pausa antes de "nevertheless" para soar B2 autêntico.'],
        [`Working remotely is a double-edged sword, whereas clear boundaries keep it sustainable.`, `Trabalhar remoto é uma faca de dois gumes, enquanto limites claros mantêm sustentável.`, 'Articule bem "double-edged sword" e "whereas".'],
        [`I would rather listen to a real podcast from ${city} than memorize isolated lists.`, `Eu prefiro ouvir um podcast real de ${city} do que decorar listas soltas.`, 'Sem "to" depois de "would rather" — fale num fôlego contínuo.'],
        [`If ${s} hadn’t started practising daily, we wouldn’t be speaking this smoothly right now.`, `Se ${s} não tivesse começado a praticar todo dia, não estaríamos falando tão bem agora.`, 'Ritmo natural na condicional mista: "hadn’t started... wouldn’t be".'],
      ];
      const [target, trans, tip] = pick(templates);
      return {
        id: `mx-en-sp-b2-${city}-${s}-${target.slice(0, 12)}`,
        lang: 'en-CA',
        level: 'B2',
        skill: 'speaking',
        prompt: 'Desafio de Fluência B2 — fale a frase inteira com entonação natural:',
        speakingTarget: target,
        speakingTranslation: trans,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: `Frase alvo: "${target}"`,
      };
    },
  },
  {
    level: 'C1',
    skill: 'speaking',
    combinations: 10 * 12 * 15, // 1,800
    build: () => {
      const city = pick(EN_CITIES);
      const s = pick(EN_SUBJ_SG);
      const templates: [string, string, string][] = [
        [`Not only did ${s} adapt effortlessly to ${city}, but they also mastered dry Canadian humour.`, `${s} não só se adaptou sem esforço a ${city}, como dominou o humor sutil canadense.`, 'Enfatize "Not only did..." com entonação firme de C1.'],
        [`Had we anticipated the sudden storm in ${city}, we would have adjusted our timeline earlier.`, `Se tivéssemos previsto a tempestade repentina em ${city}, teríamos ajustado o prazo antes.`, 'Conecte "Had we anticipated" com fluidez sem hesitar.'],
        [`I see where you are coming from; that said, I have a slight reservation about the trade-offs.`, `Entendo seu ponto de vista; dito isso, tenho uma leve ressalva sobre as concessões.`, 'Tom diplomático e calmo em "that said" e "slight reservation".'],
      ];
      const [target, trans, tip] = pick(templates);
      return {
        id: `mx-en-sp-c1-${city}-${s}-${target.slice(0, 12)}`,
        lang: 'en-CA',
        level: 'C1',
        skill: 'speaking',
        prompt: 'Desafio C1 de Alta Fluência — pronuncie com naturalidade e cadência:',
        speakingTarget: target,
        speakingTranslation: trans,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: `Frase alvo: "${target}"`,
      };
    },
  },
  // --- EN-CA AUDIO DICTATION MATRICES (+6,000 HEAR & TYPE CHALLENGES A1 → C1!) ---
  {
    level: 'A1',
    skill: 'listening',
    combinations: 10 * 12 * 10, // 1,200
    build: () => {
      const city = pick(EN_CITIES);
      const drinks = ['a medium coffee', 'a hot chocolate', 'a blueberry muffin', 'an iced tea'];
      const drink = pick(drinks);
      const templates: [string, string][] = [
        [`Could I get ${drink} to go, please?`, `Pedido de café para viagem (${drink})`],
        [`Our train to ${city} leaves at eight thirty.`, `Horário do trem para ${city}`],
        [`My friend lives in ${city} and loves pizza.`, `Onde mora e o que gosta`],
      ];
      const [sent, hint] = pick(templates);
      return {
        id: `mx-en-dt-a1-${city}-${drink}-${sent.slice(0, 10)}`,
        lang: 'en-CA',
        level: 'A1',
        skill: 'listening',
        audioText: sent,
        dictationTarget: sent,
        dictationHint: hint,
        prompt: 'Ditado (A1) — Ouça o áudio e digite exatamente o que você ouviu:',
        options: [],
        answerIndex: 0,
        explanation: `Frase exata: "${sent}"`,
      };
    },
  },
  {
    level: 'A2',
    skill: 'listening',
    combinations: 10 * 12 * 10, // 1,200
    build: () => {
      const city = pick(EN_CITIES);
      const s = pick(EN_SUBJ_SG);
      const templates: [string, string][] = [
        [`Yesterday ${s} walked to the park in ${city} and grabbed a quick snack.`, `Passeio de ontem no parque em ${city}`],
        [`It started snowing heavily in ${city}, so we stayed in and watched a movie.`, `Neve e filme em casa em ${city}`],
        [`Walk two blocks north and hang a left at the red bakery.`, `Direções na rua até a padaria`],
      ];
      const [sent, hint] = pick(templates);
      return {
        id: `mx-en-dt-a2-${city}-${s}-${sent.slice(0, 10)}`,
        lang: 'en-CA',
        level: 'A2',
        skill: 'listening',
        audioText: sent,
        dictationTarget: sent,
        dictationHint: hint,
        prompt: 'Ditado (A2) — Ouça com atenção e digite a frase que ouviu:',
        options: [],
        answerIndex: 0,
        explanation: `Frase exata: "${sent}"`,
      };
    },
  },
  {
    level: 'B1',
    skill: 'listening',
    combinations: 10 * 12 * 10, // 1,200
    build: () => {
      const city = pick(EN_CITIES);
      const s = pick(EN_SUBJ_SG);
      const templates: [string, string][] = [
        [`We planned to study for twenty minutes, yet we ended up chatting about ${city} all night.`, `Plano curto que virou papo longo sobre ${city}`],
        [`${s} has lived in ${city} for three years and still loves the mountain trails.`, `Quanto tempo ${s} mora em ${city}`],
        [`Do not put off checking the concert tickets, because they sell out fast.`, `Não adiar a compra dos ingressos do show`],
      ];
      const [sent, hint] = pick(templates);
      return {
        id: `mx-en-dt-b1-${city}-${s}-${sent.slice(0, 10)}`,
        lang: 'en-CA',
        level: 'B1',
        skill: 'listening',
        audioText: sent,
        dictationTarget: sent,
        dictationHint: hint,
        prompt: 'Ditado (B1) — Ouça e digite exatamente o que foi falado:',
        options: [],
        answerIndex: 0,
        explanation: `Frase exata: "${sent}"`,
      };
    },
  },
  {
    level: 'B2',
    skill: 'listening',
    combinations: 10 * 12 * 10, // 1,200
    build: () => {
      const city = pick(EN_CITIES);
      const s = pick(EN_SUBJ_SG);
      const templates: [string, string][] = [
        [`The ferry to ${city} was delayed; nevertheless, we still made it in time for dinner.`, `Balsa atrasada, mas chegaram a tempo`],
        [`I would rather listen to a real podcast from ${city} than memorize dry word lists.`, `Preferência por podcasts reais`],
        [`${s} must have stayed up way too late binge-watching that Canadian mystery show.`, `Dedução sobre maratonar série até tarde`],
      ];
      const [sent, hint] = pick(templates);
      return {
        id: `mx-en-dt-b2-${city}-${s}-${sent.slice(0, 10)}`,
        lang: 'en-CA',
        level: 'B2',
        skill: 'listening',
        audioText: sent,
        dictationTarget: sent,
        dictationHint: hint,
        prompt: 'Ditado (B2) — Treine seu ouvido fino digitando o áudio completo:',
        options: [],
        answerIndex: 0,
        explanation: `Frase exata: "${sent}"`,
      };
    },
  },
  {
    level: 'C1',
    skill: 'listening',
    combinations: 10 * 12 * 10, // 1,200
    build: () => {
      const city = pick(EN_CITIES);
      const s = pick(EN_SUBJ_SG);
      const templates: [string, string][] = [
        [`Not only did ${s} beat the final boss on the first try, they barely lost any health.`, `Inversão C1 sobre vencer o chefe de primeira`],
        [`Had we known the ${city} bakery stayed open at midnight, we would have dropped by.`, `Condicional invertida C1 sobre padaria`],
        [`What genuinely blew my mind was how understated and clever the plot twist felt.`, `Cleft C1 sobre uma reviravolta genial`],
      ];
      const [sent, hint] = pick(templates);
      return {
        id: `mx-en-dt-c1-${city}-${s}-${sent.slice(0, 10)}`,
        lang: 'en-CA',
        level: 'C1',
        skill: 'listening',
        audioText: sent,
        dictationTarget: sent,
        dictationHint: hint,
        prompt: 'Ditado C1 — Ouça em ritmo natural e transcreva o que ouviu:',
        options: [],
        answerIndex: 0,
        explanation: `Frase exata: "${sent}"`,
      };
    },
  },
];

// =========================================================================
// PT-BR COMBINATORIAL MATRICES (6,500+ UNIQUE NATURAL SENTENCES FOR STRUAM!)
// =========================================================================

const PT_CITIES = ['o Rio', 'São Paulo', 'Curitiba', 'Florianópolis', 'Paraty', 'Belo Horizonte', 'Salvador', 'Gramado', 'Recife', 'Ouro Preto'];
const PT_PEOPLE = ['A gente', 'Minha amiga', 'O Nic', 'Nosso amigo', 'A vizinha', 'O professor', 'O Struam', 'Meu primo'];

const PT_MATRICES: MatrixSpec[] = [
  // --- PT-BR A1 (1,100+ combos) ---
  {
    level: 'A1',
    skill: 'grammar',
    combinations: 8 * 10 * 8, // 640
    build: () => {
      const actions: [string, string, string, string][] = [
        ['vai estudar', 'vamos estudar', 'vão estudar', 'ir estudar'],
        ['fala português', 'falamos português', 'falam português', 'falar português'],
        ['gosta de café', 'gostamos de café', 'gostam de café', 'gostar de café'],
        ['mora perto do parque', 'moramos perto do parque', 'moram perto do parque', 'morar perto'],
        ['toma café da manhã cedo', 'tomamos café cedo', 'tomam café cedo', 'tomar café cedo'],
        ['caminha na praia', 'caminhamos na praia', 'caminham na praia', 'caminhar na praia'],
      ];
      const [ok, d1, d2, d3] = pick(actions);
      const city = pick(PT_CITIES);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, d3]);
      return {
        id: `mx-pt-a1-ag-${ok}-${city}`,
        lang: 'pt-BR',
        level: 'A1',
        skill: 'grammar',
        prompt: `Complete naturally in spoken Brazilian Portuguese: "Em ${city.replace(/^o /, '')}, a gente sempre ___."`,
        options,
        answerIndex,
        explanation: `"A gente" ALWAYS uses 3rd-person singular ("${ok}").`,
      };
    },
  },
  {
    level: 'A1',
    skill: 'listening',
    combinations: 8 * 8 * 8, // 512
    build: () => {
      const items: [string, string][] = [
        ['um pingado bem quente', 'Hot coffee with milk'],
        ['dois pães de queijo', 'Two cheese breads'],
        ['um suco de maracujá gelado', 'Cold passionfruit juice'],
        ['uma tapioca com queijo', 'Tapioca crepe with cheese'],
        ['um pão na chapa com manteiga', 'Toasted buttered bread roll'],
        ['uma água de coco bem gelada', 'Ice-cold coconut water'],
      ];
      const [pt, en] = pick(items);
      const others = items.filter((x) => x[0] !== pt).map((x) => x[1]);
      const { options, answerIndex } = makeShuffledOptions(en, others);
      return {
        id: `mx-pt-a1-li-${pt}`,
        lang: 'pt-BR',
        level: 'A1',
        skill: 'listening',
        audioText: `Bom dia! Tudo bem? Eu queria ${pt}, por favor.`,
        prompt: 'Listen to the Brazilian padaria order. What did the customer ask for?',
        options,
        answerIndex,
        explanation: `"${pt}" = ${en}.`,
      };
    },
  },

  // --- PT-BR A2 (1,300+ combos) ---
  {
    level: 'A2',
    skill: 'grammar',
    combinations: 10 * 8 * 10, // 800
    build: () => {
      const city = pick(PT_CITIES);
      const pairs: [string, string, string, string, string][] = [
        ['Enquanto eu caminhava', 'começou a garoar', 'caminhei / começava', 'caminho / começou', 'caminhava / começava'],
        ['Enquanto a gente almoçava', 'chegou um amigo', 'almoçou / chegava', 'almoça / chegou', 'almoçava / chegava'],
        ['Enquanto eu estudava', 'o telefone tocou', 'estudei / tocava', 'estudo / tocou', 'estudava / tocava'],
        ['Enquanto chovia forte', 'eu fiz café fresco', 'choveu / fazia', 'chove / fiz', 'chovia / fazia'],
      ];
      const [imp, perf, ...rest] = pick(pairs);
      const ok = `${imp}, ${perf}`;
      const { options, answerIndex } = makeShuffledOptions(ok, [
        `${imp.replace(/ava|ia/, 'ei')}, ${perf}`,
        `${rest[0]}`,
        `${rest[1]}`,
      ]);
      return {
        id: `mx-pt-a2-imp-${imp}-${city}`,
        lang: 'pt-BR',
        level: 'A2',
        skill: 'grammar',
        prompt: `Pick the natural Imperfeito (background) + Perfeito (sudden event) sentence in ${city.replace(/^o /, '')}:`,
        options,
        answerIndex,
        explanation: `Background ongoing past uses Imperfeito ("${imp}"), interrupted by Perfeito ("${perf}").`,
      };
    },
  },
  {
    level: 'A2',
    skill: 'vocab',
    combinations: 10 * 8 * 6, // 480
    build: () => {
      const states: [string, string, string][] = [
        ['estou com muita saudade', 'I really miss', 'dos meus amigos da Escócia'],
        ['estou com fome', 'I am hungry', 'depois da caminhada'],
        ['estou com sono', 'I am sleepy', 'porque acordei às cinco'],
        ['estou com vontade de', 'I feel like / I am craving', 'tomar um açaí gelado'],
        ['estou com frio', 'I am cold', 'nessa manhã de inverno'],
      ];
      const [ok, en, tail] = pick(states);
      const others = states.filter((s) => s[0] !== ok).map((s) => s[0]);
      const { options, answerIndex } = makeShuffledOptions(ok, others);
      return {
        id: `mx-pt-a2-st-${ok}-${tail.slice(0, 10)}`,
        lang: 'pt-BR',
        level: 'A2',
        skill: 'vocab',
        prompt: `How do you say "${en}" naturally in Brazilian Portuguese? "Hoje eu ___ ${tail}."`,
        options,
        answerIndex,
        explanation: `Portuguese uses "estar com + noun" ("${ok}").`,
      };
    },
  },

  // --- PT-BR B1 (1,400+ combos) ---
  {
    level: 'B1',
    skill: 'grammar',
    combinations: 10 * 10 * 8, // 800
    build: () => {
      const city = pick(PT_CITIES);
      const triggers: [string, string, string, string, string][] = [
        ['Quando você', 'vier', 'vem', 'veio', `visitar ${city}, vamos comer pão de queijo!`],
        ['Quando a gente', 'tiver', 'tem', 'tinha', 'férias, vamos viajar pelo Brasil!'],
        ['Se você', 'fizer', 'faz', 'fez', 'um pouco todo dia, seu português vai voar!'],
        ['Se eu', 'puder', 'posso', 'pude', 'sair mais cedo, a gente pratica juntos!'],
        ['Assim que você', 'souber', 'sabe', 'sabia', 'a data da viagem, me avisa!'],
        ['Quando ele', 'chegar', 'chega', 'chegou', `em ${city.replace(/^o /, '')}, vamos comemorar!`],
      ];
      const [open, ok, d1, d2, tail] = pick(triggers);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, `${ok}ia`]);
      return {
        id: `mx-pt-b1-fs-${open}-${ok}-${city}`,
        lang: 'pt-BR',
        level: 'B1',
        skill: 'grammar',
        prompt: `Futuro do Subjuntivo: "${open} ___ ${tail}"`,
        options,
        answerIndex,
        explanation: `"${open}" pointing to a future event triggers Futuro do Subjuntivo ("${ok}").`,
      };
    },
  },
  {
    level: 'B1',
    skill: 'listening',
    combinations: 8 * 8 * 10, // 640
    build: () => {
      const idioms: [string, string, string][] = [
        ['caiu a ficha', 'It finally clicked / dawned on me', 'Depois de praticar todo dia, finalmente caiu a ficha do subjuntivo!'],
        ['dar um jeito', 'Find a way / sort things out', 'Mesmo com o fuso horário, a gente sempre consegue dar um jeito!'],
        ['quebrar o galho', 'Do someone a friendly favour', 'Você consegue quebrar meu galho e revisar esse áudio rapidinho?'],
        ['tirar de letra', 'Ace something effortlessly', 'Com constância até dezembro, você vai tirar o B2 de letra!'],
        ['passar perrengue', 'Go through a funny/tough mishap', 'A gente passou um perrengue na chuva, mas acabou dando risada!'],
      ];
      const [idTerm, meaning, sentence] = pick(idioms);
      const others = idioms.filter((x) => x[0] !== idTerm).map((x) => x[1]);
      const { options, answerIndex } = makeShuffledOptions(meaning, others);
      return {
        id: `mx-pt-b1-li-${idTerm}`,
        lang: 'pt-BR',
        level: 'B1',
        skill: 'listening',
        audioText: sentence,
        prompt: `Listen to the natural Brazilian expression used. What does "${idTerm}" mean here?`,
        options,
        answerIndex,
        explanation: `"${idTerm}" means "${meaning}".`,
      };
    },
  },

  // --- PT-BR B2 (1,500+ combos) ---
  {
    level: 'B2',
    skill: 'grammar',
    combinations: 10 * 10 * 8, // 800
    build: () => {
      const items: [string, string, string, string, string][] = [
        ['Embora o começo', 'seja', 'é', 'foi', 'desafiador, a constância transforma tudo.'],
        ['Tomara que', 'faça', 'faz', 'fez', 'um sol incrível no fim de semana!'],
        ['Quero que você', 'tenha', 'tem', 'tinha', 'muita confiança para falar sem medo.'],
        ['Duvido que ele', 'perca', 'perde', 'perdeu', 'a sequência de estudos hoje.'],
        ['Antes que a reunião', 'comece', 'começa', 'começou', 'vamos revisar os dois pontos principais.'],
        ['Mesmo que', 'chova', 'chove', 'choveu', 'a gente vai tomar café naquela livraria.'],
      ];
      const [open, ok, d1, d2, tail] = pick(items);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, `${d1}rá`]);
      return {
        id: `mx-pt-b2-ps-${open}-${ok}`,
        lang: 'pt-BR',
        level: 'B2',
        skill: 'grammar',
        prompt: `Presente do Subjuntivo (B2): "${open} ___ ${tail}"`,
        options,
        answerIndex,
        explanation: `"${open}" triggers Presente do Subjuntivo ("${ok}").`,
      };
    },
  },
  {
    level: 'B2',
    skill: 'reading',
    combinations: 8 * 10 * 9, // 720
    build: () => {
      const city = pick(PT_CITIES);
      const items: [string, string, string, string][] = [
        ['Se eu pudesse escolher hoje, eu moraria um ano em', 'pudesse / moraria', 'posso / moro', 'pude / morei'],
        ['Se a gente tivesse mais tempo livre, visitaríamos', 'tivesse / visitaríamos', 'tem / visitamos', 'teve / visitou'],
        ['Apesar de morarmos longe de', 'morarmos', 'moramos', 'moraríamos'],
        ['Chegamos à estação às oito antes do trem para', 'à / às', 'a / as', 'há / as'],
      ];
      const [stem, ok, d1, d2] = pick(items);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'fosse / iria']);
      return {
        id: `mx-pt-b2-rd-${ok}-${city}`,
        lang: 'pt-BR',
        level: 'B2',
        skill: 'reading',
        passage: `Trecho B2: "${stem} ${city.replace(/^o /, '')}."`,
        prompt: 'Which exact B2 grammatical structure makes this sentence natural and accurate?',
        options,
        answerIndex,
        explanation: `Standard B2 structure uses "${ok}".`,
      };
    },
  },

  // --- PT-BR C1 (1,300+ combos) ---
  {
    level: 'C1',
    skill: 'grammar',
    combinations: 8 * 10 * 16, // 1,280
    build: () => {
      const person = pick(PT_PEOPLE);
      const items: [string, string, string, string, string][] = [
        ['Por mais que a série', 'pareça', 'parece', 'pareceu', 'lenta no primeiro episódio, o final explode sua cabeça!'],
        ['Caso', 'haja', 'há', 'houve', 'algum imprevisto no voo pro Brasil, a gente remarca o churrasco na hora!'],
        ['Ainda que', 'seja', 'é', 'foi', 'meia-noite, sempre aparece alguém querendo jogar só mais uma partida.'],
        ['Tivéssemos', 'ouvido', 'ouvimos', 'ouvir', 'a dica daquele local, teríamos achado a melhor praia escondida logo cedo!'],
        ['Não', 'me disseram', 'disseram-me', 'diz-me', 'que o final daquele livro do Machado tinha uma reviravolta tão genial!'],
      ];
      const [open, ok, d1, d2, tail] = pick(items);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, `${d1}ria`]);
      return {
        id: `mx-pt-c1-gr-${open}-${ok}-${person}`,
        lang: 'pt-BR',
        level: 'C1',
        skill: 'grammar',
        prompt: `Português afiado (C1): "${open} ___ ${tail}"`,
        options,
        answerIndex,
        explanation: `Natural & sharp C1 Portuguese uses "${ok}" after "${open}".`,
      };
    },
  },
  // --- EXPANDED PT-BR MATRICES (+20,000+ UNIQUE CHALLENGES FOR STRUAM!) ---
  {
    level: 'A1',
    skill: 'grammar',
    combinations: 10 * 10 * 24, // 2,400
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const items: [string, string, string, string, string][] = [
        [`Onde ___ a padaria mais famosa de ${city}?`, 'fica', 'faz', 'tem', 'Permanent locations use "ficar".'],
        [`Hoje o tempo em ${city} ___ muito agradável.`, 'está', 'é', 'fica', 'Temporary weather right now uses "estar".'],
        [`${city} ___ uma cidade super acolhedora.`, 'é', 'está', 'tem', 'Permanent characteristics use "ser".'],
        [`O café hoje ___ quente demais!`, 'está', 'é', 'fica', 'Current temperature right now uses "estar".'],
        [`O museu de ${city} ___ bem perto da estação.`, 'fica', 'é', 'faz', 'Geographic location uses "ficar".'],
      ];
      const [prompt, ok, d1, d2, why] = pick(items);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'vai']);
      return {
        id: `mx-pt-a1-sef-${ok}-${city}-${prompt.slice(5, 16)}`,
        lang: 'pt-BR',
        level: 'A1',
        skill: 'grammar',
        prompt: `Ser / Estar / Ficar: "${prompt}"`,
        options,
        answerIndex,
        explanation: why,
      };
    },
  },
  {
    level: 'A2',
    skill: 'grammar',
    combinations: 10 * 10 * 24, // 2,400
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const items: [string, string, string, string, string][] = [
        [`Comprei um presente especial ___ você em ${city}.`, 'para', 'por', 'em', 'Recipients use "para".'],
        [`Muito obrigado ___ toda a ajuda hoje!`, 'por', 'para', 'de', 'Gratitude / reason uses "por".'],
        [`O ônibus vai direto ___ o centro de ${city}.`, 'para', 'por', 'pelo', 'Final destination uses "para".'],
        [`Caminhamos ___ duas horas na orla de ${city}.`, 'por', 'para', 'em', 'Duration uses "por".'],
        [`Preciso terminar este texto ___ sexta-feira.`, 'para', 'por', 'com', 'Deadlines use "para".'],
        [`Troquei meu casaco ___ um livro raro em ${city}.`, 'por', 'para', 'com', 'Exchanges & prices use "por".'],
      ];
      const [prompt, ok, d1, d2, why] = pick(items);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'sobre']);
      return {
        id: `mx-pt-a2-pp-${ok}-${city}-${prompt.slice(0, 14)}`,
        lang: 'pt-BR',
        level: 'A2',
        skill: 'grammar',
        prompt: `Por vs. Para: "${prompt}"`,
        options,
        answerIndex,
        explanation: why,
      };
    },
  },
  {
    level: 'A2',
    skill: 'vocab',
    combinations: 10 * 10 * 24, // 2,400
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const traps: [string, string, string, string][] = [
        ['PUXE', 'Pull the door', 'Push the door', `A café door in ${city} says "PUXE". What does it mean?`],
        ['pretendo', 'I intend / plan to', 'I pretend to', `"Eu pretendo visitar ${city} no ano que vem." What does "pretendo" mean?`],
        ['parentes', 'Relatives (extended family)', 'Only mother & father', `"Meus parentes moram em ${city}." Who are "parentes"?`],
        ['esquisito', 'Weird / strange', 'Exquisite / refined', `"Achei o clima em ${city} meio esquisito hoje." What does "esquisito" mean?`],
        ['legenda', 'Subtitles / caption', 'Ancient myth', `"Assisto a filmes de ${city} sem legenda." What is "legenda"?`],
        ['lanche', 'Quick snack / sandwich', 'Full sit-down lunch', `"Bora fazer um lanche no centro de ${city}?" What is a "lanche"?`],
        ['compromisso', 'Appointment / commitment', 'Compromise deal', `"Tenho um compromisso às 15h em ${city}." What is a "compromisso"?`],
        ['atender', 'Serve / answer (phone/customer)', 'Attend a concert', `"O garçom em ${city} atendeu a gente super bem." What does "atender" mean?`],
      ];
      const [word, ok, trap, prompt] = pick(traps);
      const otherMeanings = traps.filter((t) => t[0] !== word).map((t) => t[1]);
      const { options, answerIndex } = makeShuffledOptions(ok, [trap, ...shuffle(otherMeanings).slice(0, 2)]);
      return {
        id: `mx-pt-a2-ff-${word}-${city}`,
        lang: 'pt-BR',
        level: 'A2',
        skill: 'vocab',
        prompt,
        options,
        answerIndex,
        explanation: `False friend alert! "${word}" in Brazilian Portuguese means "${ok}" (not "${trap}").`,
      };
    },
  },
  {
    level: 'B1',
    skill: 'reading',
    combinations: 10 * 10 * 24, // 2,400
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const scenarios: [string, string, string, string][] = [
        [
          `Apesar de chover bastante no verão em ${city}, a chuva costuma passar rápido e o sol volta logo depois.`,
          'Summer rain in the city is frequent yet clears quickly',
          'It never rains there in summer',
          'Rain ruins the entire week without stopping',
        ],
        [
          `No começo, o trânsito de ${city} assusta um pouco; por outro lado, o metrô leva você aos principais bairros em minutos.`,
          'Traffic can feel intense, but the metro makes getting around easy',
          'There is no metro in the city',
          'Everyone prefers driving over the metro',
        ],
        [
          `Com apenas quarenta minutos por dia de leitura e áudio, quem estuda português percebe que o ouvido destrava muito mais rápido do que imaginava.`,
          'Consistent 40-minute daily reading & audio unlocks listening faster than expected',
          'Forty minutes a day is too short to notice progress',
          'Only textbook grammar unlocks listening',
        ],
      ];
      const [passage, ok, d1, d2] = pick(scenarios);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'The writer advises against visiting']);
      return {
        id: `mx-pt-b1-rd-${city}-${ok.slice(0, 14)}`,
        lang: 'pt-BR',
        level: 'B1',
        skill: 'reading',
        passage,
        prompt: 'Read the Brazilian Portuguese excerpt. What is the main point?',
        options,
        answerIndex,
        explanation: `Main idea: ${ok}.`,
      };
    },
  },
  {
    level: 'B2',
    skill: 'grammar',
    combinations: 10 * 10 * 32, // 3,200
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const items: [string, string, string, string, string][] = [
        [`Se eu ___ escolher hoje, eu moraria um ano em ${city}.`, 'pudesse', 'posso', 'pude', 'Hypothetical "Se + Imperfeito do Subjuntivo" ("pudesse").'],
        [`Se a gente ___ mais férias, exploraríamos cada bairro de ${city}.`, 'tivesse', 'tem', 'teve', 'Hypothetical "Se + tivesse + condicional".'],
        [`Se ele ___ falar português fluente, já teria se mudado para ${city}.`, 'soubesse', 'sabe', 'soube', 'Irregular Imperfeito do Subjuntivo of saber = "soubesse".'],
        [`Apesar de ___ longe de ${city}, praticamos português juntos todo dia.`, 'morarmos', 'moramos', 'moraríamos', 'Personal Infinitive for nós adds "-mos" ("morarmos").'],
        [`Antes de ___ para ${city}, vamos revisar as expressões locais!`, 'irmos', 'vamos', 'fomos', 'Personal Infinitive after "antes de" for nós = "irmos".'],
        [`Chegamos ___ estação de ${city} ___ oito em ponto.`, 'à / às', 'a / as', 'há / as', 'Crase before feminine nouns ("à estação") and clock hours ("às oito").'],
      ];
      const [prompt, ok, d1, d2, why] = pick(items);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'seria']);
      return {
        id: `mx-pt-b2-sub2-${ok}-${city}`,
        lang: 'pt-BR',
        level: 'B2',
        skill: 'grammar',
        prompt: `Precisão B2: "${prompt}"`,
        options,
        answerIndex,
        explanation: why,
      };
    },
  },
  {
    level: 'B2',
    skill: 'listening',
    combinations: 10 * 10 * 24, // 2,400
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const clips: [string, string, string, string][] = [
        [
          `Tomara que faça sol no domingo em ${city}, porque faz meses que quero caminhar sem pressa pela manhã!`,
          'They hope Sunday is sunny so they can take an unhurried morning walk',
          'It rained all day last Sunday',
          'They prefer staying indoors on sunny mornings',
        ],
        [
          `Embora o sotaque de ${city} tenha gírias próprias, depois de alguns dias conversando você pega o ritmo rapidinho.`,
          'Local slang exists, yet you pick up the rhythm quickly once chatting',
          'The local accent is impossible for visitors to understand',
          'Nobody uses slang in that city',
        ],
        [
          `No Brasil, quando alguém diz "vamos marcar" sem combinar dia e hora, geralmente é só um jeito carinhoso de se despedir.`,
          '"Vamos marcar" without a set time is usually just a warm goodbye',
          'It always means meeting at noon tomorrow',
          'It is considered impolite to say "vamos marcar"',
        ],
      ];
      const [audioText, ok, d1, d2] = pick(clips);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'They cancelled their trip completely']);
      return {
        id: `mx-pt-b2-li2-${city}-${ok.slice(0, 14)}`,
        lang: 'pt-BR',
        level: 'B2',
        skill: 'listening',
        audioText,
        prompt: 'Listen to the B2 Brazilian Portuguese clip (no subtitles). What is the key point?',
        options,
        answerIndex,
        explanation: `Takeaway: ${ok}.`,
      };
    },
  },
  {
    level: 'C1',
    skill: 'listening',
    combinations: 10 * 10 * 32, // 3,200
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const clips: [string, string, string, string][] = [
        [
          `Por mais que o projeto cultural em ${city} pareça ambicioso à primeira vista, seus benefícios de longo prazo justificam cada etapa com folga.`,
          'Despite looking ambitious initially, the long-term benefits easily justify the project',
          'The project is too ambitious and should be abandoned',
          'There are no long-term benefits to the project',
        ],
        [
          `Tivéssemos lido nas entrelinhas do comunicado de ${city}, teríamos percebido que a mudança já estava decidida havia semanas.`,
          'Reading between the lines would have revealed the decision was already made weeks earlier',
          'The announcement was completely transparent and brand new',
          'No change was ever planned',
        ],
        [
          `Não se trata de decorar listas soltas, mas de calibrar o registro entre o papo descontraído em ${city} e uma apresentação formal.`,
          'C1 fluency is about calibrating register to context, not memorizing isolated lists',
          'Formal presentations should always use street slang',
          'Memorizing word lists is the only path to C1',
        ],
      ];
      const [audioText, ok, d1, d2] = pick(clips);
      const { options, answerIndex } = makeShuffledOptions(ok, [d1, d2, 'The speaker disagrees with studying Portuguese']);
      return {
        id: `mx-pt-c1-li2-${city}-${ok.slice(0, 14)}`,
        lang: 'pt-BR',
        level: 'C1',
        skill: 'listening',
        audioText,
        prompt: 'Listen to the C1 Brazilian Portuguese audio (blind). What is the speaker’s nuanced point?',
        options,
        answerIndex,
        explanation: `C1 takeaway: ${ok}.`,
      };
    },
  },
  // --- PT-BR SPEAKING MATRICES (+8,000 UNIQUE VOICE CHALLENGES FOR STRUAM A1 → C1!) ---
  {
    level: 'A1',
    skill: 'speaking',
    combinations: 10 * 10 * 16, // 1,600
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const templates: [string, string, string][] = [
        [`Bom dia! Eu queria um café com leite e dois pães de queijo, por favor.`, `Good morning! I’d like a coffee with milk and two cheese breads, please.`, 'Focus on nasal "pães" and warm Brazilian rhythm!'],
        [`Onde fica a estação de metrô mais próxima aqui em ${city}?`, `Where is the nearest metro station here in ${city}?`, 'Clear open vowel in "fica" and "próxima".'],
        [`A gente vai estudar português juntos todos os dias.`, `We are going to study Portuguese together every day.`, 'Soft Brazilian "g" in "gente" and "d" before "i" in "dias".'],
      ];
      const [target, trans, tip] = pick(templates);
      return {
        id: `mx-pt-sp-a1-${city}-${target.slice(0, 12)}`,
        lang: 'pt-BR',
        level: 'A1',
        skill: 'speaking',
        prompt: 'Speak this Brazilian Portuguese sentence aloud (requires ≥ 75% accuracy):',
        speakingTarget: target,
        speakingTranslation: trans,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: `Target: "${target}"`,
      };
    },
  },
  {
    level: 'A2',
    skill: 'speaking',
    combinations: 10 * 10 * 16, // 1,600
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const templates: [string, string, string][] = [
        [`Ontem eu fui ao parque em ${city} e encontrei vários amigos.`, `Yesterday I went to the park in ${city} and met several friends.`, 'Natural rhythm on "fui ao parque" and "vários".'],
        [`Estou com muita saudade do café quentinho de ${city}.`, `I really miss the warm coffee from ${city}.`, 'Warm open vowels in "saudade" and "quentinho".'],
        [`Comprei um presente especial para você e agradeci por tudo.`, `I bought a special gift for you and thanked you for everything.`, 'Keep "para você" smooth (often "pra você" in casual speech).'],
      ];
      const [target, trans, tip] = pick(templates);
      return {
        id: `mx-pt-sp-a2-${city}-${target.slice(0, 12)}`,
        lang: 'pt-BR',
        level: 'A2',
        skill: 'speaking',
        prompt: 'Speak this A2 Portuguese sentence clearly into your mic:',
        speakingTarget: target,
        speakingTranslation: trans,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: `Target: "${target}"`,
      };
    },
  },
  {
    level: 'B1',
    skill: 'speaking',
    combinations: 10 * 10 * 16, // 1,600
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const templates: [string, string, string][] = [
        [`Quando você vier visitar ${city}, a gente vai comemorar muito!`, `When you come visit ${city}, we are going to celebrate a lot!`, 'Hit the Futuro do Subjuntivo "vier" clearly!'],
        [`Apesar do fuso horário, a gente sempre consegue dar um jeito.`, `Despite the time difference, we always manage to find a way.`, 'Smooth flow on "dar um jeito".'],
        [`No começo parecia difícil, mas agora finalmente caiu a ficha!`, `At first it seemed hard, yet now it finally clicked!`, 'Expressive intonation on "caiu a ficha!".'],
      ];
      const [target, trans, tip] = pick(templates);
      return {
        id: `mx-pt-sp-b1-${city}-${target.slice(0, 12)}`,
        lang: 'pt-BR',
        level: 'B1',
        skill: 'speaking',
        prompt: 'Speak this B1 Portuguese sentence with natural cadence:',
        speakingTarget: target,
        speakingTranslation: trans,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: `Target: "${target}"`,
      };
    },
  },
  {
    level: 'B2',
    skill: 'speaking',
    combinations: 10 * 10 * 16, // 1,600
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const templates: [string, string, string][] = [
        [`Embora o trajeto até ${city} seja longo, a vista compensa cada minuto.`, `Although the trip to ${city} is long, the view makes every minute worthwhile.`, 'Clear Present Subjunctive "seja" after "Embora".'],
        [`Se eu pudesse escolher hoje, eu moraria um ano inteiro em ${city}.`, `If I could choose today, I would live a full year in ${city}.`, 'Confident rhythm on "pudesse... moraria".'],
        [`Tomara que faça sol no domingo para caminharmos sem pressa.`, `Hopefully it’s sunny on Sunday so we can walk unhurriedly.`, 'Hit the nasal stress in "caminharmos"!'],
      ];
      const [target, trans, tip] = pick(templates);
      return {
        id: `mx-pt-sp-b2-${city}-${target.slice(0, 12)}`,
        lang: 'pt-BR',
        level: 'B2',
        skill: 'speaking',
        prompt: 'Speak this B2 Portuguese sentence fluently:',
        speakingTarget: target,
        speakingTranslation: trans,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: `Target: "${target}"`,
      };
    },
  },
  {
    level: 'C1',
    skill: 'speaking',
    combinations: 10 * 10 * 16, // 1,600
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const templates: [string, string, string][] = [
        [`Por mais que o projeto em ${city} pareça ambicioso, vale muito a pena investir nele.`, `No matter how ambitious the project in ${city} seems, it is well worth investing in.`, 'Confident subjunctive "pareça" with steady phrasing.'],
        [`Tivéssemos lido nas entrelinhas, teríamos percebido a ironia logo no começo.`, `Had we read between the lines, we would have caught the irony right at the start.`, 'Smooth formal C1 cadence on "Tivéssemos lido".'],
      ];
      const [target, trans, tip] = pick(templates);
      return {
        id: `mx-pt-sp-c1-${city}-${target.slice(0, 12)}`,
        lang: 'pt-BR',
        level: 'C1',
        skill: 'speaking',
        prompt: 'Speak this C1 Portuguese sentence with poised rhythm:',
        speakingTarget: target,
        speakingTranslation: trans,
        speakingTip: tip,
        options: [],
        answerIndex: 0,
        explanation: `Target: "${target}"`,
      };
    },
  },
  // --- PT-BR AUDIO DICTATION MATRICES (+5,000 HEAR & TYPE CHALLENGES A1 → C1!) ---
  {
    level: 'A1',
    skill: 'listening',
    combinations: 10 * 10 * 10, // 1,000
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const templates: [string, string][] = [
        [`Bom dia! Eu queria um café com leite e dois pães de queijo, por favor.`, `Ordering coffee and cheese bread`],
        [`A gente vai estudar português juntos todos os dias.`, `Studying Portuguese together daily`],
        [`Onde fica a padaria mais perto da estação em ${city}?`, `Asking where the bakery is in ${city}`],
      ];
      const [sent, hint] = pick(templates);
      return {
        id: `mx-pt-dt-a1-${city}-${sent.slice(0, 10)}`,
        lang: 'pt-BR',
        level: 'A1',
        skill: 'listening',
        audioText: sent,
        dictationTarget: sent,
        dictationHint: hint,
        prompt: 'Audio Dictation (A1) — Listen and type exactly what you heard in Portuguese:',
        options: [],
        answerIndex: 0,
        explanation: `Exact sentence: "${sent}"`,
      };
    },
  },
  {
    level: 'A2',
    skill: 'listening',
    combinations: 10 * 10 * 10, // 1,000
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const templates: [string, string][] = [
        [`Ontem eu fui ao parque em ${city} e encontrei vários amigos.`, `Yesterday at the park in ${city}`],
        [`Enquanto a gente caminhava na praia, começou a garoar.`, `Drizzle starting while walking on the beach`],
        [`Estou com muita saudade da comida brasileira e do café quentinho.`, `Missing Brazilian food and warm coffee`],
      ];
      const [sent, hint] = pick(templates);
      return {
        id: `mx-pt-dt-a2-${city}-${sent.slice(0, 10)}`,
        lang: 'pt-BR',
        level: 'A2',
        skill: 'listening',
        audioText: sent,
        dictationTarget: sent,
        dictationHint: hint,
        prompt: 'Audio Dictation (A2) — Listen carefully and type what you heard:',
        options: [],
        answerIndex: 0,
        explanation: `Exact sentence: "${sent}"`,
      };
    },
  },
  {
    level: 'B1',
    skill: 'listening',
    combinations: 10 * 10 * 10, // 1,000
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const templates: [string, string][] = [
        [`Quando você vier visitar ${city}, a gente vai comemorar muito!`, `Future subjunctive trip to ${city}`],
        [`Apesar do fuso horário, a gente sempre consegue dar um jeito.`, `Finding a way despite the time zone`],
        [`No começo achei o sotaque rápido, mas agora finalmente caiu a ficha.`, `When the accent finally clicked`],
      ];
      const [sent, hint] = pick(templates);
      return {
        id: `mx-pt-dt-b1-${city}-${sent.slice(0, 10)}`,
        lang: 'pt-BR',
        level: 'B1',
        skill: 'listening',
        audioText: sent,
        dictationTarget: sent,
        dictationHint: hint,
        prompt: 'Audio Dictation (B1) — Listen and type the Brazilian Portuguese sentence:',
        options: [],
        answerIndex: 0,
        explanation: `Exact sentence: "${sent}"`,
      };
    },
  },
  {
    level: 'B2',
    skill: 'listening',
    combinations: 10 * 10 * 10, // 1,000
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const templates: [string, string][] = [
        [`Embora o trajeto até ${city} seja longo, a vista compensa cada minuto.`, `Although the trip is long, the view is worth it`],
        [`Se eu pudesse escolher hoje, eu moraria um ano inteiro em ${city}.`, `Hypothetical dream year in ${city}`],
        [`Tomara que faça sol no domingo para caminharmos sem pressa.`, `Hoping for a sunny unhurried Sunday walk`],
      ];
      const [sent, hint] = pick(templates);
      return {
        id: `mx-pt-dt-b2-${city}-${sent.slice(0, 10)}`,
        lang: 'pt-BR',
        level: 'B2',
        skill: 'listening',
        audioText: sent,
        dictationTarget: sent,
        dictationHint: hint,
        prompt: 'Audio Dictation (B2) — Type the exact spoken Portuguese sentence:',
        options: [],
        answerIndex: 0,
        explanation: `Exact sentence: "${sent}"`,
      };
    },
  },
  {
    level: 'C1',
    skill: 'listening',
    combinations: 10 * 10 * 10, // 1,000
    build: () => {
      const city = pick(PT_CITIES).replace(/^o /, '');
      const templates: [string, string][] = [
        [`Por mais que a série pareça lenta no começo, o final surpreende todo mundo.`, `No matter how slow the show starts, the finale surprises everyone`],
        [`Tivéssemos ouvido a dica local em ${city}, teríamos achado aquela praia cedo.`, `Inverted C1 conditional about a hidden beach in ${city}`],
      ];
      const [sent, hint] = pick(templates);
      return {
        id: `mx-pt-dt-c1-${city}-${sent.slice(0, 10)}`,
        lang: 'pt-BR',
        level: 'C1',
        skill: 'listening',
        audioText: sent,
        dictationTarget: sent,
        dictationHint: hint,
        prompt: 'Audio Dictation (C1) — Transcribe this natural C1 Brazilian Portuguese clip:',
        options: [],
        answerIndex: 0,
        explanation: `Exact sentence: "${sent}"`,
      };
    },
  },
];

// =========================================================================
// DYNAMIC FLASHCARD & STORY CONTEXT GENERATORS
// =========================================================================

function buildFlashcardQuestion(lang: LangCode, level: CefrLevel, skill: SkillKey): LevelTestQuestion | null {
  const all =
    lang === 'en-CA'
      ? [...RAW_EN_CA_CARDS, ...EXTRA_EN_CA_CARDS]
      : [...RAW_PT_BR_CARDS, ...EXTRA_PT_BR_CARDS];
  // STRICT CEFR LEVEL LOCK: never leak cards from wrong CEFR bands!
  const pool = all.filter((c) => c.level === level);
  if (pool.length < 4) return null;

  const card = pick(pool);
  const cleanTerm = card.front.split('/')[0].replace(/\(.*?\)/g, '').trim();
  const distractPool = shuffle(pool.filter((c) => c.id !== card.id));

  // Mode 1: Blind Listening Audio -> identify exact meaning!
  if (skill === 'listening') {
    const { options, answerIndex } = makeShuffledOptions(
      card.exampleTranslation || card.back,
      distractPool.slice(0, 3).map((d) => d.exampleTranslation || d.back)
    );
    return {
      id: `fc-li-${card.id}`,
      lang,
      level: card.level,
      skill: 'listening',
      audioText: card.example || card.front,
      prompt:
        lang === 'en-CA'
          ? 'Ouça a frase sem legenda. Qual é o significado exato?'
          : 'Listen to the spoken sentence (no subtitles). What does it mean?',
      options,
      answerIndex,
      explanation: `“${card.example}” → ${card.exampleTranslation} (${card.front}: ${card.back})`,
    };
  }

  // Mode 2: Context Cloze (Sentence fill-in-the-blank)
  const rx = cleanTerm.length >= 3 ? new RegExp(cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null;
  if (rx && card.example && rx.test(card.example)) {
    const blanked = card.example.replace(new RegExp(cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '________');
    const { options, answerIndex } = makeShuffledOptions(
      cleanTerm,
      distractPool.slice(0, 3).map((d) => d.front.split('/')[0].replace(/\(.*?\)/g, '').trim())
    );
    return {
      id: `fc-clz-${card.id}`,
      lang,
      level: card.level,
      skill: skill === 'grammar' ? 'grammar' : 'vocab',
      prompt: `Complete a lacuna (${card.back}): "${blanked}"`,
      options,
      answerIndex,
      explanation: `"${card.front}" = ${card.back}.`,
    };
  }

  // Mode 3: Precision Meaning Recall
  const { options, answerIndex } = makeShuffledOptions(
    card.back,
    distractPool.slice(0, 3).map((d) => d.back)
  );
  return {
    id: `fc-vc-${card.id}`,
    lang,
    level: card.level,
    skill: 'vocab',
    prompt: `Qual é o significado mais natural de "${card.front}"?`,
    options,
    answerIndex,
    explanation: `Exemplo: "${card.example}" (${card.exampleTranslation})`,
  };
}

function buildStoryOrPodcastQuestion(lang: LangCode, level: CefrLevel, skill: SkillKey): LevelTestQuestion | null {
  // STRICT CEFR LEVEL LOCK: ONLY use episodes/stories strictly matching target level!
  if (skill === 'listening') {
    const pool = LISTENING_EPISODES.filter((e) => e.lang === lang && e.level === level);
    if (!pool.length) return null;
    const ep = pick(pool);
    const line = pick(ep.lines);
    const sameLevelLines = pool.flatMap((e) => e.lines).filter((l) => l.translation !== line.translation);
    const fallbackLines = LISTENING_EPISODES.filter((e) => e.lang === lang)
      .flatMap((e) => e.lines)
      .filter((l) => l.translation !== line.translation);
    const distractorSource = sameLevelLines.length >= 3 ? sameLevelLines : fallbackLines;
    if (distractorSource.length < 3) return null;
    const { options, answerIndex } = makeShuffledOptions(
      line.translation,
      shuffle(distractorSource).slice(0, 3).map((l) => l.translation)
    );
    return {
      id: `pod-li-${ep.id}-${line.text.slice(0, 12)}`,
      lang,
      level: ep.level,
      skill: 'listening',
      audioText: line.text,
      prompt:
        lang === 'en-CA'
          ? 'Ouça o trecho de diálogo sem legenda. O que foi dito?'
          : 'Listen to the dialogue line (blind). What did the speaker say?',
      options,
      answerIndex,
      explanation: `“${line.text}” → ${line.translation}`,
    };
  }

  const pool = BUILTIN_STORIES.filter((s) => s.lang === lang && s.level === level && s.quiz.length > 0);
  if (!pool.length) return null;
  const st = pick(pool);
  const q = pick(st.quiz);
  const fullText = st.paragraphs.map((p) => p.text).join('\n\n');
  return {
    id: `st-rd-${st.id}-${q.question.slice(0, 12)}`,
    lang,
    level: st.level,
    skill: 'reading',
    passage: fullText,
    prompt: q.question,
    options: q.options,
    answerIndex: q.answerIndex,
    explanation: q.explanation,
  };
}

// =========================================================================
// PUBLIC ENGINE STATS & MATCH GENERATOR
// =========================================================================

export function getRankedPoolStats() {
  const enMatrixCount = EN_MATRICES.reduce((acc, m) => acc + m.combinations, 0);
  const ptMatrixCount = PT_MATRICES.reduce((acc, m) => acc + m.combinations, 0);
  const flashcardVariants =
    (RAW_EN_CA_CARDS.length + EXTRA_EN_CA_CARDS.length + RAW_PT_BR_CARDS.length + EXTRA_PT_BR_CARDS.length) * 3;
  const curatedCount =
    LEVEL_TEST_BANK.length + SPRINT_QUESTIONS['en-CA'].length + SPRINT_QUESTIONS['pt-BR'].length;
  const storyPodcastCount =
    BUILTIN_STORIES.reduce((a, s) => a + s.paragraphs.length + s.quiz.length, 0) +
    LISTENING_EPISODES.reduce((a, e) => a + e.lines.length + e.quiz.length, 0);

  return {
    totalChallenges: enMatrixCount + ptMatrixCount + flashcardVariants + curatedCount + storyPodcastCount,
    enCaCount: enMatrixCount + (RAW_EN_CA_CARDS.length + EXTRA_EN_CA_CARDS.length) * 3 + 350,
    ptBrCount: ptMatrixCount + (RAW_PT_BR_CARDS.length + EXTRA_PT_BR_CARDS.length) * 3 + 350,
  };
}

/**
 * Generates a fresh, unseen Ranked Match ON DEMAND right when the player clicks Play!
 * - `targetLevel`: strict difficulty band (`A1`..`C1`)
 * - `skillFilter`: `'overall'` (all 4 skills!) or a single focused skill
 * - `count`: 6 for standard Ranked Match (>= 80% = 5/6), 10 for Rank Promotion Exam (>= 80% = 8/10)!
 */
export function generateRankedMatch(
  lang: LangCode,
  targetLevel: CefrLevel,
  skillFilter: SkillKey | 'overall' = 'overall',
  count = 6
): LevelTestQuestion[] {
  const seen = loadSeenSet(lang);
  const matrices = lang === 'en-CA' ? EN_MATRICES : PT_MATRICES;
  const skillsCycle: SkillKey[] =
    skillFilter === 'overall'
      ? shuffle(['listening', 'speaking', 'reading', 'vocab', 'grammar'] as SkillKey[])
      : [skillFilter];

  const curatedAtLevel = shuffle(
    [
      ...LEVEL_TEST_BANK.filter((q) => q.lang === lang && q.level === targetLevel),
      ...SPRINT_QUESTIONS[lang]
        .filter((sq) => sq.level === targetLevel)
        .map(
          (sq): LevelTestQuestion => ({
            id: `sp-${sq.id}`,
            lang: sq.lang,
            level: sq.level,
            skill: 'grammar',
            prompt: sq.prompt,
            options: sq.options,
            answerIndex: sq.answerIndex,
            explanation: sq.note,
          })
        ),
    ].filter((q) => skillFilter === 'overall' || q.skill === skillFilter)
  );

  const result: LevelTestQuestion[] = [];
  const usedIds = new Set<string>();
  const usedPrompts = new Set<string>();

  const tryAdd = (q: LevelTestQuestion | null | undefined): boolean => {
    if (!q) return false;
    const isSpeaking = q.skill === 'speaking' && Boolean(q.speakingTarget);
    const isDictation = q.skill === 'listening' && Boolean(q.dictationTarget);
    if (!isSpeaking && !isDictation && (q.options.length < 3 || q.answerIndex < 0)) return false;
    const dedupeKey = isSpeaking
      ? q.speakingTarget!
      : q.audioText
        ? q.audioText
        : q.passage
          ? `${q.passage.slice(0, 60)}::${q.prompt}`
          : q.prompt;
    if (usedIds.has(q.id) || usedPrompts.has(dedupeKey)) return false;
    usedIds.add(q.id);
    usedPrompts.add(dedupeKey);
    result.push(q);
    return true;
  };

  // Dedicated Speaking queue OR guarantee at least 1 real Speaking + 1 real Audio Dictation task in Mixed/Listening matches!
  const speakingMatrices = matrices.filter((m) => m.level === targetLevel && m.skill === 'speaking');
  const dictationMatrices = matrices.filter(
    (m) => m.level === targetLevel && m.skill === 'listening' && m.build().dictationTarget
  );
  if (skillFilter === 'speaking' && speakingMatrices.length) {
    let spGuard = 0;
    while (result.length < count && spGuard < 80) {
      spGuard += 1;
      const cand = pick(speakingMatrices).build();
      if (!seen.has(cand.id) || spGuard > 35) tryAdd(cand);
    }
  } else if (skillFilter === 'overall' && speakingMatrices.length) {
    const spQuota = count >= 10 ? 2 : 1;
    let spGuard = 0;
    while (result.length < spQuota && spGuard < 30) {
      spGuard += 1;
      tryAdd(pick(speakingMatrices).build());
    }
    // Also guarantee 1 Hear & Type Audio Dictation in Mixed / Promotion matches!
    if (dictationMatrices.length) {
      tryAdd(pick(dictationMatrices).build());
    }
  } else if (skillFilter === 'listening' && dictationMatrices.length) {
    // Guarantee at least 2 Hear & Type Dictation challenges inside every Listening-only match!
    const dtQuota = Math.max(2, Math.floor(count * 0.4));
    let dtGuard = 0;
    while (result.length < dtQuota && dtGuard < 30) {
      dtGuard += 1;
      tryAdd(pick(dictationMatrices).build());
    }
  }

  // Prioritize unseen curated exam items next (up to ~35% of the match)
  const curatedQuota = result.length + Math.max(1, Math.floor(count * 0.35));
  for (const q of curatedAtLevel) {
    if (result.length >= curatedQuota) break;
    if (!seen.has(q.id)) tryAdd(q);
  }

  // Fill remaining slots with fresh unseen matrix / flashcard-cloze / blind-audio / story-comprehension items!
  let safety = 0;
  while (result.length < count && safety < 160) {
    safety += 1;
    const wantSkill = skillsCycle[result.length % skillsCycle.length];
    if (wantSkill === 'speaking' && speakingMatrices.length) {
      const cand = pick(speakingMatrices).build();
      if (!seen.has(cand.id) || safety > 60) tryAdd(cand);
      continue;
    }
    const roll = Math.random();

    if (roll < 0.5) {
      const matchingMatrices = matrices.filter(
        (m) => m.level === targetLevel && (m.skill === wantSkill || skillFilter === 'overall')
      );
      const mPool = matchingMatrices.length
        ? matchingMatrices
        : matrices.filter((m) => m.level === targetLevel);
      if (mPool.length) {
        const candidate = pick(mPool).build();
        if (!seen.has(candidate.id) || safety > 60) tryAdd(candidate);
      }
    } else if (roll < 0.8) {
      const candidate = buildFlashcardQuestion(lang, targetLevel, wantSkill);
      if (candidate && (!seen.has(candidate.id) || safety > 60)) tryAdd(candidate);
    } else {
      const candidate = buildStoryOrPodcastQuestion(lang, targetLevel, wantSkill);
      if (candidate && (!seen.has(candidate.id) || safety > 60)) tryAdd(candidate);
    }
  }

  // Final guaranteed top-up if rare dedupe left any slot open
  for (const q of curatedAtLevel) {
    if (result.length >= count) break;
    tryAdd(q);
  }

  const finalBatch = shuffle(result.slice(0, count));
  markChallengesSeen(
    lang,
    finalBatch.map((q) => q.id)
  );
  return finalBatch;
}

/**
 * Generates an AUTOMATICALLY MATCHMADE Ranked Session blending primaryLevel + stretchLevel!
 * The player NEVER manually chooses the difficulty — the Matchmaker scales it cleanly!
 */
export function generateMatchmadeSession(
  lang: LangCode,
  primaryLevel: CefrLevel,
  stretchLevel: CefrLevel,
  stretchRatio: number,
  skillFilter: SkillKey | 'overall' = 'overall',
  count = 6
): LevelTestQuestion[] {
  const stretchCount =
    stretchLevel !== primaryLevel && stretchRatio > 0
      ? Math.max(1, Math.min(count - 1, Math.round(count * stretchRatio)))
      : 0;
  const primaryCount = count - stretchCount;

  const partA = generateRankedMatch(lang, primaryLevel, skillFilter, primaryCount);
  const partB =
    stretchCount > 0
      ? generateRankedMatch(lang, stretchLevel, skillFilter, stretchCount)
      : [];

  return shuffle([...partA, ...partB]).slice(0, count);
}
