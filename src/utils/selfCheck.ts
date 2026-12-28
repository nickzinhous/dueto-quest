import { LangCode } from '../types';

/** A correction: what the learner wrote, how it should read, and why. */
export interface Fix { from: string; to: string; why: string }

/**
 * Mistakes that speakers of the other language make all the time and that a pattern can catch safely.
 * It is not a grammar checker: anything doubtful stays out, because a wrong correction teaches a mistake.
 */
type Rule = [RegExp, string, string];

const EN: Rule[] = [
  [/\b(I|he|she) (have|has|had) (\d+|twenty|thirty|forty|fifty)( years)( old)?\b(?! of|')/gi, '$1 AM $3 years old', 'Idade usa o verbo "be": I am 30 years old.'],
  [/(?<=^|[.!?,;] |\b(?:and|but|because|that|when|if|think|where) )((?:the |many |some |most |these |those )?(?:people|children|men|women)) (is|was|has)\b/gi, '$1 PL:$2', '"People", "children", "men" e "women" já são plural.'],
  [/\b(peoples)\b(?! of)/gi, 'people', '"People" já é o plural de "person".'],
  [/\b(informations|advices|furnitures|equipments|homeworks|feedbacks|luggages|knowledges|softwares)\b/gi, 'S:$1', 'Esta palavra não tem plural em inglês.'],
  [/\b(an) (information|advice|furniture|equipment|homework|luggage)\b/gi, 'some $2', 'Palavra que não se conta: use "some" ou "a piece of".'],
  [/\bdepend(s|ed)? (of)\b/gi, 'depend$1 on', 'Depend on, nunca "of".'],
  [/\b(explain|explained|explains) (me|him|us|them)\b/gi, '$1 to $2', 'Explain pede "to": explain it to me.'],
  [/\b(said|say|says) (me|him|her|us|them)\b/gi, 'TELL:$1 $2', 'Say não leva a pessoa direto: "tell me" ou "say to me".'],
  [/\b(listen|listened|listening) (music|the radio|podcasts?|songs?|him|her|them|me)\b/gi, '$1 to $2', 'Listen sempre pede "to".'],
  [/\b(discuss|discussed|discussing) about\b/gi, '$1', 'Discuss não leva "about".'],
  [/\b(enter|entered|entering) in (the|a|my)\b/gi, '$1 $2', 'Enter não leva "in".'],
  [/\b(married|marry) with\b/gi, '$1 to', 'Em inglês é "married to".'],
  [/\b(arrived?|arriving) (in|to) (home)\b/gi, '$1 $3', 'Arrive home, sem preposição.'],
  [/\b(arrived?|arriving) to\b/gi, '$1 at', 'Arrive at (um lugar) ou arrive in (cidade, país). Nunca "to".'],
  [/\b(go|went|going|goes) to (home)\b/gi, '$1 home', 'Go home, sem "to".'],
  [/\bin (the )?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, 'on $2', 'Dias da semana usam "on".'],
  [/\b(in|on) the night\b/gi, 'at night', 'De noite = at night.'],
  [/\bin the (last|next) (week|month|year|weekend)\b/gi, '$1 $2', '"Last week" e "next week" não levam "in the".'],
  [/\b(yesterday) (at|in the) night\b/gi, 'last night', 'Ontem à noite = last night.'],
  [/\bsince (\d+|two|three|four|five|six|seven|eight|nine|ten|many|a few) (years|months|weeks|days|hours)\b(?! ago)/gi, 'for $1 $2', 'For para duração, since para o momento em que começou.'],
  [/\bI (am|'m) (working|living|studying) (here )?for\b/gi, "I've been $2 $3for", 'O que começou no passado e continua: have been + -ing.'],
  [/\b(did not|didn't) (went|had|was|were|saw|did|made|came|got|took|said|knew|thought|found|bought|told|gave|liked|wanted|worked|needed|tried)\b/gi, '$1 BASE:$2', 'Depois de did ou didn\'t, o verbo volta para a forma simples.'],
  [/\bdid (you|he|she|they|we|I) (went|had|saw|did|made|came|got|took|said|knew|thought|found|bought|told|gave|liked|wanted)\b/gi, 'did $1 BASE:$2', 'Depois de did, o verbo volta para a forma simples.'],
  [/(?<=(?<!\b(said|says|told \w+|heard|that) )\b(last (weekend|week|night|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday|summer|winter)|yesterday|\w+ (days|weeks|months|years) ago),? (and )?)(I|he|she|we|they) (go|goes|eat|eats|buy|buys|see|sees|meet|meets|make|makes|take|takes|come|comes|get|gets|sleep|sleeps|drink|drinks|wake|wakes|feel|feels|work|works|travel|travels|watch|watches|play|plays|visit|visits|stay|stays|walk|walks|cook|cooks|talk|talks|spend|spends|leave|leaves|do|does|am|is|are|have|has|want|wants|need|needs|know|think)\b/gi, '$6 PAST:$7', 'Já aconteceu e acabou: o verbo vai para o passado.'],
  [/(?<!\b(did|didn't|to|could|couldn't|would|let|when|if|do|don't|that) )\b(I|we|they) (go|goes|eat|eats|buy|buys|see|sees|meet|meets|make|makes|take|takes|come|comes|get|gets|sleep|sleeps|drink|drinks|wake|wakes|feel|feels|work|works|travel|travels|watch|watches|play|plays|visit|visits|stay|stays|walk|walks|cook|cooks|talk|talks|spend|spends|leave|leaves)\b(?= (?:(?!that\b|which\b|who\b|because\b|and\b|but\b|since\b|than\b|from\b)[\w']+ ){0,5}(yesterday|last (weekend|week|night|month|year))\b)/gi, '$2 PAST:$3', 'Já aconteceu e acabou: o verbo vai para o passado.'],
  [/\b(we|they|you) was\b/gi, '$1 were', 'We, you e they usam "were" no passado.'],
  [/\b(we|they) (is|has)\b/gi, '$1 PLU:$2', 'We e they usam "are" e "have".'],
  [/\b(he|she|it) (don't|do not)\b/gi, "$1 doesn't", 'He, she e it usam doesn\'t.'],
  [/\b(he|she|it) (doesn't|does not) (\w+?)(has|goes|likes|wants|needs|works)\b/gi, '$1 $2 BASE:$4', 'Depois de doesn\'t, o verbo não leva "s".'],
  [/\b(can|could|should|must|might|will|would) to (\w+)\b/gi, '$1 $2', 'Depois de can, should, must e will, o verbo vem sem "to".'],
  [/\b(want|wanted|wants) that (you|he|she|they|we|I)\b/gi, '$1 OBJ:$2 to', 'Want + pessoa + to: I want you to come.'],
  [/\bfor (learn|get|make|buy|see|find|help|study|work|improve|have|do|go|know|understand|speak|practice|practise)\b(?! (it|and))/gi, 'to $1', 'Para dizer a finalidade, use "to" + verbo.'],
  [/\b(before|after|without|instead of) (to )?(go|do|make|eat|leave|have|see|buy|get|say|take)\b(?! (to|on)\b)/gi, '$1 ING:$3', 'Depois de preposição, o verbo vai para -ing.'],
  [/\b(look|looking|looked) forward to (see|hear|meet|work|visit|go|talk)\b/gi, '$1 forward to ING:$2', 'Look forward to + -ing.'],
  [/\b(enjoy|enjoyed|avoid|avoided|finish|finished|suggest|suggested) to (\w+)\b/gi, '$1 ING:$2', 'Este verbo pede -ing depois dele.'],
  [/\b(more) (easier|better|bigger|cheaper|faster|worse|older|younger|smaller|stronger|happier|colder|hotter|taller|longer|safer)\b/gi, '$2', 'A forma em -er já quer dizer "mais". Não some "more".'],
  [/\b(better|bigger|cheaper|faster|worse|older|younger|smaller|taller|more \w+) that (me|you|him|her|us|them|the|a|my|his|before|last)\b/gi, '$1 than $2', 'Em comparação é "than".'],
  [/\bthe (most) (big|cheap|fast|old|young|small|tall|cold|hot|long|strong|nice|safe)\b/gi, 'the SUP:$2', 'Adjetivo curto usa -est: the biggest.'],
  [/\bI (am|'m) agree\b/gi, 'I agree', 'Agree já é verbo: I agree.'],
  [/\bI (am not|'m not) agree\b/gi, "I don't agree", 'Agree já é verbo: I don\'t agree.'],
  [/\b(I|we|they|you) (have|had) (hungry|thirsty|cold|hot|afraid|sleepy|right|reason)\b(?=[.,!?;]| and\b| but\b| because\b| so\b| when\b|$)/gi, '$1 BE:$1 $3', 'Fome, sede, frio e medo usam "be": I am hungry.'],
  [/\b(make|made|making|makes) a (party|question|travel|test|sport)\b/gi, 'COL:$1:$2', 'A combinação em inglês é outra.'],
  [/\b(make|made|making) (exercise|exercises|sports?|homework|yoga|my homework)\b/gi, 'DO:$1 $2', 'Exercício, esporte e lição usam "do".'],
  [/\b(do|did|doing) (a )?(mistake|mistakes|money|friends|a decision|an effort|progress|noise)\b/gi, 'MAKE:$1 $2$3', 'Aqui se usa "make".'],
  [/\b(lost|lose|losing) (the|my) (bus|train|flight|plane|class)\b/gi, 'MISS:$1 $2 $3', 'Perder ônibus, voo ou aula é "miss".'],
  [/\b(assist|assisted) (a|the) (movie|film|game|show|series)\b/gi, 'WATCH:$1 $2 $3', 'Assist quer dizer ajudar. Assistir a um filme é "watch".'],
  [/\b(pretend|pretended) to (travel|buy|move|study|work|visit|go|change|learn)\b/gi, 'INT:$1 to $2', 'Pretend é fingir. Pretender é "intend" ou "plan".'],
  [/\b(actually)(?=,? (I live|I work|I am living|I'm living|I am working|I'm working|I am studying|I'm studying))/gi, 'currently', 'Actually é "na verdade". Atualmente é "currently".'],
  [/\b(I|we|they|he|she) (knew|know) (him|her|them|my wife|my husband) (in|at|on)\b/gi, '$1 met $3 $4', 'Conhecer alguém pela primeira vez é "meet".'],
  [/\bI (stay|stayed) (happy|sad|angry|nervous|sick|tired|surprised)\b/gi, 'I GET:$1 $2', 'Ficar feliz ou nervoso é "get" ou "become".'],
  [/\b(is|was) (very|so) (fun|delicious) (and|,)? ?(I liked very much)\b/gi, '$1 $2 $3 and I liked it very much', 'Like precisa do objeto: I liked it.'],
  [/\bI (like|liked|love|loved) (very much|a lot)( of| to)? (the|my|this|that) (\w+)/gi, 'I $1 $4 $5 $2', 'Primeiro o objeto, depois "very much".'],
  [/(^|[.!?] )(Is|Was) (very |so |really |too )?(important|good|difficult|hard|easy|necessary|possible|nice|cold|hot|raining|beautiful)\b(?![^.!?]*\?)/g, '$1It LOW:$2 $3$4', 'A frase em inglês precisa de sujeito: It is...'],
  [/\b(have|has|had) (a lot of|many|much|some|two|three|a) (\w+ )?(people|person|places|things|cars|trees|shops|stores) in (my|the|this)\b/gi, 'THERE:$1 $2 $3$4 in $5', 'Para dizer "tem" no sentido de existir: there is, there are.'],
  [/\bmuch (people|friends|things|times|places|words|books|problems|cars|days)\b/gi, 'many $1', 'Com o que se conta, use "many".'],
  [/\b(a) (apple|hour|idea|old|office|umbrella|email|e-mail|example|important|interesting|easy|open|English|orange|animal|airport|employee|expert|honest)\b/gi, 'an $2', '"An" antes de som de vogal.'],
  [/\b(an) (university|house|hotel|useful|European|one|year|job|car|book|friend)\b/gi, 'a $2', '"A" antes de som de consoante.'],
  [/\b(the) (my|your|his|her|our|their) (\w+)/gi, '$2 $3', 'Não se usa "the" antes de my, your, his.'],
  [/\b(this) (things|people|places|days|books|words|years|problems|friends)\b/gi, 'these $2', 'Plural de this é these.'],
  [/\b(every) (days|weeks|years|people|months)\b/gi, 'every S:$2', 'Every pede singular: every day.'],
  [/\b(one of the|one of my) (\w+ )?(friend|reason|thing|problem|place|day)\b(?!s)/gi, '$1 $2$3s', 'One of... pede plural.'],
  [/\b(other) (person|day|thing|reason|problem|time|place)\b(?<!(the|any|each|every|no|my|some) other \w+)/gi, 'another $2', 'Outro, no singular, é "another".'],
  [/\b(others) (people|things|places|countries|reasons|persons)\b/gi, 'other $2', 'Antes de substantivo, "other" não tem plural.'],
  [/\bi\b(?!\.)/g, 'I', 'O pronome "I" é sempre maiúsculo.'],
  [/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december|english|portuguese|brazilian|canadian|brazil|canada)\b/g, 'CAP:$1', 'Dias, meses, países e línguas têm letra maiúscula.'],
];

const PT: Rule[] = [
  [/\b(eu) (sou) (\d+|vinte|trinta|quarenta) anos\b/gi, '$1 tenho $3 anos', 'Age uses "ter": eu tenho 30 anos.'],
  [/\b(eu) (sou|estou) (fome|sede|frio|calor|medo|sono|pressa)\b/gi, '$1 estou com $3', 'Hunger, cold and fear use "estar com".'],
  [/\b(sou|é|são) (cansado|cansada|doente|ocupado|ocupada|atrasado|atrasada)\b/gi, 'EST:$1 $2', 'A passing state uses "estar", not "ser".'],
  [/\b(estou|está) (brasileiro|brasileira|escocês|escocesa|canadense|professor|professora|engenheiro|médico|médica)\b/gi, 'SER:$1 $2', 'Nationality and job use "ser".'],
  [/\b(o) (viagem|mensagem|cidade|gente|noite|comida|casa|semana|cerveja|água|garagem|imagem|vez|verdade)\b/gi, 'a $2', 'This noun is feminine.'],
  [/\b(a) (problema|dia|mapa|sistema|programa|tema|clima|telefonema|cinema|coração|pão|carro|livro|idioma)\b/gi, 'o $2', 'This noun is masculine, even if it ends in -a.'],
  [/\b(uma) (problema|dia|mapa|sistema|programa|tema|idioma|carro|livro)\b/gi, 'um $2', 'This noun is masculine.'],
  [/\b(um) (viagem|mensagem|cidade|noite|casa|semana|cerveja|pessoa|coisa|ideia|vez)\b/gi, 'uma $2', 'This noun is feminine.'],
  [/\b(gosto|gosta|gostamos|gostei|gostava|gostam) (?!de\b|da\b|do\b|das\b|dos\b|disso|dela|dele|muito|mais|mesmo|bastante|e\b|quando|porque|que\b|também|tanto|daqui|daquele|daquela|dessa|desse|desta|deste|demais|sim|não)(\w+)/gi, '$1 de $2', 'Gostar always takes "de".'],
  [/\b(preciso|precisa|precisamos) de (falar|ir|comprar|fazer|estudar|trabalhar|comer|dormir)\b/gi, '$1 $2', 'In Brazil, "precisar" takes no "de" before a verb.'],
  [/\b(a gente) (vamos|somos|estamos|temos|fomos|queremos|fazemos|falamos|gostamos)\b/gi, 'a gente G:$2', '"A gente" means we, but the verb is in the "ele/ela" form.'],
  [/\b(nós) (vai|é|está|tem|foi|quer|faz|fala|gosta)\b/gi, 'nós N:$2', '"Nós" takes its own verb form.'],
  [/\b(as) (pessoas) (é|está|tem|foi|gosta|fala|quer)\b/gi, '$1 $2 P:$3', 'Plural subject, plural verb.'],
  [/\b(para) (mim) (fazer|falar|comprar|ir|ler|ver|comer)\b/gi, '$1 eu $3', 'Before a verb it is "para eu fazer".'],
  [/\b(em) (o|a|os|as)\b/gi, 'CON:$1 $2', 'These two words join: no, na, nos, nas.'],
  [/\b(de) (o|a|os|as)\b(?= (meu|minha|casa|cidade|trabalho|escola|mercado|brasil|escócia|praia|parque|carro))/gi, 'CON:$1 $2', 'These two words join: do, da, dos, das.'],
  [/\b(por) (o|a|os|as)\b/gi, 'CON:$1 $2', 'These two words join: pelo, pela, pelos, pelas.'],
  [/\b(muito) (pessoas|coisas|casas|vezes|semanas|cidades)\b/gi, 'muitas $2', '"Muito" agrees with the noun.'],
  [/\b(muito) (amigos|dias|livros|carros|anos|lugares|problemas)\b/gi, 'muitos $2', '"Muito" agrees with the noun.'],
  [/\b(mais) (bom|boa)\b/gi, 'melhor', 'Better is "melhor".'],
  [/\b(mais) (ruim|mau)\b/gi, 'pior', 'Worse is "pior".'],
  [/\b(mais) (grande)\b/gi, 'maior', 'Bigger is "maior".'],
  [/\b(na|em) (segunda|terça|quarta|quinta|sexta) (passado)\b/gi, 'na $2 passada', 'Weekdays from Monday to Friday are feminine.'],
  [/\b(eu) (vai|foi|está|tem|quer|faz|gosta|fala|mora|trabalha|precisa)\b/gi, '$1 E:$2', 'Match the verb to "eu".'],
  [/\b(ontem) (eu) (vou|faço|como|compro|falo|vejo)\b/gi, '$1 $2 PAS:$3', 'Yesterday asks for the past tense.'],
  [/\b(pretendo|realizo) que\b/gi, 'percebo que', 'To realise something is "perceber".'],
  [/\b(por um|para uma|para um) (longo tempo|muito tempo)\b/gi, 'por muito tempo', 'For a long time = por muito tempo.'],
  [/\b(eu) (sei) (ele|ela|o Brasil|São Paulo|o Rio|essa cidade|esse lugar)\b/gi, '$1 conheço $3', 'Knowing a person or place is "conhecer".'],
  [/\b(estou|está) (olhando|procurando) (por) (um|uma|o|a)\b/gi, '$1 procurando $4', 'Look for = procurar, with no preposition.'],
  [/\b(assistir|assisti|vi) (para|em) (um|o) (filme|jogo)\b/gi, '$1 $3 $4', 'No "para" here.'],
];

const low = (s: string) => s.toLowerCase();
const table = (rows: string) => Object.fromEntries(rows.split(' ').map((p) => p.split('=')));
const BASE = table("went=go had=have was=be were=be saw=see did=do made=make came=come got=get took=take said=say knew=know thought=think found=find bought=buy told=tell gave=give liked=like wanted=want worked=work needed=need tried=try has=have goes=go likes=like wants=want needs=need works=work");
const ING = table('go=going do=doing make=making eat=eating leave=leaving have=having see=seeing buy=buying get=getting say=saying take=taking hear=hearing meet=meeting work=working visit=visiting talk=talking travel=travelling study=studying');
const ing = (v: string) => ING[low(v)] || (/e$/.test(v) ? v.slice(0, -1) : v) + 'ing';
const PAST = table('go=went eat=ate buy=bought see=saw meet=met make=made take=took come=came get=got sleep=slept drink=drank wake=woke feel=felt spend=spent leave=left know=knew think=thought have=had has=had do=did does=did goes=went am=was is=was are=were want=wanted need=needed work=worked travel=travelled watch=watched play=played visit=visited stay=stayed walk=walked cook=cooked talk=talked eats=ate buys=bought sees=saw meets=met makes=made takes=took comes=came gets=got sleeps=slept drinks=drank wakes=woke feels=felt works=worked travels=travelled watches=watched plays=played visits=visited stays=stayed walks=walked cooks=cooked talks=talked spends=spent leaves=left wants=wanted needs=needed');
const FORMS: Record<string, Record<string, string>> = {
  PAST, PLU: { is: 'are', has: 'have' }, PL: { is: 'are', was: 'were', has: 'have' }, OBJ: { i: 'me', he: 'him', she: 'her', we: 'us', they: 'them', you: 'you' }, TELL: { say: 'tell', says: 'tells', said: 'told' }, GET: { stay: 'get', stayed: 'got' },
  SUP: { big: 'biggest', cheap: 'cheapest', fast: 'fastest', old: 'oldest', young: 'youngest', small: 'smallest', tall: 'tallest', cold: 'coldest', hot: 'hottest', long: 'longest', strong: 'strongest', nice: 'nicest', safe: 'safest' },
  DO: { make: 'do', made: 'did', making: 'doing' }, MAKE: { do: 'make', did: 'made', doing: 'making' }, MISS: { lost: 'missed', lose: 'miss', losing: 'missing' }, WATCH: { assist: 'watch', assisted: 'watched' }, INT: { pretend: 'plan', pretended: 'planned' },
  EST: { sou: 'estou', é: 'está', são: 'estão' }, SER: { estou: 'sou', está: 'é' }, G: { vamos: 'vai', somos: 'é', estamos: 'está', temos: 'tem', fomos: 'foi', queremos: 'quer', fazemos: 'faz', falamos: 'fala', gostamos: 'gosta' },
  N: { vai: 'vamos', é: 'somos', está: 'estamos', tem: 'temos', foi: 'fomos', quer: 'queremos', faz: 'fazemos', fala: 'falamos', gosta: 'gostamos' }, P: { é: 'são', está: 'estão', tem: 'têm', foi: 'foram', gosta: 'gostam', fala: 'falam', quer: 'querem' },
  E: { vai: 'vou', foi: 'fui', está: 'estou', tem: 'tenho', quer: 'quero', faz: 'faço', gosta: 'gosto', fala: 'falo', mora: 'moro', trabalha: 'trabalho', precisa: 'preciso' }, PAS: { vou: 'fui', faço: 'fiz', como: 'comi', compro: 'comprei', falo: 'falei', vejo: 'vi' },
};
const JOIN: Record<string, string> = { 'em o': 'no', 'em a': 'na', 'em os': 'nos', 'em as': 'nas', 'de o': 'do', 'de a': 'da', 'de os': 'dos', 'de as': 'das', 'por o': 'pelo', 'por a': 'pela', 'por os': 'pelos', 'por as': 'pelas' };

/** Small instructions left in the replacement: "BASE:went" becomes "go". */
const finish = (s: string) => s
  .replace(/\b(I|he|she) AM\b/gi, (_, who) => `${who} ${low(who) === 'i' ? 'am' : 'is'}`)
  .replace(/BE:(\w+)/g, (_, who) => (low(who) === 'i' ? 'am' : 'are'))
  .replace(/COL:(\w+):(\w+)/g, (_, v, n) => { const past = /^made/i.test(v); const on = /ing$/i.test(v); return n === 'question' ? `${past ? 'asked' : on ? 'asking' : 'ask'} a question` : n === 'party' ? `${past ? 'had' : on ? 'having' : 'have'} a party` : n === 'travel' ? `${past ? 'took' : on ? 'taking' : 'take'} a trip` : `${past ? 'did' : on ? 'doing' : 'do'} a ${n}`; })
  .replace(/THERE:(\w+) (a )?/g, (_, v, one) => `there ${low(v) === 'had' ? (one ? 'was' : 'were') : one ? 'is' : 'are'} ${one || ''}`)
  .replace(/CON:(\w+ \w+)/g, (_, p) => JOIN[low(p)])
  .replace(/BASE:(\w+)/g, (_, v) => BASE[low(v)] || v)
  .replace(/ING:(\w+)/g, (_, v) => ing(v))
  .replace(/\bS:(\w+)/g, (_, v) => (low(v) === 'people' ? 'person' : v.replace(/s$/, '')))
  .replace(/CAP:(\w)/g, (_, c) => c.toUpperCase())
  .replace(/LOW:(\w+)/g, (_, w) => low(w))
  .replace(/\b([A-Z]{1,5}):([\p{L}]+)/gu, (m, k, w) => FORMS[k]?.[low(w)] || m)
  .replace(/\s+/g, ' ').trim();

export interface SelfCheck {
  words: number;
  fixes: Fix[];
  /** The suggested phrases that turned up in the text. */
  used: string[];
  /** Words that join ideas, the ones that lift a text above A2. */
  links: string[];
  /** Words said again and again. */
  repeated: string[];
}

const LINKS: Record<LangCode, string[]> = {
  'en-CA': ['because', 'although', 'however', 'though', 'even though', 'so that', 'therefore', 'as a result', 'on the other hand', 'instead', 'unless', 'while', 'whereas', 'despite', 'in spite of', 'for example', 'for instance', 'as soon as', 'since', 'until', 'that said', 'meanwhile', 'besides', 'first of all', 'after that', 'in the end', 'in case', 'as long as', 'provided', 'nevertheless', 'yet', 'which', 'who', 'whether'],
  'pt-BR': ['porque', 'mas', 'embora', 'porém', 'no entanto', 'por isso', 'então', 'apesar de', 'por outro lado', 'enquanto', 'quando', 'por exemplo', 'assim que', 'desde que', 'até', 'além disso', 'depois disso', 'primeiro', 'no fim', 'já que', 'caso', 'mesmo assim', 'ou seja', 'como', 'que'],
};
const COMMON = new Set('the and that this with have has had was were for you your they them she her his him not but are from what when there their been would could will can just also about into than then some because which did don\'t didn\'t it\'s i\'m one get got going go our out all very que uma para com por não mais mas como ele ela seu sua meu minha isso esse essa está estou foi ser são tem tenho muito quando porque também sobre dos das nos nas pelo pela'.split(' '));

const plain = (s: string) => ` ${low(s).replace(/[’‘`]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim()} `;

/** What can be said about a text without any AI. spoken = the text came from speech recognition, which ignores capitals. */
export function selfCheck(raw: string, lang: LangCode, phrases: string[] = [], spoken = false): SelfCheck {
  const text = raw.replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim();
  const flat = plain(text);
  const fixes: Fix[] = [];
  for (const [find, put, why] of lang === 'en-CA' ? EN : PT) {
    if (!why || (spoken && /^(CAP|I$)/.test(put))) continue;
    // In JavaScript \b does not know accents, so Portuguese matches are checked again below.
    for (const m of text.matchAll(find)) {
      const before = text[m.index - 1] || ' ';
      const after = text[m.index + m[0].length] || ' ';
      if (/\p{L}/u.test(before) || (/\p{L}/u.test(after) && /\p{L}$/u.test(m[0]))) continue;
      const to = finish(put.replace(/\$(\d)/g, (_, n) => m[Number(n)] ?? ''));
      const from = m[0].trim();
      if (low(to) === low(from) && !/^(CAP|I$)/.test(put)) continue;
      if (!fixes.some((f) => low(f.from) === low(from) || (f.why === why && fixes.length > 6))) fixes.push({ from, to: from[0] === from[0].toUpperCase() && !/^I\b/.test(from) ? to[0].toUpperCase() + to.slice(1) : to, why });
    }
  }
  const list = flat.trim().split(' ').filter(Boolean);
  const count = new Map<string, number>();
  for (const w of list) if (w.length > 2 && !COMMON.has(w)) count.set(w, (count.get(w) || 0) + 1);
  const has = (p: string) => p.split(/\s*\.\.\.\s*|\s*\/\s*/).some((part, _, all) => (/\.\.\./.test(p) ? all.every((x) => flat.includes(plain(x).trimEnd())) : flat.includes(plain(part))));
  return {
    words: list.length,
    fixes: fixes.slice(0, 8),
    used: phrases.filter(has),
    links: LINKS[lang].filter((l) => l !== 'que' && flat.includes(` ${l} `)),
    repeated: [...count].filter(([, n]) => n >= Math.max(4, list.length / 25)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w]) => w),
  };
}
