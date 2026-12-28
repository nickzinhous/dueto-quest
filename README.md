# Dueto Quest

RPG cooperativo para aprender **inglês canadense** e **português brasileiro** com amigos, do A1 ao C1.

*A co-op RPG for learning Canadian English and Brazilian Portuguese with friends, from A1 to C1.*

![Boss Raid contra o Monstro do Lago Ness](docs/boss-raid.png)

## O que tem no jogo

- **Boss Raid cooperativo:** 12 chefes em voxel 3D do folclore brasileiro, escocês e canadense. Cada jogador ataca usando só o idioma que está aprendendo.
- **Arena ranqueada:** 1.791 desafios, rating adaptativo de 400 a 2400 e cinco patentes, do Bronze (A1) ao Diamante (C1).
- **Cinco habilidades:** listening, fala, leitura, vocabulário e gramática, cada uma com seu progresso.
- **Treino livre:** flashcards com repetição espaçada (SM-2), histórias, ditado, gramática, fala e escrita.
- **Missões diárias:** um plano até o C1, com revisão automática dos erros.
- **Ao vivo com amigos:** perfis na mesma sala, sincronizados em tempo real.
- **Tutor com IA (opcional):** correção de fala e escrita com o Gemini.

![Tela inicial com as missões do dia](docs/home.png)

## Tecnologias

React · TypeScript · Vite · Three.js · Node.js · Express · Server-Sent Events · PostgreSQL (opcional) · Gemini API (opcional)

## Como rodar

Precisa do Node.js 20 ou mais novo.

```bash
git clone https://github.com/nickzinhous/dueto-quest.git
cd dueto-quest
npm install
npm run dev
```

Abra `http://localhost:5173`. A API roda em `http://localhost:3001`.

### Variáveis de ambiente

As duas são opcionais. Defina no terminal antes de iniciar, por exemplo `GEMINI_API_KEY=sua_chave npm run dev` (Linux e macOS), ou no painel do serviço onde o jogo está hospedado.

| Variável | Para que serve |
|---|---|
| `GEMINI_API_KEY` | Liga o tutor de IA e a avaliação de fala. A chave é criada no [Google AI Studio](https://aistudio.google.com/apikey). |
| `DATABASE_URL` | Guarda salas e áudios em um banco Postgres. Sem ela, tudo fica em arquivos na pasta `data/`. |

### Produção

```bash
npm run build
npm start
```

## Colocar online

O jogo precisa de um servidor Node.js, então não funciona no GitHub Pages. Dá para publicar no Render:

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/nickzinhous/dueto-quest)

1. Clique no botão e entre com o GitHub.
2. Se quiser a IA, preencha `GEMINI_API_KEY`.
3. Para não perder o progresso quando o servidor reiniciar, crie um banco Postgres (por exemplo, no [Neon](https://neon.com)) e preencha `DATABASE_URL`. Depois do deploy, `/api/health` deve responder `"database":"on"`.

## Créditos

As vozes dos chefes foram geradas com o modelo Kokoro (Apache 2.0).
