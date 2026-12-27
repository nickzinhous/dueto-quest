import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, Check, Mic, RefreshCw, Square, Volume2, VolumeX } from 'lucide-react';
import { CefrLevel, Flashcard, PlayerId, RoomState, Story } from '../types';
import { LiveSpeechController, speakText, startLiveSpeechSession, stopSpeaking } from '../utils/speech';
import { getTodayKey } from '../utils/srs';
import { byLevel, levelOf } from '../utils/nextUp';
import { UiLang } from '../utils/i18n';
import { pickRandom, RANDOM_AI_SCENARIOS, RANDOM_COACH_PROMPTS, RANDOM_STORY_TOPICS } from '../data/randomTopics';
import './tutor.css';

interface AiTutorViewProps {
  room: RoomState;
  activePlayer: PlayerId;
  uiLang: UiLang;
  randomTriggerLevel?: CefrLevel | null;
  initialScenarioId?: string | null;
  onClearRandomTrigger?: () => void;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
  onOpenStory: (storyId: string) => void;
  initialTab?: 'chat' | 'coach';
}

/** A correction: what the learner wrote, how it should read, and why. */
interface Fix { from: string; to: string; why: string }
interface Message { role: 'user' | 'assistant'; content: string; fix?: Fix }
interface Topic { title: string; level: CefrLevel; opener?: string }
interface Review { estimatedLevel: string; polished: string; changes: Fix[]; praise: string }

const LS_GEMINI_KEY = 'dueto_gemini_api_key';
const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
/** Messages the learner sends before the conversation counts as speaking practice. */
const FULL_CHAT = 5;
/** The level already stands beside the title. */
const plain = (title: string) => title.replace(/^(A1|A2|B1|B2|C1)\s+/, '');

const Fixes: React.FC<{ fixes: Fix[]; pt: boolean; onSave: () => Promise<unknown> }> = ({ fixes, pt, onSave }) => {
  const [saved, setSaved] = useState(false);
  return (
    <>
      <ul className="tu-fixes">
        {fixes.map((f, i) => <li key={i}><s>{f.from}</s><b>{f.to}</b><span>{f.why}</span></li>)}
      </ul>
      <button type="button" className="btn" disabled={saved} onClick={async () => { await onSave(); setSaved(true); }}>
        {saved ? <><Check size={16} /> {pt ? 'Salvas nos cards' : 'Saved to your cards'}</> : pt ? 'Salvar nos cards para revisar' : 'Save to cards for review'}
      </button>
    </>
  );
};

