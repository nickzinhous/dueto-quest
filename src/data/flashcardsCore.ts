import { RawCard } from './flashcardsEnCa';

/**
 * Everyday words and chunks, grouped by themes people actually talk about.
 * One card per line: front | meaning | other accepted answers (;) | example | translation
 * A single meaning per card, so a written answer can be checked fairly.
 */
const EN: Record<string, string> = {
  'A1 Gente': `
friend|amigo|amiga|My best friend lives next door.|Meu melhor amigo mora ao lado.
to meet|conhecer (alguém)|encontrar|I want to meet your sister.|Quero conhecer sua irmã.
tired|cansado|com sono;exausto|I am tired, but I can't sleep.|Estou cansado, mas não consigo dormir.
to forget|esquecer|se esquecer|Don't forget your keys!|Não esqueça suas chaves!
together|juntos|junto|We cook together on Sundays.|Nós cozinhamos juntos aos domingos.
nice to meet you|prazer em conhecer você|prazer;muito prazer|Hi, I'm Ana. Nice to meet you!|Oi, eu sou a Ana. Prazer em conhecer você!`,
  'A1 Viagem': `
ticket|passagem|bilhete;ingresso|How much is a ticket to the beach?|Quanto custa uma passagem para a praia?
to get lost|se perder|perder-se;ficar perdido|I always get lost in this city.|Eu sempre me perco nesta cidade.
early|cedo|adiantado|Our flight leaves early.|Nosso voo sai cedo.
far|longe|distante|Is the airport far from here?|O aeroporto é longe daqui?
to wait|esperar|aguardar|Wait for me at the door.|Me espere na porta.
suitcase|mala|mala de viagem|Her suitcase is full of books.|A mala dela está cheia de livros.`,
  'A1 Dinheiro': `
cheap|barato|em conta|This phone is cheap and good.|Este celular é barato e bom.
expensive|caro|custoso|The hotel is too expensive.|O hotel é caro demais.
to spend|gastar|gastar dinheiro;passar tempo|I spend a lot on food.|Eu gasto muito com comida.
how much is it?|quanto custa?|quanto é;qual o preço;quanto custa isso|I like this hat. How much is it?|Gostei deste chapéu. Quanto custa?
to need|precisar|necessitar;precisar de|I need a new jacket.|Preciso de uma jaqueta nova.`,
  'A1 Dia a dia': `
to wake up|acordar|despertar|I wake up at six.|Eu acordo às seis.
enough|suficiente|o bastante;o suficiente|We have enough time.|Temos tempo suficiente.
almost|quase|por pouco|Dinner is almost ready.|O jantar está quase pronto.
to look for|procurar|buscar|I'm looking for my glasses.|Estou procurando meus óculos.
to turn off|desligar|apagar|Turn off the light, please.|Apague a luz, por favor.
again|de novo|novamente;outra vez|Say that again, slowly.|Diga isso de novo, devagar.
maybe|talvez|quem sabe;pode ser|Maybe it will rain tonight.|Talvez chova hoje à noite.`,
  'A2 Gente': `
to get along|se dar bem|dar-se bem;ter boa relação|I get along with my neighbours.|Eu me dou bem com meus vizinhos.
to miss someone|sentir falta de alguém|sentir saudade;ter saudade;sentir falta|I miss my grandmother's cooking.|Sinto falta da comida da minha avó.
to trust|confiar|confiar em;ter confiança|I trust you with my secret.|Confio em você com o meu segredo.
to hang out|passar um tempo juntos|sair com amigos;ficar junto;dar um rolê;curtir|We hang out after class.|A gente passa um tempo juntos depois da aula.
shy|tímido|envergonhado;acanhado|He was shy at school.|Ele era tímido na escola.
to grow up|crescer|virar adulto;ser criado|She grew up on a farm.|Ela cresceu numa fazenda.
to argue|discutir|brigar;bater boca|They argue about everything.|Eles discutem por tudo.`,
  'A2 Viagem': `
to book|reservar|fazer uma reserva;agendar|I booked a room near the lake.|Reservei um quarto perto do lago.
delayed|atrasado|com atraso|Our flight is delayed again.|Nosso voo está atrasado de novo.
to pack|fazer as malas|arrumar a mala;fazer a mala;empacotar|I never pack before midnight.|Nunca faço as malas antes da meia-noite.
neighbourhood|bairro|vizinhança|This neighbourhood is safe at night.|Este bairro é seguro à noite.
crowded|lotado|cheio;cheio de gente|The beach was crowded.|A praia estava lotada.
to arrive on time|chegar na hora|chegar no horário;ser pontual|For once, we arrived on time.|Pela primeira vez, chegamos na hora.`,
  'A2 Dinheiro e trabalho': `
to afford|poder pagar|ter dinheiro para;ter condições;bancar|I can't afford a car.|Não posso pagar um carro.
to save money|economizar|guardar dinheiro;poupar;juntar dinheiro|We're saving money for a trip.|Estamos economizando para uma viagem.
to owe|dever (dinheiro)|estar devendo|You still owe me ten dollars.|Você ainda me deve dez dólares.
job interview|entrevista de emprego|entrevista de trabalho|I have a job interview tomorrow.|Tenho uma entrevista de emprego amanhã.
to quit|largar|desistir;pedir demissão;parar;sair do emprego|He quit his job to travel.|Ele largou o emprego para viajar.
to be busy|estar ocupado|ocupado;atarefado|I'm busy until five.|Estou ocupado até as cinco.`,
  'A2 Histórias': `
suddenly|de repente|repentinamente;subitamente|Suddenly, all the lights went out.|De repente, todas as luzes se apagaram.
to happen|acontecer|ocorrer|You won't believe what happened.|Você não vai acreditar no que aconteceu.
to lie|mentir|contar mentira;deitar|He lied about his age.|Ele mentiu sobre a idade.
scared|com medo|assustado;amedrontado|I was scared of the basement.|Eu tinha medo do porão.
to steal|roubar|furtar|Someone stole my bike!|Alguém roubou minha bicicleta!
to realize|perceber|se dar conta;notar|I realized I was alone.|Percebi que estava sozinho.
to run out of|ficar sem|acabar;esgotar|We ran out of gas.|Ficamos sem gasolina.`,
  'B1 Gente': `
to let someone down|decepcionar alguém|decepcionar;desapontar;deixar na mão|I promise I won't let you down.|Prometo que não vou te decepcionar.
to make up|fazer as pazes|inventar;reconciliar|They argued, then made up over pizza.|Eles brigaram e depois fizeram as pazes com uma pizza.
awkward|constrangedor|estranho;desconfortável;sem graça;esquisito|There was an awkward silence.|Houve um silêncio constrangedor.
to get used to|se acostumar com|acostumar;habituar|I got used to the cold.|Eu me acostumei com o frio.
to rely on|depender de|contar com;confiar em|You can rely on me.|Você pode contar comigo.
to look up to|admirar|respeitar;ter como exemplo|I look up to my older brother.|Admiro meu irmão mais velho.
stubborn|teimoso|cabeça-dura;obstinado|My father is too stubborn to ask.|Meu pai é teimoso demais para perguntar.`,
  'B1 Trabalho': `
to deal with|lidar com|resolver;cuidar de;tratar|I deal with angry clients all day.|Lido com clientes irritados o dia todo.
to turn down|recusar|rejeitar;abaixar|She turned down the job.|Ela recusou o emprego.
to come up with|ter uma ideia|inventar;bolar;pensar em;criar|We came up with a better plan.|Tivemos a ideia de um plano melhor.
to be in charge of|ser responsável por|estar no comando;comandar;estar encarregado|Who is in charge of this project?|Quem é o responsável por este projeto?
skill|habilidade|competência;capacidade|Listening is a skill you can train.|Ouvir é uma habilidade que dá para treinar.
to get rid of|se livrar de|livrar;jogar fora;eliminar|Let's get rid of this old couch.|Vamos nos livrar deste sofá velho.
to give up|desistir|abandonar;largar|Don't give up after one mistake.|Não desista depois de um erro.`,
  'B1 Tecnologia': `
to keep up with|acompanhar|manter o ritmo;ficar em dia|I can't keep up with the news.|Não consigo acompanhar as notícias.
to scroll|rolar a tela|rolar;deslizar|I scrolled for an hour in bed.|Fiquei uma hora rolando a tela na cama.
fake|falso|de mentira;falsificado|That photo looks fake.|Aquela foto parece falsa.
to set up|configurar|montar;instalar;preparar;organizar|Can you set up my new phone?|Você pode configurar meu celular novo?
to break down|quebrar|parar de funcionar;enguiçar;pifar|The car broke down on the bridge.|O carro quebrou na ponte.
to look something up|pesquisar|procurar;consultar;buscar|I looked it up online.|Pesquisei isso na internet.`,
  'B1 Histórias': `
to find out|descobrir|ficar sabendo|She found out the truth by accident.|Ela descobriu a verdade por acaso.
to get away with|sair impune|escapar;se safar;se livrar|He lied and got away with it.|Ele mentiu e saiu impune.
to go through|passar por|enfrentar;atravessar|She went through a hard year.|Ela passou por um ano difícil.
to blame|culpar|pôr a culpa;responsabilizar|Don't blame the dog.|Não culpe o cachorro.
to run into|encontrar por acaso|esbarrar;trombar com;dar de cara|I ran into my ex at the bakery.|Encontrei meu ex por acaso na padaria.
as if|como se||He talks as if he knew everything.|Ele fala como se soubesse tudo.
to be worth it|valer a pena|compensar|The climb was hard, but it was worth it.|A subida foi difícil, mas valeu a pena.
it depends on|depende de|depende|It depends on the weather.|Depende do tempo.`,
  'B2 Debates': `
to back up|apoiar com provas|sustentar;embasar;apoiar;fazer backup|Can you back up that claim?|Você consegue sustentar essa afirmação?
biased|tendencioso|parcial;enviesado|The report sounds biased.|O relatório parece tendencioso.
to raise awareness|conscientizar|criar consciência;chamar atenção|The film raised awareness of the problem.|O filme conscientizou as pessoas sobre o problema.
to point out|apontar|destacar;chamar atenção para;observar|She pointed out a mistake in my plan.|Ela apontou um erro no meu plano.
widespread|generalizado|disseminado;difundido;amplo|There is widespread support for the idea.|Há um apoio generalizado à ideia.
to be better off|estar em melhor situação|estar melhor;ficar melhor|We'd be better off without that deal.|Estaríamos em melhor situação sem esse acordo.
to a certain extent|até certo ponto|em certa medida;de certa forma|I agree, to a certain extent.|Concordo, até certo ponto.`,
  'B2 Trabalho e dinheiro': `
to weigh up|ponderar|avaliar;pesar;considerar|I'm weighing up two offers.|Estou ponderando duas propostas.
burnout|esgotamento|exaustão;estresse extremo;síndrome de burnout|She left the company because of burnout.|Ela saiu da empresa por esgotamento.
to fall behind|ficar para trás|se atrasar;atrasar|I fell behind on my payments.|Fiquei para trás nos pagamentos.
to cut back on|reduzir|diminuir;cortar gastos|We're cutting back on takeout.|Estamos reduzindo as refeições por entrega.
setback|contratempo|revés;obstáculo;retrocesso|The storm was only a small setback.|A tempestade foi só um pequeno contratempo.
to take over|assumir o controle|assumir;tomar conta;dominar|Her son took over the business.|O filho dela assumiu o negócio.`,
  'B2 Gente e histórias': `
to take for granted|não dar valor|achar garantido;dar como certo;não valorizar|I took my health for granted.|Eu não dava valor à minha saúde.
to hold a grudge|guardar rancor|guardar mágoa;ter rancor|He's held a grudge for ten years.|Ele guarda rancor há dez anos.
to see through|enxergar a mentira|perceber a verdade;não se deixar enganar;ver através|She saw through his excuse at once.|Ela enxergou a mentira na desculpa dele na hora.
to jump to conclusions|tirar conclusões precipitadas|conclusões precipitadas;se precipitar|Don't jump to conclusions. Ask her.|Não tire conclusões precipitadas. Pergunte a ela.
overwhelmed|sobrecarregado|assoberbado;esmagado;atolado|I felt overwhelmed on the first day.|Eu me senti sobrecarregado no primeiro dia.
reluctant|relutante|hesitante;com receio|He was reluctant to tell the truth.|Ele estava relutante em contar a verdade.
to come to terms with|aceitar (algo difícil)|aceitar;se conformar;lidar com|She came to terms with the loss.|Ela aceitou a perda.`,
  'C1 Debates': `
to undermine|enfraquecer|minar;sabotar;prejudicar|Rumours undermined his authority.|Os boatos enfraqueceram a autoridade dele.
far-fetched|improvável|forçado;absurdo;mirabolante|It sounds far-fetched, but it's true.|Parece improvável, mas é verdade.
to play devil's advocate|fazer o papel de advogado do diabo|advogado do diabo|Let me play devil's advocate here.|Deixe-me fazer o papel de advogado do diabo aqui.
to stem from|ter origem em|vir de;originar;resultar de;derivar|Her fear stems from childhood.|O medo dela tem origem na infância.
a slippery slope|um caminho perigoso|ladeira escorregadia;caminho sem volta|Small lies are a slippery slope.|Pequenas mentiras são um caminho perigoso.
to hinge on|depender totalmente de|depender de;depender|The plan hinges on one phone call.|O plano depende totalmente de um telefonema.`,
  'C1 Gente e histórias': `
to downplay|minimizar|diminuir a importância;fazer pouco caso|He downplayed the accident.|Ele minimizou o acidente.
bittersweet|agridoce|feliz e triste ao mesmo tempo|Leaving home was bittersweet.|Sair de casa foi agridoce.
to turn a blind eye|fazer vista grossa|fingir que não viu;ignorar|The guard turned a blind eye.|O guarda fez vista grossa.
to dwell on|ficar remoendo|remoer;ficar pensando em;insistir em|Don't dwell on the past.|Não fique remoendo o passado.
uncanny|estranhamente familiar|misterioso;inquietante;sinistro;estranho|The resemblance is uncanny.|A semelhança é inquietante.
to speak volumes|dizer muito|dizer tudo;falar por si|Her silence spoke volumes.|O silêncio dela disse muito.`,
};

