import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Gift,
  Layers,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
} from 'lucide-react';
import { CefrLevel, Flashcard, PlayerId, RoomState } from '../types';
import {
  computeNextSrs,
  getTodayKey,
  isCardDue,
  ReviewRating,
} from '../utils/srs';
import { speakText } from '../utils/speech';
import { isCore, isLocal } from '../data/flashcardsCore';
import { shuffle } from '../data/rankedEngine';
import { CardReview } from './CardReview';
import { byLevel, levelOf } from '../utils/nextUp';
import { UiLang } from '../utils/i18n';

const SESSION = 12;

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

  // Bulk paste import
  const [bulkText, setBulkText] = useState('');

  useEffect(() => {
    if (initialDeck) {
      setSelectedDeck(initialDeck);
      setLevelFilter('ALL');
      setMode('review');
      onClearInitialDeck?.();
    }
  }, [initialDeck, onClearInitialDeck]);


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
    // What is already being learned comes back first. New words follow at the player's level: everyday ones,
    // then the rest of the units. Local slang stays in the full list until the player opens that deck.
    const due = byLevel(filteredCards.filter((c) => isCardDue(c.srs)), levelOf(me, 'vocab'));
    const fresh = due.filter((c) => !c.srs.lastReviewed);
    const own = (c: Flashcard) => c.createdBy !== 'system';
    return [
      ...due.filter((c) => c.srs.lastReviewed),
      ...fresh.filter(own),
      ...fresh.filter((c) => !own(c) && isCore(c.id)),
      ...fresh.filter((c) => !own(c) && !isCore(c.id) && (selectedDeck !== 'ALL' || !isLocal(c))),
    ];
  }, [filteredCards, me, selectedDeck]);

  // A round is picked once and stays put while the room syncs in the background.
  const [cramMode, setCramMode] = useState(false);
  const [round, setRound] = useState(0);
  const pick = () => (cramMode ? shuffle(filteredCards) : dueQueue).slice(0, SESSION);
  const [session, setSession] = useState<Flashcard[]>(pick);
  const startRound = () => {
    setSession(pick());
    setRound((n) => n + 1);
  };
  useEffect(startRound, [selectedDeck, levelFilter, cramMode, activePlayer, myCards.length === 0]);

  const handleRate = (card: Flashcard, rating: ReviewRating) =>
    onAction('REVIEW_CARD', {
      playerId: activePlayer,
      cardId: card.id,
      srs: computeNextSrs(card.srs, rating),
      xp: rating === 'again' ? 4 : rating === 'easy' ? 12 : 9,
    });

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
      <div className="page-header pa" style={{ '--pic': "url('/scenes/library.webp')" } as React.CSSProperties}>
        <div>
          <h1 className="page-title">Flashcards</h1>
          <p className="page-subtitle">{isPt ? 'Escreva o que você acha que significa. O site avalia e escolhe quando a palavra volta.' : 'Write what you think it means. We check it and pick when the word comes back.'}</p>
        </div>

        <div className="tabs fc-mode-tabs">
          <button
            className={`tab-btn ${mode === 'review' ? 'active' : ''}`}
            onClick={() => setMode('review')}
          >
            {isPt ? 'Revisar' : 'Review'}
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
      {mode === 'browse' && (
        <div className="row-between fc-filters-bar" style={{ flexWrap: 'wrap', gap: 10 }}>
          <select
            className="select fc-deck-select"
            style={{ maxWidth: 320 }}
            value={selectedDeck}
            onChange={(e) => {
              setSelectedDeck(e.target.value);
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
                style={{ padding: '5px 11px', fontSize: 13 }}
                onClick={() => {
                  setLevelFilter(lvl);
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
          {session.length ? (
            <CardReview key={round} cards={session} uiLang={uiLang} onRate={cramMode ? async () => undefined : handleRate} onDone={startRound} />
          ) : (
            <div className="card stack-md" style={{ textAlign: 'center', padding: '44px 28px' }}>
              <div style={{ margin: '0 auto' }} className="pill pill-success">
                <Check size={14} /> {isPt ? 'Tudo em dia' : 'All caught up'}
              </div>
              <h2 style={{ margin: 0, fontSize: 22 }}>{isPt ? 'Você revisou tudo por hoje' : 'You’re done for today'}</h2>
              <p className="muted small" style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>
                {isPt ? 'As palavras voltam sozinhas no dia certo. Se quiser continuar, treine sem compromisso.' : 'Words come back on the right day. Keep going with free practice if you like.'}
              </p>
              <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
                <button
                  className="btn"
                  onClick={() => {
                    setCramMode(true);
                  }}
                >
                  <RotateCcw size={14} /> {isPt ? 'Treinar mesmo assim' : 'Free practice'}
                </button>
                <button className="btn btn-primary" onClick={() => setMode('create')}>
                  <Gift size={14} /> {isPt ? 'Dar um card para' : 'Gift a card to'} {partner.name.split(' ')[0]}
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
                  style={{ width: 'auto', padding: '5px 10px', fontSize: 13 }}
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
              style={{ fontSize: 13 }}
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
