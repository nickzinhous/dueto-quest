/**
 * Hand-written situations for English learners. Format is described in ./index.ts.
 * Rules for new scenes: one believable situation, wrong options a real learner would fall for, nothing answerable without the text.
 */
export const EN_SCENES = `
# A1 | audio | Viagem | O portão mudou | Descobrir para onde ir antes de o voo fechar.
Good morning. This is a message for passengers on flight 208 to Calgary. Your gate is now 14, not 40. Boarding starts at ten fifteen. Please have your passport and your ticket ready.
? Where do passengers go now? | Gate 14 | Gate 40 | Gate 15 | Gate 208 | "Now 14, not 40": o portão novo é o 14.
? What happens at 10:15? | People start to get on the plane | The plane arrives in Calgary | The gate changes again | The shop opens | "Boarding" é o embarque.
v Please have your passport ___. | ready | early | busy | heavy | "Have it ready" = deixe à mão.
g Our gate ___ next to the café. | is | are | am | be | "Our gate" é singular: is.
d Your gate is now fourteen, not forty. | Seu portão agora é o catorze, não o quarenta.
s Excuse me, is this the gate for Calgary? | Com licença, este é o portão para Calgary? | A voz sobe no fim, porque é uma pergunta.

# A1 | text | Casa | O bilhete na geladeira | Descobrir o que o colega de casa precisa.
Hi! I'm at work until six. The fridge is empty, so can you buy milk, eggs and bread? Don't buy coffee, we have two bags. The money is on the table. Thanks! Sam
? What does Sam already have at home? | Coffee | Milk | Eggs | Bread | "Don't buy coffee, we have two bags."
? Why does Sam write the note? | Sam can't go to the shop now | Sam has no money | Sam is ill in bed | Sam doesn't like shopping | Sam está no trabalho até as seis.
v The fridge is ___. We need food. | empty | full | open | cheap | Empty = vazia.
g ___ you buy some milk, please? | Can | Are | Do be | Is | Pedido educado: Can you + verbo.
d The money is on the kitchen table. | O dinheiro está na mesa da cozinha.
s I'm at work until six. | Estou no trabalho até as seis. | Junte "work until": wor-kuntil.

# A1 | audio | Cidade | Perdido no centro | Entender o caminho até a estação.
The station? It's not far. Go straight and turn left at the bank. Walk for five minutes. The station is on the right, across from a big hotel. If you see the river, you went too far.
? Where do you turn left? | At the bank | At the hotel | At the river | At the station | "Turn left at the bank."
? You can see the river. What is the problem? | You walked too much | You are at the hotel | You turned right | The station is closed | "You went too far" = você passou do ponto.
v The station is ___ from a big hotel. | across | between | under | inside | Across from = em frente a.
g How ___ I get to the station? | do | am | is | does | Pergunta no presente com "I": do.
d Go straight and turn left at the bank. | Siga reto e vire à esquerda no banco.
s Sorry, can you say that again? | Desculpe, pode repetir? | "Can you" sai bem curto: k'nyu.

# A1 | text | Trabalho | Primeiro dia | Saber o que fazer no primeiro dia no emprego.
Welcome to the team, Nina! You start on Monday at nine. Ask for Mr. Lee at the front desk. He has your key and your computer. Lunch is free on Mondays. You don't need to wear a suit; jeans are fine.
? Who gives Nina her key? | Mr. Lee | Nobody | The team | The driver | "He has your key."
? What can Nina wear? | Jeans | Only a suit | A uniform | Sports shoes only | "Jeans are fine."
v Lunch is ___ on Mondays. You don't pay. | free | full | fast | late | Free = grátis.
g You don't ___ to wear a suit. | need | needs | needing | needed | Depois de "don't", verbo sem -s.
d Ask for Mister Lee at the front desk. | Procure o senhor Lee na recepção.
s Hi, today is my first day. | Oi, hoje é meu primeiro dia. | Capriche no "first": termina seco, sem "i" no fim.

# A1 | audio | Gente | A vizinha do 302 | Entender um recado de voz da vizinha.
Hi, this is Ana from 302. I have your package. The delivery man came at two, but you were not home. I am going out now, but I'm back at eight. Come and get it tonight. Oh, and it's really heavy!
? Why does Ana have the package? | Nobody was home at your place | It is a present from her | The address was hers | She bought the same thing | "You were not home."
? When can you get it? | After eight | At two | Right now | Tomorrow morning | Ela volta às oito.
v The box is really ___. I can't carry it. | heavy | hungry | quiet | cheap | Heavy = pesada.
g You ___ not home at two o'clock. | were | was | are be | did | Passado de "be" com "you": were.
d I have your package. Come and get it tonight. | Estou com sua encomenda. Venha buscar hoje à noite.
s Thank you so much! I'll be there at eight. | Muito obrigado! Chego às oito. | "I'll be" soa como "aulbi".

# A1 | text | Dinheiro | A conta errada | Achar o erro na conta do restaurante.
Table 6. Two soups: $14. One burger: $16. Three coffees: $9. Total: $39. Thank you! (You at the table: one soup, one burger, three coffees.)
? What is wrong with the bill? | There is one soup too many | The coffee is missing | The burger is too cheap | There is no total | Vocês pediram uma sopa; a conta cobra duas.
? How much is one coffee? | Three dollars | Nine dollars | Six dollars | Four dollars | Três cafés custam 9: cada um custa 3.
v Excuse me, there's a ___ on our bill. | mistake | waiter | kitchen | table | Mistake = erro.
g We ___ one soup, not two. | had | have had have | having | has | Passado de "have": had.
d Excuse me, I think there is a mistake. | Com licença, acho que há um erro.
s Can we have the bill, please? | Pode trazer a conta, por favor? | Suba a voz em "please".

# A2 | audio | Viagem | A mala não apareceu | Resolver uma mala perdida no aeroporto.
Hello, this is Jordan from the airline. We found your suitcase. It went to Halifax instead of Toronto, but it's coming back tonight. We can deliver it to your hotel tomorrow before noon. Please call us if you are changing hotels, because the driver won't leave it with anyone else.
? What happened to the suitcase? | It was sent to the wrong city | Someone else took it | It is still in Toronto | It was opened by mistake | "It went to Halifax instead of Toronto."
? When should you call the airline? | If your hotel changes | If the bag arrives early | Tonight, to confirm | Before you go to Halifax | "Please call us if you are changing hotels."
v It went to Halifax ___ of Toronto. | instead | because | outside | ahead | Instead of = em vez de.
v We can ___ the bag to your hotel. | deliver | arrive | borrow | receive | Deliver = entregar.
g The driver ___ leave it with anyone else. | won't | don't | isn't | hasn't | Promessa ou decisão sobre o futuro: won't.
d We can deliver it to your hotel before noon. | Podemos entregar no seu hotel antes do meio-dia.
s My suitcase didn't arrive. Can you help me? | Minha mala não chegou. Pode me ajudar? | "Didn't arrive": o T quase some.

# A2 | text | Dinheiro | A assinatura esquecida | Descobrir por que o dinheiro está sumindo.
I checked my bank account last night and found something strange. For eleven months I was paying $12 for a gym app. I used it twice! I tried to cancel, but the button was hidden at the bottom of the page. It took me twenty minutes. Now I check my account every Sunday.
? How often did the writer use the app? | Two times | Every Sunday | Twelve times | Never | "I used it twice!"
? Why was it hard to cancel? | The button was difficult to find | The bank refused | He forgot the password | The app was closed | "The button was hidden."
? What changed after this? | He looks at his account every week | He goes to the gym more | He closed his bank account | He pays less for the app | "Now I check my account every Sunday."
v I tried to ___ the subscription, but I couldn't find the button. | cancel | delay | miss | spend | Cancel = cancelar.
g I ___ paying for something I didn't use. | was | were | did | have | Passado contínuo com "I": was paying.
d I used it twice in eleven months. | Usei duas vezes em onze meses.
s I'd like to cancel my subscription, please. | Gostaria de cancelar minha assinatura, por favor. | "I'd like" é mais educado que "I want".

# A2 | audio | Trabalho | Reunião de última hora | Entender um áudio do chefe e não chegar atrasado.
Hey, it's Priya. Quick change for tomorrow. The client's train gets in early, so we're meeting at eight thirty, not ten. Could you print the report tonight? The printer in the office is broken again. And don't worry about breakfast. I'm bringing some.
? Why did the time change? | The client is arriving earlier | The report isn't ready | Priya has another meeting | The office opens at ten | "The client's train gets in early."
? Why should you print the report tonight? | The office printer doesn't work | The client wants it by email | Priya lost her copy | There is no paper left | "The printer in the office is broken."
? What will Priya take to the meeting? | Food | The report | A printer | Train tickets | Ela vai levar o café da manhã.
v The office printer is ___ again. | broken | tired | wrong | lost | Broken = quebrada.
g We're ___ at eight thirty tomorrow. | meeting | meet | met | to meet | Combinado para o futuro: present continuous.
d Could you print the report tonight? | Você poderia imprimir o relatório hoje à noite?
s No problem. I'll print it tonight. | Sem problema. Vou imprimir hoje à noite. | Ligue "print it": prin-tit.

# A2 | text | Gente | O encontro desmarcado | Ler nas entrelinhas de uma mensagem.
Hey! I'm so sorry, but I can't make it tonight. My sister's car broke down and I have to pick her up. Are you free on Thursday? I found a small Thai place near your office. This time dinner is on me, I promise!
? Why is the plan cancelled? | The writer has to help her sister | The restaurant is closed | Her own car is broken | She has to work late | O carro da irmã quebrou, e ela vai buscá-la.
? Who will pay on Thursday? | The writer | The friend | They will share | The sister | "Dinner is on me" = eu pago.
? What does the message suggest? | She still wants to meet | She is angry | She prefers to eat at home | She wants to invite her sister | Ela já propõe outro dia.
v Sorry, I can't ___ it tonight. | make | do | go | have | "Make it" = conseguir ir.
g I have to ___ my sister up. | pick | picking | picked | picks | Depois de "have to", verbo na base.
d Dinner is on me this time. | O jantar é por minha conta desta vez.
s Don't worry, Thursday works for me. | Não se preocupe, quinta está bom para mim. | "Thursday" começa com a língua entre os dentes.

# A2 | text | Curiosidade | O homem que vendeu a torre | Entender um golpe famoso.
In 1925, a man named Victor Lustig read that the Eiffel Tower was expensive to repair. He had an idea. He invited six businessmen to a hotel and said the city wanted to sell the tower as old metal. One of them paid him a lot of money. The man was too embarrassed to call the police, so Lustig did it again a month later.
? What did Lustig pretend? | That the tower was for sale | That he was a policeman | That he could repair the tower | That the hotel was his | Ele fingiu que a cidade queria vender a torre.
? Why didn't the buyer call the police? | He was ashamed | He got his money back | He didn't know he was tricked | Lustig was his friend | "Too embarrassed" = envergonhado demais.
v The tower was expensive to ___. | repair | build up | wear | borrow | Repair = consertar.
v He was too ___ to tell anyone. | embarrassed | pregnant | boring | excited | "Embarrassed" é envergonhado. Grávida é "pregnant".
g Lustig ___ that the tower cost a lot of money. | read | reads | reading | has read yesterday | Fato terminado em 1925: passado simples.
d He invited six businessmen to a hotel. | Ele convidou seis empresários para um hotel.
s I can't believe someone paid for that. | Não acredito que alguém pagou por isso. | Dê força em "paid".

# A2 | audio | Saúde | Na farmácia | Tomar o remédio do jeito certo.
Take one tablet in the morning and one at night, always with food. You might feel sleepy, so don't drive for the first two days. If you still have a fever on Friday, stop taking them and see a doctor. And no alcohol this week, I'm afraid.
? How many tablets a day? | Two | One | Three | It depends on the fever | Um de manhã e um à noite.
? Why shouldn't you drive? | The medicine can make you sleepy | You have a fever | You can't eat before driving | The doctor needs to see you | "You might feel sleepy."
? What if you have a fever on Friday? | Stop the tablets and see a doctor | Take one more tablet | Wait two more days | Take them without food | "Stop taking them and see a doctor."
v You ___ feel sleepy after this medicine. It's possible. | might | must to | never | want | Might = pode ser que.
g Don't drive ___ the first two days. | for | since | from | by | Duração: for.
d Take one tablet in the morning and one at night. | Tome um comprimido de manhã e um à noite.
s How often should I take this? | De quanto em quanto tempo devo tomar isto? | "Should I" soa como "shu-dai".

# A2 | audio | Casa | O apartamento bom demais | Perceber o que há de errado no anúncio.
So, the apartment is beautiful, and it's only nine hundred a month. That's half the normal price! The owner says he is travelling, so we can't see it inside. He wants the first payment today, and then he'll send us the keys by mail. What do you think?
? What is strange about this offer? | He wants money before a visit | The apartment is too small | The keys don't work | The owner lives next door | Pedir dinheiro sem deixar visitar é sinal de golpe.
? How is the price? | Much lower than usual | A bit higher than usual | The same as others | It isn't clear | "Half the normal price."
v The ___ says he is travelling. | owner | tenant | guest | builder | Owner = dono.
g We can't see it, ___ we shouldn't pay. | so | because | but if | or | Consequência: so.
d He wants the first payment today. | Ele quer o primeiro pagamento hoje.
s I'd like to see the apartment first. | Eu gostaria de ver o apartamento primeiro. | Seja firme em "first".

# A2 | text | Trabalho | A avaliação de três estrelas | Entender o que o cliente realmente achou.
The room was clean and the bed was very comfortable. The staff were friendly too. However, our room was above the kitchen, and we could hear noise until 1 a.m. We asked to change, but the hotel was full. I would come back, but only if I could choose the room.
? What was the problem? | The noise at night | The dirty room | The rude staff | The price | "We could hear noise until 1 a.m."
? Why didn't they change rooms? | There were no free rooms | They didn't ask | It cost too much | The staff said it was late | "The hotel was full."
? Would the guest return? | Yes, but in a different room | No, never | Yes, to the same room | Only with a discount | "Only if I could choose the room."
v The ___ were friendly and helpful. | staff | stuff | stairs | sheets | Staff = funcionários. Stuff = coisas.
g The bed was ___ than mine at home. | more comfortable | comfortabler | most comfortable | as comfortable | Adjetivo longo: more + adjetivo.
d We could hear noise until one in the morning. | Dava para ouvir barulho até uma da manhã.
s Could we change rooms, please? | Podemos trocar de quarto, por favor? | "Could we" é o jeito educado de pedir.

# A2 | text | Tecnologia | A senha do banco | Reconhecer uma mensagem falsa.
URGENT! Dear customer, your bank account will be closed in 2 hours. Click the link and type your password and your card number to keep it open. Do not call the bank, our phones are very busy today. Thank you, Your Bank Security.
? What is the message trying to do? | Steal your information | Help you open an account | Tell you about new hours | Sell you a phone | Nenhum banco pede senha por link.
? Why does it say not to call? | A call would show it's fake | The bank is closed | Calls cost money | The number changed | Ligar para o banco revelaria o golpe.
v Never ___ your password with anyone. | share | divide | split | spread | Share = compartilhar.
g If you click the link, they ___ steal your data. | will | would have | are | did | 1st conditional: if + presente, will.
d Your account will be closed in two hours. | Sua conta será encerrada em duas horas.
s This message looks fake to me. | Esta mensagem me parece falsa. | "Looks fake": pronuncie bem o "ks".

# A2 | audio | Curiosidade | O gato prefeito | Entender uma notícia de rádio incomum.
And finally, a story from Alaska. In the small town of Talkeetna, the most famous politician was a cat. His name was Stubbs, and people called him the mayor for almost twenty years. He didn't have any real power, of course, but tourists came every day to meet him in the local store.
? What was special about Stubbs? | People called him the mayor | He could open the store | He won a real election | He was twenty when he arrived | Era um apelido: "people called him the mayor".
? Where could visitors see him? | In a shop | At the town hall | At the airport | On television only | "In the local store."
v He didn't have any real ___. | power | force to | strong | energy to vote | Power = poder.
g People ___ him the mayor for almost twenty years. | called | call | were call | have calling | História terminada: passado simples.
d Tourists came every day to meet him. | Turistas vinham todos os dias para conhecê-lo.
s Is that a true story? | Essa história é verdadeira? | "True" com a boca fechada em bico.

# A2 | text | Gente | Mudança de cidade | Entender por que ela se mudou.
I moved to Halifax two years ago because rent in Toronto was too high. At first I missed my friends and the noise of the city. Then I started walking by the sea before work, and now I can't imagine leaving. My friends visit me every summer. They say they're coming for me, but I think it's the lobster.
? Why did she leave Toronto? | It was too expensive | She lost her job | She didn't have friends there | She hated the noise | "Rent was too high."
? How does she feel now? | Happy where she is | Ready to go back | Lonely in summer | Bored by the sea | "I can't imagine leaving."
? What is the joke at the end? | Her friends really come for the food | Her friends never come | She doesn't like lobster | Lobster is too expensive | Ela brinca que eles vêm pela lagosta.
v ___ in Toronto was too high, so she left. | Rent | Hire | Loan | Wage | Rent = aluguel.
g She moved there two years ___. | ago | before | since | for | Tempo contado a partir de hoje: ago.
d At first I missed my friends. | No começo senti falta dos meus amigos.
s I moved here two years ago. | Eu me mudei para cá há dois anos. | O "-ed" de "moved" é só um "d".

# B1 | audio | Trabalho | O pedido de aumento | Entender a resposta do chefe a um pedido de aumento.
Listen, I'm not saying no. You've done great work this year, and everyone knows it. The problem is timing. The budget is frozen until March. What I can do is put your request in writing now, so you're first in line when things open up. In the meantime, would you be interested in leading the new project?
? What is the boss's answer? | Not now, but probably later | A clear no | Yes, starting this month | Only if you lead a project | "I'm not saying no... frozen until March."
? Why put the request in writing now? | To give it priority later | To send it to a lawyer | Because the budget is open | To avoid a meeting | "First in line" = primeiro da fila.
v The budget is ___ until March, so nobody gets a raise. | frozen | cold | melted | broken | Orçamento congelado: frozen.
v ___ the meantime, would you like to lead the project? | In | On | At | By | In the meantime = enquanto isso.
g You ___ great work this year. | have done | did made | are doing since | had do | Período que ainda não acabou: present perfect.
d Would you be interested in leading the new project? | Você teria interesse em liderar o novo projeto?
s I'd like to talk about my salary. | Eu gostaria de falar sobre meu salário. | Fale devagar e sem subir a voz no fim.

# B1 | text | Dinheiro | O restaurante sem preços | Entender por que um truque de cardápio funciona.
Have you ever noticed menus without dollar signs? It isn't about style. In one study, guests spent more when the menu showed "24" instead of "$24.00". The symbol reminds us that we are losing money. Restaurants also place a very expensive dish at the top. Few people order it, but it makes everything else look reasonable.
? Why do some menus remove the dollar sign? | It makes people think less about spending | It saves space | It is required by law | It helps tourists | "The symbol reminds us that we are losing money."
? What is the job of the most expensive dish? | To make other prices seem fair | To be the most popular | To use better ingredients | To attract rich guests | Efeito de comparação: o resto parece razoável.
v The other dishes look ___ next to a $90 steak. | reasonable | reasonably priced at | rational | comfortable | Reasonable, para preço = justo, aceitável.
g Guests spent more when the menu ___ the symbol. | didn't show | doesn't shown | hasn't show | not showed | Negativa no passado: didn't + base.
d The symbol reminds us that we are losing money. | O símbolo nos lembra que estamos perdendo dinheiro.
s I had never noticed that before. | Eu nunca tinha reparado nisso. | Dê força em "never".

# B1 | audio | Gente | Desculpa que não é desculpa | Perceber o tom por trás das palavras.
Look, I'm sorry you felt hurt by what I said at dinner. I was only joking, and everyone else laughed. But fine, if it's such a big deal, I'll be more careful around you. Can we just move on now? I've already said sorry twice.
? Is this a sincere apology? | Not really, he blames the listener | Yes, he explains his mistake | Yes, he promises to change for everyone | No, he refuses to say sorry | "Sorry you felt hurt" joga a culpa em quem ouviu.
? What does "move on" mean here? | Stop talking about it | Leave the dinner | Move to another house | Tell another joke | Move on = seguir em frente, encerrar o assunto.
v If it's such a big ___, I'll be more careful. | deal | problem of | thing to do | business | "Big deal" = grande coisa.
v I was only ___. Don't take it seriously. | joking | lying down | playing a joke of | laughing at | I was joking = eu estava brincando.
g I've ___ said sorry twice. | already | yet | still | ever | Already = já, em frase afirmativa.
d I'll be more careful around you. | Vou tomar mais cuidado perto de você.
s I didn't mean to hurt you. | Eu não quis te magoar. | "Didn't mean to": fale tudo junto.

# B1 | text | Mistério | O voo do ladrão | Entender um caso que nunca foi resolvido.
In November 1971, a quiet man in a dark suit bought a one-way ticket from Portland to Seattle. During the flight he told a flight attendant he had a bomb and asked for $200,000 and four parachutes. After the plane landed and he got the money, he let the passengers go. Then he ordered the crew to take off again and jumped out at night over the forest. He was never found.
? When did the passengers leave the plane? | After he received the money | Before the plane took off | When he jumped | They never left | "After he got the money, he let the passengers go."
? Which detail suggests he had planned it? | He asked for parachutes | He wore a dark suit | He was quiet | He flew to Seattle | Pedir paraquedas mostra que já sabia como fugir.
? What do we know about him today? | No one ever caught him | He died in prison | He returned the money | He was a flight attendant | "He was never found."
v He bought a ___ ticket. He wasn't planning to return. | one-way | single way | round-trip | half | One-way = só de ida.
g He ordered the crew ___ off again. | to take | take | taking | took | Order someone to do something.
d He let the passengers go and jumped out at night. | Ele soltou os passageiros e pulou à noite.
s They never found out who he was. | Nunca descobriram quem ele era. | "Found out" liga: foun-daut.

# B1 | audio | Tecnologia | Uma semana sem celular | Entender o que mudou de verdade.
I gave up my smartphone for a week, and honestly, the first two days were awful. I kept reaching for my pocket. By day four, though, something odd happened: I finished a whole book. I'm not going to pretend I threw my phone away. I still use it. But I leave it in the kitchen at night, and I sleep much better.
? What was hard at the beginning? | The habit of checking the phone | Finishing a book | Sleeping at night | Finding the phone | "I kept reaching for my pocket."
? What does the speaker do now? | Keeps the phone out of the bedroom | Lives without a phone | Reads in the kitchen | Uses the phone only at night | "I leave it in the kitchen at night."
v I ___ up my phone for a week. | gave | took | put | made | Give up = abrir mão de.
v By day four, ___, something odd happened. | though | although | despite | even | "Though" no meio da frase = porém.
g I kept ___ for my pocket. | reaching | to reach | reach | reached | Keep + -ing = continuar fazendo.
d I finished a whole book by day four. | No quarto dia eu já tinha terminado um livro inteiro.
s I'm trying to spend less time on my phone. | Estou tentando passar menos tempo no celular. | "Trying to" vira "trainna" na fala rápida.

# B1 | text | Viagem | A avaliação do anfitrião | Descobrir o que o anúncio escondia.
The photos are accurate, but they leave a few things out. The "short walk to the beach" took us forty minutes, uphill on the way back. The "lively neighbourhood" means there is a bar downstairs. That said, the host answered every message within minutes and even drove us to the station. If you sleep well and have a car, you'll love it.
? What does "lively" really mean in this review? | It gets noisy | It is full of families | It is close to the beach | It is safe at night | Há um bar embaixo: "lively" virou eufemismo de barulhento.
? Who would enjoy this place? | A heavy sleeper with a car | Someone who hates driving | A family without a car | A person who wakes up easily | "If you sleep well and have a car."
? What is the writer's opinion of the host? | Very positive | Mixed | Negative | Not mentioned | Respondeu rápido e deu carona.
v The photos are accurate, but they ___ a few things out. | leave | let | take | stay | Leave out = omitir.
g The host answered every message ___ minutes. | within | during | until | since | Within = em até, dentro de.
d The short walk to the beach took us forty minutes. | A "caminhada curta" até a praia levou quarenta minutos.
s That said, I would stay there again. | Dito isso, eu ficaria lá de novo. | Faça uma pausa depois de "that said".

# B1 | audio | Saúde | O mito dos dez mil passos | Separar fato de propaganda.
Ten thousand steps a day sounds scientific, doesn't it? In fact, the number comes from a Japanese advertisement from the 1960s. A company was selling a step counter with a name that meant "ten thousand steps metre". Research now suggests that the benefits start much earlier. So if you only manage six thousand, don't feel guilty.
? Where does the number come from? | A marketing campaign | A medical study | The Olympics | A government rule | "From a Japanese advertisement."
? What does the speaker recommend? | Not worrying about the exact number | Walking at least ten thousand | Buying a step counter | Stopping exercise at six thousand | "Don't feel guilty."
v ___ fact, the number comes from an advertisement. | In | On | At | By | In fact = na verdade.
v If you only ___ six thousand, that's fine. | manage | get to walk of | realize | pretend | Manage = conseguir. "Pretend" é fingir.
g The benefits start much ___ than that. | earlier | more early | earliest | early | Comparativo de early: earlier.
d Don't feel guilty if you only walk six thousand. | Não se sinta culpado se você só andar seis mil.
s That sounds scientific, doesn't it? | Parece científico, não parece? | A voz desce em "doesn't it" quando você já espera um sim.

# B1 | text | Trabalho | O e-mail que irritou o cliente | Escolher um tom melhor.
Hi. You still haven't sent the files. We told you Friday. Now the whole project is late because of you. Send them today. — Mark. (Reply from the client: "Mark, the files were sent on Thursday to the address you gave us. Please check your spam folder. We'd appreciate a different tone next time.")
? What was Mark's mistake about the files? | They had already been sent | They were due on Thursday | He sent them himself | They were too large | Foram enviados na quinta.
? What does the client want in the future? | More polite messages | Shorter deadlines | A new address | Phone calls only | "We'd appreciate a different tone."
v We'd ___ a different tone next time. | appreciate | thank | enjoy to | grateful | We'd appreciate = agradeceríamos.
v Please ___ your spam folder. | check | control | look | search for in | Check = verificar. "Control" é falso amigo aqui.
g The files ___ on Thursday. | were sent | sent | have sent | was send | Voz passiva no passado: were sent.
d Could you please let me know when you send the files? | Você poderia me avisar quando enviar os arquivos?
s I'm sorry for the misunderstanding. | Desculpe pelo mal-entendido. | Misunderstanding: a força fica em "stan".

# B1 | audio | Casa | O vizinho e a festa | Negociar sem brigar.
Hi, I'm from downstairs. I don't want to ruin your party, but my daughter has an exam at seven tomorrow. Would you mind turning the music down after eleven? You don't have to stop. Just close the windows, maybe. And happy birthday, by the way!
? What does the neighbour want? | Less noise after eleven | The party to end now | An invitation | Help with the exam | "Turning the music down after eleven."
? How would you describe the tone? | Friendly but clear | Angry and rude | Sarcastic | Confused | Pede com educação e ainda dá parabéns.
v Would you mind turning the music ___? | down | off of | low | under | Turn down = abaixar. Turn off = desligar.
g Would you mind ___ the windows? | closing | to close | close | closed | Would you mind + -ing.
d You don't have to stop, just close the windows. | Não precisa parar, só feche as janelas.
s Would you mind turning it down a little? | Você se importaria de abaixar um pouco? | "Mind turning it": ligue tudo.

# B1 | text | Curiosidade | A cidade que proíbe morrer | Entender a razão por trás de uma lenda.
People like to say that dying is illegal in Longyearbyen, a town in the far north of Norway. The truth is less strange but still interesting. The ground is frozen all year, so bodies buried there do not break down. In 1950 the town stopped using its cemetery. Since then, people who are very ill have usually been flown to the mainland.
? What is the real reason behind the legend? | Bodies don't decompose in frozen ground | The town has no doctor | The law is very old | Few people live there | O solo é congelado o ano todo.
? What happened in 1950? | New burials stopped | The town was built | A law made death illegal | The ground froze | "The town stopped using its cemetery."
v Bodies buried there don't ___ down. | break | fall | come | get | Break down = se decompor.
g Since then, ill people ___ to the mainland. | have been flown | were fly | have flown by | are flew | Since then + present perfect, na passiva.
d The ground is frozen all year. | O chão fica congelado o ano todo.
s The truth is less strange, but still interesting. | A verdade é menos estranha, mas ainda interessante. | "Interesting" tem três sílabas: IN-tres-ting.

# B1 | audio | Gente | O amigo que sempre atrasa | Entender um conselho.
You've told him a hundred times, and he's still late. So stop telling him. Next time, order your food when you arrive. If he shows up forty minutes later, he eats alone. No drama, no speech. People don't change because we complain. They change when being late costs them something.
? What is the advice? | Let him face the result | Explain it one more time | Arrive late too | End the friendship | Deixe o atraso ter um custo para ele.
? What does "shows up" mean? | Arrives | Pays | Calls | Shows off | Show up = aparecer.
v If he shows ___ late, he eats alone. | up | off | out | in | Show up = aparecer. Show off = se exibir.
g He ___ late since we were kids. | has been | is | was | had | Since + present perfect.
d They change when being late costs them something. | Elas mudam quando o atraso lhes custa algo.
s I'll order when I get there. | Vou pedir quando eu chegar. | Depois de "when", nada de "will".

# B1 | text | Trabalho | Vaga dos sonhos? | Ler um anúncio de emprego com desconfiança.
We're a young, fast-moving company looking for a passionate superstar. You'll wear many hats and work in a high-energy environment. We're like a family! The hours are flexible, and our best people don't watch the clock. Salary: competitive. Benefits: unlimited coffee.
? What does "wear many hats" mean? | Do several different jobs | Follow a dress code | Meet many clients | Change offices often | Wear many hats = acumular funções.
? What does "don't watch the clock" probably warn about? | Working extra hours | Starting late | Relaxed deadlines | Having no schedule at all | Sugere hora extra sem dizer isso.
? What important information is missing? | How much they pay | What kind of drinks they offer | The style of the team | The type of company culture | "Competitive" não diz o valor.
v We're ___ for someone with experience. | looking | searching | seeking of | finding | Look for = procurar.
g Our best people ___ watch the clock. | don't | doesn't | aren't | not | People é plural: don't.
d You will wear many hats in this company. | Você vai acumular várias funções nesta empresa.
s Could you tell me the salary range? | Você poderia me dizer a faixa salarial? | "Range" termina com som de "dj".

# B2 | audio | Debate | Semana de quatro dias | Acompanhar um argumento com ressalvas.
Companies that tested a four-day week often report happier staff and steady results. I find that encouraging, but let's be careful. Most of them volunteered, which means they were probably well organized to begin with. What works for a software firm may not work for a hospital. I'm not against the idea. I'd just like to see it tested where it's hardest, not where it's easiest.
? Why does the speaker doubt the results? | The companies weren't typical | The staff were unhappy | The tests were too long | The hospitals refused | Quem se voluntaria já tende a ser organizado.
? What is the speaker's position? | Open, but wants stronger evidence | Completely against it | Fully convinced | Not interested | "I'm not against the idea."
v They were probably organized to ___ with. | begin | start of | open | first | To begin with = para começo de conversa, desde o início.
v The results were ___: no big rise, no big fall. | steady | study | sturdy | ready | Steady = estável. Sturdy = robusto.
g Most of them volunteered, ___ means they were motivated. | which | that | what | it | "Which" retoma a frase inteira.
d What works for one company may not work for another. | O que funciona para uma empresa pode não funcionar para outra.
s I'm not against the idea, but I'd like more evidence. | Não sou contra a ideia, mas gostaria de mais provas. | Evidence é incontável: nunca "evidences".

# B2 | text | Dinheiro | O custo que já foi | Entender por que insistimos no erro.
You've paid for a concert ticket, but it's pouring and you have a fever. Do you go? Many people drag themselves there because otherwise the money would be "wasted". Yet the money is gone either way. The only real question is whether tonight will be better at the concert or in bed. Economists call this the sunk cost fallacy, and it explains far more than concerts: bad projects, dull books and even relationships.
? What is the author's main point? | Past spending shouldn't decide future choices | Tickets should be refunded | Economists don't go to concerts | We should always finish what we start | O dinheiro já foi, de um jeito ou de outro.
? Why mention relationships? | To show how widely the idea applies | To make a joke about love | To say they cost money | To change the subject | "It explains far more than concerts."
v The money is gone ___ way. | either | both | any of | neither | Either way = de um jeito ou de outro.
v Many people ___ themselves there with a fever. | drag | pull up | push on | drop | Drag oneself = se arrastar.
g The question is ___ staying home would be better. | whether | if or | that | weather | Depois de "the question is", whether.
d The money is gone whether you go or not. | O dinheiro já foi, quer você vá, quer não.
s Let's not throw good money after bad. | Não vamos gastar mais dinheiro num erro. | É uma expressão fixa: diga num fôlego só.

# B2 | audio | Mistério | A testemunha segura demais | Entender por que a memória engana.
Juries love a confident witness. "I'm certain it was him." But confidence and accuracy aren't the same thing. Every time we recall an event, we rebuild it, and details from the news or from other people can slip in. By the time of the trial, the witness may be utterly sincere and completely wrong. That's what makes these cases so hard: nobody is lying.
? Why can sincere witnesses be wrong? | Memory changes each time it's recalled | They are paid to speak | They forget they were there | Juries confuse them | "We rebuild it, and details can slip in."
? What makes such cases difficult? | There is no liar to expose | There are too many witnesses | The news is always false | The trial starts too soon | "Nobody is lying."
v Details from the news can ___ in unnoticed. | slip | fall over | skip | drop by | Slip in = entrar sem ninguém notar.
v The witness was ___ sincere. | utterly | utmost | hardly | barely | Utterly = totalmente.
g ___ the time of the trial, the memory has changed. | By | Until | On | For | By the time = quando chega a hora de.
d Confidence and accuracy are not the same thing. | Confiança e precisão não são a mesma coisa.
s As far as I remember, he was wearing a hat. | Até onde me lembro, ele estava de chapéu. | "As far as I" liga tudo: a-zfa-ra-zai.

# B2 | text | Trabalho | Feedback com luvas | Decifrar o inglês indireto do escritório.
"Thanks for this, there's a lot of interesting material here. I wonder whether the introduction might be a touch long. You may also want to have another look at the numbers on page four. No rush, but it would be great to have a new version before Thursday's meeting." (It is Wednesday afternoon.)
? What does "a touch long" really mean? | It needs to be cut | It is almost perfect | It should be longer | It is moving | Crítica suavizada: está longo demais.
? What is likely wrong on page four? | There are mistakes in the figures | The page is missing | The font is small | Nothing at all | "Have another look at the numbers" = confira, há erro.
? How urgent is it? | Very urgent, despite the wording | Not urgent | It can wait a week | Only if there is time | É quarta à tarde, e a reunião é quinta.
v No ___, but I need it by tomorrow. | rush | hurry up | press | speed | No rush = sem pressa.
g You may want ___ another look at page four. | to have | having | have | had | Want + to.
d I wonder whether the introduction might be a bit long. | Será que a introdução não está um pouco longa?
s Would it be possible to have it by Wednesday? | Seria possível ter isso até quarta? | "By Wednesday" = até quarta, no máximo.

# B2 | audio | Tecnologia | A voz clonada | Entender um alerta sobre golpes com IA.
The call sounded exactly like her son. He was crying, he'd had an accident, and he needed money right away. She was halfway to the bank when it occurred to her to ring his usual number. He picked up on the second ring, at work, perfectly fine. Had she not made that call, she would have lost her savings. Our advice: agree on a family password today.
? What saved her from the scam? | Calling her son directly | The bank clerk | A family password | Recognizing a strange accent | Ela ligou para o número de sempre.
? What does the speaker advise? | Setting a secret word with relatives | Never answering the phone | Closing your accounts | Recording every call | "Agree on a family password."
v It ___ to her to ring his number. | occurred | happened | came up | reminded | It occurred to her = ocorreu-lhe.
v He picked ___ on the second ring. | up | out | off | on | Pick up = atender.
g Had she not called, she ___ everything. | would have lost | will lose | had lost | would lose yesterday | 3rd conditional com inversão.
d She was halfway to the bank when she called him. | Ela estava a meio caminho do banco quando ligou para ele.
s Let me call you back on your usual number. | Deixa eu te ligar de volta no seu número de sempre. | "Call you back": força em "back".

# B2 | text | Gente | O elogio que atrapalha | Entender uma pesquisa sobre motivação.
Praising children for being clever can backfire. In a well-known set of experiments, those praised for intelligence later avoided harder tasks, apparently afraid of losing the label. Those praised for effort were more willing to try. The findings have been debated since, and the effect may be smaller than first claimed. Still, few would argue that "you worked hard on that" does any harm.
? Why did some children avoid hard tasks? | They feared not looking clever | They were tired | They were not praised | They found them boring | "Afraid of losing the label."
? How certain is the author about the effect? | Cautious: it may be smaller | Completely certain | The author rejects it | The author doesn't say | "May be smaller than first claimed."
v Praising intelligence can ___: it has the opposite effect. | backfire | fire back at | give back | turn off | Backfire = sair pela culatra.
v ___, few would argue it does any harm. | Still | Yet more | Even | Already | Still, no início = ainda assim.
g The findings ___ debated since then. | have been | are | were being | had | Since then + present perfect.
d The effect may be smaller than first claimed. | O efeito pode ser menor do que se afirmou no início.
s You put a lot of work into that. | Você se dedicou muito a isso. | "Put a lot of": pu-ra-lo-rav.

# B2 | text | Viagem | Turismo demais | Pesar os dois lados de uma medida.
Venice now charges day visitors an entry fee on its busiest dates. Officials insist the goal is to manage crowds, not to raise money. Critics are unconvinced: a few euros, they argue, will hardly put off someone who has already paid for flights. Residents are split. Some welcome any limit at all, while others resent living in what feels increasingly like a museum with a ticket office.
? What do critics doubt? | That the fee will reduce crowds | That tourists like Venice | That officials need money | That flights are cheap | "Will hardly put off someone..."
? Why do some residents resent the fee? | It makes the city feel like an attraction | They have to pay it daily | It is too low | It limits their flights | "A museum with a ticket office."
v A small fee will hardly put ___ tourists. | off | out | down | away | Put off = desanimar, fazer desistir.
v Residents are ___: some agree, others don't. | split | broken | parted from | shared | Split = divididos.
g They have already paid, so the fee ___ stop them. | will hardly | hardly will not | won't hardly | will hard | Hardly já é negativo: sem "not".
d Officials insist the goal is to manage crowds. | As autoridades insistem que o objetivo é controlar as multidões.
s I can see both sides of the argument. | Eu entendo os dois lados da discussão. | "Both sides": língua entre os dentes no "th".

# B2 | audio | Saúde | Dormir no fim de semana | Entender uma resposta que não é sim nem não.
Can you catch up on sleep at the weekend? Up to a point. An extra hour or two does help you recover from a rough week. The trouble is that sleeping until noon shifts your body clock, so by Sunday night you're wide awake, and Monday is even worse. If you're going to sleep in, keep it under two hours. And if you need it every single week, the real problem is Tuesday, not Saturday.
? What is the speaker's answer? | Partly, within limits | Yes, as much as you like | No, never | Only on Sundays | "Up to a point."
? What does the last sentence imply? | You sleep too little on weekdays | Tuesday is a bad day to work | Saturday sleep is useless | You should rest on Tuesdays only | O problema está na rotina da semana.
v Can you catch up ___ sleep? | on | with | in | at | Catch up on sleep = pôr o sono em dia.
v By Sunday night you're ___ awake. | wide | broad | large | hard | Wide awake = totalmente acordado.
g If you're going to sleep in, ___ it under two hours. | keep | you keep it | keeping | kept | Conselho direto: imperativo.
d Sleeping until noon shifts your body clock. | Dormir até o meio-dia desregula seu relógio biológico.
s I'm trying to catch up on sleep. | Estou tentando pôr o sono em dia. | "Catch up on": ca-tcha-pon.

# B2 | audio | Trabalho | A demissão educada | Ler o que não foi dito numa despedida.
After six wonderful years, I've decided to step down to spend more time with my family. I'm proud of what we built. I leave the company in, shall we say, interesting shape, and I wish my successor all the patience in the world. I'll be watching from a safe distance. With popcorn.
? What does the speaker really suggest? | The company is in trouble | The family is ill | The successor is excellent | The job was easy | "Interesting shape" e "patience" são irônicos.
? What does "step down" mean? | Leave a position | Reduce a salary | Walk downstairs | Ask for help | Step down = deixar o cargo.
v I've decided to step ___ after six years. | down | out from | back in | over | Step down = renunciar ao cargo.
g I wish my successor all the patience ___ the world. | in | of | at | from | In the world, depois de superlativo ou "all".
d I'll be watching from a safe distance. | Vou assistir de uma distância segura.
s I'm proud of what we built together. | Tenho orgulho do que construímos juntos. | Pausa curta antes de "together".

# B2 | text | Curiosidade | O mapa com cidade falsa | Entender uma armadilha para copiadores.
In the 1930s, two mapmakers invented a town called Agloe and placed it on a map of New York State. It was a trap: if Agloe turned up on a rival's map, they would know it had been copied. Years later it did appear on one. The rival, however, had a perfect defence. Someone had seen the name on the original map and opened the Agloe General Store there. The fake town had become real.
? Why was Agloe invented? | To catch people copying the map | To attract visitors | To correct an error | To name a store | Era uma armadilha contra cópias.
? Why was the rival's defence strong? | A place with that name now existed | The map was older | The trap was illegal | The store owned the map | A loja tinha adotado o nome.
v If it turned ___ on another map, it was copied. | up | out to | off | in | Turn up = aparecer.
g They knew the map ___ copied. | had been | has | was be | have been | Anterior a outro passado: had been.
d The fake town had become real. | A cidade falsa tinha se tornado real.
s It turned out to be a trap. | No fim das contas, era uma armadilha. | "Turned out": o -ed gruda no "out".

# C1 | audio | Debate | A ilusão do meio-termo | Avaliar um argumento sobre equilíbrio.
We tend to assume that the truth lies somewhere between two opposing views. It feels fair, and it spares us the discomfort of choosing. But if one person claims a bridge is safe and another that it is about to collapse, splitting the difference is hardly wisdom. Balance is a virtue in tone, not necessarily in conclusions. Sometimes one side is simply mistaken, however politely it puts its case.
? What is the speaker criticizing? | Treating the midpoint as automatically right | Being polite in debates | Building unsafe bridges | Choosing sides too fast | Meio-termo não é prova de verdade.
? What role does the bridge play? | It shows compromise can be absurd | It proves engineers disagree | It is a personal memory | It introduces a new topic | É um contraexemplo.
v ___ the difference is not always wise. | Splitting | Cutting | Sharing out | Dividing up | Split the difference = ficar no meio-termo.
v It ___ us the discomfort of choosing. | spares | saves up | avoids | prevents | Spare someone something = poupar alguém de algo.
g One side may be wrong, ___ politely it puts its case. | however | whatever | although | no matter | However + advérbio = por mais que.
d Balance is a virtue in tone, not necessarily in conclusions. | Equilíbrio é virtude no tom, não necessariamente nas conclusões.
s I'd be wary of splitting the difference here. | Eu teria cautela com o meio-termo aqui. | "Wary" rima com "scary".

# C1 | text | Trabalho | O relatório que não acusa | Ler a crítica por trás da linguagem neutra.
The review found no evidence of deliberate wrongdoing. It did, however, note that warnings had been raised on at least three occasions and that these had not been escalated. Record-keeping was described as "inconsistent". The department has welcomed the findings and stressed that lessons have been learned. No individual has been named.
? What does the report imply? | Problems were known and ignored | Someone broke the law on purpose | Nobody had noticed anything | The records were perfect | Houve três avisos que não foram levados adiante.
? What is the effect of "No individual has been named"? | It hints that no one is held responsible | It praises the team | It protects the author | It proves innocence | Sutilmente, aponta a falta de responsabilização.
v The warnings had not been ___ to senior staff. | escalated | climbed | elevated up | scaled | Escalate = levar a um nível superior.
v The report found no ___ of wrongdoing. | evidence | evidences | proofs | prove | Evidence é incontável.
g It ___, however, note three warnings. | did | does noted | has | had to | "Did" enfático com verbo na base.
d Warnings had been raised on at least three occasions. | Avisos foram dados em pelo menos três ocasiões.
s With hindsight, we should have acted sooner. | Olhando para trás, deveríamos ter agido antes. | "Should have" soa como "shudav".

# C1 | audio | Tecnologia | O algoritmo que me conhece | Captar a ironia de uma crítica.
The app assures me it knows my taste. And it does, in the way a waiter who has only ever served you soup knows you love soup. I listened to one sad song after a funeral, and it has mourned with me ever since. What troubles me isn't that it gets me wrong. It's that, given long enough, I may well turn into the person it had in mind.
? What is the point of the soup comparison? | The app mistakes habit for preference | The app recommends restaurants | Waiters are better than apps | Taste never changes | Ele só conhece o que sempre serviu.
? What does the speaker fear most? | Being shaped by the recommendations | Hearing sad songs | Losing privacy | The app shutting down | "I may well turn into the person it had in mind."
v I may ___ turn into that person. | well | good | rather | as soon | May well = é bem possível que.
v The person it had ___ mind. | in | on | at | by | Have in mind = ter em mente.
g ___ long enough, habits become identity. | Given | Giving | Gave | To give | Particípio: "dado tempo suficiente".
d It isn't that it gets me wrong. | Não é que ele me entenda errado.
s What troubles me is how accurate it is. | O que me incomoda é o quanto ele acerta. | Estrutura enfática: a força fica em "accurate".

# C1 | text | Gente | A arte de discordar | Entender uma tese sobre conversa.
Few skills are as underrated as the ability to restate an opponent's view so faithfully that they thank you for it. Not only does this lower the temperature, it also exposes how often we argue against positions nobody holds. The habit is costly: it demands patience, and it occasionally ends with our having to concede. Perhaps that is why it is so rare.
? Why restate the other person's view? | To make sure you're answering the real one | To win more quickly | To sound more formal | To avoid giving your own | Muitas vezes atacamos uma posição que ninguém defende.
? What cost does the author mention? | You may have to admit you're wrong | You may lose friends | It takes money | It offends people | "Our having to concede."
v It lowers the ___ of the debate. | temperature | weather | heating | fever | Lower the temperature = acalmar os ânimos.
v We argue against positions nobody ___. | holds | has got to | carries | keeps on | Hold a position = defender uma posição.
g Not only ___ it calm people, it also clarifies. | does | is | it does | do | "Not only" no início pede inversão.
d Few skills are as underrated as listening. | Poucas habilidades são tão subestimadas quanto ouvir.
s Let me make sure I've understood your point. | Deixe-me ter certeza de que entendi seu argumento. | Tom calmo, descendo no fim.

# C1 | audio | Dinheiro | O preço do grátis | Seguir uma análise com linguagem figurada.
Nothing is as expensive as something free. When a service costs you nothing, you are seldom the customer. You're closer to the crop: tended, measured and eventually harvested. That may sound melodramatic, and I'll grant you, plenty of people consider it a fair trade. My quarrel isn't with the bargain itself. It's with how rarely the terms are spelled out.
? What does "you're closer to the crop" mean? | Users are what is being sold | Users work on farms | Users are well fed | Users pay later | O usuário é o produto que se colhe.
? What does the speaker object to? | The lack of clear terms | The existence of free services | High prices | People who pay | "How rarely the terms are spelled out."
v I'll ___ you, some people think it's fair. | grant | admit to | allow | accept | I'll grant you = reconheço que.
v The terms are rarely spelled ___. | out | up | down | off | Spell out = explicar claramente.
g Seldom ___ you the customer. | are | you are | do | is | Seldom no início pede inversão.
d My quarrel is not with the bargain itself. | Minha queixa não é com o acordo em si.
s I'll grant you that, but there's a catch. | Reconheço isso, mas há um porém. | "Catch" aqui = pegadinha.

# C1 | text | Curiosidade | O silêncio de Bartleby | Entender por que uma recusa educada incomoda.
In Melville's story, a clerk named Bartleby answers every request with "I would prefer not to." He neither argues nor explains. His employer, who could have handled rage, is undone by courtesy. The phrase unsettles because it leaves nothing to push against: it is not quite a refusal, and nowhere near consent. Office workers have been quoting it, half in jest, ever since.
? Why is the employer powerless? | There is no open conflict to answer | Bartleby is the owner | Bartleby shouts at him | The law protects clerks | "It leaves nothing to push against."
? What does "undone" mean here? | Defeated | Unfinished | Relaxed | Insulted | Undone = derrotado, desarmado.
v They quote it half in ___. | jest | joke | fun of | laugh | Half in jest = meio de brincadeira.
v It is nowhere ___ consent. | near | close | next | by | Nowhere near = nem perto de.
g He ___ argues nor explains. | neither | either | not | never or | Neither... nor.
d The phrase leaves nothing to push against. | A frase não deixa nada contra o que lutar.
s I would prefer not to, if you don't mind. | Prefiro não, se você não se importa. | Diga com calma: a graça está na educação.
`;
