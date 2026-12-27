import { CefrLevel, LangCode } from '../types';

/**
 * The raid bosses, off duty. Terrifying creatures with petty everyday problems:
 * they gossip, lie badly and send voice messages they should not have sent.
 * In every list the first option is the right one; the game shuffles them.
 */
export type CreatureId = 'nessie' | 'boitata' | 'curupira' | 'kelpie' | 'cuca' | 'wendigo' | 'saci' | 'mula';
export interface Creature { id: CreatureId; name: string; pitch: number; rate: number; accent: string }
export const CREATURES: Record<CreatureId, Creature> = {
  nessie: { id: 'nessie', name: 'Nessie', pitch: 0.8, rate: 0.95, accent: '#3fd6a5' },
  boitata: { id: 'boitata', name: 'Boitatá', pitch: 0.7, rate: 1, accent: '#ff8a4c' },
  curupira: { id: 'curupira', name: 'Curupira', pitch: 1.2, rate: 1.03, accent: '#ffb545' },
  kelpie: { id: 'kelpie', name: 'Kelpie', pitch: 0.9, rate: 0.97, accent: '#5fd4f0' },
  cuca: { id: 'cuca', name: 'Cuca', pitch: 1.1, rate: 0.95, accent: '#b48cff' },
  wendigo: { id: 'wendigo', name: 'Wendigo', pitch: 0.65, rate: 0.93, accent: '#9fd0ff' },
  saci: { id: 'saci', name: 'Saci', pitch: 1.35, rate: 1.05, accent: '#ff6b5e' },
  mula: { id: 'mula', name: 'Mula', pitch: 1.25, rate: 1, accent: '#e08bff' },
};
export const CREATURE_IDS = Object.keys(CREATURES) as CreatureId[];

const K: Record<string, CreatureId> = { N: 'nessie', B: 'boitata', C: 'curupira', K: 'kelpie', U: 'cuca', W: 'wendigo', S: 'saci', M: 'mula' };

export interface LiarCase { id: string; level: CefrLevel; fact: string; lines: { who: CreatureId; text: string }[]; liar: number; why: string }
export interface VoiceItem { id: string; level: CefrLevel; who: CreatureId; text: string; options: string[]; why: string }

type RawLiar = [CefrLevel, string, string, string, string, number, string]; // lines are "N:text"
type RawVoice = [CefrLevel, string, string, string, string, string]; // "N:text", right, wrong, wrong, why

const liars = (tag: string, rows: RawLiar[]): LiarCase[] =>
  rows.map(([level, fact, a, b, c, liar, why], i) => ({
    id: `${tag}${i}`, level, fact, liar, why,
    lines: [a, b, c].map((l) => ({ who: K[l[0]], text: l.slice(2) })),
  }));
const voices = (tag: string, rows: RawVoice[]): VoiceItem[] =>
  rows.map(([level, line, ok, x, y, why], i) => ({ id: `${tag}${i}`, level, who: K[line[0]], text: line.slice(2), options: [ok, x, y], why }));

