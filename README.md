# Dueto Quest — EN-CA & PT-BR Co-op Language RPG

**Dueto Quest** é um RPG cooperativo de idiomas feito em **React + TypeScript + Vite + Node.js/Express** (com sincronização ao vivo via Server-Sent Events) criado para amigos estudarem **Inglês Canadense (`en-CA`)** e **Português Brasileiro (`pt-BR`)** do **A1 ao C1** juntos!

## Principais Recursos

- **Perfis Separados & Amigos Automáticos**: Tela de entrada para escolher ou criar novos perfis (com PIN opcional de 4 dígitos). Todos os perfis criados na mesma sala já viram amigos automaticamente para comparar gráficos, trocar dicas, enviar áudios e presentear flashcards.
- **Arena Ranqueada (1.791 desafios escritos à mão, sem repetição por troca de nomes)**:
  - Sistema de **Rating adaptativo (400–2400)** com 5 Patentes (**Bronze A1 → Prata A2 → Ouro B1 → Platina B2 → Diamante C1**) e 15 divisões (`III / II / I`).
  - **Matchmaking automático** (o jogo define a dificuldade), teto anti-inflação por nível, **Prova de Promoção MD10 (`>= 80%`)**, escudo pós-promoção e **Exame Completo A1–C1 (20 questões)**.
  - **5 Habilidades independentes** (`Listening`, `Speaking`, `Leitura`, `Vocabulário`, `Gramática`) com **Ditado Real (Ouça e Digite)** e **Avaliação de Fala cega em 2 etapas com Gemini**.
- **Boss Raid Cooperativo**:
  - 12 chefes do **folclore brasileiro, escocês e canadense**, cada um com corpo em voxel, animações e voz próprias, em inglês e em português (168 falas gravadas com `tools/boss-voices.py`, modelo Kokoro, Apache 2.0). Os personagens são modelados e articulados em `tools/art/bosses.py`, e os movimentos ficam em `src/boss3d/moves.ts`.
  - Cada jogador ataca o chefe usando **exclusivamente o idioma que está aprendendo**, acumulando combos, **Bônus Tag-Team (+35% DMG)** ao revezar com amigos e **Boss Points (BP)**.
- **Modo Livre Sem Pressão no Rating**:
  - **Flashcards SRS (SM-2)** com pronúncia, completar frases e presente para amigos.
  - **Histórias & Clássicos** (incluindo *O Pequeno Príncipe* adaptado por nível com glossário clicável e áudio).
  - **Fala e escrita**: 40 temas do A1 ao C1 com correção automática (e completa, com a chave do Gemini), exemplo de resposta e segunda versão.
  - **Treino do dia**: doze questões misturadas no nível do jogador, com mais do que ele erra.
  - **Leituras curtas** (56 em inglês, 17 em português) e **Gramática** (42 aulas em inglês, 12 em português).
  - **Listening por nível** (161 lições de inglês e 31 de português), **Missões** diárias com plano até o C1 e revisão automática dos erros em 1, 3 e 7 dias.
  - **Ditado, Fala Rápida (4/3/2), Pronúncia & Notas de Voz** com seletor de voz neural PT-BR / EN-CA.
  - **Calendário 2027 estilo GitHub** + gráficos de ritmo (7d/14d), Radar das 5 Habilidades e Curva de Evolução.
  - **IA Tutor** integrado com Gemini API.

## Colocar Online Grátis para Seus Amigos (com IA + Boss Raid Ao Vivo!)

> **Por que não no GitHub Pages?** O GitHub Pages hospeda só páginas estáticas (sem servidor Node.js), então lá não roda o sincronismo em tempo real entre amigos, nem o Boss Raid compartilhado, nem o backend do Gemini IA.
>
> **A solução grátis de 1 clique é o Render conectado direto a este GitHub:**

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/nickzinhous/dueto-quest)

1. Clique no botão **Deploy to Render** acima (crie conta grátis entrando com seu GitHub).
2. Quando o Render pedir a variável **`GEMINI_API_KEY`**, cole sua chave gratuita do [Google AI Studio](https://aistudio.google.com/apikey) — assim **todos os seus amigos já entram com a IA funcionando automaticamente**, sem precisar configurar chave!
3. Ao finalizar o build (~2 min), o Render gera um link público `https://dueto-quest.onrender.com` — mande para o Struam e seus amigos! Cada um cria seu perfil e todos ficam sincronizados ao vivo.

### Guardar o progresso num banco de dados

O disco do plano grátis do Render é apagado a cada reinício. Com a variável **`DATABASE_URL`** (o endereço de um banco Postgres, por exemplo do [Neon](https://neon.com)), as salas e os áudios ficam salvos no banco. Sem ela, tudo fica em arquivos na pasta `data/`.

1. Crie um projeto no Neon e copie a *connection string*.
2. No Render, abra o serviço, vá em **Environment**, crie `DATABASE_URL` e cole o endereço.
3. Depois do novo deploy, `/api/health` responde `"database":"on"`.

## Como Rodar Localmente

```bash
npm install
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- Backend Sync API (Express): `http://localhost:3001`

### Variável Opcional para IA (Gemini)

Crie um arquivo `.env` na raiz (não versionado no Git) se quiser habilitar o Tutor IA e a avaliação cega de pronúncia por áudio:

```env
GEMINI_API_KEY=sua_chave_aqui
```

## Build de Produção

```bash
npm run build
npm start
```
