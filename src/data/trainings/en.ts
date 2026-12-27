/** Training banks for people learning English. The formats are explained in ./index.ts. */
export const ORDER = `
A1 | Where do you live? | Onde você mora?
A1 | She doesn't work on Sundays. | Ela não trabalha aos domingos.
A1 | There are two chairs in the kitchen. | Tem duas cadeiras na cozinha.
A1 | I usually have breakfast at seven. | Eu normalmente tomo café às sete.
A1 | What time does the store open? | Que horas a loja abre?
A1 | My brother is taller than me. | Meu irmão é mais alto do que eu.
A1 | Can you help me with this bag? | Você pode me ajudar com esta sacola?
A1 | He is wearing a blue jacket. | Ele está usando uma jaqueta azul.
A2 | We didn't go out last night. | A gente não saiu ontem à noite.
A2 | Did you find your keys? | Você achou suas chaves?
A2 | I have never been to Toronto. | Eu nunca fui a Toronto.
A2 | She was cooking when I arrived. | Ela estava cozinhando quando eu cheguei.
A2 | You should see a doctor. | Você deveria ir ao médico.
A2 | This is the best soup I've ever had. | Esta é a melhor sopa que já tomei.
A2 | How long does it take to get there? | Quanto tempo leva para chegar lá?
A2 | I'm going to visit my parents next week. | Vou visitar meus pais na semana que vem.
A2 | He asked me to close the window. | Ele me pediu para fechar a janela.
B1 | If it rains, we'll stay home. | Se chover, a gente fica em casa.
B1 | I've been living here for five years. | Moro aqui há cinco anos.
B1 | She told me that she was tired. | Ela me disse que estava cansada.
B1 | The bridge was built in 1932. | A ponte foi construída em 1932.
B1 | Do you know where the station is? | Você sabe onde fica a estação?
B1 | I used to play hockey as a kid. | Eu jogava hóquei quando era criança.
B1 | He's the man who sold me the car. | Ele é o homem que me vendeu o carro.
B1 | I'm looking forward to seeing you. | Estou ansioso para te ver.
B1 | It's too cold to go swimming. | Está frio demais para nadar.
B1 | You don't have to pay in advance. | Você não precisa pagar adiantado.
B2 | I wish I had more free time. | Queria ter mais tempo livre.
B2 | If I were you, I'd accept the offer. | Se eu fosse você, aceitaria a proposta.
B2 | She must have forgotten about the meeting. | Ela deve ter esquecido a reunião.
B2 | I'd rather you didn't tell anyone. | Prefiro que você não conte para ninguém.
B2 | He denied having taken the money. | Ele negou ter pegado o dinheiro.
B2 | By the time we arrived, they had left. | Quando a gente chegou, eles já tinham ido embora.
B2 | I had my hair cut yesterday. | Cortei o cabelo ontem (no salão).
B2 | It's high time we made a decision. | Já passou da hora de tomarmos uma decisão.
B2 | The more you practise, the easier it gets. | Quanto mais você pratica, mais fácil fica.
C1 | Not only did he apologize, but he also paid. | Ele não só pediu desculpas como também pagou.
C1 | Had I known, I would have called. | Se eu soubesse, teria ligado.
C1 | Rarely have I seen such dedication. | Raramente vi tanta dedicação.
C1 | What bothers me is the lack of honesty. | O que me incomoda é a falta de honestidade.
C1 | No sooner had we sat down than the phone rang. | Mal nos sentamos, o telefone tocou.
C1 | She is said to have written it in a week. | Dizem que ela escreveu isso em uma semana.
C1 | However hard I try, I can't remember his name. | Por mais que eu tente, não lembro o nome dele.
C1 | Under no circumstances should you open this door. | Em hipótese alguma você deve abrir esta porta.
`;