/* ================= ENGLISH ================= */
const LIARS_EN = liars('le', [
  ['A1', 'Someone ate the cake at 3 p.m. The kitchen was locked, and only one key was used.', 'S:I was at the beach at three. I don’t have a key.', 'U:I was asleep at three. My key is in my room.', 'B:I was in the kitchen at three, but I only had some water.', 2, 'O Boitatá diz que estava na cozinha às três (at three). Os outros estavam longe.'],
  ['A1', 'It rained all day yesterday.', 'M:I stayed home and watched TV.', 'C:I sat in the sun all morning. It was very hot!', 'N:I was wet. But I’m always wet.', 1, 'Choveu o dia todo, e o Curupira diz que ficou no sol (in the sun).'],
  ['A1', 'The shop opens at nine and closes at five.', 'K:I bought bread there at six in the evening.', 'W:I went there at ten and bought ice.', 'S:I got there at eight, so I waited outside.', 0, 'Às seis da tarde (six in the evening) a loja já estava fechada.'],
  ['A2', 'Someone took Cuca’s hairbrush on Friday night. It was never found.', 'M:Why would I need a hairbrush? I don’t have a head.', 'W:I was out on Friday. I got back on Saturday.', 'S:I didn’t take the purple brush with the gold handle!', 2, 'Ninguém disse a cor da escova. O Saci sabia demais.'],
  ['A2', 'Nobody has had Wi-Fi in the lake since Monday.', 'N:I couldn’t watch my show on Tuesday. I nearly cried.', 'K:I was on a video call in the lake all Wednesday.', 'B:I used my own phone, up on the hill.', 1, 'Sem Wi-Fi desde segunda (since Monday), o Kelpie não faria uma chamada de vídeo no lago na quarta.'],
  ['A2', 'The party was cancelled an hour before it started.', 'C:The party was great! I danced until midnight.', 'M:I’d already bought a dress. What a waste.', 'W:I was relieved, to be honest. I hate parties.', 0, 'A festa foi cancelada (cancelled) antes de começar. Ninguém dançou.'],
  ['B1', 'The three of them agreed to split the pizza bill. Someone never paid.', 'B:I’ve still got the receipt. I paid for mine, and for the drinks.', 'S:I was going to pay, but then everybody had already left.', 'U:I gave Boitatá cash before the pizza even arrived.', 1, '“I was going to pay” = eu ia pagar, mas não paguei. O Saci acabou de confessar.'],
  ['B1', 'The group chat was deleted at midnight. Only someone awake could have done it.', 'W:I’d been asleep for two hours by then.', 'N:I went to bed at eleven, right after my bath.', 'K:I was fast asleep when I saw the chat disappear.', 2, 'Quem está dormindo profundamente (fast asleep) não vê o grupo sumir.'],
  ['B1', 'Mula has never been to Scotland.', 'N:She’s been meaning to visit me for years.', 'K:When she stayed with me in Glasgow, she loved the rain.', 'C:She keeps saying she’ll go, but she never does.', 1, 'Glasgow fica na Escócia, e a Mula nunca foi lá. “Been meaning to” = pretende há tempos.'],
  ['B2', 'Someone leaked the secret recipe. It was only ever shared out loud, never written down.', 'U:I should have kept my mouth shut, but I told no one outside this room.', 'S:I’d never have photographed the recipe card and sent it to anyone.', 'B:If I’d known it was secret, I wouldn’t have asked about it in front of the driver.', 1, 'A receita nunca foi escrita, então não existe ficha para fotografar. O Saci inventou a prova.'],
  ['B2', 'Curupira swears he was on time. The meeting was brought forward from three to two.', 'C:I turned up at three on the dot, exactly as the new schedule said.', 'W:I only found out because Nessie happened to mention it.', 'M:I’d have missed it too if I hadn’t checked my email.', 0, '“Brought forward” = adiantada. O novo horário era duas, não três.'],
  ['B2', 'The lift was out of order all weekend.', 'K:I ended up taking the stairs, all nine floors.', 'N:I couldn’t be bothered to go up, so I stayed in the lobby.', 'U:I got stuck in the lift with a very chatty neighbour on Sunday.', 2, 'Out of order = quebrado. Ninguém ficou preso num elevador que não funcionava.'],
  ['C1', 'The vase was already cracked before the dinner. Only its owner, Cuca, knew.', 'W:I may have brushed past it, but I can’t say I noticed anything amiss.', 'U:It was in pristine condition until somebody’s tail got anywhere near it.', 'B:Had I broken it, I’d have been the first to own up.', 1, '“In pristine condition” = impecável. A Cuca sabia da rachadura e mentiu.'],
  ['C1', 'Nobody has heard from the plumber since he was paid in full.', 'N:Needless to say, paying upfront was not my idea.', 'S:He rang me this morning, full of apologies about the delay.', 'M:For all we know, he’s halfway to Vancouver by now.', 1, 'Ninguém teve notícias dele, mas o Saci diz que recebeu uma ligação hoje cedo.'],
  ['C1', 'Kelpie turned down the job the moment he saw the contract.', 'K:I’d have been mad to sign it, given the hours.', 'C:He mulled it over for weeks before letting them know.', 'W:He’s hardly one to be talked into anything.', 1, 'Ele recusou na hora (the moment). “Mull over for weeks” = remoer por semanas.'],
]);

