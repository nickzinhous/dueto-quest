import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Gift,
  Layers,
  Mic,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { CefrLevel, Flashcard, PlayerId, RoomState } from '../types';
import {
  computeNextSrs,
  formatIntervalHint,
  getTodayKey,
  isCardDue,
  ReviewRating,
} from '../utils/srs';
import {
  getSpeechRecognitionCtor,
  scorePronunciation,
  speakText,
} from '../utils/speech';
import { playSfx, triggerRewardFx } from '../utils/gameFx';
import { UiLang } from '../utils/i18n';

interface FlashcardsViewProps {
  room: RoomState;
  activePlayer: PlayerId;
  uiLang?: UiLang;
  initialDeck?: string | null;
  onClearInitialDeck?: () => void;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  room,
  activePlayer,
  uiLang = 'pt',
  initialDeck,
  onClearInitialDeck,
  onAction,
}) => {
  const isPt = uiLang === 'pt';
  const me = room.players[activePlayer];
  const friends = useMemo(
    () => Object.values(room.players).filter((p) => p.id !== activePlayer),
    [room.players, activePlayer]
  );
  const [selectedFriendId, setSelectedFriendId] = useState<string>(() => friends[0]?.id || activePlayer);
  const partner = friends.find((f) => f.id === selectedFriendId) || friends[0] || me;
  const partnerId: PlayerId = partner.id;
  const myCards = room.cards[activePlayer] || [];

  const [mode, setMode] = useState<'review' | 'browse' | 'create'>('review');
  const [selectedDeck, setSelectedDeck] = useState<string>(initialDeck || 'ALL');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [cramMode, setCramMode] = useState(false);
  const [cramIndex, setCramIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [slowAudio, setSlowAudio] = useState(false);
  const [clozeMode, setClozeMode] = useState(false);
  const [typeMode, setTypeMode] = useState(false);
  const [typedGuess, setTypedGuess] = useState('');
  const [sessionReviewed, setSessionReviewed] = useState(0);

  // Bulk paste import
  const [bulkText, setBulkText] = useState('');

  useEffect(() => {
    if (initialDeck) {
      setSelectedDeck(initialDeck);
      setLevelFilter('ALL');
      setMode('review');
      setCramIndex(0);
      onClearInitialDeck?.();
    }
  }, [initialDeck, onClearInitialDeck]);

  // Pronunciation quick-check on card
  const [listening, setListening] = useState(false);
  const [spokenResult, setSpokenResult] = useState<{ text: string; score: number } | null>(null);

  // Create / Gift card form
  const [giftToPartner, setGiftToPartner] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newExample, setNewExample] = useState('');
  const [newExampleTrans, setNewExampleTrans] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newLevel, setNewLevel] = useState<CefrLevel>(me.targetLang === 'en-CA' ? 'B2' : 'A1');
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);

  const decks = useMemo(() => {
    const map = new Map<string, { total: number; due: number }>();
    for (const c of myCards) {
      const entry = map.get(c.deck) || { total: 0, due: 0 };
      entry.total += 1;
      if (isCardDue(c.srs)) entry.due += 1;
      map.set(c.deck, entry);
    }
    return Array.from(map.entries());
  }, [myCards]);

  const filteredCards = useMemo(() => {
    return myCards.filter((c) => {
      const deckOk =
        selectedDeck === 'ALL'
          ? true
          : selectedDeck === 'GIFTED'
            ? Boolean(c.giftedBy)
            : c.deck === selectedDeck;
      const levelOk = levelFilter === 'ALL' ? true : c.level === levelFilter;
      return deckOk && levelOk;
    });
  }, [myCards, selectedDeck, levelFilter]);

  const dueQueue = useMemo(() => {
    return filteredCards.filter((c) => isCardDue(c.srs));
  }, [filteredCards]);

  const activeCard: Flashcard | undefined = cramMode
    ? filteredCards[cramIndex % Math.max(1, filteredCards.length)]
    : dueQueue[0];

  useEffect(() => {
    setFlipped(false);
    setSpokenResult(null);
    setTypedGuess('');
  }, [activeCard?.id, activePlayer]);

  const handleRate = async (rating: ReviewRating) => {
    if (!activeCard) return;
    const nextSrs = computeNextSrs(activeCard.srs, rating);
    const xpGain = rating === 'again' ? 4 : rating === 'easy' ? 12 : 9;
    const ratingDelta = rating === 'again' ? -4 : rating === 'hard' ? 2 : rating === 'easy' ? 8 : 5;
    await onAction('REVIEW_CARD', {
      playerId: activePlayer,
      cardId: activeCard.id,
      srs: nextSrs,
      xp: xpGain,
      ratingDelta,
    });
    if (rating === 'again') {
      playSfx('click');
    } else {
      triggerRewardFx(`+${xpGain} XP ✨`, (sessionReviewed + 1) % 5 === 0, 'correct');
    }
    setSessionReviewed((n) => n + 1);
    setFlipped(false);
    setSpokenResult(null);
    if (cramMode) {
      setCramIndex((idx) => idx + 1);
    }
  };

  // Keyboard shortcuts during review
  useEffect(() => {
    if (mode !== 'review' || !activeCard) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === '1') handleRate('again');
        if (e.key === '2') handleRate('hard');
        if (e.key === '3') handleRate('good');
        if (e.key === '4') handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, activeCard, flipped]);

  const handleSpeakCheck = () => {
    if (!activeCard) return;
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpokenResult({
        text: 'Speech recognition is available in Chrome / Edge.',
        score: -1,
      });
      return;
    }
    const rec = new Ctor();
    rec.lang = activeCard.lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListening(true);
    rec.onresult = (evt: any) => {
      const transcript = evt.results?.[0]?.[0]?.transcript || '';
      const cleanTarget = activeCard.front.split('/')[0].replace(/\(.*?\)/g, '').trim();
      const { score } = scorePronunciation(cleanTarget, transcript);
      setSpokenResult({ text: transcript, score });
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    const recipient: PlayerId = giftToPartner ? partnerId : activePlayer;
    const recipientProfile = room.players[recipient];

    const card: Flashcard = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      lang: recipientProfile.targetLang,
      deck: giftToPartner ? `Gifted by ${me.name.split(' ')[0]}` : 'My Custom Cards',
      level: newLevel,
      front: newFront.trim(),
      back: newBack.trim(),
      example: newExample.trim() || newFront.trim(),
      exampleTranslation: newExampleTrans.trim() || newBack.trim(),
      note: newNote.trim() || undefined,
      createdBy: activePlayer,
      giftedBy: giftToPartner ? activePlayer : undefined,
      srs: {
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0,
        dueDate: getTodayKey(),
      },
    };

    await onAction('ADD_CARD', {
      targetPlayerId: recipient,
      card,
      authorId: activePlayer,
    });

    setCreatedBanner(
      giftToPartner
        ? `Sent "${card.front}" straight to ${partner.name}'s deck (+15 XP)!`
        : `Added "${card.front}" to your study deck!`
    );
    setNewFront('');
    setNewBack('');
    setNewExample('');
    setNewExampleTrans('');
    setNewNote('');
    setTimeout(() => setCreatedBanner(null), 4000);
  };

  const isCa = me.targetLang === 'en-CA';

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Flashcards</h1>
          <p className="page-subtitle">
            {dueQueue.length} para revisar agora · {isCa ? 'Canadian English (A1→C1)' : 'Brazilian Portuguese (A1→C1)'}
          </p>
        </div>

        <div className="tabs fc-mode-tabs">
          <button
            className={`tab-btn ${mode === 'review' ? 'active' : ''}`}
            onClick={() => setMode('review')}
          >
            {isPt ? 'Revisar' : 'Review'} ({dueQueue.length})
          </button>
          <button
            className={`tab-btn ${mode === 'browse' ? 'active' : ''}`}
            onClick={() => setMode('browse')}
          >
            {isPt ? 'Todos' : 'All'} ({myCards.length})
          </button>
          <button
            className={`tab-btn ${mode === 'create' ? 'active' : ''}`}
            onClick={() => setMode('create')}
          >
            <Plus size={14} style={{ verticalAlign: '-2px', marginRight: 3 }} />
            {isPt ? 'Novo' : 'New / Gift'}
          </button>
        </div>
      </div>

      {/* Clean Deck Dropdown & Level Filter */}
      {mode !== 'create' && (
        <div className="row-between fc-filters-bar" style={{ flexWrap: 'wrap', gap: 10 }}>
          <select
            className="select fc-deck-select"
            style={{ maxWidth: 320 }}
            value={selectedDeck}
            onChange={(e) => {
              setSelectedDeck(e.target.value);
              setCramIndex(0);
            }}
            aria-label="Select deck or unit"
          >
            <option value="ALL">
              All Units &amp; Decks ({myCards.filter((c) => isCardDue(c.srs)).length} due / {myCards.length})
            </option>
            {decks.map(([deckName, info]) => (
              <option key={deckName} value={deckName}>
                {deckName} ({info.due}/{info.total})
              </option>
            ))}
          </select>

          <div className="row-wrap" style={{ gap: 6 }}>
            {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as ('ALL' | CefrLevel)[]).map((lvl) => (
              <button
                key={lvl}
                className={`btn btn-sm ${levelFilter === lvl ? 'btn-primary' : ''}`}
                style={{ padding: '5px 11px', fontSize: 12 }}
                onClick={() => {
                  setLevelFilter(lvl);
                  setCramIndex(0);
                }}
              >
                {lvl === 'ALL' ? 'All A1–C1' : lvl}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 1: REVIEW */}
      {mode === 'review' && (
        <div className="stack-md" style={{ maxWidth: 680, margin: '0 auto', width: '100%' }}>
          {activeCard ? (
            <>
              <div className="row-between xs muted fc-review-bar" style={{ flexWrap: 'wrap', gap: 10 }}>
                <span>
                  {cramMode
                    ? `Free practice · Card ${(cramIndex % filteredCards.length) + 1} of ${filteredCards.length}`
                    : `${dueQueue.length} remaining in queue · ${sessionReviewed} reviewed this session`}
                </span>
                <div className="row-wrap fc-toggles-row" style={{ gap: 10 }}>
                  <label className="row fc-toggle-chip" style={{ gap: 6, cursor: 'pointer' }} title="Pratique completando a lacuna na frase">
                    <input
                      type="checkbox"
                      checked={clozeMode}
                      onChange={(e) => setClozeMode(e.target.checked)}
                    />
                    Completar frase
                  </label>
                  <label className="row fc-toggle-chip" style={{ gap: 6, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={typeMode}
                      onChange={(e) => setTypeMode(e.target.checked)}
                    />
                    Type recall
                  </label>
                  <label className="row fc-toggle-chip" style={{ gap: 6, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={slowAudio}
                      onChange={(e) => setSlowAudio(e.target.checked)}
                    />
                    0.75x audio
                  </label>
                </div>
              </div>

              <div className={`flashcard-stage ${flipped ? 'is-flipped' : ''}`}>
                <div className="row-between fc-stage-top" style={{ flexWrap: 'wrap', gap: 10 }}>
                  <div className="row-wrap">
                    <span className={`pill ${activeCard.lang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                      {activeCard.level}
                    </span>
                    <span className="pill">{activeCard.deck}</span>
                    {activeCard.giftedBy && room.players[activeCard.giftedBy] && (
                      <span className="pill pill-coop">
                        <Gift size={12} /> From {room.players[activeCard.giftedBy].name.split(' ')[0]}
                      </span>
                    )}
                  </div>

                  <div className="row" style={{ gap: 6 }}>
                    <button
                      className="btn btn-sm"
                      onClick={() =>
                        speakText(activeCard.front, activeCard.lang, {
                          rate: slowAudio ? 0.75 : 1,
                        })
                      }
                      title="Listen to pronunciation"
                    >
                      <Volume2 size={14} /> Listen
                    </button>
                    <button
                      className={`btn btn-sm ${listening ? 'btn-primary' : ''}`}
                      onClick={handleSpeakCheck}
                      title="Test your pronunciation"
                    >
                      <Mic size={14} /> {listening ? 'Listening...' : 'Say It'}
                    </button>
                  </div>
                </div>

                <div style={{ padding: '18px 0' }}>
                  {clozeMode && !flipped ? (
                    <div className="stack-sm">
                      <span className="pill pill-voice" style={{ width: 'fit-content' }}>
                        Complete a frase
                      </span>
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: 24, lineHeight: 1.5, marginTop: 6 }}>
                        {(() => {
                          const targetWord = activeCard.front
                            .split('/')[0]
                            .replace(/\(.*?\)/g, '')
                            .trim();
                          const esc = targetWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                          const masked =
                            targetWord.length >= 3 && new RegExp(esc, 'i').test(activeCard.example)
                              ? activeCard.example.replace(new RegExp(esc, 'gi'), '________')
                              : `${activeCard.example}  (_____)`;
                          return masked;
                        })()}
                      </div>
                      <div className="small muted">Hint: {activeCard.back}</div>
                    </div>
                  ) : (
                    <div className="flashcard-term">{activeCard.front}</div>
                  )}

                  {spokenResult && (
                    <div
                      className="card-subtle small"
                      style={{ marginTop: 10, display: 'inline-flex', gap: 8, alignItems: 'center' }}
                    >
                      {spokenResult.score >= 0 ? (
                        <>
                          <span
                            className={`pill ${
                              spokenResult.score >= 70 ? 'pill-success' : 'pill-coop'
                            }`}
                          >
                            {spokenResult.score}% match
                          </span>
                          <span className="muted">Heard: “{spokenResult.text}”</span>
                        </>
                      ) : (
                        <span className="muted">{spokenResult.text}</span>
                      )}
                    </div>
                  )}

                  {flipped ? (
                    <div
                      className="stack-md"
                      style={{
                        marginTop: 22,
                        paddingTop: 20,
                        borderTop: '1px solid var(--border)',
                      }}
                    >
                      <div>
                        <div className="xs muted" style={{ fontWeight: 600, marginBottom: 3 }}>
                          Meaning
                        </div>
                        <div style={{ fontSize: 19, fontWeight: 600 }}>{activeCard.back}</div>
                      </div>

                      <div className="card-subtle stack-sm">
                        <div className="row-between">
                          <span className="xs muted" style={{ fontWeight: 600 }}>
                            In context
                          </span>
                          <button
                            className="btn btn-sm btn-ghost"
                            onClick={() =>
                              speakText(activeCard.example, activeCard.lang, {
                                rate: slowAudio ? 0.75 : 1,
                              })
                            }
                          >
                            <Volume2 size={13} /> Hear sentence
                          </button>
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 500 }}>{activeCard.example}</div>
                        <div className="small muted">{activeCard.exampleTranslation}</div>
                      </div>

                      {activeCard.note && (
                        <div className="small muted" style={{ display: 'flex', gap: 7 }}>
                          <Sparkles size={15} style={{ flexShrink: 0, marginTop: 3 }} />
                          <span>{activeCard.note}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="stack-sm" style={{ marginTop: 16 }}>
                      {typeMode ? (
                        <input
                          className="input"
                          value={typedGuess}
                          onChange={(e) => setTypedGuess(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') setFlipped(true);
                          }}
                          placeholder="Type the meaning or a quick example sentence, then press Enter..."
                        />
                      ) : (
                        <p className="muted small" style={{ margin: 0 }}>
                          Think of the meaning and try using it in a sentence, then flip to check.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  {!flipped ? (
                    <button
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '12px 16px' }}
                      onClick={() => setFlipped(true)}
                    >
                      {isPt ? 'Mostrar Resposta' : 'Show Answer'}{' '}
                      <span className="xs desktop-only" style={{ opacity: 0.7 }}>(Space)</span>
                    </button>
                  ) : (
                    <div className="fc-rate-grid">
                      {(
                        [
                          { id: 'again', label: isPt ? 'Errei' : 'Again', keyHint: '1' },
                          { id: 'hard', label: isPt ? 'Difícil' : 'Hard', keyHint: '2' },
                          { id: 'good', label: isPt ? 'Bom' : 'Good', keyHint: '3' },
                          { id: 'easy', label: isPt ? 'Fácil' : 'Easy', keyHint: '4' },
                        ] as { id: ReviewRating; label: string; keyHint: string }[]
                      ).map((r) => (
                        <button
                          key={r.id}
                          className={`btn fc-rate-btn ${r.id === 'good' ? 'btn-primary' : ''}`}
                          style={{ flexDirection: 'column', gap: 2, padding: '10px 8px' }}
                          onClick={() => handleRate(r.id)}
                        >
                          <span style={{ fontWeight: 700 }}>{r.label}</span>
                          <span className="xs" style={{ opacity: 0.78 }}>
                            {formatIntervalHint(activeCard.srs, r.id)}
                            <span className="desktop-only"> · [{r.keyHint}]</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="card stack-md" style={{ textAlign: 'center', padding: '44px 28px' }}>
              <div style={{ margin: '0 auto' }} className="pill pill-success">
                <Check size={14} /> Queue complete
              </div>
              <h2 style={{ margin: 0, fontSize: 22 }}>All due cards reviewed!</h2>
              <p className="muted small" style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>
                Your spaced repetition intervals are scheduled. Want to keep warming up or send a
                custom card to {partner.name.split(' ')[0]}?
              </p>
              <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
                <button
                  className="btn"
                  onClick={() => {
                    setCramMode(true);
                    setCramIndex(0);
                  }}
                >
                  <RotateCcw size={14} /> Free-Practise Deck
                </button>
                <button className="btn btn-primary" onClick={() => setMode('create')}>
                  <Gift size={14} /> Gift a Card to {partner.name.split(' ')[0]}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: BROWSE */}
      {mode === 'browse' && (
        <div className="stack-sm">
          {filteredCards.map((card) => {
            const due = isCardDue(card.srs);
            return (
              <div key={card.id} className="card row-between fc-browse-card" style={{ padding: 16 }}>
                <div className="stack-sm" style={{ gap: 4, minWidth: 0 }}>
                  <div className="row-wrap">
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{card.front}</span>
                    <span className={`pill ${card.lang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                      {card.level}
                    </span>
                    <span className="xs muted">{card.deck}</span>
                    {card.giftedBy && (
                      <span className="pill pill-coop">
                        <Gift size={11} /> Gift
                      </span>
                    )}
                  </div>
                  <div className="small">{card.back}</div>
                  <div className="xs muted">{card.example}</div>
                </div>

                <div className="row" style={{ flexShrink: 0 }}>
                  <span className={`pill ${due ? 'pill-coop' : 'pill-success'}`}>
                    {due ? 'Due' : `In ${card.srs.interval}d`}
                  </span>
                  <button
                    className="btn btn-icon"
                    onClick={() => speakText(card.front, card.lang)}
                    title="Listen"
                  >
                    <Volume2 size={14} />
                  </button>
                  {card.createdBy !== 'system' && (
                    <button
                      className="btn btn-icon btn-ghost"
                      onClick={() =>
                        onAction('DELETE_CARD', { playerId: activePlayer, cardId: card.id })
                      }
                      title="Delete custom card"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODE 3: CREATE OR GIFT */}
      {mode === 'create' && (
        <div className="card stack-md" style={{ maxWidth: 640 }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 18 }}>
                {giftToPartner
                  ? `Gift a flashcard to ${partner.name}`
                  : 'Add a flashcard to your deck'}
              </h2>
              <p className="xs muted" style={{ margin: '3px 0 0' }}>
                {giftToPartner
                  ? `You're creating a ${
                      partner.targetLang === 'pt-BR' ? 'Brazilian Portuguese' : 'Canadian English'
                    } card straight into their live deck (+15 XP).`
                  : `Add new vocabulary or phrases you want to master in ${
                      isCa ? 'Canadian English' : 'Brazilian Portuguese'
                    }.`}
              </p>
            </div>
            <div className="row-wrap" style={{ gap: 8 }}>
              <div className="tabs">
                <button
                  type="button"
                  className={`tab-btn ${!giftToPartner ? 'active' : ''}`}
                  onClick={() => setGiftToPartner(false)}
                >
                  <Layers size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  For Me
                </button>
                {friends.length > 0 && (
                  <button
                    type="button"
                    className={`tab-btn ${giftToPartner ? 'active' : ''}`}
                    onClick={() => setGiftToPartner(true)}
                  >
                    <Gift size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                    Gift to {partner.name.split(' ')[0]}
                  </button>
                )}
              </div>
              {giftToPartner && friends.length > 1 && (
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 10px', fontSize: 12.5 }}
                  value={partner.id}
                  onChange={(e) => setSelectedFriendId(e.target.value)}
                >
                  {friends.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.targetLang})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {createdBanner && <div className="pill pill-success">{createdBanner}</div>}

          <form className="stack-md" onSubmit={handleCreateCard}>
            <div className="grid-2">
              <div>
                <label className="label">
                  Word or Phrase (
                  {(giftToPartner ? partner.targetLang : me.targetLang) === 'en-CA'
                    ? 'Canadian English'
                    : 'Brazilian Portuguese'}
                  )
                </label>
                <input
                  className="input"
                  required
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  placeholder={
                    (giftToPartner ? partner.targetLang : me.targetLang) === 'en-CA'
                      ? 'e.g. hang a left / keep your stick on the ice'
                      : 'e.g. cafuné / quebrar o galho'
                  }
                />
              </div>
              <div>
                <label className="label">CEFR Level</label>
                <select
                  className="select"
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value as CefrLevel)}
                >
                  <option value="A1">A1</option>
                  <option value="A2">A2</option>
                  <option value="B1">B1</option>
                  <option value="B2">B2</option>
                  <option value="C1">C1 (Stretch)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Meaning / Translation</label>
              <input
                className="input"
                required
                value={newBack}
                onChange={(e) => setNewBack(e.target.value)}
                placeholder="Clear translation or explanation"
              />
            </div>

            <div className="grid-2">
              <div>
                <label className="label">Example Sentence</label>
                <input
                  className="input"
                  value={newExample}
                  onChange={(e) => setNewExample(e.target.value)}
                  placeholder="Natural sentence using the phrase"
                />
              </div>
              <div>
                <label className="label">Example Translation</label>
                <input
                  className="input"
                  value={newExampleTrans}
                  onChange={(e) => setNewExampleTrans(e.target.value)}
                  placeholder="Translation of the example"
                />
              </div>
            </div>

            <div>
              <label className="label">Cultural or Pronunciation Note (optional)</label>
              <input
                className="input"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="e.g. Super common in Toronto / Casual way friends talk in Brazil"
              />
            </div>

            <div>
              <button type="submit" className="btn btn-primary">
                {giftToPartner ? `Send Gift Card to ${partner.name.split(' ')[0]}` : 'Save Flashcard'}
              </button>
            </div>
          </form>

          {/* Bulk Paste Importer for rapid content expansion */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18 }} className="stack-sm">
            <strong style={{ fontSize: 15 }}>Quick Bulk Import (paste multiple words at once)</strong>
            <p className="xs muted" style={{ margin: 0 }}>
              One card per line using <span className="mono">word | translation | optional example</span>
            </p>
            <textarea
              className="textarea mono"
              style={{ fontSize: 12.5 }}
              rows={4}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={'give it a shot | tentar / dar uma chance | Let’s give it a shot!\nwrap up | concluir / encerrar | Let’s wrap up for today.'}
            />
            <div>
              <button
                type="button"
                className="btn btn-sm"
                disabled={!bulkText.trim()}
                onClick={async () => {
                  const recipient: PlayerId = giftToPartner ? partnerId : activePlayer;
                  const recipientLang = room.players[recipient].targetLang;
                  const lines = bulkText
                    .split('\n')
                    .map((l) => l.trim())
                    .filter(Boolean);
                  const cards: Flashcard[] = lines
                    .map((line, i) => {
                      const [front, back, example] = line.split('|').map((s) => (s || '').trim());
                      if (!front || !back) return null;
                      return {
                        id: `bulk_${Date.now()}_${i}`,
                        lang: recipientLang,
                        deck: giftToPartner ? `Gifted by ${me.name.split(' ')[0]}` : 'Imported Cards',
                        level: newLevel,
                        front,
                        back,
                        example: example || front,
                        exampleTranslation: back,
                        createdBy: activePlayer,
                        giftedBy: giftToPartner ? activePlayer : undefined,
                        srs: { easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() },
                      } as Flashcard;
                    })
                    .filter((c): c is Flashcard => Boolean(c));
                  if (cards.length > 0) {
                    await onAction('ADD_CARDS_BULK', {
                      targetPlayerId: recipient,
                      cards,
                      authorId: activePlayer,
                    });
                    setBulkText('');
                    setCreatedBanner(`Imported ${cards.length} flashcards!`);
                    setTimeout(() => setCreatedBanner(null), 3500);
                  }
                }}
              >
                Import Lines to {giftToPartner ? partner.name : 'My Deck'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
