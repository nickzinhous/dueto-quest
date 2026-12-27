/**
 * Short hand-written items. One per line: level | kind | context | correct | wrong | wrong | wrong | why
 *   fix    which version is right (built on mistakes Brazilian speakers really make)
 *   reply  the listener hears the context and picks the best answer
 *   mean   what the speaker really means
 */
export const EN_DRILLS = `
A1 | fix | Dizer a idade | I'm 25 years old. | I have 25 years. | I'm with 25 years. | I have 25 years old. | Em inglês a idade usa "be", não "have".
A1 | fix | Você está com fome | I'm hungry. | I have hungry. | I'm with hunger. | I'm angry. | "Hungry" é adjetivo: I'm hungry. "Angry" é com raiva.
A1 | fix | Existe um banco na rua | There is a bank on this street. | Have a bank on this street. | It has a bank on this street. | There are a bank on this street. | "Haver" vira there is / there are.
A1 | fix | Ela não gosta de café | She doesn't like coffee. | She don't like coffee. | She not like coffee. | She doesn't likes coffee. | He/she: doesn't + verbo sem -s.
A1 | fix | Pedir um café | Can I have a coffee, please? | I want a coffee, please? | Give me a coffee, please? | Can I to have a coffee, please? | "Can I have" é o pedido mais natural.
A1 | fix | Você gosta muito de música | I like music a lot. | I like very much music. | I very like music. | I like a lot music. | O advérbio vai depois do objeto.
A1 | fix | Perguntar o preço | How much is it? | How many is it? | What much is it? | How much cost it? | Preço: how much. Quantidade contável: how many.
A1 | reply | Hi, how are you doing? | Pretty good, thanks. And you? | I'm doing my homework. | I'm a teacher. | Yes, I do. | É cumprimento, não pergunta sobre atividade.
A1 | reply | Thanks for your help! | You're welcome. | Please. | Of nothing. | I'm sorry. | "De nada" = you're welcome.
A1 | reply | Would you like some water? | Yes, please. | Yes, I like. | I would. | It's water. | Oferta se aceita com "yes, please".
A1 | reply | What do you do? | I'm a nurse. | I'm fine. | I'm doing lunch. | I do it every day. | "What do you do?" pergunta a profissão.
A1 | reply | See you tomorrow! | See you! | Nice to meet you. | I see you. | Good afternoon. | Despedida se responde com despedida.
A1 | reply | Is this seat taken? | No, go ahead. | Yes, please sit. | I take it. | It's a nice seat. | "Taken" = ocupado.

A2 | fix | Você concorda com alguém | I agree with you. | I'm agree with you. | I am agreeing with you. | I agree you. | "Agree" já é verbo: sem "am".
A2 | fix | Você nasceu em 1998 | I was born in 1998. | I born in 1998. | I am born in 1998. | I borned in 1998. | Sempre "was born".
A2 | fix | Você chegou em casa | I got home at eight. | I got in home at eight. | I arrived in home at eight. | I got to home at eight. | "Get home" vai sem preposição.
A2 | fix | Você foi ontem | I went there yesterday. | I have gone there yesterday. | I did go to there yesterday. | I was there go yesterday. | "Yesterday" pede passado simples.
A2 | fix | Ela me explicou | She explained it to me. | She explained me it. | She explained to me it. | She explained me about it. | Explain something to someone.
A2 | fix | Você está ansioso para algo bom | I'm looking forward to the trip. | I'm anxious for the trip. | I'm looking forward the trip. | I look for the trip. | "Anxious" sugere preocupação.
A2 | fix | Perguntar onde fica | Do you know where the station is? | Do you know where is the station? | You know where is the station? | Do you know where does the station be? | Pergunta indireta: sujeito antes do verbo.
A2 | fix | Você perdeu o ônibus | I missed the bus. | I lost the bus. | I wasted the bus. | I left out the bus. | Perder transporte = miss.
A2 | fix | Pessoas são gentis | People are kind here. | People is kind here. | Peoples are kind here. | The people is kind here. | People é plural.
A2 | fix | Mais fácil | This one is easier. | This one is more easy. | This one is more easier. | This one is easyer. | Adjetivo curto: -er.
A2 | reply | Do you mind if I open the window? | Not at all, go ahead. | Yes, please, open it. | I don't mind it. | I mind. | "Do you mind" se aceita com negativa.
A2 | reply | I didn't get the job. | Oh, I'm sorry to hear that. | Congratulations! | You're welcome. | I hope so. | Notícia ruim pede empatia.
A2 | reply | How was your weekend? | Really relaxing. I barely left the house. | It will be great. | On Saturday and Sunday. | I'm fine, thanks. | A pergunta é sobre como foi.
A2 | reply | Could you give me a hand with this box? | Sure, where does it go? | I only have two hands. | It's a box. | Yes, I gave you. | Give me a hand = me ajuda.
A2 | reply | What does your brother look like? | He's tall, with dark hair. | He likes football. | He's fine. | He looks at me. | Look like pergunta a aparência.
A2 | reply | I'm afraid we're fully booked tonight. | OK, do you have a table tomorrow? | Don't be afraid. | I love books. | Great, a table for two. | "I'm afraid" introduz notícia ruim.
A2 | mean | I'm just looking, thanks. | I don't need help right now. | I can't see well. | I want to buy this. | I'm looking for you. | Frase padrão em loja.
A2 | mean | I could eat a horse. | I'm very hungry. | I want strange food. | I like animals. | I feel sick. | Exagero comum para muita fome.

B1 | fix | Você mora aqui há 5 anos | I've lived here for five years. | I live here for five years. | I live here since five years. | I'm living here five years ago. | Começou no passado e continua: present perfect.
B1 | fix | Recomendação | She suggested that we take the train. | She suggested us to take the train. | She suggested to take the train us. | She suggested we to take the train. | Suggest não aceita "someone to do".
B1 | fix | Se eu tivesse tempo | If I had time, I would help you. | If I would have time, I would help you. | If I have time, I would help you. | If I had time, I will help you. | 2nd conditional: if + passado, would.
B1 | fix | Você fez alguém esperar | Sorry I made you wait. | Sorry I made you to wait. | Sorry I made you waiting. | Sorry I did you wait. | Make someone do: sem "to".
B1 | fix | Você está interessado | I'm interested in photography. | I'm interesting in photography. | I'm interested on photography. | I have interest for photography. | -ed para o que você sente; preposição "in".
B1 | fix | Informação | She gave me some useful information. | She gave me some useful informations. | She gave me an useful information. | She gave me many useful information. | Information é incontável.
B1 | fix | Costumava | I used to play the guitar. | I use to play the guitar. | I was used to play the guitar. | I used to playing the guitar. | Hábito no passado: used to + base.
B1 | fix | Depende | It depends on the price. | It depends of the price. | It depends the price. | It's depend on the price. | Depend on, nunca "of".
B1 | fix | Discutir um assunto | Let's discuss the budget. | Let's discuss about the budget. | Let's discuss on the budget. | Let's make a discussion the budget. | Discuss não leva preposição.
B1 | fix | Assim que eu souber | I'll call you as soon as I know. | I'll call you as soon as I will know. | I'll call you as soon I know. | I call you as soon as I'll know. | Depois de "as soon as", presente.
B1 | reply | I've been working on this for weeks and they just cancelled it. | That must be so frustrating. | You must be frustrating. | Good for you! | It doesn't matter to me. | "Frustrating" descreve a situação; a pessoa fica "frustrated".
B1 | reply | Would you rather meet on Monday or Tuesday? | Tuesday would suit me better. | Yes, I would. | I'd rather to Monday. | I like both of you. | Would rather + verbo sem "to". "Suit" = convir.
B1 | reply | Do you think you'll be able to finish by Friday? | It'll be tight, but I think so. | By Friday is a day. | Yes, I finished tomorrow. | I'm able. | "Tight" = apertado.
B1 | reply | To be honest, I didn't love the film. | Really? What put you off? | I love you too. | Yes, it is honest. | I'll put it off. | Put someone off = desagradar. Put it off = adiar.
B1 | mean | Let's play it by ear. | Let's decide as we go. | Let's listen to music. | Let's speak quietly. | Let's cancel it. | Play it by ear = decidir na hora.
B1 | mean | I'll sleep on it. | I'll decide tomorrow. | I'm very tired. | I agree completely. | I'll forget about it. | Sleep on it = pensar até amanhã.
B1 | mean | It slipped my mind. | I forgot. | I changed my mind. | I went crazy. | I had an idea. | Slip your mind = esquecer.
B1 | mean | That's a bit pricey, isn't it? | I think it's too expensive. | I think it's a good deal. | I don't know the price. | I want to pay now. | Pricey = caro.

B2 | fix | Você se arrepende de não ter ido | I wish I had gone. | I wish I went yesterday to there. | I wish I would have go. | I wish I have gone. | Wish + past perfect para o passado.
B2 | fix | Não adianta reclamar | There's no point in complaining. | There's no point to complaining. | It doesn't advance to complain. | There's no point of complain. | There's no point in + -ing.
B2 | fix | Quanto mais, melhor | The more you practise, the easier it gets. | More you practise, easier it gets. | The more you practise, the more easy it gets. | How more you practise, more easier it gets. | The + comparativo, the + comparativo.
B2 | fix | Mandaram consertar | I had my phone repaired. | I repaired my phone in the shop by them. | I had repaired my phone at the shop man. | I made repair my phone. | Have something done = outra pessoa faz.
B2 | fix | Apesar de cansada | Despite being tired, she finished it. | Despite she was tired, she finished it. | Despite of being tired, she finished it. | In spite she was tired, she finished it. | Despite + -ing, sem "of".
B2 | fix | Deveria ter avisado | You should have told me. | You should had told me. | You should have tell me. | You must to have told me. | Should have + particípio.
B2 | fix | Só depois percebi | Only later did I realize it. | Only later I did realized it. | Only later I have realize it. | Only later realized I it. | "Only later" no início pede inversão.
B2 | fix | Acostumado a dirigir | I'm used to driving in the snow. | I'm used to drive in the snow. | I used to driving in the snow. | I'm use to driving in the snow. | Be used to + -ing.
B2 | reply | I'm in two minds about accepting the offer. | What's holding you back? | Two minds are better than one. | Congratulations on both offers. | You should have two. | In two minds = em dúvida.
B2 | reply | With all due respect, I think we're missing the point. | Fair enough. What do you think the point is? | Thank you for your respect. | I miss it too. | Points are not allowed. | A frase introduz uma discordância.
B2 | reply | Would it kill you to answer my messages? | You're right, I've been hopeless lately. | No, messages can't kill. | Yes, it is dangerous. | I'll kill them. | É uma reclamação com exagero.
B2 | reply | I hate to be that person, but we agreed to split the bill. | No, you're right. What do I owe you? | I hate you too. | Which person? | The bill is broken. | "I hate to be that person" suaviza a cobrança.
B2 | mean | That's one way of looking at it. | I don't really agree. | I fully agree. | There is only one solution. | I can't see it. | Discordância educada.
B2 | mean | He's not exactly a team player. | He's difficult to work with. | He doesn't play sports. | He's the captain. | He works well with others. | "Not exactly" é eufemismo para o contrário.
B2 | mean | I'll believe it when I see it. | I doubt it will happen. | I trust you completely. | I saw it already. | I need glasses. | Ceticismo.
B2 | mean | Don't hold your breath. | It probably won't happen soon. | Breathe slowly. | Hurry up. | It's about to happen. | = Não fique esperando.

C1 | fix | Mal cheguei, começou a chover | Hardly had I arrived when it started to rain. | Hardly I had arrived when it started to rain. | Hardly had I arrived than it started to rain. | I hardly arrived that it started to rain. | Hardly had... when. "Than" vai com "no sooner".
C1 | fix | Exigir | I insist that he be told the truth. | I insist that he is be told the truth. | I insist him to be told the truth. | I insist for he be told the truth. | Subjuntivo: verbo na base.
C1 | fix | Não fosse por ela | Were it not for her, we'd have given up. | Wasn't it for her, we'd have given up. | If not was for her, we'd have given up. | Were not it for her, we'd have given up. | Inversão formal de "if it were not for".
C1 | fix | Dizem que ele fugiu | He is said to have fled the country. | He is said that fled the country. | It is said him to have fled the country. | He says to have been fled the country. | Passiva de relato com infinitivo perfeito.
C1 | fix | De jeito nenhum | Under no circumstances should you sign it. | Under no circumstances you should sign it. | Under no circumstance you shouldn't sign it. | In no circumstances you must sign it. | Expressão negativa no início pede inversão.
C1 | fix | O que importa é | What matters is how you respond. | What it matters is how do you respond. | The what matters is how you respond. | What matters is how do you respond. | Cleft sentence, com ordem direta depois de "how".
C1 | reply | I take your point, but doesn't that rather prove mine? | Touché. I walked into that one. | Please give it back. | No, points are free. | I'll take yours too. | Resposta bem-humorada a um bom contra-argumento.
C1 | reply | I don't suppose you'd be willing to cover my shift? | I might be. What's in it for me? | I don't suppose so you would. | Yes, it's covered in dust. | You're right, I'm not supposed. | É um pedido muito indireto.
C1 | mean | Your proposal is certainly ambitious. | I doubt it's realistic. | I love it. | It's too simple. | It's already approved. | No inglês formal, "ambitious" costuma ser crítica.
C1 | mean | He has a somewhat flexible relationship with the truth. | He lies. | He's very honest. | He's a philosopher. | He changes jobs a lot. | Eufemismo irônico.
C1 | mean | I'm not unsympathetic to your situation. | I understand, but don't expect a yes. | I don't care at all. | I'm in the same situation. | I'll solve it today. | Dupla negação cria distância.
C1 | mean | Far be it from me to criticize, but... | I'm about to criticize you. | I never criticize. | I live far away. | Please criticize me. | A fórmula anuncia justamente a crítica.
`;