const GOSSIP_EN = voices('ge', [
  ['A1', 'W:Don’t tell anyone, but I am afraid of the dark. I sleep with a small light on.', 'Wendigo needs a light to sleep.', 'Wendigo sleeps all day.', 'Wendigo broke a small light.', 'Afraid of the dark = com medo do escuro. With a light on = com a luz acesa.'],
  ['A1', 'S:Guess what! Cuca has a new boyfriend. He is very tall, and he is a tree.', 'Cuca’s boyfriend is a tree.', 'Cuca’s boyfriend lives in a tree.', 'Cuca’s boyfriend cut down a tree.', 'He is a tree = ele É uma árvore.'],
  ['A1', 'N:My sister is coming on Sunday. She eats a lot, so please buy forty fish.', 'Nessie’s sister is visiting, and she is hungry.', 'Nessie is going fishing with her sister.', 'Nessie ate fourteen fish on Sunday.', 'Forty (40) tem a força no começo. Fourteen (14) tem a força no fim.'],
  ['A1', 'M:I bought a beautiful hat yesterday. Then I remembered. I have no head.', 'Mula bought a hat she can’t wear.', 'Mula lost her favourite hat.', 'Mula has a hat but no money.', 'I have no head = não tenho cabeça. Compra difícil de usar.'],
  ['A2', 'K:Saci borrowed my towel last week, and he gave it back wet. I live in a lake, but still. It’s rude.', 'Saci returned the towel, but it was wet.', 'Kelpie borrowed a wet towel from Saci.', 'Saci never gave the towel back.', 'Borrow = pegar emprestado. Give back = devolver.'],
  ['A2', 'B:I told Curupira a secret, and by lunchtime the whole forest knew. I’m never telling him anything again.', 'Curupira can’t keep a secret.', 'Curupira told Boitatá a secret at lunch.', 'The forest was having lunch in secret.', 'By lunchtime = até a hora do almoço, a floresta toda já sabia.'],
  ['A2', 'U:Everyone says my soup is amazing. Nobody has ever finished it, though. Weird, right?', 'People praise the soup but don’t finish it.', 'The soup is so good that it’s always finished.', 'Cuca has never tried making soup.', 'Though no fim da frase = “mas”, “só que”.'],
  ['A2', 'C:I followed my own footprints home last night. It took four hours. I went the wrong way.', 'His backward feet got him lost.', 'He followed someone else for four hours.', 'He walked home without leaving footprints.', 'Footprints = pegadas. Com os pés virados, ele se enganou sozinho.'],
  ['B1', 'N:You’re not supposed to know this, but Wendigo has been taking ballet lessons. He’s actually pretty good at it.', 'Wendigo secretly dances, and dances well.', 'Wendigo is supposed to teach ballet.', 'Wendigo gave up ballet because he was bad.', 'Not supposed to know = não era para você saber. Pretty good = muito bom.'],
  ['B1', 'S:I told Cuca I loved her haircut. Turns out she hadn’t had one. She’d just woken up.', 'He praised a haircut that didn’t exist.', 'Cuca woke him up to cut his hair.', 'Cuca turned out to be a hairdresser.', 'Turns out = no fim das contas, descobri que.'],
  ['B1', 'M:Boitatá and I aren’t speaking. He said I’d lost my head over nothing. I mean, how could he?', 'Mula was offended by a joke about her head.', 'Mula apologized for losing her temper.', 'Boitatá found Mula’s head for her.', 'Lose your head = perder a cabeça. Para a Mula, isso dói.'],
  ['B1', 'W:I ran into Kelpie at the gym. He pretended not to see me. I’m three metres tall!', 'Kelpie ignored someone impossible to miss.', 'Kelpie was hurt when Wendigo ran into him.', 'Wendigo pretended to be at the gym.', 'Run into = encontrar por acaso. Pretend = fingir (não é pretender!).'],
  ['B2', 'K:I’m not one to gossip, but Nessie’s been using filters. That is not what her neck looks like in person.', 'Nessie edits her photos.', 'Nessie hurt her neck taking photos.', 'Kelpie refuses to talk about Nessie.', '“I’m not one to gossip, but…” é o aviso oficial de que vem fofoca.'],
  ['B2', 'C:Boitatá was meant to bring the candles for the cake. He got carried away. There’s no cake anymore.', 'Boitatá burned the cake.', 'Boitatá carried the cake away.', 'Boitatá forgot to bring candles.', 'Get carried away = se empolgar demais. Com fogo, é um problema.'],
  ['B2', 'U:Saci talked me into going camping. I’ve been a witch in a swamp for four hundred years. I don’t do tents.', 'Cuca agreed to camp, but regrets it.', 'Cuca convinced Saci to go camping.', 'Cuca has been camping for years.', 'Talk someone into = convencer a fazer. I don’t do tents = barraca não é comigo.'],
  ['B2', 'B:Wendigo swears he’s over it, but he still checks the ice hotel’s reviews every single night.', 'Wendigo hasn’t really moved on.', 'Wendigo is staying at an ice hotel.', 'Wendigo writes hotel reviews for a living.', 'Be over it = ter superado. Claramente não superou.'],
  ['C1', 'N:Mula’s apology was a masterclass. By the end of it, I was the one saying sorry.', 'Mula apologized in a way that shifted the blame.', 'Mula taught a class on good manners.', 'Mula accepted Nessie’s sincere apology.', 'A masterclass aqui é ironia: ela virou o jogo.'],
  ['C1', 'W:Curupira’s so-called shortcut set us back three hours. To add insult to injury, he charged us for the tour.', 'They paid to lose three hours.', 'They got injured on the shortcut.', 'They were refunded for the delay.', 'Set back = atrasar. Add insult to injury = para piorar.'],
  ['C1', 'K:Cuca’s new potion does wonders, provided you don’t mind the odd extra finger.', 'The potion works but has side effects.', 'The potion only works on fingers.', 'The potion is odd because it does nothing.', 'The odd + substantivo = um ou outro, de vez em quando.'],
  ['C1', 'S:I’d hardly call it stealing. I was merely borrowing it without the burden of telling anyone.', 'Saci stole something and is dressing it up.', 'Saci found it hard to steal anything.', 'Saci was asked to carry something heavy.', '“Hardly” = dificilmente. Burden = fardo. É roubo com vocabulário bonito.'],
]);