export const AiTutorView: React.FC<AiTutorViewProps> = ({ room, activePlayer, uiLang, randomTriggerLevel, initialScenarioId, onClearRandomTrigger, onAction, onOpenStory, initialTab = 'chat' }) => {
  const me = room.players[activePlayer];
  const pt = uiLang === 'pt';
  const lang = me.targetLang;
  const say = (a: string, b: string) => (pt ? a : b);
  const langName = lang === 'en-CA' ? say('inglês', 'English') : say('português', 'Portuguese');

  const [tab, setTab] = useState<'chat' | 'coach' | 'make'>(initialTab);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // The key: one on the server serves the whole room, one here serves this browser.
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(LS_GEMINI_KEY) || '');
  const [draftKey, setDraftKey] = useState('');
  const [server, setServer] = useState<'' | 'yes' | 'no'>('');
  useEffect(() => {
    fetch('/api/health').then((r) => r.json()).then((d) => setServer(d?.aiConfigured ? 'yes' : 'no')).catch(() => setServer('no'));
  }, []);
  const ready = Boolean(apiKey) || server === 'yes';

  const callAi = async (body: Record<string, unknown>) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (apiKey) headers['x-gemini-key'] = apiKey;
    const res = await fetch('/api/ai', { method: 'POST', headers, body: JSON.stringify({ lang, ...body }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
    return data;
  };
  const run = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (e) {
      console.error('[tutor]', e);
      setError(say('O tutor não respondeu. Espere um pouco e tente de novo. Se continuar, confira a chave do Gemini.', 'The tutor didn’t answer. Wait a moment and try again. If it keeps failing, check the Gemini key.'));
    } finally {
      setBusy(false);
    }
  };
  const newCard = (front: string, back: string, deck: string, level: CefrLevel, i: number, extra: Partial<Flashcard> = {}): Flashcard => ({
    id: `ai_card_${Date.now()}_${i}`, lang, deck, level, front, back, example: back, exampleTranslation: '', createdBy: activePlayer,
    srs: { easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() }, ...extra,
  });
  const saveFixes = (fixes: Fix[]) => onAction('ADD_CARDS_BULK', {
    targetPlayerId: activePlayer, authorId: activePlayer,
    cards: fixes.map((f, i) => newCard(`${say('Corrija', 'Correct this')}: ${f.from}`, f.to, 'Caderno de Erros', levelOf(me, 'speaking'), i, { note: f.why })),
  });

  // Conversation
  const speakingLevel = levelOf(me, 'speaking');
  const scenarios = useMemo(() => byLevel(RANDOM_AI_SCENARIOS.filter((s) => s.lang === lang), speakingLevel), [lang, speakingLevel]);
  const [offset, setOffset] = useState(() => Math.floor(Math.random() * 2) * 3);
  const near = scenarios.slice(0, 15);
  const offered = near.length ? [0, 1, 2].map((i) => near[(offset + i) % near.length]) : [];
  const [topic, setTopic] = useState<Topic | null>(null);
  const [ownTopic, setOwnTopic] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [aloud, setAloud] = useState(true);
  const [ended, setEnded] = useState(false);
  const [mic, setMic] = useState(false);
  const micRef = useRef<LiveSpeechController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const mine = messages.filter((m) => m.role === 'user');
  const fixes = mine.flatMap((m) => (m.fix ? [m.fix] : []));

  useEffect(() => { if (messages.length > 1) endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [messages, busy]);
  useEffect(() => () => { micRef.current?.abort(); stopSpeaking(); }, []);

  const begin = (t: Topic) => {
    setTab('chat');
    setEnded(false);
    setError('');
    setText('');
    setTopic(t);
    const opener = t.opener || (lang === 'en-CA' ? `So, ${t.title}. What’s the first thing that comes to mind?` : `Então, ${t.title}. Qual é a primeira coisa que vem à sua cabeça?`);
    setMessages([{ role: 'assistant', content: opener }]);
    if (aloud) speakText(opener, lang);
  };
  const leave = () => { micRef.current?.abort(); micRef.current = null; setMic(false); stopSpeaking(); setTopic(null); setMessages([]); setEnded(false); };

  useEffect(() => {
    if (!initialScenarioId && !randomTriggerLevel) return;
    const found = RANDOM_AI_SCENARIOS.find((s) => s.id === initialScenarioId) || pickRandom(scenarios.filter((s) => s.level === randomTriggerLevel).concat(scenarios.slice(0, 1)));
    if (found) begin(found);
    onClearRandomTrigger?.();
  }, [initialScenarioId, randomTriggerLevel]);

  const send = (raw: string) => {
    const content = raw.trim();
    if (!content || !topic) return;
    run(async () => {
      const before = messages;
      setText('');
      setMessages([...before, { role: 'user', content }]);
      try {
        const data = await callAi({ task: 'chat', level: topic.level, scenario: topic.title, text: content, history: before.slice(-8).map(({ role, content: c }) => ({ role, content: c })) });
        const fix = data.fix?.to && data.fix.to.trim() !== content ? { from: String(data.fix.from || content), to: String(data.fix.to), why: String(data.fix.why || '') } : undefined;
        setMessages([...before, { role: 'user', content, fix }, { role: 'assistant', content: String(data.reply) }]);
        if (aloud) speakText(String(data.reply), lang);
      } catch (e) {
        // Nothing is lost: the message goes back to the field.
        setMessages(before);
        setText(content);
        throw e;
      }
      if (mine.length + 1 === FULL_CHAT) await onAction('COMPLETE_PRACTICE', { playerId: activePlayer, kind: 'speaking', xp: 20, minutes: 6 });
    });
  };
  const toggleMic = () => {
    if (mic) { micRef.current?.stopAndEvaluate(); return; }
    stopSpeaking();
    const stop = () => { micRef.current = null; setMic(false); };
    const ctrl = startLiveSpeechSession(lang, { onInterim: setText, onComplete: (h) => { stop(); if (h[0]) setText(h[0]); }, onError: stop });
    if (!ctrl) { setError(say('Este navegador não reconhece fala. Use o Chrome, o Edge ou o Safari.', 'This browser can’t recognise speech. Use Chrome, Edge or Safari.')); return; }
    micRef.current = ctrl;
    setMic(true);
  };

  // Writing
  const [idea, setIdea] = useState(() => pickRandom(RANDOM_COACH_PROMPTS[lang]));
  const [draft, setDraft] = useState('');
  const [review, setReview] = useState<Review | null>(null);
  const words = draft.trim() ? draft.trim().split(/\s+/).length : 0;
  const check = () => run(async () => {
    const d = await callAi({ task: 'coach', level: levelOf(me, 'reading'), text: draft.trim(), prompt: idea });
    setReview({ estimatedLevel: String(d.estimatedLevel || ''), polished: String(d.polished || ''), praise: String(d.praise || ''), changes: Array.isArray(d.changes) ? d.changes.filter((c: Fix) => c?.to) : [] });
    if (words >= 30) await onAction('COMPLETE_PRACTICE', { playerId: activePlayer, kind: 'writing', xp: 25, minutes: 10 });
  });

  // Made to order
  const [subject, setSubject] = useState('');
  const [level, setLevel] = useState<CefrLevel>(() => levelOf(me, 'reading'));
  const [story, setStory] = useState<Story | null>(null);
  const [cardCount, setCardCount] = useState(0);
  const makeStory = () => run(async () => {
    setStory(null);
    const d = await callAi({ task: 'generate_story', level, topic: subject.trim() });
    const s: Story = { ...d.story, createdBy: activePlayer };
    await onAction('ADD_CUSTOM_STORY', { story: s, authorId: activePlayer });
    setStory(s);
  });
  const makeCards = () => run(async () => {
    setCardCount(0);
    const d = await callAi({ task: 'generate_cards', level, topic: subject.trim() });
    const cards = (d.cards || []).map((c: Partial<Flashcard>, i: number) => newCard(String(c.front || ''), String(c.back || ''), subject.trim().slice(0, 28), level, i, { example: String(c.example || c.front || ''), exampleTranslation: String(c.exampleTranslation || c.back || ''), note: c.note }));
    await onAction('ADD_CARDS_BULK', { targetPlayerId: activePlayer, cards, authorId: activePlayer });
    setCardCount(cards.length);
  });

  useEffect(() => { leave(); setIdea(pickRandom(RANDOM_COACH_PROMPTS[lang])); setReview(null); }, [lang]);

  if (!ready) {
    return (
      <div className="tu">
        <header><h1 className="page-title">{say('IA Tutor', 'AI Tutor')}</h1></header>
        {server === 'no' && (
          <form className="tu-key" onSubmit={(e) => { e.preventDefault(); const k = draftKey.trim(); if (!k) return; localStorage.setItem(LS_GEMINI_KEY, k); setApiKey(k); }}>
            <h2>{say('Falta uma chave gratuita do Gemini', 'One free Gemini key is missing')}</h2>
            <p>{say(`Com ela você conversa em ${langName} sobre qualquer assunto e recebe a correção de cada frase. Ela fica só neste navegador.`, `With it you can talk in ${langName} about anything and get every sentence corrected. It stays in this browser.`)}</p>
            <p><a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">{say('Criar a chave no Google AI Studio', 'Create the key in Google AI Studio')}</a></p>
            <div className="tu-line"><input className="input" type="password" autoComplete="off" value={draftKey} onChange={(e) => setDraftKey(e.target.value)} placeholder={say('Cole a chave aqui', 'Paste the key here')} aria-label={say('Chave do Gemini', 'Gemini key')} /><button type="submit" className="btn btn-gold" disabled={!draftKey.trim()}>{say('Usar', 'Use it')}</button></div>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="tu">
      {!(tab === 'chat' && topic) && (
        <header>
          <h1 className="page-title">{say('IA Tutor', 'AI Tutor')}</h1>
          <div className="tu-tabs" role="tablist">
            {([['chat', say('Conversar', 'Talk')], ['coach', say('Escrever', 'Write')], ['make', say('Criar', 'Create')]] as const).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setError(''); }}>{label}</button>
            ))}
          </div>
        </header>
      )}

      {tab === 'chat' && !topic && (
        <section className="tu-pick">
          <h2>{say('Sobre o que vamos falar?', 'What shall we talk about?')}</h2>
          <ul>
            {offered.map((s) => <li key={s.id}><button type="button" onClick={() => begin(s)}><span><b>{plain(s.title)}</b><small>{s.level}</small></span><ArrowRight size={18} /></button></li>)}
          </ul>
          <button type="button" className="tu-link" onClick={() => setOffset((n) => n + 3)}><RefreshCw size={14} /> {say('Outros temas', 'Other topics')}</button>
          <form className="tu-line" onSubmit={(e) => { e.preventDefault(); if (ownTopic.trim()) begin({ title: ownTopic.trim(), level: speakingLevel }); }}>
            <input className="input" value={ownTopic} onChange={(e) => setOwnTopic(e.target.value)} placeholder={say('Ou escreva o seu tema', 'Or type your own topic')} aria-label={say('Seu tema', 'Your topic')} />
            <button type="submit" className="btn" disabled={!ownTopic.trim()}>{say('Começar', 'Start')}</button>
          </form>
        </section>
      )}

      {tab === 'chat' && topic && !ended && (
        <section className="tu-chat">
          <div className="tu-bar">
            <div><b>{plain(topic.title)}</b><small>{topic.level}</small></div>
            <button type="button" className="tu-ic" aria-pressed={aloud} onClick={() => { if (aloud) stopSpeaking(); setAloud(!aloud); }} aria-label={say('Ler as respostas em voz alta', 'Read replies aloud')}>{aloud ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
            <button type="button" className="btn" onClick={() => { micRef.current?.abort(); setMic(false); stopSpeaking(); if (mine.length) setEnded(true); else leave(); }}>{say('Encerrar', 'Finish')}</button>
          </div>
          <div className="tu-feed" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'me' : 'ai'}>
                <p>{m.content}</p>
                {m.role === 'assistant' && <button type="button" className="tu-ic" onClick={() => speakText(m.content, lang)} aria-label={say('Ouvir', 'Listen')}><Volume2 size={16} /></button>}
                {m.fix && <div className="tu-fix"><b>{m.fix.to}</b>{m.fix.why && <span>{m.fix.why}</span>}</div>}
              </div>
            ))}
            {busy && <div className="ai tu-wait" role="status" aria-label={say('Escrevendo', 'Writing')}><i /><i /><i /></div>}
            <div ref={endRef} />
          </div>
          {error && <p className="tu-err" role="alert">{error}</p>}
          <form className="tu-send" onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <textarea rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }} placeholder={mic ? say('Ouvindo você', 'Listening') : say(`Responda em ${langName}`, `Answer in ${langName}`)} aria-label={say('Sua resposta', 'Your answer')} />
            <button type="button" className={`tu-ic ${mic ? 'on' : ''}`} onClick={toggleMic} aria-label={mic ? say('Parar', 'Stop') : say('Falar', 'Speak')}>{mic ? <Square size={16} /> : <Mic size={19} />}</button>
            <button type="submit" className="tu-ic go" disabled={busy || !text.trim()} aria-label={say('Enviar', 'Send')}><ArrowUp size={19} /></button>
          </form>
        </section>
      )}

      {tab === 'chat' && topic && ended && (
        <section className="tu-end">
          <h1 className="page-title">{say('Conversa encerrada', 'Conversation finished')}</h1>
          <p>{fixes.length
            ? say(`Você mandou ${mine.length} ${mine.length === 1 ? 'mensagem' : 'mensagens'}. Isto é o que vale rever:`, `You sent ${mine.length} ${mine.length === 1 ? 'message' : 'messages'}. Here is what to review:`)
            : say(`Você mandou ${mine.length} ${mine.length === 1 ? 'mensagem' : 'mensagens'} e nenhuma precisou de correção.`, `You sent ${mine.length} ${mine.length === 1 ? 'message' : 'messages'} and none needed fixing.`)}</p>
          {fixes.length > 0 && <Fixes fixes={fixes} pt={pt} onSave={() => saveFixes(fixes)} />}
          <div className="tu-line"><button type="button" className="btn btn-gold" onClick={leave}>{say('Novo tema', 'New topic')}</button><button type="button" className="btn" onClick={() => setEnded(false)}>{say('Continuar esta conversa', 'Keep talking')}</button></div>
        </section>
      )}

      {tab === 'coach' && (
        <section className="tu-write">
          <h2>{idea}</h2>
          <button type="button" className="tu-link" onClick={() => setIdea(pickRandom(RANDOM_COACH_PROMPTS[lang], idea))}><RefreshCw size={14} /> {say('Outra ideia', 'Another idea')}</button>
          <textarea className="textarea" rows={8} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={say(`Escreva em ${langName}. Pode ser sobre isso ou outra coisa.`, `Write in ${langName}, about this or anything else.`)} aria-label={say('Seu texto', 'Your text')} />
          <div className="tu-line"><button type="button" className="btn btn-gold" disabled={busy || !draft.trim()} onClick={check}>{busy ? say('Corrigindo', 'Checking') : say('Corrigir', 'Check it')}</button><small>{words} {say(words === 1 ? 'palavra' : 'palavras', words === 1 ? 'word' : 'words')}{words < 30 && say(', com 30 conta para a semana', ', 30 counts for your week')}</small></div>
          {error && <p className="tu-err" role="alert">{error}</p>}
          {review && (
            <div className="tu-review">
              <p>{review.praise} {review.estimatedLevel && say(`Este texto está em nível ${review.estimatedLevel}.`, `This text reads as ${review.estimatedLevel}.`)}</p>
              {review.changes.length > 0 && <><h3>{say('O que mudar', 'What to change')}</h3><Fixes key={review.polished} fixes={review.changes} pt={pt} onSave={() => saveFixes(review.changes)} /></>}
              <h3>{say('Como um nativo escreveria', 'How a native would write it')}</h3>
              <p className="tu-text">{review.polished}</p>
              <button type="button" className="tu-link" onClick={() => speakText(review.polished, lang)}><Volume2 size={15} /> {say('Ouvir', 'Listen')}</button>
            </div>
          )}
        </section>
      )}

      {tab === 'make' && (
        <section className="tu-make">
          <h2>{say('Uma história ou cards sobre o que você quiser', 'A story or cards about anything you like')}</h2>
          <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={say('Escreva um assunto', 'Type a subject')} aria-label={say('Assunto', 'Subject')} />
          <button type="button" className="tu-link" onClick={() => setSubject(pickRandom(RANDOM_STORY_TOPICS[lang], subject))}><RefreshCw size={14} /> {say('Sugerir um assunto', 'Suggest a subject')}</button>
          <div className="tu-tabs" role="group" aria-label={say('Nível', 'Level')}>{LEVELS.map((l) => <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)}>{l}</button>)}</div>
          <div className="tu-line"><button type="button" className="btn btn-gold" disabled={busy || !subject.trim()} onClick={makeStory}>{busy ? say('Criando', 'Creating') : say('Criar história', 'Create a story')}</button><button type="button" className="btn" disabled={busy || !subject.trim()} onClick={makeCards}>{say('Criar cards', 'Create cards')}</button></div>
          {error && <p className="tu-err" role="alert">{error}</p>}
          {cardCount > 0 && <p role="status">{say(`${cardCount} cards novos no seu baralho.`, `${cardCount} new cards in your deck.`)}</p>}
          {story && <div className="tu-line" role="status"><b>{story.title}</b><button type="button" className="btn" onClick={() => onOpenStory(story.id)}>{say('Ler agora', 'Read it')}</button></div>}
        </section>
      )}
    </div>
  );
};