const PT: Record<string, string> = {
  'A1 Pessoas': `
amigo|friend|mate;buddy|Meu amigo mora aqui perto.|My friend lives near here.
esquecer|to forget|forget|Não vou esquecer seu nome.|I won't forget your name.
cansado|tired|exhausted;sleepy|Estou cansado hoje.|I'm tired today.
juntos|together||Vamos jantar juntos?|Shall we have dinner together?
prazer em conhecer você|nice to meet you|pleased to meet you;pleasure to meet you|Oi, sou o Leo. Prazer em conhecer você!|Hi, I'm Leo. Nice to meet you!`,
  'A1 Dia a dia': `
barato|cheap|inexpensive|O almoço aqui é barato.|Lunch here is cheap.
caro|expensive|pricey;dear|Esse táxi é muito caro.|That taxi is very expensive.
esperar|to wait|wait;to hope;hope|Vou esperar na porta.|I'll wait at the door.
cedo|early||Eu acordo cedo.|I wake up early.
de novo|again|once more|Fale de novo, por favor.|Say it again, please.
procurar|to look for|look for;search;seek|Estou procurando um banco.|I'm looking for a bank.
quase|almost|nearly|O café está quase pronto.|The coffee is almost ready.
talvez|maybe|perhaps|Talvez eu vá à praia.|Maybe I'll go to the beach.`,
  'A2 Pessoas': `
se dar bem|to get along|get along;get on well;get on|Eu me dou bem com meu chefe.|I get along with my boss.
confiar|to trust|trust|Pode confiar em mim.|You can trust me.
crescer|to grow up|grow up;grow|Ela cresceu em Salvador.|She grew up in Salvador.
brigar|to fight|argue;fight;quarrel|Os dois vivem brigando.|Those two are always fighting.
ficar com ciúmes|to get jealous|get jealous;be jealous;jealous|O gato ficou com ciúmes do bebê.|The cat got jealous of the baby.`,
  'A2 Viagem e histórias': `
de repente|suddenly|all of a sudden|De repente, acabou a luz.|Suddenly, the power went out.
perceber|to notice|realize;realise;notice|Percebi que estava perdido.|I noticed I was lost.
atrasado|late|delayed;running late|O ônibus está atrasado.|The bus is late.
lotado|crowded|packed;full|O metrô estava lotado.|The metro was crowded.
economizar|to save money|save money;save|Quero economizar para viajar.|I want to save money to travel.
fazer as malas|to pack|pack;pack the bags;pack bags|Já fiz as malas.|I've already packed.
ficar sem|to run out of|run out of;run out;be without|Ficamos sem água.|We ran out of water.`,
  'B1 Pessoas': `
desistir|to give up|give up;quit|Não desista agora.|Don't give up now.
teimoso|stubborn|headstrong|Meu avô é teimoso.|My grandfather is stubborn.
fazer as pazes|to make up|make up;make peace;reconcile|Eles fizeram as pazes ontem.|They made up yesterday.
contar com|to count on|count on;rely on|Pode contar comigo.|You can count on me.
passar vergonha|to embarrass oneself|be embarrassed;get embarrassed;embarrass yourself|Passei vergonha na reunião.|I embarrassed myself in the meeting.
puxar assunto|to strike up a conversation|start a conversation;make small talk|Ele puxou assunto no elevador.|He struck up a conversation in the lift.`,
  'B1 Vida e trabalho': `
lidar com|to deal with|deal with;handle;cope with|Não sei lidar com pressão.|I don't know how to deal with pressure.
descobrir|to find out|find out;discover|Descobri um bar escondido.|I found out about a hidden bar.
se acostumar com|to get used to|get used to|Eu me acostumei com o calor.|I got used to the heat.
se livrar de|to get rid of|get rid of|Quero me livrar desse sofá.|I want to get rid of this couch.
combinar|to arrange|agree on;arrange;match;plan|Vamos combinar um horário.|Let's arrange a time.
aproveitar|to make the most of|enjoy;take advantage of;make the most of|Aproveite o fim de semana!|Make the most of the weekend!`,
  'B2 Debates': `
tendencioso|biased|partial;one-sided|O texto é tendencioso.|The text is biased.
até certo ponto|to a certain extent|to some extent;up to a point|Concordo até certo ponto.|I agree to a certain extent.
abrir mão de|to give up (something you value)|give up;let go of;relinquish|Abri mão do meu carro.|I gave up my car.
tirar conclusões precipitadas|to jump to conclusions|jump to conclusions|Não tire conclusões precipitadas.|Don't jump to conclusions.
sobrecarregado|overwhelmed|overloaded;overburdened|Ando sobrecarregado no trabalho.|I've been overwhelmed at work.
guardar rancor|to hold a grudge|hold a grudge;bear a grudge|Ela não guarda rancor.|She doesn't hold grudges.
dar o braço a torcer|to admit being wrong|admit you are wrong;give in;back down|Ele nunca dá o braço a torcer.|He never admits he's wrong.`,
  'C1 Nuances': `
fazer vista grossa|to turn a blind eye|turn a blind eye;look the other way|O fiscal fez vista grossa.|The inspector turned a blind eye.
remoer|to dwell on|dwell on;brood over;ruminate|Pare de remoer o passado.|Stop dwelling on the past.
desdém|disdain|scorn;contempt|Ela respondeu com desdém.|She answered with disdain.
minar|to undermine|undermine|Os boatos minaram a confiança dele.|The rumours undermined his confidence.
pisar em ovos|to walk on eggshells|walk on eggshells;be very careful|Com ela, eu piso em ovos.|With her, I walk on eggshells.
dar com a língua nos dentes|to spill the beans|spill the beans;let the secret out;blab|Meu primo deu com a língua nos dentes.|My cousin spilled the beans.`,
};

