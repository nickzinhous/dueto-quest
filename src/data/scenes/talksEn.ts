/** Conversations for the Listening path. Same format as ./en.ts; [Name] marks who is speaking, so each person gets a voice. */
export const EN_TALKS = `
# A1 | audio | Comida | Dois cafés | Entender um pedido no balcão.
[Mia] Hi! What can I get you? [Leo] A large coffee and a small tea, please. [Mia] Milk in the coffee? [Leo] No, thanks. Just sugar. [Mia] Okay. That's six dollars. [Leo] Here you go. Oh, and one cookie! [Mia] Then it's eight dollars.
? What does Leo drink with his coffee? | Sugar | Milk | Milk and sugar | Nothing | "No, thanks. Just sugar."
? How much does Leo pay in the end? | Eight dollars | Six dollars | Two dollars | Sixteen dollars | O biscoito fez a conta subir de seis para oito.
v "Here you ___," he says, and gives her the money. | go | come | take | do | "Here you go" acompanha o gesto de entregar algo.
g ___ I get a small tea, please? | Can | Do | Am | Have | Pedido: Can I get...?
d A large coffee and a small tea, please. | Um café grande e um chá pequeno, por favor.
s No milk, thanks. Just sugar. | Sem leite, obrigado. Só açúcar. | "Just" perde o t antes de "sugar": jus-sugar.

# A1 | audio | Trabalho | Que horas você entra? | Entender horários do dia a dia.
[Ana] What time do you start work, Ben? [Ben] At seven. I get up at five thirty. [Ana] That's early! Do you drive? [Ben] No, I take the bus at six fifteen. I sleep on the bus. [Ana] And when do you finish? [Ben] At three. The afternoon is all mine.
? What does Ben do on the bus? | He sleeps | He works | He reads | He eats | "I sleep on the bus."
? When is Ben free? | In the afternoon | In the morning | At six fifteen | At night only | Ele sai às três: a tarde é toda dele.
v I ___ up at five thirty. | get | go | do | make | Get up = levantar.
g When ___ you finish? | do | are | does | is | Pergunta no presente com "you": do.
d I take the bus at six fifteen. | Pego o ônibus às seis e quinze.
s What time do you start work? | Que horas você começa a trabalhar? | "What time do you" sai quase como "wa-taim-dyu".

# A1 | audio | Família | A foto do casamento | Descobrir quem é quem na foto.
[Zoe] Is this your family? [Dan] Yes, it's my brother's wedding. He's the tall one with the glasses. [Zoe] And who's the woman in the green dress? [Dan] That's my mother. My sister took the photo, so she isn't in it. [Zoe] Where are you? [Dan] Behind the cake. I was hungry.
? Why can't we see Dan's sister? | She took the photo | She was not invited | She is behind the cake | She was late | "My sister took the photo."
? Who wears glasses? | Dan's brother | Dan | Dan's mother | Zoe | "The tall one with the glasses."
v My mother is the woman ___ the green dress. | in | on | with a | at | Para roupa, usa-se "in": in the green dress.
g That's my ___ wedding. | brother's | brother | brothers | of brother | Posse: brother's.
d My mother is wearing a green dress. | Minha mãe está usando um vestido verde.
s He's the tall one with the glasses. | Ele é o alto de óculos. | O "l" de "tall" é escuro, no fundo da boca.

# A1 | audio | Saúde | No dentista | Marcar um horário por telefone.
[Clinic] Good morning, City Dental. [Raj] Hi, I need to see a dentist. My tooth hurts. [Clinic] I'm sorry to hear that. Can you come today at four? [Raj] I work until five. [Clinic] We have tomorrow at eight thirty. [Raj] Perfect. My name is Raj Patel. [Clinic] See you tomorrow, Mr. Patel. Don't eat anything cold!
? Why doesn't Raj go today? | He is working at four | The clinic is closed | His tooth is better | He has no car | "I work until five."
? When is his appointment? | Tomorrow at 8:30 | Today at 4:00 | Today at 5:00 | Tomorrow at 4:00 | "Tomorrow at eight thirty" e ele aceita.
v My tooth ___. | hurts | pains me it | is hurt of | sick | "My tooth hurts" = meu dente dói.
g I need ___ a dentist. | to see | see | seeing | to seeing | Need + to + verbo.
d Can you come tomorrow at eight thirty? | Você pode vir amanhã às oito e meia?
s Hi, I need to see a dentist, please. | Oi, preciso ir ao dentista, por favor. | "Need to" vira "nee-tuh".

# A1 | audio | Casa | Cadê a chave? | Seguir pistas para achar um objeto.
[Kim] I can't find my keys! [Tom] Are they in your bag? [Kim] No. I looked twice. [Tom] On the table? [Kim] Only my phone is on the table. [Tom] Check your jacket. The blue one, not the black one. [Kim] The blue one is in the car... and the car is locked. [Tom] Oh no.
? What is the real problem at the end? | The keys may be in the locked car | The phone is lost | The jacket is dirty | The car is not theirs | A jaqueta azul está no carro trancado.
? What is on the table? | Kim's phone | The keys | The bag | A black jacket | "Only my phone is on the table."
v I looked ___. That's two times. | twice | second | double | two | Twice = duas vezes.
g Are ___ in your bag? | they | it | them | the | "Keys" é plural: they.
d The blue jacket is in the car. | A jaqueta azul está no carro.
s I can't find my keys anywhere. | Não acho minhas chaves em lugar nenhum. | "Can't" tem a vogal longa e tensa; "can" é fraco.

# A2 | audio | Viagem | Check-in complicado | Resolver um problema no hotel.
[Desk] Welcome! Can I have your name? [Nora] Nora Silva. I booked a double room for two nights. [Desk] I have you here, but for one night. [Nora] That's strange. I have the email on my phone. Look. [Desk] You're right, sorry about that. The double is taken tomorrow, but I can move you to a bigger room at the same price. [Nora] With a view? [Desk] Of the parking lot, I'm afraid. [Nora] I'll take it.
? What was wrong with the booking? | It showed one night, not two | It had the wrong name | It was for another hotel | The price was higher | O sistema mostrava só uma noite.
? What is not so good about the new room? | The view | The price | The size | The bed | "Of the parking lot, I'm afraid."
v I ___ a room for two nights. | booked | marked | wrote | put | Book a room = reservar.
g I can move you to a ___ room. | bigger | more big | biggest | big than | Comparativo curto: bigger.
d I booked a double room for two nights. | Reservei um quarto de casal por duas noites.
s There's a mistake in my booking. | Há um erro na minha reserva. | "Mistake in my" emenda: mistay-kin-my.

# A2 | audio | Dinheiro | A devolução | Trocar uma compra sem nota.
[Clerk] Hi, how can I help? [Omar] I bought these headphones on Friday and the left side doesn't work. [Clerk] Do you have the receipt? [Omar] I lost it, but I paid by card. [Clerk] That's fine. I can find it with your card. Do you want a new pair or your money back? [Omar] What if the new pair breaks too? [Clerk] Then bring them back. You have thirty days. [Omar] Okay, a new pair, please.
? How does the clerk solve the missing receipt? | By using his card | By calling the bank | By asking for a photo | By refusing to help | "I can find it with your card."
? What does Omar choose? | A new pair | His money back | A repair | A different brand | "Okay, a new pair, please."
v Can I get my money ___? | back | again | return | behind | Get your money back = receber o dinheiro de volta.
g What if the new pair ___ too? | breaks | will break | broke down it | breaking | "What if" + presente para uma possibilidade real.
d I lost the receipt, but I paid by card. | Perdi a nota, mas paguei no cartão.
s I'd like to return these, please. | Gostaria de devolver estes, por favor. | "I'd like to" sai como "aid-laik-tuh".

# A2 | audio | Gente | O fim de semana | Entender uma história contada no trabalho.
[Eve] How was your weekend? [Sam] Terrible. We drove three hours to the lake, and it rained the whole time. [Eve] Oh no. So you stayed inside? [Sam] We tried. The roof leaked, so we slept in the car. [Eve] That sounds awful. [Sam] Actually, the kids loved it. They want to go back and sleep in the car again.
? Why did they sleep in the car? | Water came into the house | They got lost | The house was full | The kids asked to | "The roof leaked": o telhado vazou.
? What did the kids think? | They had a great time | They were cold | They were bored | They wanted a hotel | "The kids loved it."
v It rained the ___ time. | whole | all | every | complete of | The whole time = o tempo todo.
g We ___ three hours to the lake. | drove | drived | driven | were drive | Passado de drive: drove.
d We slept in the car because it rained. | Dormimos no carro porque choveu.
s Actually, the kids loved it. | Na verdade, as crianças adoraram. | "Actually" é "na verdade", não "atualmente".

# A2 | audio | Trabalho | Primeiro cliente bravo | Acompanhar um pedido de ajuda entre colegas.
[Ivy] Can you help me? There's a customer on the phone, and he's really angry. [Max] What happened? [Ivy] We sent him the wrong size. Twice. [Max] Ouch. Say sorry first, then ask him what he needs by when. [Ivy] He needs it for a wedding on Saturday. [Max] Then I'll take it to him myself. Tell him that. [Ivy] You're a hero. [Max] I just live near him.
? Why is the customer angry? | He got the wrong size two times | He paid too much | Nobody answered the phone | The wedding was cancelled | "We sent him the wrong size. Twice."
? How will he get the right size? | Max will deliver it | He will pick it up | It will come by mail | Ivy will drive there | "I'll take it to him myself."
v He needs it ___ Saturday, for a wedding. | by | until | since | in | By = até, como prazo final.
g I'll take it to him ___. | myself | me | my own | mine | Reflexivo: eu mesmo.
d We sent him the wrong size twice. | Mandamos o tamanho errado duas vezes.
s I'm so sorry about that. Let me fix it. | Sinto muito por isso. Deixe-me resolver. | "Let me" vira "lemme" na fala rápida.

# A2 | audio | Cidade | O caminho mais curto | Seguir direções com mudança de rota.
[Gus] Is the museum far? [Lin] It's a twenty-minute walk. You can take the tram, but it's not running today. [Gus] Then I'll walk. [Lin] Go down this street and cross the bridge. Don't follow the signs, they take you the long way. After the bridge, look for a yellow door. [Gus] Is that the museum? [Lin] No, that's the best bakery in town. The museum is next door.
? Why can't Gus take the tram? | It isn't working today | It's too expensive | It's too far | It's full | "It's not running today."
? What is behind the yellow door? | A bakery | The museum | A bridge | A station | "That's the best bakery in town."
v The tram isn't ___ today. | running | walking | driving | passing | Transporte "runs" quando está em operação.
g The museum is ___ to the bakery. | next | near | beside | close | Next to = ao lado de.
d Cross the bridge and look for a yellow door. | Atravesse a ponte e procure uma porta amarela.
s Is it far from here, or can I walk? | É longe daqui, ou dá para ir a pé? | A voz sobe em "here" e desce em "walk".

# B1 | audio | Casa | Dividindo a casa | Acompanhar uma conversa difícil sobre tarefas.
[Jade] Can we talk about the kitchen? [Will] If it's about the dishes, I was going to do them tonight. [Jade] You said that on Tuesday. It's not just the dishes. I feel like I'm the only one who notices. [Will] That's fair. Honestly, I don't see the mess until you mention it. [Jade] What if we split it by room instead of by day? [Will] So I'd always have the bathroom? [Jade] You'd always have the kitchen.
? What bothers Jade most? | Being the only one who notices the mess | The colour of the kitchen | Will's cooking | The rent | "I'm the only one who notices."
? What does Jade suggest? | Each person takes care of a room | They hire a cleaner | They take turns every day | Will moves out | "Split it by room instead of by day."
v That's ___. I should do more. | fair | just right to | equal | correctly | "That's fair" = é justo, tem razão.
g I ___ going to do them tonight. | was | am be | have | did | Was going to = ia fazer, mas não fez.
d I feel like I'm the only one who notices. | Sinto que sou o único que percebe.
s What if we split it by room instead? | E se a gente dividir por cômodo? | "What if we" sai junto: wa-ti-fwee.

# B1 | audio | Trabalho | A entrevista | Entender o que o entrevistador quer saber.
[Host] Tell me about a time something went wrong. [Bea] Sure. Last year I sent a price list to the wrong client. [Host] What did you do? [Bea] I called them right away, before they could open it, and I told my manager. Then I set up a check, so two people look at every list now. [Host] And did it happen again? [Bea] Not to me. But we caught three others in the first month.
? What does the answer show about Bea? | She fixes the cause, not just the mistake | She blames other people | She hides problems | She never makes mistakes | Ela criou uma checagem para todos.
? What happened in the first month of the new check? | It stopped three mistakes | It was cancelled | Bea made it worse | Clients complained | "We caught three others."
v I called them right ___. | away | off | now then | forward | Right away = imediatamente.
g I set up a check ___ two people look at every list. | so | for | because of | that why | So (that) indica finalidade.
d I told my manager before they could open it. | Avisei meu gerente antes que pudessem abrir.
s Let me give you a concrete example. | Deixe-me dar um exemplo concreto. | Boa frase para ganhar tempo numa entrevista.

# B1 | audio | Viagem | Escala perdida | Entender opções no balcão da companhia.
[Agent] You've missed your connection, but I can put you on the seven a.m. flight. [Paul] Is there anything tonight? [Agent] Only through Chicago, and you'd arrive at two in the morning. [Paul] And if I take the morning one, do you cover the hotel? [Agent] We do, since the delay was ours. Meals too. [Paul] Then it's an easy choice. I'd rather sleep. [Agent] Here's your voucher. The shuttle leaves from door five.
? Why does the airline pay for the hotel? | The delay was its fault | Paul is a frequent flyer | The hotel is cheap | Paul has insurance | "We do, since the delay was ours."
? What does Paul decide? | To fly in the morning | To go through Chicago | To take a bus | To ask for a refund | "I'd rather sleep."
v Do you ___ the hotel? | cover | pay of | hide | charge up | Cover = arcar com o custo.
g I'd rather ___. | sleep | to sleep | sleeping | slept | Would rather + verbo sem "to".
d You've missed your connection, I'm afraid. | Infelizmente, você perdeu sua conexão.
s Is there anything earlier than that? | Tem algo mais cedo que isso? | "Is there anything" emenda: iz-ther-enything.

# B1 | audio | Tecnologia | O golpe do entregador | Perceber sinais de um golpe.
[Lara] A guy just called saying my package is stuck and I have to pay two dollars. [Theo] Did you order anything? [Lara] That's the thing, I did. So it sounded real. [Theo] Did he ask for your card number? [Lara] He sent a link. The page looked exactly like the real one. [Theo] Two dollars isn't what they want. They want the card. [Lara] I typed everything except the code on the back. [Theo] Call the bank anyway. Now.
? Why did Lara almost believe it? | She was really waiting for a package | She knew the caller | It was cheap | The bank called her | "That's the thing, I did."
? What do the scammers really want? | Her card details | Two dollars | Her package | Her address | "Two dollars isn't what they want."
v My package is ___ at customs. | stuck | caught up | closed | stopped up | Stuck = preso, parado.
g I typed everything ___ the code. | except | unless | but not of | without | Except = exceto.
d The page looked exactly like the real one. | A página era igualzinha à verdadeira.
s Something about this doesn't feel right. | Alguma coisa aqui não parece certa. | Ênfase em "right".

# B1 | audio | Saúde | Voltar a correr | Acompanhar conselhos de uma amiga.
[Pia] I used to run every day. Now I can't even finish the stairs. [Jon] How long has it been? [Pia] Two years. I signed up for a race in March to force myself. [Jon] That's brave. Just don't start where you stopped. [Pia] What do you mean? [Jon] Walk one minute, run one minute. It feels silly, and that's the point. If it's too easy, you'll come back tomorrow.
? Why should the first training feel easy? | So she keeps doing it | Because the race is short | To avoid the rain | Because she is ill | "If it's too easy, you'll come back tomorrow."
? What does "don't start where you stopped" mean? | Don't try your old pace right away | Start at a new place | Don't stop at the stairs | Never stop running | Não tente voltar no ritmo antigo.
v I ___ up for a race in March. | signed | wrote | put | made | Sign up for = inscrever-se.
g I ___ to run every day. Now I don't. | used | use | was used | am used | Used to = costumava.
d It feels silly, and that's the point. | Parece bobo, e é essa a ideia.
s I'm trying to get back into running. | Estou tentando voltar a correr. | "Get back into" emenda: ge-ba-kinto.

# B2 | audio | Trabalho | Quem fica com o crédito | Perceber tensão por trás da cortesia.
[Rita] Great presentation. I noticed my charts made it in. [Neil] They did. They were exactly what we needed. [Rita] I would've loved a mention, though. [Neil] I thought I said "the team". [Rita] You did. The team was me, on a Sunday. [Neil] Point taken. I'll write to Karen and set the record straight. [Rita] I'd appreciate that. It's not about the applause. It's about who gets asked next time.
? What is Rita really worried about? | Missing future opportunities | Working on Sundays | The quality of the charts | Karen's opinion of Neil | "It's about who gets asked next time."
? How does Neil react in the end? | He accepts the criticism and will act | He denies using the charts | He gets offended | He blames Karen | "Point taken. I'll write to Karen."
v I'll set the ___ straight. | record | story | line | paper | Set the record straight = esclarecer os fatos.
g I would've loved ___ mentioned. | to be | being of | be | been | Would love + to + verbo; na passiva, to be mentioned.
d It's not about the applause, it's about who gets asked. | Não é pelo aplauso, é por quem é chamado.
s I'd appreciate it if you mentioned my work. | Eu agradeceria se você mencionasse meu trabalho. | Tom firme e calmo, sem subir a voz no fim.

# B2 | audio | Debate | Câmeras na escola | Distinguir duas posições em um debate.
[Host] Should schools have cameras in classrooms? [Vera] If it stops one act of violence, it's worth it. [Host] Hugo, you disagree. [Hugo] I don't dispute the goal. I dispute the evidence. Cameras tell you what happened, not why, and they've rarely prevented anything. [Vera] So we do nothing? [Hugo] We hire counsellors. They're cheaper than the footage nobody watches. [Vera] You can do both. [Hugo] With whose budget?
? What do both speakers agree on? | The goal of keeping students safe | The need for cameras | The cost of footage | The number of counsellors | "I don't dispute the goal."
? What is Hugo's main objection? | Cameras don't prevent much | Cameras are illegal | Students dislike them | Teachers refuse them | "They've rarely prevented anything."
v I don't ___ the goal. | dispute | discuss with | fight | argue on | Dispute = contestar.
g They've rarely ___ anything. | prevented | prevent | preventing | been prevent | Present perfect: have + particípio.
d Cameras tell you what happened, not why. | As câmeras dizem o que houve, não o porquê.
s I see the appeal, but where's the evidence? | Entendo o apelo, mas cadê a evidência? | Destaque "evidence".

# B2 | audio | Gente | Conselho não pedido | Entender o que a pessoa queria ouvir.
[Fay] So that's it. After nine years, I quit. [Cole] Do you have something lined up? [Fay] No. And before you say it, I know. [Cole] I wasn't going to say anything. [Fay] You had the face. [Cole] I have one face. Look, are you after advice, or do you want me to just listen? [Fay] Listen. Then maybe advice. On Thursday. [Cole] Thursday it is. Tell me about the last day.
? What does "something lined up" refer to? | Another job | A party | A queue | A lawyer | Have something lined up = já ter algo engatilhado.
? What does Cole do well here? | He asks what kind of support she needs | He tells her she is wrong | He finds her a job | He changes the subject | "Are you after advice, or do you want me to just listen?"
v Are you ___ advice? | after | behind | up to | for | Be after something = estar querendo algo.
g I ___ going to say anything. | wasn't | didn't | haven't | don't | Was/were going to para uma intenção.
d Do you want advice, or should I just listen? | Você quer conselho ou só que eu escute?
s Before you say it, I know. | Antes que você diga, eu sei. | Pausa depois de "it".

# B2 | audio | Dinheiro | Comprar ou alugar | Acompanhar um raciocínio financeiro com ressalvas.
[Joy] Everyone tells me rent is money down the drain. [Eli] It's a catchy line, but so is interest, and nobody says that. [Joy] At least with a mortgage you own something in the end. [Eli] True, provided you stay long enough. If you move within five years, the fees can wipe out the gain. [Joy] So renting is smarter? [Eli] I'm not saying that. I'm saying it depends on how long you'll stay, not on a slogan.
? When may buying be a bad deal, according to Eli? | When you move again soon | When you stay for decades | When rent goes up | When prices are low | "If you move within five years, the fees can wipe out the gain."
? What is Eli's attitude to the popular saying? | It's too simple | It's completely true | It's illegal | It's outdated by law | "It depends on how long you'll stay, not on a slogan."
v The fees can wipe ___ the gain. | out | off of | away with | down | Wipe out = eliminar por completo.
g You win, ___ you stay long enough. | provided | unless | despite | in case of | Provided (that) = desde que.
d Rent is not always money down the drain. | Aluguel nem sempre é dinheiro jogado fora.
s It depends on how long you're planning to stay. | Depende de quanto tempo você pretende ficar. | "Depends on", nunca "depends of".

# B2 | audio | Mistério | O quadro no sótão | Acompanhar uma descoberta com cautela.
[Ada] The family thought it was a copy. It hung above a washing machine for thirty years. [Host] What made you look twice? [Ada] The back, oddly enough. The nails were handmade, which didn't fit the story. [Host] So it's genuine? [Ada] I'd stop short of that. The canvas is the right age, but a good forger would've used an old canvas. [Host] And the family? [Ada] They've moved the washing machine.
? What first made Ada suspicious? | The nails at the back | The signature | The colours | The price | "The back, oddly enough. The nails were handmade."
? How sure is Ada that it's genuine? | Not completely | Totally sure | Sure it's fake | She has no opinion | "I'd stop short of that."
v I'd stop ___ of calling it genuine. | short | long | near | away | Stop short of = não chegar a.
g A forger would ___ used an old canvas. | have | had | has | be | Would have + particípio.
d The nails were handmade, which didn't fit the story. | Os pregos eram artesanais, o que não batia com a história.
s Oddly enough, nobody had noticed it before. | Curiosamente, ninguém tinha notado antes. | "Enough" termina com som de f.

# C1 | audio | Trabalho | A pergunta que ninguém fez | Seguir uma conversa sobre responsabilidade.
[Iris] What strikes me is that nobody lied. Everyone who signed it had doubts, and everyone assumed someone else had raised them. [Host] A failure of courage, then? [Iris] I'd call it a failure of design. If speaking up costs you and silence costs you nothing, silence wins. [Host] You're letting them off lightly. [Iris] On the contrary. Blaming a few people is what lets the system off.
? What was the real problem, in Iris's view? | The system rewarded silence | Someone lied on purpose | Nobody had doubts | The report was unsigned | "If speaking up costs you and silence costs you nothing, silence wins."
? How does Iris answer the charge of being too soft? | Blaming individuals protects the system | She agrees with the host | She names the guilty | She asks for more time | "Blaming a few people is what lets the system off."
v You're letting them off ___. | lightly | easy on | softly | slight | Let someone off lightly = pegar leve demais.
g What ___ me is that nobody lied. | strikes | strike | is striking to | struck by | "What strikes me" = o que me chama a atenção.
d Everyone assumed someone else had raised the issue. | Todos supuseram que outra pessoa já tinha levantado a questão.
s On the contrary, I think it's a design problem. | Pelo contrário, acho que é um problema de concepção. | Ênfase em "contrary": CON-tra-ry.

# C1 | audio | Gente | Falar com sotaque | Captar nuances sobre identidade e língua.
[Host] You've lived here for twenty years. Has the accent ever bothered you? [Marta] It used to bother other people on my behalf. They'd say "I barely hear it", as though that were a gift. [Host] And you didn't take it as one? [Marta] I took it as well meant. But an accent only tells you I've done this twice: once as a child, and once on purpose. I'm rather proud of the second time.
? How did Marta receive "I barely hear it"? | As kind but misguided | As a real compliment | As a joke | As an insult on purpose | "I took it as well meant."
? What does "once on purpose" refer to? | Learning the second language | Moving house | Hiding her accent | Being a child | Ela aprendeu uma língua de propósito, já adulta.
v It bothered other people on my ___. | behalf | part of | place | side | On someone's behalf = em nome de alguém.
g As though that ___ a gift. | were | is | has been | will be | As though + were para algo irreal.
d An accent only tells you I've done this twice. | O sotaque só mostra que eu fiz isso duas vezes.
s I took it as well meant. | Entendi como bem-intencionado. | "Took it as" emenda: too-ki-taz.

# C1 | audio | Tecnologia | Máquinas que escrevem | Avaliar um argumento com concessões.
[Host] If a machine can write the essay, why teach essays? [Dr. Bell] Nobody assigned essays because the world was short of essays. We assigned them because writing is where vague ideas get caught. [Host] Students would say they still think, just faster. [Dr. Bell] Some do. I'd concede that a good writer gets more out of these tools than a weak one. Which rather proves my point: you have to have been the good writer first.
? Why were essays assigned, according to Dr. Bell? | To force ideas to become clear | To fill libraries | To test typing | To replace exams | "Writing is where vague ideas get caught."
? How does the concession help the argument? | It shows skill must come first | It proves tools are useless | It admits essays are pointless | It attacks students | "You have to have been the good writer first."
v I'd ___ that some students do. | concede | give in | permit | surrender | Concede = reconhecer um ponto.
g You have to ___ the good writer first. | have been | had been | being | be been | Infinitivo perfeito: have been.
d Writing is where vague ideas get caught. | É escrevendo que ideias vagas são flagradas.
s Which rather proves my point. | O que, aliás, prova o meu argumento. | "Rather" aqui suaviza com ironia.

# C1 | audio | Viagem | O turista educado | Entender ironia em uma crônica de viagem.
[Nell] I'd been warned the locals were cold. What they were was busy. [Host] There's a difference? [Nell] A cold person withholds something. These people simply hadn't scheduled me. Once I stopped performing gratitude at everyone and just queued properly, I was offered soup, a lift, and a rather firm opinion about my shoes. [Host] That's warmth? [Nell] By local standards, it bordered on a proposal.
? What did Nell misread at first? | Busyness as coldness | Warmth as rudeness | The weather | The queue | "What they were was busy."
? What is the tone of the last sentence? | Playful exaggeration | Real romance | Disappointment | Anger | "It bordered on a proposal" é exagero bem-humorado.
v It ___ on a proposal. | bordered | limited | edged of | sided | Border on = beirar.
g Once I ___ performing, things changed. | stopped | had stop | was stopped | have stop | Once + passado simples.
d A cold person withholds something. | Uma pessoa fria retém alguma coisa.
s By local standards, that was a compliment. | Para os padrões locais, foi um elogio. | "Standards" com ênfase na primeira sílaba.

# C1 | audio | Saúde | A média enganosa | Acompanhar uma explicação sobre risco.
[Dr. Okoro] When I say the risk doubles, people hear catastrophe. If it goes from one in ten thousand to two in ten thousand, it has doubled, and you should still have the sandwich. [Host] So the headlines are lying? [Dr. Okoro] They're accurate and misleading, which is worse, because there's nothing to correct. My advice is dull: whenever you see a percentage, ask "of what?"
? Why does she mention the sandwich? | To show the real risk is still tiny | To recommend a diet | To warn about food | To change the subject | Dobrar um risco minúsculo ainda é minúsculo.
? Why is "accurate and misleading" worse than a lie? | You can't simply correct it | It's illegal | Nobody reads it | It's more expensive | "There's nothing to correct."
v The headline is accurate but ___. | misleading | mistaken | mislead | wronged | Misleading = que induz ao erro.
g ___ you see a percentage, ask "of what?" | Whenever | However | Whatever | Wherever of | Whenever = sempre que.
d The risk has doubled, but it's still tiny. | O risco dobrou, mas continua minúsculo.
s Compared to what, exactly? | Em comparação com o quê, exatamente? | Uma pergunta curta que serve para quase todo debate.
`;