const REPLIES_EN = voices('re', [
  ['A1', 'W:Hi! I’m Wendigo. Nice to meet you.', 'Nice to meet you too. Please don’t eat me.', 'I’m fine, thanks. It’s Tuesday.', 'Yes, I do. See you yesterday.', 'Nice to meet you pede “nice to meet you too”.'],
  ['A1', 'U:How do you like your soup?', 'Hot, and without eyes, please.', 'I like. Thank you, soup.', 'Two years ago, near the lake.', 'How do you like…? pergunta o jeito que você prefere.'],
  ['A1', 'M:Do you like my new hat?', 'It’s lovely. But where is your head?', 'Yes, I am a hat.', 'No, I like not hats never.', 'Resposta natural: It’s lovely.'],
  ['A1', 'S:Can I borrow your shoes?', 'Sure. But you only need one.', 'Yes, you borrow yesterday.', 'I can shoes very well.', 'Sure = claro. O Saci só precisa de um pé.'],
  ['A1', 'N:What time do you wake up?', 'At seven. Why are you in my bathtub?', 'I wake up in the kitchen.', 'For seven hours, usually soup.', 'What time pede um horário: at seven.'],
  ['A2', 'B:Is it hot in here, or is it just me?', 'It’s you. You’re literally on fire.', 'Yes, I would like some tea.', 'It was in the oven since Monday.', 'Is it just me? = é impressão minha?'],
  ['A2', 'C:Have you ever got lost in a forest?', 'Only when I followed your footprints.', 'Yes, I will get lost yesterday.', 'I have a forest since two years.', 'Have you ever…? pergunta por experiência de vida.'],
  ['A2', 'K:Want a ride? I promise I won’t drown you.', 'Thanks, but I’d rather walk.', 'Yes, I rode a bicycle is.', 'You’re welcome. It was my pleasure.', 'I’d rather + verbo = prefiro. E é mais seguro.'],
  ['A2', 'W:I made you a scarf. Do you like it?', 'You shouldn’t have! Is that… bone?', 'I don’t mind if I do like scarves was.', 'No, thanks, I already had lunch.', 'You shouldn’t have! = não precisava!'],
  ['A2', 'S:Sorry I’m late. There was a lot of wind.', 'You ARE the wind, Saci.', 'No problem, you are very early.', 'I’m sorry too, for your loss.', 'Resposta certeira à pior desculpa do folclore.'],
  ['B1', 'U:Be honest. Does this potion make me look old?', 'Not at all. You don’t look a day over four hundred.', 'Honestly, I’ve been looking for it all day.', 'Yes, it depends of the potion.', 'You don’t look a day over… = não parece ter mais de…'],
  ['B1', 'N:I’m thinking of dyeing my scales pink. What do you reckon?', 'Go for it. You’ll be easier to photograph.', 'I reckon you since school.', 'I’m sorry to hear that she’s dying.', 'Dyeing = tingindo, não dying. Go for it = vai fundo.'],
  ['B1', 'M:Sorry, I wasn’t listening. I don’t have ears.', 'No worries. I’ll write it down.', 'You’re right, I should have eared.', 'Don’t mention it, I heard you already.', 'I’ll write it down = vou anotar.'],
  ['B1', 'B:I accidentally set your sofa on fire.', 'You’ve got to be kidding me. Again?', 'Congratulations! When is the wedding?', 'Never mind, I’ll sit on it later.', 'You’ve got to be kidding me = só pode ser brincadeira.'],
  ['B1', 'C:Can you keep a secret?', 'I can. The question is, can you?', 'Yes, I kept him in the fridge.', 'It’s up to you to be a secret.', 'Keep a secret = guardar segredo.'],
  ['B2', 'K:No offence, but your boat looks terribly easy to sink.', 'None taken, but I’ll be selling it now.', 'I’m offended you didn’t offence me.', 'You’re welcome aboard whenever it sinks.', 'No offence / none taken é a dupla fixa.'],
  ['B2', 'W:I’d kill for a coffee right now.', 'Let’s make it clear that’s a figure of speech.', 'I’d rather you killed it than drink.', 'Coffee was killed by whom?', 'I’d kill for = eu daria tudo por. Com o Wendigo, melhor confirmar.'],
  ['B2', 'U:I’ll have you know I’ve never lost a cooking contest.', 'Only because the judges never woke up.', 'I’ll have you know it when I see.', 'Then you must have losing them.', 'I’ll have you know = fique sabendo que.'],
  ['B2', 'S:I would have called, but my phone died.', 'Funny, you were online ten minutes ago.', 'My condolences to your family.', 'You would have calling me sooner.', 'My phone died = acabou a bateria.'],
  ['C1', 'M:You could at least have tried to look me in the eye.', 'In my defence, that was never going to be easy.', 'At least I looked you up in the dictionary.', 'I would have eyed, had I known you least.', 'In my defence = em minha defesa.'],
  ['C1', 'N:I suppose you’ll be wanting an apology.', 'An explanation would do, for starters.', 'I suppose I was wanted by the police.', 'You’re forgiven for supposing it out.', 'For starters = para começo de conversa.'],
  ['C1', 'C:With all due respect, your map is useless.', 'Funny, coming from someone whose feet face backwards.', 'Respect was due last Thursday, I’m afraid.', 'I’ll take that as a compliment to the map’s respect.', 'With all due respect anuncia desrespeito. Coming from someone… devolve.'],
  ['C1', 'B:I wouldn’t go so far as to call it arson.', 'And how far exactly would you go?', 'It’s only two kilometres from here.', 'I wouldn’t call them either, it’s late.', 'Go so far as to = chegar ao ponto de.'],
]);