export const REWRITE = `
A2 | This car is cheaper than that one. | EXPENSIVE | This car is not as ___ that one. | expensive as
A2 | It isn't necessary to bring food. | HAVE | You ___ bring food. | don't have to;do not have to
A2 | I started working here two years ago. | FOR | I have worked here ___. | for two years
A2 | Nobody in the class is taller than Tom. | TALLEST | Tom is ___ in the class. | the tallest;the tallest student;the tallest person
A2 | Why don't we go to the beach? | LET'S | ___ to the beach. | let's go
A2 | The box was so heavy that I couldn't lift it. | TOO | The box was ___ lift. | too heavy to;too heavy for me to
B1 | They make these phones in Japan. | ARE | These phones ___ in Japan. | are made
B1 | "I'm hungry," said Paul. | WAS | Paul said that ___ hungry. | he was
B1 | I last saw her in May. | SINCE | I haven't ___ May. | seen her since
B1 | He smoked in the past, but not now. | USED | He ___ smoke. | used to
B1 | Take an umbrella or you'll get wet. | IF | You'll get wet ___ take an umbrella. | if you don't;if you do not
B1 | Someone stole my bike yesterday. | WAS | My bike ___ yesterday. | was stolen
B1 | "Where do you live?" she asked me. | LIVED | She asked me ___. | where i lived
B1 | It's possible that they are at home. | MIGHT | They ___ at home. | might be
B1 | Waking up early is normal for me. | USED | I'm ___ up early. | used to waking
B1 | The film was so boring that we left. | SUCH | It was ___ film that we left. | such a boring
B1 | I prefer tea to coffee. | RATHER | I would ___ tea than coffee. | rather have;rather drink
B2 | I regret not studying more. | WISH | I ___ more. | wish i had studied;wish i'd studied
B2 | It wasn't a good idea to buy that car. | SHOULD | You ___ that car. | shouldn't have bought;should not have bought
B2 | I'm sure he left early. | MUST | He ___ early. | must have left
B2 | I'm sure she didn't see us. | CAN'T | She ___ us. | can't have seen
B2 | A mechanic repaired my car. | HAD | I ___ by a mechanic. | had my car repaired
B2 | I didn't call because I lost my phone. | WOULD | If I hadn't lost my phone, I ___. | would have called;would've called
B2 | "I didn't break it," said Leo. | DENIED | Leo ___ it. | denied breaking;denied having broken
B2 | "You should rest," the doctor told me. | ADVISED | The doctor ___ rest. | advised me to
B2 | People believe that he is very rich. | BELIEVED | He ___ very rich. | is believed to be
B2 | Although it was raining, we went out. | DESPITE | We went out ___. | despite the rain;despite the fact that it was raining
B2 | The match was cancelled because of the snow. | OFF | They ___ the match because of the snow. | called off
B2 | We have no milk left. | RUN | We ___ milk. | have run out of;'ve run out of;ran out of
B2 | It's not worth arguing with him. | POINT | There's ___ with him. | no point arguing;no point in arguing
C1 | I had only just arrived when it started. | SOONER | No ___ than it started. | sooner had i arrived
C1 | You must not tell anyone under any circumstances. | SHOULD | Under no circumstances ___ anyone. | should you tell
C1 | If you need help, call me. | SHOULD | ___ help, call me. | should you need
C1 | He was so angry that he couldn't speak. | ANGER | Such ___ that he couldn't speak. | was his anger
C1 | I never thought she would win. | OCCURRED | It never ___ that she would win. | occurred to me
C1 | Everyone except Ana passed the exam. | EXCEPTION | With ___ Ana, everyone passed the exam. | the exception of
C1 | They will probably cancel the flight. | LIKELY | The flight ___ cancelled. | is likely to be
C1 | I can't tolerate his attitude any longer. | PUT | I can't ___ his attitude any longer. | put up with
C1 | We didn't realize the problem until later. | LATER | Only ___ realize the problem. | later did we
C1 | He pretended that he hadn't seen me. | HAVING | He denied ___ me. | having seen
`;

