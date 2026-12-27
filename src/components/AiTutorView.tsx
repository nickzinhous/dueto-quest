import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookPlus,
  Bot,
  Check,
  Dices,
  KeyRound,
  MessageCircle,
  Mic,
  PenTool,
  Send,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { CefrLevel, Flashcard, PlayerId, RoomState, Story } from '../types';
import { LiveSpeechController, speakText, startLiveSpeechSession, stopSpeaking } from '../utils/speech';
import { getTodayKey } from '../utils/srs';
import { byLevel, levelOf } from '../utils/nextUp';
import { UiLang } from '../utils/i18n';
import {
  pickRandom,
  RANDOM_AI_SCENARIOS,
  RANDOM_COACH_PROMPTS,
  RANDOM_STORY_TOPICS,
  RandomScenario,
} from '../data/randomTopics';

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

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  tip?: string;
}

const LS_GEMINI_KEY = 'dueto_gemini_api_key';

export const AiTutorView: React.FC<AiTutorViewProps> = ({
  room,
  activePlayer,
  uiLang,
  randomTriggerLevel,
  initialScenarioId,
  onClearRandomTrigger,
  onAction,
  onOpenStory,
  initialTab = 'chat',
}) => {
  const me = room.players[activePlayer];
  const isPtUi = uiLang === 'pt';
  const lang = me.targetLang;

  const scenariosForLang = useMemo(
    () => RANDOM_AI_SCENARIOS.filter((s) => s.lang === lang),
    [lang]
  );

  const [tab, setTab] = useState<'chat' | 'coach' | 'story'>(initialTab);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(LS_GEMINI_KEY) || '');
  const [serverHasAi, setServerHasAi] = useState(false);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [keySaved, setKeySaved] = useState(false);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => {
        if (d?.aiConfigured) setServerHasAi(true);
      })
      .catch(() => {});
  }, []);

  const hasGemini = Boolean(apiKey.trim() || serverHasAi);

  const scenariosAtMyLevel = () => {
    const near = byLevel(scenariosForLang, levelOf(me, 'speaking'));
    return near.filter((s) => s.level === near[0].level);
  };

  // Chat state — starts with a fresh random scenario!
  const [activeScenario, setActiveScenario] = useState<RandomScenario>(() =>
    pickRandom(scenariosAtMyLevel())
  );
  const [chatLevel, setChatLevel] = useState<CefrLevel>(activeScenario.level);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [autoSpeakAi, setAutoSpeakAi] = useState(false);
  const [chatMicOn, setChatMicOn] = useState(false);
  const chatMicRef = useRef<LiveSpeechController | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: activeScenario.opener },
  ]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, chatLoading]);

  useEffect(() => {
    return () => {
      chatMicRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  const toggleChatMic = () => {
    if (chatMicOn) {
      chatMicRef.current?.stopAndEvaluate();
      return;
    }
    setErrorMsg(null);
    stopSpeaking();
    const ctrl = startLiveSpeechSession(lang, {
      onInterim: (live) => setChatInput(live),
      onComplete: (hyps) => {
        chatMicRef.current = null;
        setChatMicOn(false);
        if (hyps[0]) setChatInput(hyps[0]);
      },
      onError: () => {
        chatMicRef.current = null;
        setChatMicOn(false);
      },
    });
    if (!ctrl) {
      setErrorMsg(isPtUi ? 'Fala ao vivo disponível no Chrome/Edge/Safari.' : 'Live speech requires Chrome/Edge/Safari.');
      return;
    }
    chatMicRef.current = ctrl;
    setChatMicOn(true);
  };

  const applyScenario = (sc: RandomScenario) => {
    setActiveScenario(sc);
    setChatLevel(sc.level);
    setMessages([{ role: 'assistant', content: sc.opener }]);
  };

  const rollRandomScenario = (preferredLevel?: CefrLevel) => {
    const levelPool = preferredLevel
      ? scenariosForLang.filter((s) => s.level === preferredLevel)
      : scenariosAtMyLevel();
    const pool = levelPool.length ? levelPool : scenariosForLang;
    const next = pickRandom(pool, activeScenario);
    applyScenario(next);
  };

  useEffect(() => {
    const picked = pickRandom(scenariosAtMyLevel());
    applyScenario(picked);
  }, [lang]);

  useEffect(() => {
    if (initialScenarioId) {
      const exact = RANDOM_AI_SCENARIOS.find((s) => s.id === initialScenarioId);
      if (exact) {
        setTab('chat');
        applyScenario(exact);
      }
      onClearRandomTrigger?.();
      return;
    }
    if (randomTriggerLevel) {
      setTab('chat');
      rollRandomScenario(randomTriggerLevel);
      onClearRandomTrigger?.();
    }
  }, [randomTriggerLevel, initialScenarioId]);

  // Coach state
  const [coachPromptIdea, setCoachPromptIdea] = useState<string>(() =>
    pickRandom(RANDOM_COACH_PROMPTS[lang])
  );
  const [coachText, setCoachText] = useState('');
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachResult, setCoachResult] = useState<{
    mode: string;
    estimatedLevel: string;
    polished: string;
    tips: string[];
    praise: string;
  } | null>(null);

  // Story & Card Generator state
  const [storyTopic, setStoryTopic] = useState('');
  const [storyLevel, setStoryLevel] = useState<CefrLevel>(() => levelOf(me, 'reading'));
  const [storyLoading, setStoryLoading] = useState(false);
  const [cardsLoading, setCardsLoading] = useState(false);
  const [generatedStory, setGeneratedStory] = useState<Story | null>(null);
  const [generatedCardsCount, setGeneratedCardsCount] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setCoachPromptIdea(pickRandom(RANDOM_COACH_PROMPTS[lang]));
  }, [lang]);

  const saveApiKey = () => {
    localStorage.setItem(LS_GEMINI_KEY, apiKey.trim());
    setKeySaved(true);
    setTimeout(() => {
      setKeySaved(false);
      setShowKeyBox(false);
    }, 1000);
  };

  const callAi = async (body: Record<string, unknown>) => {
    setErrorMsg(null);
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (apiKey.trim()) headers['x-gemini-key'] = apiKey.trim();
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
    return data;
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    const userText = chatInput.trim();
    setChatInput('');
    const nextHistory: ChatMessage[] = [...messages, { role: 'user', content: userText }];
    setMessages(nextHistory);
    setChatLoading(true);
    try {
      const data = await callAi({
        task: 'chat',
        lang,
        level: chatLevel,
        scenario: activeScenario.title,
        text: userText,
        history: nextHistory.slice(-6),
      });
      if (nextHistory.filter((m) => m.role === 'user').length === 5) await onAction('COMPLETE_PRACTICE', { playerId: activePlayer, kind: 'speaking', xp: 20, minutes: 6 });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply, tip: data.tip },
      ]);
      if (autoSpeakAi && data.reply) {
        speakText(data.reply, lang);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error contacting AI');
    } finally {
      setChatLoading(false);
    }
  };

  const handleRunCoach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coachText.trim() || coachLoading) return;
    setCoachLoading(true);
    try {
      const data = await callAi({ task: 'coach', lang, text: coachText.trim() });
      setCoachResult(data);
      if (coachText.trim().split(/\s+/).length >= 30) await onAction('COMPLETE_PRACTICE', { playerId: activePlayer, kind: 'writing', xp: 25, minutes: 10 });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error running coach');
    } finally {
      setCoachLoading(false);
    }
  };

  const handleGenerateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyTopic.trim() || storyLoading) return;
    setStoryLoading(true);
    setGeneratedStory(null);
    try {
      const data = await callAi({
        task: 'generate_story',
        lang,
        level: storyLevel,
        topic: storyTopic.trim(),
      });
      if (data.story) {
        const story: Story = { ...data.story, createdBy: activePlayer };
        setGeneratedStory(story);
        await onAction('ADD_CUSTOM_STORY', { story, authorId: activePlayer });
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error generating story');
    } finally {
      setStoryLoading(false);
    }
  };

  const handleGenerateCards = async () => {
    if (!storyTopic.trim() || cardsLoading) return;
    setCardsLoading(true);
    setGeneratedCardsCount(0);
    try {
      const data = await callAi({
        task: 'generate_cards',
        lang,
        level: storyLevel,
        topic: storyTopic.trim(),
      });
      if (Array.isArray(data.cards) && data.cards.length > 0) {
        const cards: Flashcard[] = data.cards.map((c: any, idx: number) => ({
          id: `ai_card_${Date.now()}_${idx}`,
          lang,
          deck: `AI · ${storyTopic.trim().slice(0, 24)}`,
          level: storyLevel,
          front: String(c.front || ''),
          back: String(c.back || ''),
          example: String(c.example || c.front || ''),
          exampleTranslation: String(c.exampleTranslation || c.back || ''),
          note: c.note ? String(c.note) : undefined,
          createdBy: activePlayer,
          srs: { easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() },
        }));
        await onAction('ADD_CARDS_BULK', {
          targetPlayerId: activePlayer,
          cards,
          authorId: activePlayer,
        });
        setGeneratedCardsCount(cards.length);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error generating flashcards');
    } finally {
      setCardsLoading(false);
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-header pa" style={{ '--pic': "url('/scenes/light.webp')" } as React.CSSProperties}>
        <div>
          <h1 className="page-title">{isPtUi ? 'IA Tutor' : 'AI Tutor'}</h1>
          <p className="page-subtitle">
            {isPtUi
              ? 'Sorteie temas aleatórios para conversar de improviso, corrija textos ou gere histórias e flashcards.'
              : 'Roll random conversation topics, polish your writing instantly, or generate custom stories & flashcards.'}
          </p>
        </div>

        <button className="btn btn-sm ai-key-btn" onClick={() => setShowKeyBox((v) => !v)}>
          <KeyRound size={15} />{' '}
          {hasGemini
            ? isPtUi
              ? serverHasAi && !apiKey.trim()
                ? 'Gemini da Sala Ativo ✓'
                : 'Gemini Ativo ✓'
              : 'Gemini Connected ✓'
            : isPtUi
              ? 'Conectar Gemini (Grátis)'
              : 'Connect Gemini (Free)'}
        </button>
      </div>

      {showKeyBox && (
        <div className="card stack-sm">
          <div style={{ fontWeight: 600, fontSize: 14 }}>
            {isPtUi
              ? 'Chave da API Google Gemini (opcional — já funciona offline sem chave!)'
              : 'Google Gemini API Key (optional — built-in smart tutor already works without a key!)'}
          </div>
          <p className="xs muted" style={{ margin: 0 }}>
            {isPtUi
              ? 'Cole uma chave gratuita do Google AI Studio (aistudio.google.com/apikey) para usar o Gemini 3.5 Flash-Lite.'
              : 'Paste a free key from Google AI Studio (aistudio.google.com/apikey) to unlock Gemini 3.5 Flash-Lite.'}
          </p>
          <div className="row ai-key-row">
            <input
              className="input mono"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
            />
            <button className="btn btn-primary btn-sm ai-key-save" onClick={saveApiKey}>
              {keySaved ? <Check size={15} /> : isPtUi ? 'Salvar' : 'Save'}
            </button>
          </div>
        </div>
      )}

      <div className="tabs ai-mode-tabs">
        <button className={`tab-btn ${tab === 'chat' ? 'active' : ''}`} onClick={() => setTab('chat')}>
          <MessageCircle size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          <span className="desktop-only">{isPtUi ? 'Conversar (Temas Aleatórios)' : 'Random Topic Chat'}</span>
          <span className="mobile-only">{isPtUi ? 'Chat' : 'Chat'}</span>
        </button>
        <button className={`tab-btn ${tab === 'coach' ? 'active' : ''}`} onClick={() => setTab('coach')}>
          <PenTool size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          <span className="desktop-only">{isPtUi ? 'Corrigir Texto' : 'Writing Coach'}</span>
          <span className="mobile-only">{isPtUi ? 'Corrigir' : 'Coach'}</span>
        </button>
        <button className={`tab-btn ${tab === 'story' ? 'active' : ''}`} onClick={() => setTab('story')}>
          <BookPlus size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          <span className="desktop-only">{isPtUi ? 'Gerar História & Cards' : 'Story & Card Generator'}</span>
          <span className="mobile-only">{isPtUi ? 'Gerar' : 'Create'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="card-subtle small" style={{ color: 'var(--danger)' }}>
          {errorMsg}
        </div>
      )}

      {/* TAB 1: RANDOM ROLEPLAY CONVERSATION */}
      {tab === 'chat' && (
        <div className="card stack-md">
          <div className="row-between ai-chat-toolbar" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div className="row-wrap ai-chat-controls" style={{ flex: 1, minWidth: 240 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm ai-random-btn"
                onClick={() => rollRandomScenario()}
                title="Sortear um novo assunto surpresa!"
              >
                <Dices size={15} /> {isPtUi ? 'Sortear Tema' : 'Random Topic'}
              </button>

              <select
                className="select ai-scenario-select"
                style={{ maxWidth: 310, padding: '6px 10px', fontSize: 13 }}
                value={activeScenario.id}
                onChange={(e) => {
                  const found = scenariosForLang.find((s) => s.id === e.target.value);
                  if (found) applyScenario(found);
                }}
              >
                {scenariosForLang.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    [{sc.level}] {sc.title}
                  </option>
                ))}
              </select>

              <select
                className="select ai-level-select"
                style={{ width: 82, padding: '6px 8px', fontSize: 13 }}
                value={chatLevel}
                onChange={(e) => setChatLevel(e.target.value as CefrLevel)}
              >
                <option value="A1">A1</option>
                <option value="A2">A2</option>
                <option value="B1">B1</option>
                <option value="B2">B2</option>
                <option value="C1">C1</option>
              </select>
            </div>

            <div className="row-wrap ai-chat-meta" style={{ gap: 6 }}>
              <label className="row xs ai-autovoice-toggle" style={{ gap: 6, cursor: 'pointer', padding: '4px 10px', borderRadius: 999, background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}>
                <input
                  type="checkbox"
                  checked={autoSpeakAi}
                  onChange={(e) => setAutoSpeakAi(e.target.checked)}
                />
                <Volume2 size={14} /> {isPtUi ? 'Auto-voz' : 'Auto-voice'}
              </label>
              <span className="pill pill-coop">{activeScenario.vibe}</span>
              <span className={`pill ${lang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                <Bot size={13} /> {hasGemini ? 'Gemini 3.5' : (isPtUi ? 'Modo simples' : 'Basic mode')}
              </span>
            </div>
          </div>

          <div
            ref={chatScrollRef}
            className="stack-sm ai-chat-feed"
            style={{
              maxHeight: 390,
              overflowY: 'auto',
              padding: '8px 2px',
            }}
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                className="ai-chat-bubble"
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: m.role === 'user' ? 'var(--ink)' : 'var(--surface-subtle)',
                  color: m.role === 'user' ? 'var(--bg)' : 'var(--ink)',
                  border: m.role === 'user' ? 'none' : '1px solid var(--border)',
                }}
              >
                <div className="row-between" style={{ gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 14.5, lineHeight: 1.5 }}>{m.content}</span>
                  {m.role === 'assistant' && (
                    <button
                      className="btn btn-icon btn-ghost"
                      onClick={() => speakText(m.content, lang)}
                      title="Listen"
                      aria-label="Ouvir mensagem"
                    >
                      <Volume2 size={15} />
                    </button>
                  )}
                </div>
                {m.tip && (
                  <div className="xs muted" style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                    <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                    {m.tip}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form className="row ai-send-bar" style={{ gap: 8 }} onSubmit={handleSendChat}>
            <button
              type="button"
              className={`btn btn-icon ${chatMicOn ? 'btn-ca' : ''}`}
              onClick={toggleChatMic}
              title={isPtUi ? 'Falar sua resposta no microfone' : 'Speak your reply with microphone'}
              aria-label="Speak reply"
            >
              {chatMicOn ? <Square size={16} /> : <Mic size={18} />}
            </button>
            <input
              className="input"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                chatMicOn
                  ? isPtUi ? 'Ouvindo você falar... clique em Parar' : 'Listening... click Stop'
                  : lang === 'en-CA'
                    ? 'Write in English, or use the microphone'
                    : 'Mensagem ou toque no mic...'
              }
            />
            <button
              type="submit"
              className="btn btn-primary ai-send-btn"
              disabled={chatLoading || !chatInput.trim()}
              aria-label={isPtUi ? 'Enviar' : 'Send'}
            >
              <Send size={16} /> <span className="desktop-only">{chatLoading ? '...' : isPtUi ? 'Enviar' : 'Send'}</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: WRITING COACH WITH RANDOM PROMPT IDEAS */}
      {tab === 'coach' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <form className="card stack-md" onSubmit={handleRunCoach}>
            <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: 16 }}>
                {isPtUi
                  ? `Escreva em ${lang === 'en-CA' ? 'Inglês Canadense' : 'Português do Brasil'}`
                  : `Write in ${lang === 'en-CA' ? 'Canadian English' : 'Brazilian Portuguese'}`}
              </strong>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  setCoachPromptIdea(pickRandom(RANDOM_COACH_PROMPTS[lang], coachPromptIdea))
                }
              >
                <Dices size={13} /> {isPtUi ? 'Sortear Ideia' : 'Random Idea'}
              </button>
            </div>

            <div className="card-subtle xs muted">
              <strong>{isPtUi ? 'Ideia surpresa:' : 'Prompt idea:'}</strong> {coachPromptIdea}
            </div>

            <textarea
              className="textarea"
              rows={6}
              value={coachText}
              onChange={(e) => setCoachText(e.target.value)}
              placeholder={
                lang === 'en-CA'
                  ? 'Write 2–5 sentences in Canadian English...'
                  : 'Escreva 2–5 frases em português do Brasil...'
              }
            />
            <div>
              <button type="submit" className="btn btn-primary ai-full-btn" disabled={coachLoading || !coachText.trim()}>
                <Sparkles size={14} />{' '}
                {coachLoading
                  ? isPtUi
                    ? 'Analisando...'
                    : 'Reviewing...'
                  : isPtUi
                    ? 'Revisar com IA'
                    : 'Polish My Writing'}
              </button>
            </div>
          </form>

          <div className="card stack-md">
            <div className="row-between">
              <strong style={{ fontSize: 16 }}>{isPtUi ? 'Feedback' : 'Coach Feedback'}</strong>
              {coachResult && <span className="pill pill-success">CEFR ~ {coachResult.estimatedLevel}</span>}
            </div>

            {coachResult ? (
              <div className="stack-md">
                <div className="card-subtle stack-sm">
                  <div className="row-between">
                    <span className="xs muted" style={{ fontWeight: 600 }}>
                      {isPtUi ? 'Versão mais natural' : 'Natural version'}
                    </span>
                    <button
                      className="btn btn-icon btn-ghost"
                      onClick={() => speakText(coachResult.polished, lang)}
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{coachResult.polished}</div>
                </div>

                <div className="stack-sm">
                  {coachResult.tips.map((tip, i) => (
                    <div key={i} className="small muted">
                      • {tip}
                    </div>
                  ))}
                </div>
                <div className="xs" style={{ color: 'var(--success)' }}>
                  {coachResult.praise}
                </div>
              </div>
            ) : (
              <p className="small muted" style={{ margin: 0 }}>
                {isPtUi
                  ? 'Use a ideia aleatória ou escreva o que quiser para receber correção natural e dicas rumo ao B2/C1.'
                  : 'Use the random idea or write freely to get natural phrasing and B2/C1 polish.'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: STORY & FLASHCARD GENERATOR WITH SURPRISE TOPIC BUTTON */}
      {tab === 'story' && (
        <div className="card stack-md" style={{ maxWidth: 680 }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 18 }}>
                {isPtUi ? 'Gerador Infinito de Histórias & Flashcards' : 'Infinite Story & Flashcard Generator'}
              </h2>
              <p className="xs muted" style={{ margin: '3px 0 0' }}>
                {isPtUi
                  ? 'Digite um assunto ou clique em Tema Surpresa para criar histórias e packs novos.'
                  : 'Type any topic or roll a Surprise Topic to generate brand-new stories and decks.'}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setStoryTopic(pickRandom(RANDOM_STORY_TOPICS[lang], storyTopic))}
            >
              <Dices size={14} /> {isPtUi ? 'Tema Surpresa' : 'Surprise Topic'}
            </button>
          </div>

          <form className="stack-md" onSubmit={handleGenerateStory}>
            <div className="grid-2">
              <div>
                <label className="label">{isPtUi ? 'Tema' : 'Topic'}</label>
                <input
                  className="input"
                  required
                  value={storyTopic}
                  onChange={(e) => setStoryTopic(e.target.value)}
                  placeholder={
                    lang === 'en-CA'
                      ? 'e.g. A midnight train through the snowy Rockies'
                      : 'e.g. Uma tarde de chuva e café em Paraty'
                  }
                />
              </div>
              <div>
                <label className="label">{isPtUi ? 'Nível alvo' : 'Target CEFR Level'}</label>
                <select
                  className="select"
                  value={storyLevel}
                  onChange={(e) => setStoryLevel(e.target.value as CefrLevel)}
                >
                  <option value="A1">A1</option>
                  <option value="A2">A2</option>
                  <option value="B1">B1</option>
                  <option value="B2">B2</option>
                  <option value="C1">C1</option>
                </select>
              </div>
            </div>

            <div className="row-wrap ai-gen-actions" style={{ gap: 10 }}>
              <button type="submit" className="btn btn-primary ai-full-btn" disabled={storyLoading || !storyTopic.trim()}>
                <Sparkles size={15} />{' '}
                {storyLoading
                  ? isPtUi
                    ? 'Escrevendo história...'
                    : 'Writing story...'
                  : isPtUi
                    ? 'Gerar História'
                    : 'Generate Story'}
              </button>
              <button
                type="button"
                className="btn ai-full-btn"
                disabled={cardsLoading || !storyTopic.trim()}
                onClick={handleGenerateCards}
              >
                <Sparkles size={15} />{' '}
                {cardsLoading
                  ? isPtUi
                    ? 'Criando cards...'
                    : 'Creating cards...'
                  : isPtUi
                    ? 'Gerar Pack de Flashcards'
                    : 'Generate Flashcard Pack'}
              </button>
            </div>
          </form>

          {generatedCardsCount > 0 && (
            <div className="pill pill-success" style={{ width: 'fit-content' }}>
              <Check size={12} />{' '}
              {isPtUi
                ? `${generatedCardsCount} flashcards adicionados ao seu baralho!`
                : `${generatedCardsCount} flashcards added straight to your deck!`}
            </div>
          )}

          {generatedStory && (
            <div className="card-subtle row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span className="pill pill-success">
                  <Check size={12} /> {isPtUi ? 'Salva na Biblioteca!' : 'Saved to Library!'}
                </span>
                <div style={{ fontWeight: 700, fontSize: 15, marginTop: 4 }}>{generatedStory.title}</div>
              </div>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => onOpenStory(generatedStory.id)}
              >
                {isPtUi ? 'Ler Agora' : 'Read Now'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