/* ================= PORTUGUESE ================= */
const LIARS_PT = liars('lp', [
  ['A1', 'O bolo sumiu às três horas. A cozinha estava vazia antes disso.', 'S:Eu estava na praia às três.', 'U:Eu estava dormindo às três.', 'B:Eu estava na cozinha às três, mas só bebi água.', 2, 'Boitatá says he was in the kitchen (na cozinha) at three.'],
  ['A1', 'Ontem choveu o dia todo.', 'M:Eu fiquei em casa e vi televisão.', 'C:Eu fiquei no sol a manhã toda. Que calor!', 'N:Eu estava molhada. Mas eu sempre estou.', 1, 'It rained all day, but Curupira says he was in the sun (no sol).'],
  ['A2', 'Alguém pegou a escova da Cuca na sexta. Ninguém disse como ela era.', 'M:Pra que eu quero uma escova? Eu não tenho cabeça.', 'W:Eu viajei na sexta e voltei no sábado.', 'S:Eu não peguei a escova roxa de cabo dourado!', 2, 'Nobody described the brush. Saci knew the colour (roxa = purple).'],
  ['A2', 'O lago está sem internet desde segunda.', 'N:Na terça eu não consegui ver minha novela. Quase chorei.', 'K:Passei a quarta inteira em chamada de vídeo no lago.', 'B:Eu usei o celular lá em cima do morro.', 1, 'Desde segunda = since Monday. No video calls in the lake on Wednesday.'],
  ['B1', 'Os três combinaram de dividir a pizza. Alguém não pagou.', 'B:Tenho o recibo até hoje. Paguei a minha parte e as bebidas.', 'S:Eu ia pagar, mas aí todo mundo já tinha ido embora.', 'U:Dei o dinheiro pro Boitatá antes de a pizza chegar.', 1, '“Eu ia pagar” = I was going to pay. He never did.'],
  ['B1', 'O grupo foi apagado à meia-noite, por alguém que estava acordado.', 'W:Eu já estava dormindo fazia duas horas.', 'N:Fui deitar às onze, logo depois do banho.', 'K:Eu estava no maior sono quando vi o grupo sumir.', 2, 'No maior sono = fast asleep. You can’t see a chat vanish while asleep.'],
  ['B2', 'A receita secreta vazou. Ela só foi contada em voz alta, nunca escrita.', 'U:Eu devia ter ficado de boca fechada, mas não contei pra ninguém de fora.', 'S:Eu jamais tiraria foto do papel da receita pra mandar pra alguém.', 'B:Se eu soubesse que era segredo, não teria perguntado na frente do motorista.', 1, 'It was never written, so there is no paper to photograph.'],
  ['B2', 'A reunião foi adiantada das três para as duas.', 'C:Cheguei às três em ponto, como dizia o horário novo.', 'W:Só fiquei sabendo porque a Nessie comentou.', 'M:Eu também teria perdido se não tivesse visto o e-mail.', 0, 'Adiantada = brought forward. The new time was two.'],
  ['C1', 'O vaso já estava trincado antes do jantar. Só a dona, a Cuca, sabia.', 'W:Posso até ter esbarrado nele, mas não notei nada fora do normal.', 'U:Estava impecável até o rabo de alguém chegar perto.', 'B:Se tivesse sido eu, seria o primeiro a assumir.', 1, 'Impecável = flawless. Cuca knew about the crack.'],
  ['C1', 'Ninguém teve notícia do encanador desde que ele recebeu o pagamento.', 'N:Nem preciso dizer que pagar adiantado não foi ideia minha.', 'S:Ele me ligou hoje cedo, todo sem graça pela demora.', 'M:A essa altura ele já deve estar longe.', 1, 'Nobody has heard from him, yet Saci claims he called this morning.'],
]);