export const WORDS = `
A2 | She is a very good ___. She paints every day. | PAINT | painter
A2 | Be ___! The floor is wet. | CARE | careful
A2 | It was a ___ day, so we wore sunglasses. | SUN | sunny
A2 | He speaks English very ___. | SLOW | slowly
A2 | This chair is not very ___. | COMFORT | comfortable
A2 | We had a long ___ about music. | CONVERSE | conversation
B1 | I'm sorry, but that's ___. Nobody can do it. | POSSIBLE | impossible
B1 | The ___ of the new school took three years. | BUILD | building
B1 | He felt great ___ when he heard the news. | HAPPY | happiness
B1 | You need to make a ___ before Friday. | DECIDE | decision
B1 | The bus is ___ late, so take the train. | USUAL | usually
B1 | She gave me some useful ___ about the city. | INFORM | information
B1 | ___, the store was already closed. | FORTUNATE | unfortunately
B1 | His ___ surprised everyone at the party. | ARRIVE | arrival
B1 | We watched an ___ film about space. | INTEREST | interesting
B1 | Swimming is good for your ___. | HEALTHY | health
B2 | There has been a lot of ___ about the new law. | DISCUSS | discussion
B2 | Her ___ to the team is clear to everyone. | COMMIT | commitment
B2 | The hotel was good, but the service was ___. | SATISFY | unsatisfactory
B2 | It was ___ of him to leave the door open. | RESPONSIBLE | irresponsible
B2 | The doctor asked about the ___ of the pain. | STRONG | strength
B2 | We need to find an ___ solution. | EFFECT | effective
B2 | I ___ you. I thought you said Tuesday. | UNDERSTAND | misunderstood
B2 | The ___ between the two brothers is amazing. | SIMILAR | similarity
B2 | He apologized for his ___. | POLITE | impoliteness
B2 | The results were ___ better than last year. | CONSIDER | considerably
B2 | Many people are worried about ___. | EMPLOY | unemployment
B2 | She has the ___ to learn very fast. | ABLE | ability
B2 | The team needs strong ___. | LEADER | leadership
C1 | The report was ___ by the lack of data. | WEAK | weakened
C1 | His argument was simple but ___. | CONVINCE | convincing
C1 | The ___ of the river makes it dangerous. | DEEP | depth
C1 | They ___ how hard the job would be. | ESTIMATE | underestimated
C1 | Her ___ of the facts was fair. | INTERPRET | interpretation
C1 | The decision was met with widespread ___. | APPROVE | disapproval
C1 | It is ___ that he will accept the offer. | CONCEIVE | inconceivable
C1 | The city has ___ a lot in ten years. | MODERN | modernized;modernised
C1 | We should not ___ the problem. | SIMPLE | oversimplify;simplify
C1 | The rules are open to ___. | ABUSIVE | abuse
C1 | Costs rose ___ after the change. | SIGNIFICANCE | significantly
`;

export const PAIRS = `
A1 | I ___ breakfast at eight. | have | make up | take out | do | Café da manhã se "have": have breakfast.
A1 | She ___ her homework after school. | does | makes | takes | gets | Tarefa se "do": do homework.
A1 | Can I ___ a photo of you? | take | make | do | catch | Foto se "take": take a photo.
A1 | We ___ a party on Saturday. | are having | are doing | are taking | are getting | Festa se "have": have a party.
A1 | I ___ the bus to work. | take | make | go | drive in | Ônibus: take the bus.
A1 | Please ___ quiet. | be | stay with | make | do | Pedir silêncio: be quiet.
A2 | Don't ___ so much noise! | make | do | have | take | Barulho se "make": make noise.
A2 | I need to ___ a phone call. | make | do | take off | give | Ligar: make a phone call.
A2 | He ___ a lot of mistakes. | makes | does | commits to | has made of | Errar: make a mistake. "Do a mistake" não existe.
A2 | Let's ___ a break. | take | make | do | give | Pausa: take a break.
A2 | They ___ married last year. | got | became with | were getting | made | Casar: get married.
A2 | I'm ___ a cold. | catching | taking | making | doing | Pegar um resfriado: catch a cold.
A2 | Could you ___ me a favour? | do | make | give | take | Favor se "do": do me a favour.
A2 | She ___ a lot of money. | makes | does | wins | receives of | Ganhar dinheiro trabalhando: make money.
A2 | It's raining ___. | heavily | strongly | hardly | highly | Chuva forte: heavy rain, rain heavily.
A2 | I ___ my friends every weekend. | hang out with | hang on with | go out of | stay up with | Sair com amigos: hang out with.
B1 | We need to ___ a decision soon. | make | do | give out | put | Decidir: make a decision.
B1 | Please ___ attention to the signs. | pay | give | make | put | Prestar atenção: pay attention.
B1 | He ___ his job last month. | lost | missed | wasted | dropped down | Perder o emprego: lose your job.
B1 | I almost ___ the train. | missed | lost | wasted | failed | Perder transporte: miss the train.
B1 | Stop ___ time on that game. | wasting | losing | missing | spending off | Desperdiçar tempo: waste time.
B1 | She's a ___ smoker. | heavy | strong | fat | hard | Quem fuma muito: a heavy smoker.
B1 | I'd like to ___ an appointment. | make | mark | do | take | Marcar consulta: make an appointment.
B1 | It ___ on the weather. | depends | depends of | is depending | depends to | Depend sempre com "on".
B1 | You have to ___ the rules. | follow | accompany | walk | obey to | Seguir regras: follow the rules.
B1 | He told me a ___ lie. | big | heavy | strong | long | Mentira grande: a big lie.
B1 | They ___ a conversation in the hall. | had | made | did | took | Conversar: have a conversation.
B1 | My plans ___ through at the last minute. | fell | dropped | took | made | Não dar certo: fall through.
B1 | Let's ___ in touch. | keep | hold | save | continue | Manter contato: keep in touch.
B2 | The company ___ a profit this year. | made | did | won | gained up | Lucrar: make a profit.
B2 | We should ___ advantage of the good weather. | take | make | get | have | Aproveitar: take advantage of.
B2 | She ___ a strong impression on the judges. | made | did | gave to | caused | Causar impressão: make an impression.
B2 | I ___ the conclusion that he was right. | came to | arrived | got in | took | Concluir: come to the conclusion.
B2 | There is a ___ chance of snow. | slight | thin | light | little | Pequena chance: a slight chance.
B2 | He is ___ aware of the risks. | well | strongly | highly to | heavily | Bem ciente: well aware.
B2 | The plan has ___ disadvantages. | serious | heavy | strong | thick | Combinação natural: serious disadvantages.
B2 | They ___ an agreement after two days. | reached | arrived | did | caught | Chegar a um acordo: reach an agreement.
B2 | I ___ doubt that he'll come. | seriously | strongly on | heavily | largely | Duvidar muito: seriously doubt.
B2 | We need to ___ the deadline. | meet | arrive | touch | attend | Cumprir prazo: meet the deadline.
B2 | You should ___ account of the cost. | take | make | have | put | Levar em conta: take account of.
B2 | She ___ a complaint about the noise. | made | did | gave | put on | Reclamar: make a complaint.
B2 | He's ___ a tough time at work. | going through | passing for | going over | passing by | Passar por algo difícil: go through.
B2 | The news ___ as a shock. | came | arrived | fell down | went | Ser um choque: come as a shock.
C1 | The proposal ___ serious concerns. | raises | rises | lifts | arises | Levantar preocupações: raise concerns. "Rise" não leva objeto.
C1 | The evidence ___ to a different cause. | points | shows | indicates | aims | Point to: indicar.
C1 | It's a ___ belief that carrots improve eyesight. | widespread | large | wide | spread | Crença comum: a widespread belief.
C1 | They were ___ opposed to the idea. | strongly | heavily | hardly | deeply in | Muito contra: strongly opposed.
C1 | The two reports ___ a sharp contrast. | present | make up | do | put off | Combinação formal: present a sharp contrast.
C1 | He ___ to the temptation. | gave in | gave up | gave out | gave off | Ceder: give in to.
C1 | We must ___ the consequences. | face | front | encounter with | look | Encarar as consequências: face the consequences.
C1 | Her work has ___ the way for others. | paved | opened | cleaned | walked | Abrir caminho: pave the way.
C1 | The law comes into ___ in May. | force | power | action | validity of | Entrar em vigor: come into force.
C1 | It ___ without saying that we'll help. | goes | comes | stays | runs | Nem precisa dizer: it goes without saying.
C1 | The talks ended in ___. | deadlock | dead line | stopping | dead stop | Impasse: deadlock.
C1 | He has a ___ interest in the outcome. | vested | dressed | invested | covered | Interesse próprio: a vested interest.
`;