const accepted = new Map<string, string[]>();

function parse(lang: RawCard['lang'], groups: Record<string, string>): RawCard[] {
  return Object.entries(groups).flatMap(([key, block]) => {
    const level = key.slice(0, 2) as RawCard['level'];
    return block.trim().split('\n').map((line) => {
      const [front, back, more, example, exampleTranslation] = line.split('|');
      const id = `core-${lang}-${front.toLowerCase().replace(/[^\p{L}\d]+/gu, '-')}`;
      accepted.set(id, more.split(';').filter(Boolean));
      return { id, lang, deck: key.slice(3), level, front, back, example, exampleTranslation };
    });
  });
}

export const CORE_EN_CARDS = parse('en-CA', EN);
export const CORE_PT_CARDS = parse('pt-BR', PT);

export const isCore = (id: string) => id.startsWith('core-');
export const acceptedFor = (id: string): string[] => accepted.get(id) || [];

/** Local slang and spelling notes: fun to browse, but not where a learner's time should go first. */
const LOCAL = /^(double-double|loonie|poutine|toque|runners|hydro|keener|pop \(|cottage country|canadian spelling|favourite \/|hang a left|washroom|garoa|perrengue|festa junina|sotaques)/i;
export const isLocal = (c: { front: string }) => LOCAL.test(c.front);
