import { CefrLevel, LangCode } from '../types';
import { SkillKey } from '../utils/rating';

export interface LevelTestQuestion {
  id: string;
  lang: LangCode;
  level: CefrLevel;
  skill: SkillKey;
  prompt: string;
  audioText?: string; // Played via Web Speech API for real blind listening!
  passage?: string; // Short reading passage for Reading questions
  speakingTarget?: string; // Target sentence to pronounce cleanly via Mic!
  speakingTranslation?: string; // Meaning cue for the Speaking prompt
  speakingTip?: string; // Pronunciation / rhythm focus tip
  dictationTarget?: string; // Exact sentence for Hear & Type Audio Dictation!
  dictationHint?: string; // Optional meaning hint for Dictation
  accept?: string[]; // Typed answers for the ___ in the prompt, the best one first
  options: string[];
  answerIndex: number;
  explanation: string;
}

/**
 * 100 real CEFR placement questions (50 EN-CA + 50 PT-BR) spanning A1 → C1
 * across Listening (spoken audio), Reading, Grammar, and Vocabulary.
 * Every exam randomly draws 15 balanced questions (3 per CEFR band A1..C1)
 * so Nic & Struam can re-test every month without memorizing a fixed exam!
 */
export const LEVEL_TEST_BANK: LevelTestQuestion[] = [
  // =========================================================
  // CANADIAN ENGLISH (en-CA) — 50 REAL QUESTIONS (10 PER BAND)
  // =========================================================

  // --- EN-CA A1 (10) ---
  {
    id: 'lt-en-a1-1', lang: 'en-CA', level: 'A1', skill: 'grammar',
    prompt: 'Choose the correct sentence:',
    options: ['She live in Toronto.', 'She lives in Toronto.', 'She living in Toronto.', 'She is live in Toronto.'],
    answerIndex: 1, explanation: '3rd-person singular present simple takes -s ("She lives").',
  },
  {
    id: 'lt-en-a1-2', lang: 'en-CA', level: 'A1', skill: 'vocab',
    prompt: 'In Canada, you ask a café server: "Excuse me, where is the ___?" when looking for the bathroom.',
    options: ['washroom', 'kitchen', 'sidewalk', 'basement'],
    answerIndex: 0, explanation: 'Canadians say "washroom" for public restrooms.',
  },
  {
    id: 'lt-en-a1-3', lang: 'en-CA', level: 'A1', skill: 'listening',
    audioText: 'Hi! Could I get a medium coffee and a blueberry muffin to go, please?',
    prompt: 'What does the speaker want to do with their order?',
    options: ['Eat it at a table inside', 'Take it with them', 'Cancel the coffee', 'Share it with three people'],
    answerIndex: 1, explanation: '"To go" means takeaway.',
  },
  {
    id: 'lt-en-a1-4', lang: 'en-CA', level: 'A1', skill: 'reading',
    passage: 'Hi Maya! Our train to Ottawa leaves at 8:30 a.m. Please meet me outside the main station entrance at 8:10 with your ticket.',
    prompt: 'What time should Maya arrive at the station?',
    options: ['8:00', '8:10', '8:30', '8:45'],
    answerIndex: 1, explanation: 'The message asks Maya to meet at 8:10.',
  },
  {
    id: 'lt-en-a1-5', lang: 'en-CA', level: 'A1', skill: 'grammar',
    prompt: 'Complete: "How ___ does this bus ticket cost?"',
    options: ['many', 'much', 'often', 'long'],
    answerIndex: 1, explanation: 'Prices use "How much".',
  },
  {
    id: 'lt-en-a1-6', lang: 'en-CA', level: 'A1', skill: 'vocab',
    prompt: 'Which word is the opposite of "cheap"?',
    options: ['quiet', 'expensive', 'early', 'empty'],
    answerIndex: 1, explanation: '"Expensive" is the opposite of "cheap".',
  },
  {
    id: 'lt-en-a1-7', lang: 'en-CA', level: 'A1', skill: 'listening',
    audioText: 'Sorry, the library closes at six o’clock on Sundays, so we have twenty minutes left.',
    prompt: 'When does the library close on Sundays?',
    options: ['At 5:20', 'At 6:00', 'At 6:20', 'It is closed all day'],
    answerIndex: 1, explanation: 'The speaker clearly says six o’clock on Sundays.',
  },
  {
    id: 'lt-en-a1-8', lang: 'en-CA', level: 'A1', skill: 'reading',
    passage: 'Sam loves cooking pasta on Fridays, but tonight he is tired, so he is ordering sushi with his sister.',
    prompt: 'What is Sam eating tonight?',
    options: ['Pasta', 'Sushi', 'Pizza', 'Soup'],
    answerIndex: 1, explanation: 'He is tired tonight, so he is ordering sushi.',
  },
  {
    id: 'lt-en-a1-9', lang: 'en-CA', level: 'A1', skill: 'grammar',
    prompt: 'Choose the right question: "___ you like rainy weather?"',
    options: ['Are', 'Do', 'Does', 'Have'],
    answerIndex: 1, explanation: 'Present simple questions with "you" use "Do".',
  },
  {
    id: 'lt-en-a1-10', lang: 'en-CA', level: 'A1', skill: 'vocab',
    prompt: 'It is -10°C outside! Don’t forget your warm winter ___.',
    options: ['coat', 'spoon', 'plate', 'desk'],
    answerIndex: 0, explanation: 'You wear a warm coat in freezing weather.',
  },

  // --- EN-CA A2 (10) ---
  {
    id: 'lt-en-a2-1', lang: 'en-CA', level: 'A2', skill: 'grammar',
    prompt: 'Complete: "Yesterday we ___ to the lake and took dozens of photos."',
    options: ['go', 'went', 'have went', 'were go'],
    answerIndex: 1, explanation: 'Completed past time ("Yesterday") uses simple past "went".',
  },
  {
    id: 'lt-en-a2-2', lang: 'en-CA', level: 'A2', skill: 'vocab',
    prompt: 'My friend said she is feeling "under the weather" today. How does she feel?',
    options: ['Excited about the sun', 'Slightly sick or unwell', 'Lost in the city', 'Very hungry'],
    answerIndex: 1, explanation: '"Under the weather" means mildly ill or not feeling well.',
  },
  {
    id: 'lt-en-a2-3', lang: 'en-CA', level: 'A2', skill: 'listening',
    audioText: 'I was going to bike to work this morning, but it started pouring rain, so I took the subway instead.',
    prompt: 'How did the speaker get to work?',
    options: ['By bicycle', 'By subway', 'On foot', 'By taxi'],
    answerIndex: 1, explanation: 'Rain changed their plan, so they took the subway instead.',
  },
  {
    id: 'lt-en-a2-4', lang: 'en-CA', level: 'A2', skill: 'reading',
    passage: 'NOTICE: The community pool will be closed for cleaning on Tuesday morning. It will reopen at 1:00 p.m. All evening swim classes will run as usual.',
    prompt: 'What happens to Tuesday evening swim classes?',
    options: ['They are cancelled.', 'They move to Wednesday.', 'They happen normally.', 'They start at 1:00 p.m.'],
    answerIndex: 2, explanation: 'The pool reopens at 1:00 p.m. and evening classes run as usual.',
  },
  {
    id: 'lt-en-a2-5', lang: 'en-CA', level: 'A2', skill: 'grammar',
    prompt: 'Complete: "This winter is much ___ than last year."',
    options: ['cold', 'more cold', 'colder', 'coldest'],
    answerIndex: 2, explanation: 'Short adjectives form comparatives with -er ("colder").',
  },
  {
    id: 'lt-en-a2-6', lang: 'en-CA', level: 'A2', skill: 'vocab',
    prompt: 'Choose the best phrase: "I’m really looking forward to ___ my friend from Scotland."',
    options: ['meet', 'meeting', 'met', 'to meet'],
    answerIndex: 1, explanation: '"Look forward to" is followed by -ing ("meeting").',
  },
  {
    id: 'lt-en-a2-7', lang: 'en-CA', level: 'A2', skill: 'listening',
    audioText: 'To reach the bakery, walk two blocks north and hang a left at the traffic lights. You can’t miss the red awning.',
    prompt: 'What should you do at the traffic lights?',
    options: ['Turn left', 'Turn right', 'Go straight four blocks', 'Cross a bridge'],
    answerIndex: 0, explanation: '"Hang a left" is everyday Canadian/North American for "turn left".',
  },
  {
    id: 'lt-en-a2-8', lang: 'en-CA', level: 'A2', skill: 'reading',
    passage: 'Lucas started learning guitar six months ago. At first his fingers hurt every evening, yet now he can play four full songs without checking the chords.',
    prompt: 'Which statement is true about Lucas?',
    options: ['He quit because his fingers hurt.', 'He still needs chords for every song.', 'He improved a lot in six months.', 'He has played for six years.'],
    answerIndex: 2, explanation: 'He went from sore fingers to playing four songs from memory.',
  },
  {
    id: 'lt-en-a2-9', lang: 'en-CA', level: 'A2', skill: 'grammar',
    prompt: 'Complete: "While I ___ dinner, my phone rang twice."',
    options: ['cooked', 'was cooking', 'am cooking', 'have cooked'],
    answerIndex: 1, explanation: 'Ongoing past action interrupted by a short event uses Past Continuous ("was cooking").',
  },
  {
    id: 'lt-en-a2-10', lang: 'en-CA', level: 'A2', skill: 'vocab',
    prompt: 'Which sentence uses standard Canadian English spelling?',
    options: ['My favorite color is blue.', 'My favourite colour is blue.', 'My favourit colur is blue.', 'My favrite colour is blue.'],
    answerIndex: 1, explanation: 'Canadian English uses "-our" (favourite, colour).',
  },

  // --- EN-CA B1 (10) ---
  {
    id: 'lt-en-b1-1', lang: 'en-CA', level: 'B1', skill: 'grammar',
    prompt: 'Complete: "I ___ in Vancouver for three years, and I still love the mountain views."',
    options: ['lived', 'live', 'have lived', 'am living since'],
    answerIndex: 2, explanation: 'Action starting in the past and continuing now uses Present Perfect ("have lived").',
  },
  {
    id: 'lt-en-b1-2', lang: 'en-CA', level: 'B1', skill: 'vocab',
    prompt: '"We planned to chat for ten minutes, but we ___ talking until midnight."',
    options: ['put off', 'ended up', 'turned down', 'gave away'],
    answerIndex: 1, explanation: '"End up + -ing" expresses an unplanned outcome.',
  },
  {
    id: 'lt-en-b1-3', lang: 'en-CA', level: 'B1', skill: 'listening',
    audioText: 'Honestly, I was pretty nervous before my presentation, even though I had rehearsed it all week. Once the first slide went up, though, everything clicked.',
    prompt: 'How did the speaker feel once the presentation began?',
    options: ['More stressed than before', 'Relieved and smooth once they started', 'Angry about a broken slide', 'Unprepared because they didn’t practise'],
    answerIndex: 1, explanation: '"Everything clicked" means it fell smoothly into place.',
  },
  {
    id: 'lt-en-b1-4', lang: 'en-CA', level: 'B1', skill: 'reading',
    passage: 'Working remotely saves hours of commuting each week. However, without clear boundaries between work and rest, many people check messages late at night and end up more exhausted than in an office.',
    prompt: 'What is the author’s main point?',
    options: ['Remote work should be banned.', 'Commuting is better for energy.', 'Remote work saves time, but needs clear boundaries to avoid burnout.', 'Everyone prefers office meetings.'],
    answerIndex: 2, explanation: 'The passage balances the time-saving benefit with the risk of poor boundaries.',
  },
  {
    id: 'lt-en-b1-5', lang: 'en-CA', level: 'B1', skill: 'grammar',
    prompt: 'Choose the right meaning: "On our drive to Banff, we stopped ___ some coffee."',
    options: ['grabbing', 'to grab', 'grab', 'grabbed'],
    answerIndex: 1, explanation: '"Stop to do" means pause in order to do something; "stop doing" means quit.',
  },
  {
    id: 'lt-en-b1-6', lang: 'en-CA', level: 'B1', skill: 'vocab',
    prompt: 'What does "She comes across as really approachable" mean?',
    options: ['She walks quickly across rooms.', 'She gives the impression of being warm and easy to talk to.', 'She rarely meets new people.', 'She asks difficult questions.'],
    answerIndex: 1, explanation: '"Come across as" describes the impression someone makes.',
  },
  {
    id: 'lt-en-b1-7', lang: 'en-CA', level: 'B1', skill: 'listening',
    audioText: 'He can’t have left the house already—his winter boots and backpack are still sitting right by the front door!',
    prompt: 'What is the speaker concluding?',
    options: ['He definitely left early.', 'It is almost impossible that he has left.', 'He forgot to buy boots.', 'He is waiting outside.'],
    answerIndex: 1, explanation: '"Can’t have + V3" expresses strong negative deduction about the past.',
  },
  {
    id: 'lt-en-b1-8', lang: 'en-CA', level: 'B1', skill: 'reading',
    passage: 'Many learners wait until they feel "ready" to speak a new language. Research suggests the opposite: speaking early—even with small mistakes—is what actually builds readiness.',
    prompt: 'What does the text recommend?',
    options: ['Wait until your grammar is flawless.', 'Start speaking before you feel completely ready.', 'Only read textbooks for a year.', 'Avoid making mistakes at all costs.'],
    answerIndex: 1, explanation: 'Speaking early builds readiness rather than waiting for perfection.',
  },
  {
    id: 'lt-en-b1-9', lang: 'en-CA', level: 'B1', skill: 'grammar',
    prompt: 'Complete the 2nd conditional: "If I ___ closer to the ocean, I’d swim every morning."',
    options: ['live', 'lived', 'would live', 'will live'],
    answerIndex: 1, explanation: 'Unreal present hypotheticals use "If + past simple, would + base verb".',
  },
  {
    id: 'lt-en-b1-10', lang: 'en-CA', level: 'B1', skill: 'vocab',
    prompt: 'False friend check! How do you translate "atualmente" into natural English?',
    options: ['actually', 'currently', 'eventually', 'pretend'],
    answerIndex: 1, explanation: '"Actually" = na verdade; "atualmente" = "currently".',
  },

  // --- EN-CA B2 (10) ---
  {
    id: 'lt-en-b2-1', lang: 'en-CA', level: 'B2', skill: 'grammar',
    prompt: 'Complete the Mixed Conditional: "If we hadn’t started practising daily last year, we ___ speaking this confidently today."',
    options: ['wouldn’t be', 'wouldn’t have been', 'aren’t', 'won’t be'],
    answerIndex: 0, explanation: 'Past condition ("hadn’t started") with present result ("today") takes "wouldn’t be".',
  },
  {
    id: 'lt-en-b2-2', lang: 'en-CA', level: 'B2', skill: 'vocab',
    prompt: 'What does "cutting corners" mean in a workplace discussion?',
    options: ['Walking diagonally across a street', 'Sacrificing quality to save time or money', 'Redesigning a building', 'Working overtime for extra polish'],
    answerIndex: 1, explanation: '"Cut corners" means taking lazy shortcuts that hurt quality.',
  },
  {
    id: 'lt-en-b2-3', lang: 'en-CA', level: 'B2', skill: 'listening',
    audioText: 'To be fair, the new transit app is a bit of a double-edged sword: real-time arrival alerts are super handy, yet the battery drain on older phones is hard to put up with.',
    prompt: 'How does the speaker view the new transit app?',
    options: ['Completely useless', 'Flawless in every way', 'Useful in one aspect, frustrating in another', 'Only works on older phones'],
    answerIndex: 2, explanation: '"Double-edged sword" signals both a clear upside and a clear downside.',
  },
  {
    id: 'lt-en-b2-4', lang: 'en-CA', level: 'B2', skill: 'reading',
    passage: 'While short bursts of cramming can help you pass a quiz on Friday, retention drops sharply by Monday. By contrast, spacing reviews across weeks feels harder in the moment—yet that mild struggle is precisely what signals the brain to store information long-term.',
    prompt: 'Why does spaced review feel harder than cramming according to the text?',
    options: ['Because the material is badly written', 'Because retrieving memories after a gap requires productive effort that strengthens retention', 'Because students sleep less', 'Because quizzes are always on Fridays'],
    answerIndex: 1, explanation: 'The passage links the mild struggle of retrieval across gaps to long-term storage.',
  },
  {
    id: 'lt-en-b2-5', lang: 'en-CA', level: 'B2', skill: 'grammar',
    prompt: 'Fix the common slip: "Honestly, I’d rather ___ a real podcast than memorize isolated lists."',
    options: ['to listen to', 'listening to', 'listen to', 'listened to'],
    answerIndex: 2, explanation: '"Would rather" always takes the bare infinitive (without "to").',
  },
  {
    id: 'lt-en-b2-6', lang: 'en-CA', level: 'B2', skill: 'vocab',
    prompt: 'Pick the sharpest B2 connector: "The flight was delayed by three hours; ___, we still made it before the show started."',
    options: ['therefore', 'nevertheless', 'furthermore', 'consequently'],
    answerIndex: 1, explanation: '"Nevertheless" introduces a surprising contrast.',
  },
  {
    id: 'lt-en-b2-7', lang: 'en-CA', level: 'B2', skill: 'listening',
    audioText: 'I finally got my bike tuned up before the weekend ride—it’s believed to be the steepest trail in the valley, so I didn’t want the brakes failing halfway down.',
    prompt: 'Who tuned up the speaker’s bike?',
    options: ['The speaker did it themselves', 'A shop or mechanic did it for them', 'No one has tuned it yet', 'Their friend rode it first'],
    answerIndex: 1, explanation: 'Causative "got my bike tuned up" means arranging for someone else to do the service.',
  },
  {
    id: 'lt-en-b2-8', lang: 'en-CA', level: 'B2', skill: 'reading',
    passage: 'When negotiating a deadline, saying "That’s impossible" puts people on the defensive. Framing the constraint around trade-offs—"We can ship by Thursday if we trim feature B, or keep full scope for Monday"—turns friction into collaboration.',
    prompt: 'What strategy does the passage advocate?',
    options: ['Never say no to any deadline', 'Present clear options and trade-offs instead of a flat refusal', 'Silently drop features without telling anyone', 'Delay every project until Monday'],
    answerIndex: 1, explanation: 'Framing around clear trade-offs turns conflict into joint decision-making.',
  },
  {
    id: 'lt-en-b2-9', lang: 'en-CA', level: 'B2', skill: 'grammar',
    prompt: 'Complete: "I wish I ___ more attention to pronunciation when I first started."',
    options: ['paid', 'had paid', 'would pay', 'have paid'],
    answerIndex: 1, explanation: 'Regrets about the past use "wish + Past Perfect" ("had paid").',
  },
  {
    id: 'lt-en-b2-10', lang: 'en-CA', level: 'B2', skill: 'vocab',
    prompt: 'Which three-word phrasal verb means "to review and refresh an old skill"?',
    options: ['put up with', 'brush up on', 'run out of', 'get away with'],
    answerIndex: 1, explanation: '"Brush up on" means refresh knowledge or a skill.',
  },

  // --- EN-CA C1 (10) ---
  {
    id: 'lt-en-c1-1', lang: 'en-CA', level: 'C1', skill: 'grammar',
    prompt: 'Select the grammatically flawless C1 negative inversion:',
    options: [
      'Rarely I have encountered such thoughtful feedback.',
      'Rarely have I encountered such thoughtful feedback.',
      'Rarely did I encountered such thoughtful feedback.',
      'Have I rarely encountered such thoughtful feedback.',
    ],
    answerIndex: 1, explanation: 'Fronting negative adverbs ("Rarely", "Not only", "Seldom") triggers auxiliary-subject inversion.',
  },
  {
    id: 'lt-en-c1-2', lang: 'en-CA', level: 'C1', skill: 'vocab',
    prompt: 'If a colleague tells you to "take that rumour with a grain of salt", what are they advising?',
    options: ['Treat it as completely verified fact', 'View it with healthy skepticism rather than accepting it literally', 'Share it urgently with leadership', 'Ignore all workplace communication'],
    answerIndex: 1, explanation: '"With a grain of salt" = cautiously / skeptically.',
  },
  {
    id: 'lt-en-c1-3', lang: 'en-CA', level: 'C1', skill: 'listening',
    audioText: 'Had we anticipated how swiftly public sentiment would pivot, we would have framed the proposal around long-term affordability rather than technical novelty.',
    prompt: 'What is the speaker reflecting on?',
    options: ['A future launch scheduled next month', 'A missed opportunity to message the proposal differently based on public reaction', 'Why technical novelty won public support', 'Why affordability was irrelevant'],
    answerIndex: 1, explanation: '"Had we anticipated..." is an inverted 3rd conditional expressing retrospective analysis.',
  },
  {
    id: 'lt-en-c1-4', lang: 'en-CA', level: 'C1', skill: 'reading',
    passage: 'Fluency at C1 is less about deploying ornate vocabulary than about calibration: knowing when a crisp understatement lands harder than hyperbole, and sensing what remains unsaid beneath polite agreement.',
    prompt: 'According to the author, what primarily defines C1 fluency?',
    options: ['Using the longest and rarest words in every sentence', 'Nuanced calibration of tone, restraint, and implied meaning', 'Speaking twice as fast as native speakers', 'Avoiding polite phrasing completely'],
    answerIndex: 1, explanation: 'The text contrasts ornate vocabulary with pragmatic calibration and subtext.',
  },
  {
    id: 'lt-en-c1-5', lang: 'en-CA', level: 'C1', skill: 'grammar',
    prompt: 'Choose the natural C1 cleft sentence emphasizing the hidden reason:',
    options: [
      'What really tipped the scales was how effortlessly she handled the follow-up questions.',
      'What really tipped the scales it was how effortlessly she handled the follow-up questions.',
      'That really tipped the scales was how effortlessly she handled the follow-up questions.',
      'What did really tip the scales was she handled effortlessly.',
    ],
    answerIndex: 0, explanation: 'Wh-clefts ("What really X was Y") never insert a redundant "it".',
  },
  {
    id: 'lt-en-c1-6', lang: 'en-CA', level: 'C1', skill: 'vocab',
    prompt: 'Choose the most precise C1 word: "The policy was well-intentioned, yet it ___ widened the gap it aimed to close."',
    options: ['inadvertently', 'enthusiastically', 'promptly', 'affectionately'],
    answerIndex: 0, explanation: '"Inadvertently" = unintentionally / without meaning to.',
  },
  {
    id: 'lt-en-c1-7', lang: 'en-CA', level: 'C1', skill: 'listening',
    audioText: 'Not only did the bilingual group switch rules faster, but they also filtered out distracting background cues with noticeably less cognitive strain.',
    prompt: 'What TWO advantages did the bilingual group show?',
    options: ['Faster reading and louder voices', 'Faster rule-switching and lower effort ignoring distractions', 'Better memory for numbers and fewer pauses', 'Higher test anxiety and slower reaction time'],
    answerIndex: 1, explanation: 'The sentence pairs faster rule-switching with filtering distractions with less strain.',
  },
  {
    id: 'lt-en-c1-8', lang: 'en-CA', level: 'C1', skill: 'reading',
    passage: 'Critics initially dismissed the minimalist redesign as bare; yet within two quarters, support tickets fell by a third, quietly vindicating the product team’s bet on restraint.',
    prompt: 'What does "quietly vindicating" imply here?',
    options: ['Proving the team’s unpopular decision right through real results rather than argument', 'Blaming the critics publicly in the press', 'Reversing the redesign back to the old version', 'Hiding the drop in support tickets'],
    answerIndex: 0, explanation: '"Vindicate" means prove right after earlier doubt or criticism.',
  },
  {
    id: 'lt-en-c1-9', lang: 'en-CA', level: 'C1', skill: 'grammar',
    prompt: 'Complete with a participle clause: "___ through three drafts already, the essay finally flowed effortlessly."',
    options: ['Having been revised', 'Revising', 'Having revised', 'Been revised'],
    answerIndex: 0, explanation: 'The essay was revised (passive perfect participle: "Having been revised").',
  },
  {
    id: 'lt-en-c1-10', lang: 'en-CA', level: 'C1', skill: 'vocab',
    prompt: 'Which expression diplomatically signals disagreement in a C1 meeting?',
    options: ['You’re totally wrong about that.', 'I see where you’re coming from; that said, I have a slight reservation about the timeline.', 'No way, forget it.', 'Whatever you want, I don’t care.'],
    answerIndex: 1, explanation: 'Softened hedging ("I see where you’re coming from; that said...") is hallmark C1 diplomacy.',
  },

  // =========================================================
  // BRAZILIAN PORTUGUESE (pt-BR) — 50 REAL QUESTIONS (10 PER BAND)
  // =========================================================

  // --- PT-BR A1 (10) ---
  {
    id: 'lt-pt-a1-1', lang: 'pt-BR', level: 'A1', skill: 'grammar',
    prompt: 'How do Brazilians naturally say "We are going to study"?',
    options: ['A gente vamos estudar.', 'A gente vai estudar.', 'A gente vão estudar.', 'Nós vai estudar.'],
    answerIndex: 1, explanation: '"A gente" always uses 3rd-person singular ("vai").',
  },
  {
    id: 'lt-pt-a1-2', lang: 'pt-BR', level: 'A1', skill: 'vocab',
    prompt: 'Someone says "Muito obrigado!" What is the warmest everyday Brazilian reply?',
    options: ['Imagina!', 'Com licença!', 'Quanto custa?', 'Desculpa!'],
    answerIndex: 0, explanation: '"Imagina!" is Brazil’s natural "Don’t mention it!".',
  },
  {
    id: 'lt-pt-a1-3', lang: 'pt-BR', level: 'A1', skill: 'listening',
    audioText: 'Oi! Eu queria um café com leite e dois pães de queijo, por favor.',
    prompt: 'What is the customer ordering?',
    options: ['Orange juice and cake', 'Coffee with milk and two cheese breads', 'Black tea and water', 'Lunch for three people'],
    answerIndex: 1, explanation: '"Café com leite" + "dois pães de queijo".',
  },
  {
    id: 'lt-pt-a1-4', lang: 'pt-BR', level: 'A1', skill: 'reading',
    passage: 'Oi Ana! A padaria abre às sete horas da manhã. Vamos tomar café lá às oito?',
    prompt: 'What time does the writer suggest meeting?',
    options: ['7:00', '8:00', '9:00', '10:00'],
    answerIndex: 1, explanation: 'The bakery opens at 7, and they suggest meeting at 8 ("às oito").',
  },
  {
    id: 'lt-pt-a1-5', lang: 'pt-BR', level: 'A1', skill: 'grammar',
    prompt: 'Complete: "Onde ___ a estação de metrô mais próxima?"',
    options: ['fica', 'faz', 'tem', 'anda'],
    answerIndex: 0, explanation: 'Permanent locations use "ficar" ("Onde fica...?").',
  },
  {
    id: 'lt-pt-a1-6', lang: 'pt-BR', level: 'A1', skill: 'vocab',
    prompt: 'How do you say "I am hungry" in Portuguese?',
    options: ['Eu sou fome.', 'Eu estou com fome.', 'Eu faço fome.', 'Eu tenho quente.'],
    answerIndex: 1, explanation: 'In Brazil say "estou com fome" (literally "with hunger").',
  },
  {
    id: 'lt-pt-a1-7', lang: 'pt-BR', level: 'A1', skill: 'listening',
    audioText: 'Pode falar um pouquinho mais devagar, por favor? Ainda estou aprendendo português.',
    prompt: 'What is the speaker asking for?',
    options: ['For the bill', 'For someone to speak a little more slowly', 'For directions to the beach', 'For a taxi'],
    answerIndex: 1, explanation: '"Mais devagar" means more slowly.',
  },
  {
    id: 'lt-pt-a1-8', lang: 'pt-BR', level: 'A1', skill: 'reading',
    passage: 'Meu amigo mora na Escócia, mas ele gosta muito de música brasileira e café forte.',
    prompt: 'Where does the friend live?',
    options: ['In Brazil', 'In Scotland', 'In Canada', 'In Portugal'],
    answerIndex: 1, explanation: '"Mora na Escócia" = lives in Scotland.',
  },
  {
    id: 'lt-pt-a1-9', lang: 'pt-BR', level: 'A1', skill: 'grammar',
    prompt: 'Choose the right preposition: "Eu gosto muito ___ chocolate."',
    options: ['em', 'para', 'de', 'por'],
    answerIndex: 2, explanation: '"Gostar" is always followed by "de".',
  },
  {
    id: 'lt-pt-a1-10', lang: 'pt-BR', level: 'A1', skill: 'vocab',
    prompt: 'Your friend texts "Bora almoçar?" What does "Bora" mean?',
    options: ['Never mind', 'Let’s go / Let’s do it!', 'Good night', 'See you next year'],
    answerIndex: 1, explanation: '"Bora" (from "vamos embora") means "Let’s go!".',
  },

  // --- PT-BR A2 (10) ---
  {
    id: 'lt-pt-a2-1', lang: 'pt-BR', level: 'A2', skill: 'grammar',
    prompt: 'Complete: "Ontem eu ___ ao parque e ___ vários amigos."',
    options: ['fui / vi', 'vou / vejo', 'ia / ver', 'foi / viu'],
    answerIndex: 0, explanation: 'Completed past with "eu": fui (ir) + vi (ver).',
  },
  {
    id: 'lt-pt-a2-2', lang: 'pt-BR', level: 'A2', skill: 'vocab',
    prompt: 'What does "Estou com muita saudade da minha família" express?',
    options: ['I am angry with my family.', 'I really miss my family.', 'I live with my family.', 'I just called my family.'],
    answerIndex: 1, explanation: '"Estar com saudade de" = to miss someone/something warmly.',
  },
  {
    id: 'lt-pt-a2-3', lang: 'pt-BR', level: 'A2', skill: 'listening',
    audioText: 'Enquanto eu caminhava na praia, começou a garoar, então entrei numa livraria bem aconchegante.',
    prompt: 'Why did the speaker go into a bookstore?',
    options: ['To buy a map', 'Because it started drizzling', 'To meet their boss', 'Because the beach was closed'],
    answerIndex: 1, explanation: '"Começou a garoar" = it started to drizzle.',
  },
  {
    id: 'lt-pt-a2-4', lang: 'pt-BR', level: 'A2', skill: 'reading',
    passage: 'Aviso: O museu não abre às segundas-feiras. De terça a domingo, a entrada é gratuita depois das 17h.',
    prompt: 'When is museum entry free?',
    options: ['Monday mornings', 'Every day before 5 p.m.', 'Tuesday through Sunday after 5 p.m.', 'Only on Sundays'],
    answerIndex: 2, explanation: '"De terça a domingo... gratuita depois das 17h."',
  },
  {
    id: 'lt-pt-a2-5', lang: 'pt-BR', level: 'A2', skill: 'grammar',
    prompt: 'Choose the right verb: "Hoje o café ___ ótimo, mas normalmente este café ___ muito fraco."',
    options: ['está / é', 'é / está', 'fica / está', 'sou / estou'],
    answerIndex: 0, explanation: 'Temporary state today = "está"; general characteristic = "é".',
  },
  {
    id: 'lt-pt-a2-6', lang: 'pt-BR', level: 'A2', skill: 'vocab',
    prompt: 'False friend alert! A shop door in São Paulo says "PUXE". What should you do?',
    options: ['Push the door', 'Pull the door', 'Knock first', 'Wait outside'],
    answerIndex: 1, explanation: '"Puxar" = pull! "Empurrar" = push.',
  },
  {
    id: 'lt-pt-a2-7', lang: 'pt-BR', level: 'A2', skill: 'listening',
    audioText: 'Que pena que você pegou um resfriado! Melhoras e se cuida bastante, tá?',
    prompt: 'What is the speaker wishing their friend?',
    options: ['Happy birthday', 'Get well soon and take care', 'Have a safe flight', 'Good luck on the test'],
    answerIndex: 1, explanation: '"Melhoras e se cuida" = Get well soon and take care.',
  },
  {
    id: 'lt-pt-a2-8', lang: 'pt-BR', level: 'A2', skill: 'reading',
    passage: 'Pedro costumava acordar tarde nos domingos, mas desde que adotou um cachorro, ele passeia no parque às sete da manhã.',
    prompt: 'Why does Pedro wake up early on Sundays now?',
    options: ['He got a new job.', 'He adopted a dog.', 'He started running marathons.', 'His neighbour wakes him up.'],
    answerIndex: 1, explanation: '"Desde que adotou um cachorro" = ever since he adopted a dog.',
  },
  {
    id: 'lt-pt-a2-9', lang: 'pt-BR', level: 'A2', skill: 'grammar',
    prompt: 'Pick Por vs Para: "Comprei um presente ___ você e agradeci ___ tudo."',
    options: ['por / para', 'para / por', 'para / para', 'por / por'],
    answerIndex: 1, explanation: 'Recipient = "para você"; gratitude/reason = "por tudo".',
  },
  {
    id: 'lt-pt-a2-10', lang: 'pt-BR', level: 'A2', skill: 'vocab',
    prompt: 'Your Brazilian friend says "Fechou!" after you suggest meeting at 7. What do they mean?',
    options: ['The restaurant is closed.', 'Deal! / Sounds like a plan!', 'I can’t make it.', 'Let’s cancel.'],
    answerIndex: 1, explanation: '"Fechou!" = Deal / Locked in!',
  },

  // --- PT-BR B1 (10) ---
  {
    id: 'lt-pt-b1-1', lang: 'pt-BR', level: 'B1', skill: 'grammar',
    prompt: 'Futuro do Subjuntivo: "Quando você ___ ao Brasil, vamos tomar açaí!"',
    options: ['vem', 'vier', 'veio', 'viria'],
    answerIndex: 1, explanation: '"Quando" referring to a future event takes Futuro do Subjuntivo ("vier").',
  },
  {
    id: 'lt-pt-b1-2', lang: 'pt-BR', level: 'B1', skill: 'vocab',
    prompt: 'What does the everyday Brazilian phrase "dar um jeito" mean?',
    options: ['To give up quickly', 'To figure out a way / sort things out', 'To make a mistake', 'To ask permission'],
    answerIndex: 1, explanation: '"A gente dá um jeito" = We’ll find a way / sort it out.',
  },
  {
    id: 'lt-pt-b1-3', lang: 'pt-BR', level: 'B1', skill: 'listening',
    audioText: 'No começo achei o sotaque bem rápido, mas depois de duas semanas ouvindo podcasts todo dia, finalmente caiu a ficha!',
    prompt: 'What does "caiu a ficha" mean here?',
    options: ['They dropped their phone', 'It suddenly clicked / made sense', 'They stopped listening to podcasts', 'The internet disconnected'],
    answerIndex: 1, explanation: '"Cair a ficha" means sudden realization / clicking into place.',
  },
  {
    id: 'lt-pt-b1-4', lang: 'pt-BR', level: 'B1', skill: 'reading',
    passage: 'Aprender um idioma sozinho exige muita disciplina. Por outro lado, estudar com um amigo mantém a motivação alta nos dias em que bate preguiça.',
    prompt: 'What benefit of studying with a friend is mentioned?',
    options: ['It replaces all vocabulary review.', 'It keeps motivation up on lazy days.', 'It takes zero effort.', 'You never need to listen to audio.'],
    answerIndex: 1, explanation: '"Mantém a motivação alta nos dias em que bate preguiça."',
  },
  {
    id: 'lt-pt-b1-5', lang: 'pt-BR', level: 'B1', skill: 'grammar',
    prompt: 'Complete: "Se eu ___ tempo hoje à noite, vou ler mais um capítulo."',
    options: ['tenho', 'tiver', 'tinha', 'teria'],
    answerIndex: 1, explanation: '"Se" + real future possibility uses Futuro do Subjuntivo ("tiver").',
  },
  {
    id: 'lt-pt-b1-6', lang: 'pt-BR', level: 'B1', skill: 'vocab',
    prompt: 'What is a "perrengue" in Brazilian Portuguese?',
    options: ['A stressful or funny mini-disaster / rough patch', 'A seaside holiday', 'A traditional soup', 'A music festival'],
    answerIndex: 0, explanation: '"Perrengue" = tough spot or chaotic mishap (often funny later!).',
  },
  {
    id: 'lt-pt-b1-7', lang: 'pt-BR', level: 'B1', skill: 'listening',
    audioText: 'Você consegue quebrar meu galho e revisar esse e-mail em português antes de eu mandar para o cliente?',
    prompt: 'What is the speaker asking?',
    options: ['To cancel the client meeting', 'For a quick favour reviewing an email', 'To fix a tree branch', 'To write a new contract from scratch'],
    answerIndex: 1, explanation: '"Quebrar o galho" = do someone a solid / help out.',
  },
  {
    id: 'lt-pt-b1-8', lang: 'pt-BR', level: 'B1', skill: 'reading',
    passage: 'Apesar do fuso horário de três horas entre o Brasil e a Escócia, os dois amigos combinaram vinte minutos de conversa todo domingo de manhã.',
    prompt: 'How did the two friends handle the time difference?',
    options: ['They stopped talking on weekends.', 'They scheduled a regular 20-minute Sunday chat.', 'One moved to another country.', 'They only exchange emails once a month.'],
    answerIndex: 1, explanation: 'Despite the 3-hour difference, they set a regular Sunday chat.',
  },
  {
    id: 'lt-pt-b1-9', lang: 'pt-BR', level: 'B1', skill: 'grammar',
    prompt: 'Which connector means "On the other hand"?',
    options: ['Por outro lado', 'De repente', 'Na hora', 'Sem querer'],
    answerIndex: 0, explanation: '"Por outro lado" cleanly balances two viewpoints.',
  },
  {
    id: 'lt-pt-b1-10', lang: 'pt-BR', level: 'B1', skill: 'vocab',
    prompt: 'Your friend says "Fica tranquilo, você vai tirar isso de letra!" What do they mean?',
    options: ['You’ll have to write a letter.', 'Don’t worry, you’re going to ace it effortlessly!', 'You should postpone the exam.', 'It is nearly impossible.'],
    answerIndex: 1, explanation: '"Tirar de letra" = nail something smoothly.',
  },

  // --- PT-BR B2 (10) ---
  {
    id: 'lt-pt-b2-1', lang: 'pt-BR', level: 'B2', skill: 'grammar',
    prompt: 'Complete with Presente do Subjuntivo: "Embora o trajeto ___ longo, a vista compensa muito."',
    options: ['é', 'seja', 'foi', 'será'],
    answerIndex: 1, explanation: '"Embora" (although) always triggers the subjunctive ("seja").',
  },
  {
    id: 'lt-pt-b2-2', lang: 'pt-BR', level: 'B2', skill: 'vocab',
    prompt: 'Choose the right sentence using "Tomara que":',
    options: ['Tomara que faz sol amanhã.', 'Tomara que faça sol amanhã.', 'Tomara que fez sol amanhã.', 'Tomara que fará sol amanhã.'],
    answerIndex: 1, explanation: '"Tomara que" (hopefully) always takes the Present Subjunctive ("faça").',
  },
  {
    id: 'lt-pt-b2-3', lang: 'pt-BR', level: 'B2', skill: 'listening',
    audioText: 'Se eu pudesse escolher qualquer lugar para passar o outono, eu certamente alugaria uma casinha na serra só para ler e cozinhar sem pressa.',
    prompt: 'What is the speaker describing?',
    options: ['What they did last autumn', 'A hypothetical dream autumn getaway in the mountains', 'A business trip next week', 'Why they dislike reading'],
    answerIndex: 1, explanation: '"Se eu pudesse... eu alugaria" = unreal hypothetical (Imperfect Subjunctive + Conditional).',
  },
  {
    id: 'lt-pt-b2-4', lang: 'pt-BR', level: 'B2', skill: 'reading',
    passage: 'A constância silenciosa costuma vencer grandes promessas de Ano Novo. Quem estuda meia hora por dia constrói, quase sem perceber, uma fluência muito mais sólida do que quem faz maratonas raras.',
    prompt: 'What is the central idea of the passage?',
    options: ['New Year’s resolutions always work.', 'Quiet daily consistency beats occasional study marathons.', 'Studying 30 minutes a day is too little.', 'Marathons are the fastest way to fluency.'],
    answerIndex: 1, explanation: 'Steady daily practice builds stronger fluency than rare bursts.',
  },
  {
    id: 'lt-pt-b2-5', lang: 'pt-BR', level: 'B2', skill: 'grammar',
    prompt: 'Personal Infinitive: "Apesar de ___ em países diferentes, praticamos juntos quase todo dia."',
    options: ['moramos', 'morarmos', 'moraríamos', 'morrermos'],
    answerIndex: 1, explanation: 'After "apesar de", conjugated Personal Infinitive for "nós" is "morarmos".',
  },
  {
    id: 'lt-pt-b2-6', lang: 'pt-BR', level: 'B2', skill: 'vocab',
    prompt: 'Complete smoothly: "Quero que você ___ uma viagem incrível!"',
    options: ['tem', 'tenha', 'tinha', 'terá'],
    answerIndex: 1, explanation: 'Wishes with "querer que" require Present Subjunctive ("tenha").',
  },
  {
    id: 'lt-pt-b2-7', lang: 'pt-BR', level: 'B2', skill: 'listening',
    audioText: 'Não importa o quanto pareça difícil no começo—desde que a gente não perca o ritmo, o resultado aparece no longo prazo.',
    prompt: 'What condition does the speaker mention for results to appear?',
    options: ['As long as we keep our rhythm/consistency', 'Only if we study four hours a day', 'Only if it feels easy from day one', 'Only after moving abroad'],
    answerIndex: 0, explanation: '"Desde que a gente não perca o ritmo" = as long as we don’t lose our momentum.',
  },
  {
    id: 'lt-pt-b2-8', lang: 'pt-BR', level: 'B2', skill: 'reading',
    passage: 'No Brasil, o "vamos marcar" nem sempre significa um convite com data fixa; muitas vezes é apenas um gesto carinhoso de despedida. Quando há data e hora, aí sim o convite é para valer!',
    prompt: 'What cultural nuance does the text explain?',
    options: ['Brazilians hate meeting friends.', '"Vamos marcar" is often a warm goodbye unless a specific day/time is set.', 'Invitations never include a time.', 'It is rude to say goodbye in Brazil.'],
    answerIndex: 1, explanation: 'It contrasts polite warmth ("vamos marcar") with a concrete scheduled plan.',
  },
  {
    id: 'lt-pt-b2-9', lang: 'pt-BR', level: 'B2', skill: 'grammar',
    prompt: 'Where is the crase (`à`) required?',
    options: ['Vou a pé para casa.', 'Chegamos à reunião às oito horas.', 'Comecei à estudar ontem.', 'Falei à ele sobre o livro.'],
    answerIndex: 1, explanation: 'Crase merges "a + a" before feminine nouns ("à reunião") and exact clock hours ("às oito").',
  },
  {
    id: 'lt-pt-b2-10', lang: 'pt-BR', level: 'B2', skill: 'vocab',
    prompt: 'What does "valer muito a pena" mean?',
    options: ['To cost too much', 'To be really worthwhile', 'To feel sorry for someone', 'To run out of time'],
    answerIndex: 1, explanation: '"Vale a pena" = it is worth it / worthwhile.',
  },

  // --- PT-BR C1 (10) ---
  {
    id: 'lt-pt-c1-1', lang: 'pt-BR', level: 'C1', skill: 'grammar',
    prompt: 'Select the precise C1 concessive phrasing:',
    options: [
      'Por mais que se esforce, ninguém domina um idioma sem exposição real.',
      'Por mais que se esforça, ninguém domina um idioma sem exposição real.',
      'Por mais que esforçou, ninguém domina um idioma.',
      'Por mais que esforçar-se, ninguém domina.',
    ],
    answerIndex: 0, explanation: '"Por mais que" (no matter how much) requires the subjunctive ("se esforce").',
  },
  {
    id: 'lt-pt-c1-2', lang: 'pt-BR', level: 'C1', skill: 'vocab',
    prompt: 'What does "ler nas entrelinhas" mean at C1?',
    options: ['Skip every second line while skimming', 'Read between the lines and catch subtext or irony', 'Take every sentence literally', 'Read out loud very slowly'],
    answerIndex: 1, explanation: '"Ler nas entrelinhas" = perceive implied meaning & subtext.',
  },
  {
    id: 'lt-pt-c1-3', lang: 'pt-BR', level: 'C1', skill: 'listening',
    audioText: 'Tivéssemos previsto o impacto cultural daquela crônica, teríamos ampliado a tiragem desde a primeira semana.',
    prompt: 'What does the speaker express?',
    options: ['A future plan to print fewer copies', 'A retrospective conditional: if they had foreseen the cultural impact, they would have printed more', 'Why the chronicle was unsuccessful', 'That the first week had no readers'],
    answerIndex: 1, explanation: 'Inverted past subjunctive ("Tivéssemos previsto...") is refined C1 Portuguese.',
  },
  {
    id: 'lt-pt-c1-4', lang: 'pt-BR', level: 'C1', skill: 'reading',
    passage: 'A ironia machadiana raramente levanta a voz: ela sorri de canto de boca, entrega ao leitor duas versões plausíveis e o deixa desconfiado até da própria certeza.',
    prompt: 'How does the passage characterize Machado de Assis’s irony?',
    options: ['Loud and aggressively explicit', 'Subtle and understated, inviting the reader to doubt even their own certainty', 'Simple children’s humour', 'Strictly factual journalism'],
    answerIndex: 1, explanation: 'The passage highlights subtle restraint and deliberate ambiguity.',
  },
  {
    id: 'lt-pt-c1-5', lang: 'pt-BR', level: 'C1', skill: 'grammar',
    prompt: 'Complete the formal Celpe-Bras C1 sentence: "Caso ___ alguma divergência nos dados, favor comunicar a equipe."',
    options: ['haja', 'há', 'houve', 'haverá'],
    answerIndex: 0, explanation: '"Caso" always takes Present Subjunctive ("haja").',
  },
  {
    id: 'lt-pt-c1-6', lang: 'pt-BR', level: 'C1', skill: 'vocab',
    prompt: 'What does "levar ao pé da letra" mean?',
    options: ['To take something 100% literally', 'To memorize a poem', 'To sign at the bottom of a page', 'To read footnotes carefully'],
    answerIndex: 0, explanation: '"Levar ao pé da letra" = take completely literally.',
  },
  {
    id: 'lt-pt-c1-7', lang: 'pt-BR', level: 'C1', skill: 'listening',
    audioText: 'Não se trata de decorar regras abstratas, mas sim de calibrar o registro conforme o interlocutor e a intenção comunicativa.',
    prompt: 'What is the core recommendation?',
    options: ['Memorize every grammar table first', 'Adapt your register to the listener and communicative purpose', 'Always use formal written Portuguese', 'Avoid speaking with different people'],
    answerIndex: 1, explanation: 'C1 competence centres on register awareness and pragmatic intent.',
  },
  {
    id: 'lt-pt-c1-8', lang: 'pt-BR', level: 'C1', skill: 'reading',
    passage: 'Ainda que a proposta pareça sedutora à primeira vista, seus efeitos colaterais a médio prazo merecem ser ponderados com cautela antes de qualquer adesão apressada.',
    prompt: 'What is the author’s tone toward the proposal?',
    options: ['Unconditionally enthusiastic', 'Measured and cautious, advising careful evaluation of medium-term side effects', 'Mocking and dismissive', 'Completely indifferent'],
    answerIndex: 1, explanation: '"Ainda que... merecem ser ponderados com cautela" reflects balanced C1 criticality.',
  },
  {
    id: 'lt-pt-c1-9', lang: 'pt-BR', level: 'C1', skill: 'grammar',
    prompt: 'Pick the sentence with accurate pronoun placement & standard register:',
    options: [
      'Não me disseram quando o relatório ficaria pronto.',
      'Não disseram-me quando o relatório ficaria pronto.',
      'Jamais esqueço-me daquela viagem.',
      'Que traga-nos boas notícias!',
    ],
    answerIndex: 0, explanation: 'Negative words ("Não", "Jamais") and "Que" attract the pronoun before the verb (próclise).',
  },
  {
    id: 'lt-pt-c1-10', lang: 'pt-BR', level: 'C1', skill: 'vocab',
    prompt: 'In Machado de Assis’s Dom Casmurro, what do Capitu’s famous "olhos de ressaca" evoke?',
    options: ['Sleepy eyes after a party', 'Magnetic "undertow eyes" pulling you in like ocean currents', 'Bright green mountain lakes', 'A sudden summer storm'],
    answerIndex: 1, explanation: '"Ressaca" here is the ocean undertow — one of Brazil’s most famous literary metaphors.',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a fresh 20-question multi-skill CEFR Placement Exam (4 per level A1..C1)
 * guaranteeing Listening (audio), Reading, Grammar, and Vocabulary in every band!
 */
export function buildPlacementExam(lang: LangCode): LevelTestQuestion[] {
  const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const picked: LevelTestQuestion[] = [];
  for (const lvl of levels) {
    const pool = LEVEL_TEST_BANK.filter((q) => q.lang === lang && q.level === lvl);
    const bySkill = (sk: SkillKey) => shuffle(pool.filter((q) => q.skill === sk));
    const chosen: LevelTestQuestion[] = [];
    for (const sk of ['listening', 'reading', 'grammar', 'vocab'] as SkillKey[]) {
      const q = bySkill(sk)[0];
      if (q) chosen.push(q);
    }
    const extras = shuffle(pool.filter((q) => !chosen.includes(q)));
    while (chosen.length < 4 && extras.length) chosen.push(extras.shift()!);
    picked.push(...chosen);
  }
  return picked;
}

/**
 * Builds a strict Ranked Skill Trial (5 questions, >= 80% to pass)
 * OR a strict Rank Promotion Exam (8 questions across all 4 skills at targetLevel, >= 80% / 7 of 8 to promote!).
 */
export function buildRankedTrial(
  lang: LangCode,
  skill: SkillKey | 'overall',
  targetLevel: CefrLevel,
  count = 5
): LevelTestQuestion[] {
  const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const idx = levels.indexOf(targetLevel);
  const nearLevels: CefrLevel[] = [
    targetLevel,
    ...(idx > 0 ? [levels[idx - 1]] : []),
    ...(idx < 4 ? [levels[idx + 1]] : []),
    ...levels,
  ];
  const seen = new Set<string>();
  const picked: LevelTestQuestion[] = [];

  if (skill === 'overall') {
    // Promotion exam: mix all 4 skills strictly centered on targetLevel!
    const exactPool = LEVEL_TEST_BANK.filter((q) => q.lang === lang && q.level === targetLevel);
    for (const sk of ['listening', 'reading', 'grammar', 'vocab'] as SkillKey[]) {
      const candidates = shuffle(exactPool.filter((q) => q.skill === sk));
      for (const q of candidates.slice(0, 2)) {
        if (picked.length < count && !seen.has(q.id)) {
          seen.add(q.id);
          picked.push(q);
        }
      }
    }
    const restExact = shuffle(exactPool.filter((q) => !seen.has(q.id)));
    while (picked.length < count && restExact.length) {
      const q = restExact.shift()!;
      seen.add(q.id);
      picked.push(q);
    }
    return shuffle(picked);
  }

  for (const lvl of nearLevels) {
    const candidates = shuffle(
      LEVEL_TEST_BANK.filter((q) => q.lang === lang && q.skill === skill && q.level === lvl)
    );
    for (const q of candidates) {
      if (picked.length >= count) break;
      if (!seen.has(q.id)) {
        seen.add(q.id);
        picked.push(q);
      }
    }
    if (picked.length >= count) break;
  }
  return picked;
}

export interface ExamEvaluation {
  verifiedLevel: CefrLevel;
  bandLabel: string;
  rating: number;
  score: number;
  total: number;
  tierScores: Record<CefrLevel, { correct: number; total: number }>;
  skillScores: Record<SkillKey, number>; // 0..100
  skillRatings: Record<SkillKey, number>; // 400..2400
}

/**
 * Computes true CEFR placement from performance across A1..C1 tiers + 4 skills.
 * Prevents lucky guessing on C1 from inflating an A2 learner: higher tiers require
 * solid mastery of lower tiers + consistent accuracy at the target tier!
 */
export function evaluatePlacementExam(
  questions: LevelTestQuestion[],
  answers: Record<string, number>
): ExamEvaluation {
  const tierScores: Record<CefrLevel, { correct: number; total: number }> = {
    A1: { correct: 0, total: 0 },
    A2: { correct: 0, total: 0 },
    B1: { correct: 0, total: 0 },
    B2: { correct: 0, total: 0 },
    C1: { correct: 0, total: 0 },
  };
  const skillAcc: Record<SkillKey, { correct: number; total: number; weighted: number; maxWeight: number }> = {
    listening: { correct: 0, total: 0, weighted: 0, maxWeight: 0 },
    speaking: { correct: 0, total: 0, weighted: 0, maxWeight: 0 },
    reading: { correct: 0, total: 0, weighted: 0, maxWeight: 0 },
    vocab: { correct: 0, total: 0, weighted: 0, maxWeight: 0 },
    grammar: { correct: 0, total: 0, weighted: 0, maxWeight: 0 },
  };
  const tierWeights: Record<CefrLevel, number> = { A1: 1, A2: 1.5, B1: 2.2, B2: 3, C1: 4 };

  let score = 0;
  let weightedEarned = 0;
  let weightedTotal = 0;

  for (const q of questions) {
    const w = tierWeights[q.level];
    const ok = answers[q.id] === q.answerIndex;
    tierScores[q.level].total += 1;
    skillAcc[q.skill].total += 1;
    skillAcc[q.skill].maxWeight += w;
    weightedTotal += w;
    if (ok) {
      score += 1;
      tierScores[q.level].correct += 1;
      skillAcc[q.skill].correct += 1;
      skillAcc[q.skill].weighted += w;
      weightedEarned += w;
    }
  }

  // Compute strict tier-gated verified CEFR level (requires >= 75% per consecutive band!)
  const ratio = (lvl: CefrLevel) =>
    tierScores[lvl].total > 0 ? tierScores[lvl].correct / tierScores[lvl].total : 0;

  let verifiedLevel: CefrLevel = 'A1';
  if (ratio('A1') >= 0.75 && ratio('A2') >= 0.75) verifiedLevel = 'A2';
  if (verifiedLevel === 'A2' && ratio('B1') >= 0.75) verifiedLevel = 'B1';
  if (verifiedLevel === 'B1' && ratio('B2') >= 0.75) verifiedLevel = 'B2';
  if (verifiedLevel === 'B2' && ratio('C1') >= 0.75) verifiedLevel = 'C1';

  // Calibrated Rating (450..2350) blending tier floor + overall weighted accuracy
  const baseByTier: Record<CefrLevel, number> = {
    A1: 520,
    A2: 920,
    B1: 1300,
    B2: 1680,
    C1: 2080,
  };
  const overallWeightedRatio = weightedTotal > 0 ? weightedEarned / weightedTotal : 0;
  const rawRating = Math.round(
    baseByTier[verifiedLevel] * 0.58 + (450 + overallWeightedRatio * 1900) * 0.42
  );
  // Keep rating consistent with verifiedLevel band
  const bandMin: Record<CefrLevel, number> = { A1: 450, A2: 820, B1: 1210, B2: 1610, C1: 2010 };
  const bandMax: Record<CefrLevel, number> = { A1: 790, A2: 1190, B1: 1590, B2: 1990, C1: 2380 };
  const rating = Math.max(bandMin[verifiedLevel], Math.min(bandMax[verifiedLevel], rawRating));

  const pctInBand =
    (rating - bandMin[verifiedLevel]) / Math.max(1, bandMax[verifiedLevel] - bandMin[verifiedLevel]);
  const bandLabel =
    verifiedLevel !== 'C1' && pctInBand >= 0.68 ? `${verifiedLevel}+` : verifiedLevel;

  const skillScores: Record<SkillKey, number> = {
    listening: skillAcc.listening.total ? Math.round((skillAcc.listening.correct / skillAcc.listening.total) * 100) : 50,
    speaking: skillAcc.speaking.total ? Math.round((skillAcc.speaking.correct / skillAcc.speaking.total) * 100) : Math.round(overallWeightedRatio * 100),
    reading: skillAcc.reading.total ? Math.round((skillAcc.reading.correct / skillAcc.reading.total) * 100) : 50,
    vocab: skillAcc.vocab.total ? Math.round((skillAcc.vocab.correct / skillAcc.vocab.total) * 100) : 50,
    grammar: skillAcc.grammar.total ? Math.round((skillAcc.grammar.correct / skillAcc.grammar.total) * 100) : 50,
  };

  const makeSkillRating = (k: SkillKey) => {
    const r = skillAcc[k].maxWeight > 0 ? skillAcc[k].weighted / skillAcc[k].maxWeight : overallWeightedRatio;
    return Math.max(420, Math.min(2380, Math.round(rating * 0.55 + (450 + r * 1850) * 0.45)));
  };

  const skillRatings: Record<SkillKey, number> = {
    listening: makeSkillRating('listening'),
    speaking: makeSkillRating('speaking'),
    reading: makeSkillRating('reading'),
    vocab: makeSkillRating('vocab'),
    grammar: makeSkillRating('grammar'),
  };

  return {
    verifiedLevel,
    bandLabel,
    rating,
    score,
    total: questions.length,
    tierScores,
    skillScores,
    skillRatings,
  };
}