export const CLOZE = `
A1 | Uma família | My name {is} Carla and I live {in} Ottawa. I have two brothers. One {of} them is a cook. He works {at/in} a small restaurant. On Sundays, we have lunch together and he cooks {for} us.
A2 | O fim de semana | Last Saturday we {went} to the lake. It {was} very hot, so we stayed {in} the water all afternoon. We forgot {to} bring lunch, but there was {a} small café near the beach. We got home {at/around/after/before/by} nine.
A2 | Mudança | I have lived here {since} March. The apartment is smaller {than} my old one, but it is close {to} work. There isn't {any/much} noise at night. The only problem is the kitchen: it's {too/so/very} small for two people.
B1 | Entrevista | I'm interested {in} this job because I enjoy working {with} people. I have been a receptionist {for} three years. Before that, I {used} to work in a bookstore. I'm good {at} solving problems and I don't mind working {on} weekends. If you {have/need} any questions, please let me know.
B1 | O voo | Our flight was delayed {because} of the snow. We had {to} wait six hours at the airport. When we finally got {on} the plane, everyone was tired. I fell asleep {as} soon as I sat down and didn't wake {up} until we landed. It was the longest day {of} my life.
B1 | Correr | I started running a year {ago}. At first I couldn't run {for} more than five minutes without stopping. Now I run three times {a/per/every/each} week. I'm not as fast {as} my friends, but I feel much {better/healthier/stronger} than before. The secret is not {to} give up.
B2 | Trabalho remoto | Working from home has changed the {way} we live. On the one {hand}, people save time. On the other, it is harder to switch {off} at the end of the day. Those {who/that} live alone may go a whole week {without} talking to anyone. In {spite} of this, few would go back {to} the office full time.
B2 | O museu | The museum, {which} opened in 1912, is about to close. It has been losing money {for} years, and the city can no {longer} afford to repair the roof. Had it {been} better advertised, it might {have} survived. A group of neighbours is trying to raise money {to} save it, but time is running {out}.
B2 | Dormir | Most adults need at {least} seven hours of sleep, yet many get far {less/fewer}. Lack {of} sleep affects memory as well {as} mood. If you find it hard to fall asleep, try putting your phone {away/down} an hour before bed. It may {not} solve the problem, but it's worth {trying}.
C1 | Cidades | It is often taken {for} granted that cities are bad for nature. {Yet/But/However} some species do better there than {in} the countryside. Foxes, {for} instance, have learned to cross roads at night, when there is hardly {any} traffic. {Not} only do they find food easily, but they also have {few/fewer/no} enemies to worry {about}.
C1 | Uma carta | I am writing with regard {to} your article on public libraries. {While/Although/Though/Whereas} I agree that budgets are tight, I take issue {with} the claim that nobody uses them. Far {from} being empty, my local branch is full every evening. {Were} it to close, students would have nowhere {to} study. It is a price not worth {paying}.
C1 | Memória | {What} we remember is rarely {what} happened. Each time a memory is brought {back/up}, it is slightly rewritten, {so} that the version we trust most may be the {least} accurate. This does not mean we are lying; {rather/instead}, it is simply how the brain {makes} sense of the past.
`;