const GOSSIP_PT = voices('gp', [
  ['A1', 'W:Não conta pra ninguém, mas eu tenho medo do escuro. Eu durmo com a luz acesa.', 'O Wendigo dorme com a luz acesa.', 'O Wendigo dorme o dia todo.', 'O Wendigo quebrou a luz.', 'Medo do escuro = afraid of the dark. Luz acesa = light on.'],
  ['A1', 'S:A Cuca tem um namorado novo. Ele é muito alto. Ele é uma árvore.', 'O namorado da Cuca é uma árvore.', 'O namorado da Cuca mora numa árvore.', 'O namorado da Cuca cortou uma árvore.', 'Ele é uma árvore = he IS a tree.'],
  ['A1', 'M:Comprei um chapéu lindo ontem. Aí eu lembrei. Eu não tenho cabeça.', 'A Mula não pode usar o chapéu.', 'A Mula perdeu o chapéu.', 'A Mula não tem dinheiro.', 'Não tenho cabeça = I have no head.'],
  ['A2', 'K:O Saci pegou minha toalha emprestada e devolveu molhada. Eu moro num lago, mas poxa!', 'O Saci devolveu a toalha molhada.', 'O Kelpie pegou a toalha do Saci.', 'O Saci nunca devolveu a toalha.', 'Pegar emprestado = borrow. Devolver = give back.'],
  ['A2', 'B:Contei um segredo pro Curupira de manhã. No almoço, a floresta inteira já sabia.', 'O Curupira não sabe guardar segredo.', 'O Curupira contou um segredo ao Boitatá.', 'A floresta almoçou em segredo.', 'Já sabia = already knew. Guardar segredo = keep a secret.'],
  ['A2', 'U:Todo mundo diz que minha sopa é ótima. Só que ninguém nunca terminou. Estranho, né?', 'As pessoas elogiam a sopa, mas não terminam.', 'A sopa é tão boa que sempre acaba.', 'A Cuca nunca fez sopa.', 'Só que = except that / but.'],
  ['B1', 'N:Não era pra você saber, mas o Wendigo anda fazendo balé. E o pior é que ele leva jeito.', 'O Wendigo dança escondido, e dança bem.', 'O Wendigo dá aula de balé.', 'O Wendigo largou o balé.', 'Leva jeito = has a knack for it. Anda fazendo = has been doing.'],
  ['B1', 'S:Falei pra Cuca que amei o corte de cabelo. Ela não tinha cortado. Tinha acabado de acordar.', 'Ele elogiou um corte que não existia.', 'A Cuca acordou o Saci pra cortar o cabelo.', 'A Cuca virou cabeleireira.', 'Tinha acabado de acordar = had just woken up.'],
  ['B1', 'W:Dei de cara com o Kelpie na academia e ele fingiu que não me viu. Eu tenho três metros!', 'O Kelpie ignorou o Wendigo.', 'O Kelpie machucou o rosto na academia.', 'O Wendigo fingiu que malhava.', 'Dar de cara com = bump into. Fingir = pretend.'],
  ['B2', 'K:Não sou de fofocar, mas a Nessie anda usando filtro. Aquele pescoço não é daquele tamanho nem aqui nem na China.', 'A Nessie edita as fotos.', 'A Nessie viajou para a China.', 'A Nessie machucou o pescoço.', 'Nem aqui nem na China = no way, anywhere.'],
  ['B2', 'C:O Boitatá ficou de trazer as velas do bolo. Ele se empolgou. Agora não tem mais bolo.', 'O Boitatá queimou o bolo.', 'O Boitatá levou o bolo embora.', 'O Boitatá esqueceu as velas.', 'Ficou de trazer = was supposed to bring. Se empolgar = get carried away.'],
  ['B2', 'B:O Wendigo jura que superou, mas toda noite ele entra pra ler as avaliações do hotel de gelo.', 'O Wendigo não superou nada.', 'O Wendigo está hospedado no hotel.', 'O Wendigo trabalha escrevendo avaliações.', 'Superar = get over something.'],
  ['C1', 'N:O pedido de desculpas da Mula foi uma aula. Quando vi, quem estava se desculpando era eu.', 'A Mula inverteu a culpa.', 'A Mula deu aula de boas maneiras.', 'A Mula aceitou as desculpas da Nessie.', 'Foi uma aula = it was a masterclass, said ironically.'],
  ['C1', 'W:O tal atalho do Curupira nos custou três horas. E ele ainda teve a cara de pau de cobrar pelo passeio.', 'Eles pagaram para perder tempo.', 'Eles se machucaram no atalho.', 'Eles receberam o dinheiro de volta.', 'Cara de pau = shameless nerve.'],
  ['C1', 'S:Roubar é uma palavra forte. Eu diria que peguei emprestado por tempo indeterminado.', 'O Saci roubou e está enfeitando.', 'O Saci foi roubado.', 'O Saci devolveu na hora.', 'Por tempo indeterminado = indefinitely.'],
]);