export const SOUNDS = `
A1 | ship | sheep | O "i" de ship é curto e relaxado. O de sheep é longo, com os lábios esticados.
A1 | bit | beat | Bit é curto. Beat é longo, como o "i" de "vida".
A1 | live | leave | Live tem "i" curto. Leave tem "i" longo.
A1 | three | tree | Em three a ponta da língua sai entre os dentes.
A1 | hat | hot | Hat tem a boca bem aberta e esticada. Hot é aberto, no fundo da boca.
A1 | bad | bed | Bad abre mais a boca. Bed é como o "é" de "café".
A1 | rat | hat | O R inglês não encosta em lugar nenhum. O H é só ar, como o nosso "rr".
A2 | full | fool | Full é curto. Fool é longo, com os lábios bem arredondados.
A2 | man | men | Man abre mais. Men é "é" fechado.
A2 | think | sink | Em think, a língua entre os dentes. Em sink, atrás deles.
A2 | cat | cut | Cat é aberto e esticado. Cut é curto, no meio da boca.
A2 | slip | sleep | Slip é curto. Sleep é longo.
A2 | walk | work | Walk tem "ó" aberto. Work tem o R enrolado no meio.
A2 | thirteen | thirty | Em thirteen a força vai no fim. Em thirty, no começo.
A2 | want | won't | Want é aberto. Won't soa "uount".
A2 | sun | song | Sun termina na ponta da língua. Song termina no fundo da garganta.
A2 | food | foot | Food é longo e termina em D. Foot é curto e termina em T.
B1 | bet | bat | Bet é "é". Bat abre bem mais a boca.
B1 | thing | thin | Thing termina no nariz, com a língua atrás. Thin termina na frente.
B1 | sit | seat | Sit é curto. Seat é longo.
B1 | pull | pool | Pull é curto. Pool é longo.
B1 | chip | cheap | Chip é curto. Cheap é longo.
B1 | they | day | Em they a língua fica entre os dentes e vibra.
B1 | mouth | mouse | Mouth termina com a língua entre os dentes.
B1 | bag | back | Antes de G a vogal fica mais longa.
B1 | ice | eyes | Eyes termina com som de Z e a vogal é mais longa.
B1 | vet | wet | Vet: dentes no lábio. Wet: lábios em bico.
B1 | caught | cut | Caught é longo e arredondado. Cut é curto.
B1 | low | law | Low termina em "u". Law fica parado em "ó".
B2 | cold | called | Cold soa "cou-ld". Called tem "ó".
B2 | price | prize | Prize termina em Z e a vogal dura mais.
B2 | breath | breathe | Breath tem "é" curto. Breathe tem "i" longo e o som final vibra.
B2 | worth | worse | Worth termina com a língua entre os dentes.
B2 | hurt | heart | Hurt tem o R no meio da boca. Heart abre: "hart".
B2 | later | letter | Later soa "lei". Letter soa "lé".
B2 | tests | text | Tests termina em "sts". Text termina em "kst".
B2 | than | then | Than abre mais a boca, quando recebe força.
C1 | desert | dessert | Desert tem força no começo. Dessert, no fim.
C1 | personal | personnel | Personal tem força no começo. Personnel, no fim.
C1 | loose | lose | Loose termina em S. Lose termina em Z.
`;