const REPLIES_PT = voices('rp', [
  ['A1', 'W:Oi! Eu sou o Wendigo. Muito prazer.', 'O prazer é meu. Não me come, por favor.', 'Estou bem. É terça-feira.', 'Eu sou prazer também.', 'Muito prazer → O prazer é meu.'],
  ['A1', 'U:Você quer mais sopa?', 'Não, obrigado. Tem um olho nela.', 'Sim, eu sou sopa.', 'Eu quero ontem.', 'Não, obrigado = no, thank you.'],
  ['A1', 'S:Você me empresta um sapato?', 'Claro. Só um, né?', 'Eu empresto você ontem.', 'Meu sapato tem 20 anos e mora em Recife.', 'Emprestar = lend. Saci only needs one.'],
  ['A1', 'N:Que horas você acorda?', 'Às sete. Por que você está na minha banheira?', 'Eu acordo na cozinha.', 'Sete horas é muito bonito.', 'Que horas → às sete.'],
  ['A2', 'B:Está quente aqui ou é impressão minha?', 'É você. Você está pegando fogo.', 'Sim, eu queria um chá.', 'A impressora está ali.', 'Impressão minha = just me. Impressora = printer!'],
  ['A2', 'C:Você já se perdeu na floresta?', 'Só quando segui as suas pegadas.', 'Já vou me perder ontem.', 'Não perdi, estava no meu bolso.', 'Se perder = get lost.'],
  ['A2', 'K:Quer carona? Prometo que não te afogo.', 'Valeu, mas prefiro ir a pé.', 'De nada, foi um prazer.', 'Quero, minha carona é azul.', 'Carona = a ride. Ir a pé = walk.'],
  ['A2', 'S:Desculpa o atraso. Estava ventando muito.', 'Saci, você É o vento.', 'Tudo bem, você chegou cedo.', 'Meus pêsames.', 'Ventar = to be windy.'],
  ['B1', 'U:Fala a verdade. Essa poção me envelhece?', 'Imagina! Você não parece ter mais de quatrocentos.', 'A verdade é que envelheci a poção.', 'Depende do que você envelhece, eu acho que sim, bom dia.', 'Imagina! = not at all!'],
  ['B1', 'M:Desculpa, não ouvi. Eu não tenho orelha.', 'Relaxa, eu escrevo.', 'Então eu falo mais baixo.', 'Que bom que você ouviu.', 'Relaxa = no worries.'],
  ['B1', 'B:Sem querer, botei fogo no seu sofá.', 'Tá de brincadeira. De novo?', 'Parabéns! Quando é o casamento?', 'Então senta aí e fica à vontade.', 'Sem querer = by accident. Tá de brincadeira = you’re kidding.'],
  ['B2', 'K:Sem ofensa, mas o seu barco parece facílimo de afundar.', 'Não me ofendi, mas já anunciei a venda.', 'Obrigado, ele afunda sempre que eu peço.', 'Quem ofendeu o barco?', 'Sem ofensa = no offence.'],
  ['B2', 'S:Eu ia te ligar, mas acabou a bateria.', 'Engraçado, você estava on-line agora há pouco.', 'Meus sentimentos à bateria e à família.', 'Então por que você me ligou?', 'Agora há pouco = just a moment ago.'],
  ['B2', 'U:Fique sabendo que eu nunca perdi um concurso de culinária.', 'Claro, os jurados nunca acordaram.', 'Já estou sabendo cozinhar o concurso.', 'Que pena, na próxima você ganha.', 'Fique sabendo = I’ll have you know.'],
  ['C1', 'M:Você podia ao menos ter me olhado nos olhos.', 'Convenhamos, isso nunca seria simples.', 'Olhei, e a cor deles é linda.', 'Ao menos eu usei óculos.', 'Convenhamos = let’s face it.'],
  ['C1', 'C:Com todo o respeito, seu mapa não serve pra nada.', 'Logo você, que anda com o pé virado pra trás?', 'O respeito chega na quinta-feira.', 'Que bom que ele te serviu tão bem.', 'Logo você = you, of all people.'],
]);

export const LIARS: Record<LangCode, LiarCase[]> = { 'en-CA': LIARS_EN, 'pt-BR': LIARS_PT };
export const GOSSIP: Record<LangCode, VoiceItem[]> = { 'en-CA': GOSSIP_EN, 'pt-BR': GOSSIP_PT };
export const REPLIES: Record<LangCode, VoiceItem[]> = { 'en-CA': REPLIES_EN, 'pt-BR': REPLIES_PT };

/** One secret is revealed at the end of each run. Three per creature. */
export const SECRETS: Record<LangCode, Record<CreatureId, [string, string, string]>> = {
  'en-CA': {
    nessie: ['She can’t swim backwards. She’s too proud to ask for help.', 'The famous photo? She hated it. It was her bad side.', 'She has a collection of 214 lost sunglasses.'],
    boitata: ['He has never finished an ice cream.', 'He cries at weddings, and it causes a lot of steam.', 'He is banned from every library in Brazil.'],
    curupira: ['He buys two left shoes. He says it helps.', 'He gave a tourist directions once. The tourist is still walking.', 'He dyes his hair. It’s naturally even redder.'],
    kelpie: ['He is allergic to grass.', 'He has a five-star rating as a taxi. Nobody knows who wrote it.', 'He irons his mane before every scary appearance.'],
    cuca: ['She sleeps once every seven years, and she’s a light sleeper.', 'Her cauldron is actually a rice cooker.', 'She sings lullabies in the shower. The neighbours fall asleep.'],
    wendigo: ['He is a vegetarian on Mondays.', 'He knits. The scarves are tiny, and he won’t say why.', 'He once got his antlers stuck in a revolving door for two days.'],
    saci: ['He owns 73 left socks and zero right ones.', 'He hides your keys. Then he helps you look for them.', 'He has lost every game of hide-and-seek because he can’t stop laughing.'],
    mula: ['She pays full price at the hairdresser.', 'She wins every staring contest. Nobody can prove she blinked.', 'She has a pillow, and she won’t explain it.'],
  },
  'pt-BR': {
    nessie: ['Ela não sabe nadar de costas e tem vergonha de contar.', 'A foto famosa? Ela odiou. Não era o melhor lado dela.', 'Ela guarda 214 óculos de sol perdidos.'],
    boitata: ['Ele nunca terminou um sorvete.', 'Ele chora em casamento, e sobe muito vapor.', 'Ele é proibido de entrar em qualquer biblioteca.'],
    curupira: ['Ele compra dois sapatos esquerdos. Diz que ajuda.', 'Ele ensinou o caminho a um turista. O turista ainda está andando.', 'Ele pinta o cabelo. O natural é ainda mais vermelho.'],
    kelpie: ['Ele tem alergia a capim.', 'Ele tem nota cinco como táxi. Ninguém sabe quem avaliou.', 'Ele faz escova na crina antes de assustar alguém.'],
    cuca: ['Ela dorme uma vez a cada sete anos, e tem sono leve.', 'O caldeirão dela é uma panela de arroz.', 'Ela canta canção de ninar no chuveiro. Os vizinhos dormem.'],
    wendigo: ['Ele é vegetariano às segundas.', 'Ele faz tricô. Os cachecóis são minúsculos, e ele não explica.', 'Ele já ficou dois dias preso numa porta giratória.'],
    saci: ['Ele tem 73 meias esquerdas e nenhuma direita.', 'Ele esconde a sua chave. Depois ajuda a procurar.', 'Ele perde sempre no esconde-esconde porque não para de rir.'],
    mula: ['Ela paga preço cheio no cabeleireiro.', 'Ela ganha toda disputa de encarar. Ninguém prova que piscou.', 'Ela tem um travesseiro e se recusa a explicar.'],
  },
};
