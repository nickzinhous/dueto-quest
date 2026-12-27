import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Search, Trash2, Volume2 } from 'lucide-react';
import { Flashcard, PlayerId, RoomState, SrsState } from '../types';
import { cardState, CardPlan, CardState, deckName, planDeck, planToday } from '../utils/cardPlan';
import { getTodayKey } from '../utils/srs';
import { byLevel, levelOf } from '../utils/nextUp';
import { speakText } from '../utils/speech';
import { UiLang } from '../utils/i18n';
import { CardReview } from './CardReview';
import { SaveWord } from './SaveWord';
import './cards.css';
import './tutor.css';

interface FlashcardsViewProps {
  room: RoomState;
  activePlayer: PlayerId;
  uiLang?: UiLang;
  initialDeck?: string | null;
  /** Opens today's round straight away. */
  startNow?: boolean;
  onClearInitialDeck?: () => void;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
}

const LS_TYPED = 'dueto_cards_typed';
const NEW_SRS = (): SrsState => ({ easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() });
type Page = { name: 'home' } | { name: 'deck'; deck: string } | { name: 'state'; state: CardState } | { name: 'create' };

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({ room, activePlayer, uiLang = 'pt', initialDeck, startNow, onClearInitialDeck, onAction }) => {
  const pt = uiLang === 'pt';
  const T = (a: string, b: string) => (pt ? a : b);
  const me = room.players[activePlayer];
  const cards = room.cards[activePlayer] || [];
  const [page, setPage] = useState<Page>({ name: 'home' });
  const [round, setRound] = useState<{ title: string; plan: CardPlan } | null>(null);
  const [typed, setTyped] = useState(() => localStorage.getItem(LS_TYPED) !== 'no');
  const [search, setSearch] = useState('');

  const today = useMemo(() => planToday(cards, me), [cards, me]);
  const count = today.due.length + today.fresh.length;
  const startToday = () => setRound({ title: T('Cards de hoje', 'Today’s cards'), plan: planToday(cards, me) });

  useEffect(() => {
    if (initialDeck) setPage({ name: 'deck', deck: initialDeck });
    if (startNow && count) startToday();
    if (initialDeck || startNow) onClearInitialDeck?.();
  }, [initialDeck, startNow]);
  useEffect(() => { window.scrollTo(0, 0); }, [page]);

  const by = useMemo(() => {
    const n: Record<CardState, number> = { new: 0, learning: 0, known: 0 };
    for (const c of cards) n[cardState(c)] += 1;
    return n;
  }, [cards]);
  const decks = useMemo(() => {
    const map = new Map<string, { deck: string; level: Flashcard['level']; own: boolean; total: number; known: number; seen: number }>();
    for (const c of cards) {
      const d = map.get(c.deck) || { deck: c.deck, level: c.level, own: c.createdBy !== 'system', total: 0, known: 0, seen: 0 };
      d.total += 1;
      if (cardState(c) === 'known') d.known += 1;
      if (cardState(c) !== 'new') d.seen += 1;
      map.set(c.deck, d);
    }
    const all = byLevel([...map.values()], levelOf(me, 'vocab'));
    return [...all.filter((d) => d.own), ...all.filter((d) => !d.own)];
  }, [cards, me]);

  const chooseTyped = (v: boolean) => { setTyped(v); localStorage.setItem(LS_TYPED, v ? 'yes' : 'no'); };
  const rate = (card: Flashcard, srs: SrsState, xp: number) => onAction('REVIEW_CARD', { playerId: activePlayer, cardId: card.id, srs, xp });

  const STATE: Record<CardState, [string, string]> = {
    new: [T('Novas', 'New'), T('Você ainda não viu', 'Not seen yet')],
    learning: [T('Aprendendo', 'Learning'), T('Voltam nos próximos dias', 'Coming back soon')],
    known: [T('Já sei', 'Known'), T('Voltam depois de uma semana ou mais', 'Back in a week or more')],
  };
  const list = (rows: Flashcard[]) => (
    <ul className="fc-words">
      {rows.slice(0, 120).map((c) => (
        <li key={c.id}>
          <i className={cardState(c)} title={STATE[cardState(c)][0]} />
          <div><b lang={c.lang}>{c.front}</b><span>{c.back}</span></div>
          <button type="button" className="tu-ic" onClick={() => speakText(c.front, c.lang)} aria-label={T(`Ouvir ${c.front}`, `Hear ${c.front}`)}><Volume2 size={17} /></button>
          {c.createdBy !== 'system' && <DeleteButton pt={pt} onDelete={() => onAction('DELETE_CARD', { playerId: activePlayer, cardId: c.id })} />}
        </li>
      ))}
    </ul>
  );
  const deckRow = (d: (typeof decks)[number]) => (
    <li key={d.deck}>
      <button type="button" onClick={() => setPage({ name: 'deck', deck: d.deck })}>
        <span><b>{deckName(d.deck)}</b><small>{d.level} · {d.seen ? T(`${d.seen} de ${d.total} vistas`, `${d.seen} of ${d.total} seen`) : T(`${d.total} palavras`, `${d.total} words`)}</small></span>
        <i><u style={{ width: `${(d.seen / d.total) * 100}%` }} /></i>
        <ArrowRight size={17} />
      </button>
    </li>
  );
  const run = round && (
    <CardReview title={round.title} plan={round.plan} typed={typed} uiLang={uiLang} onRate={rate} onClose={() => setRound(null)} />
  );
  const backHome = <button type="button" className="tu-link" onClick={() => setPage({ name: 'home' })}><ArrowLeft size={16} /> Cards</button>;

  if (page.name === 'create') {
    return <div className="fc"><div>{backHome}<h1 className="page-title">{T('Criar cards', 'Create cards')}</h1></div><CreateCards room={room} me={activePlayer} pt={pt} onAction={onAction} /></div>;
  }
  if (page.name !== 'home') {
    const rows = page.name === 'deck' ? cards.filter((c) => c.deck === page.deck) : cards.filter((c) => cardState(c) === page.state);
    const title = page.name === 'deck' ? deckName(page.deck) : STATE[page.state][0];
    return (
      <div className="fc">
        <div>{backHome}<h1 className="page-title">{title}</h1><p className="page-subtitle">{T(`${rows.length} ${rows.length === 1 ? 'palavra' : 'palavras'}`, `${rows.length} ${rows.length === 1 ? 'word' : 'words'}`)}{page.name === 'state' && `. ${STATE[page.state][1]}.`}</p></div>
        {rows.length > 0 && <button type="button" className="btn btn-gold fc-go" onClick={() => setRound({ title, plan: planDeck(rows, me) })}>{page.name === 'deck' ? T('Estudar este baralho', 'Study this deck') : T('Estudar estas palavras', 'Study these words')}</button>}
        {rows.length ? list(rows) : <p className="muted">{T('Nada aqui por enquanto.', 'Nothing here yet.')}</p>}
        {rows.length > 120 && <p className="muted small">{T('Mostrando as primeiras 120. Use a busca para achar outras.', 'Showing the first 120. Use search to find others.')}</p>}
        {run}
      </div>
    );
  }

  const term = search.trim().toLowerCase();
  const found = term.length > 1 ? cards.filter((c) => `${c.front} ${c.back}`.toLowerCase().includes(term)) : null;
  const peek = [...today.due, ...today.fresh][0];
  const near = decks.slice(0, Math.max(6, decks.filter((d) => d.own).length + 4));
  return (
    <div className="fc">
      <header className="page-header"><h1 className="page-title">Cards</h1></header>

      <section className="fc-today">
        <div>
          {count ? (
            <>
              <h2>{T(`${count} ${count === 1 ? 'palavra' : 'palavras'} para hoje`, `${count} ${count === 1 ? 'word' : 'words'} for today`)}</h2>
              <p>{[today.due.length && T(`${today.due.length} para rever`, `${today.due.length} to review`), today.fresh.length && T(`${today.fresh.length} ${today.fresh.length === 1 ? 'nova' : 'novas'}`, `${today.fresh.length} new`)].filter(Boolean).join(T(' e ', ' and '))}, {T('uns', 'about')} {Math.max(2, Math.round(today.due.length * 0.3 + today.fresh.length * 0.6))} min. {T('As que você errar voltam antes, as que souber demoram mais.', 'Miss one and it returns sooner. Know it and it waits longer.')}</p>
              <button type="button" className="btn btn-gold fc-go" onClick={startToday}>{T('Começar', 'Start')}</button>
            </>
          ) : (
            <>
              <h2>{T('Tudo em dia', 'All caught up')}</h2>
              <p>{T('As palavras de hoje acabaram e voltam sozinhas no dia certo. Quer mais? Escolha um baralho.', 'Today’s words are done and return on the right day. Want more? Pick a deck.')}</p>
              <Check size={26} />
            </>
          )}
          <div className="fc-how" role="group" aria-label={T('Como responder', 'How to answer')}>
            <button type="button" aria-pressed={typed} onClick={() => chooseTyped(true)}>{T('Escrever a resposta', 'Type the answer')}</button>
            <button type="button" aria-pressed={!typed} onClick={() => chooseTyped(false)}>{T('Só virar o card', 'Just turn the card')}</button>
          </div>
        </div>
        {peek && <div className="fc-stack" aria-hidden="true"><i /><i /><div>{peek.front}</div></div>}
      </section>

      <section className="fc-add">
        <h2 className="dash-h2">{T('Adicionar palavra', 'Add a word')}</h2>
        <SaveWord me={me} pt={pt} onAction={onAction} have={(f) => cards.some((c) => c.front.toLowerCase() === f.toLowerCase())} />
        <p className="sw-note">{T('Ela passa na frente das outras palavras novas. Nas lições, toque em qualquer palavra do texto para guardar também.', 'It goes ahead of the other new words. In lessons, tap any word in the text to save it too.')} <button type="button" className="pr-link" onClick={() => setPage({ name: 'create' })}>{T('Colar uma lista ou mandar para um amigo', 'Paste a list or send one to a friend')}</button></p>
      </section>

      <section>
        <h2 className="dash-h2">{T('Suas palavras', 'Your words')}</h2>
        <div className="fc-bar" aria-hidden="true">{(['known', 'learning', 'new'] as const).map((s) => by[s] > 0 && <i key={s} className={s} style={{ flexGrow: by[s] }} />)}</div>
        <div className="fc-states">{(['known', 'learning', 'new'] as const).map((s) => <button key={s} type="button" onClick={() => setPage({ name: 'state', state: s })}><i className={s} /><b>{by[s]}</b><span>{STATE[s][0]}</span></button>)}</div>
      </section>

      <section>
        <div className="dash-head"><h2 className="dash-h2">{T('Baralhos', 'Decks')}</h2><label className="fc-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={T('Buscar palavra', 'Find a word')} aria-label={T('Buscar palavra', 'Find a word')} /></label></div>
        {found ? (found.length ? list(found) : <p className="muted">{T('Nenhuma palavra com esse texto.', 'No word matches.')}</p>) : (
          <>
            <ul className="fc-decks">{near.map(deckRow)}</ul>
            <details className="library"><summary>{T(`Ver os ${decks.length} baralhos`, `See all ${decks.length} decks`)}</summary><ul className="fc-decks">{decks.slice(near.length).map(deckRow)}</ul></details>
          </>
        )}
      </section>
      {run}
    </div>
  );
};

const DeleteButton: React.FC<{ pt: boolean; onDelete: () => void }> = ({ pt, onDelete }) => {
  const [sure, setSure] = useState(false);
  return sure
    ? <button type="button" className="btn btn-sm" onClick={onDelete} onBlur={() => setSure(false)} autoFocus>{pt ? 'Apagar?' : 'Delete?'}</button>
    : <button type="button" className="tu-ic" onClick={() => setSure(true)} aria-label={pt ? 'Apagar este card' : 'Delete this card'}><Trash2 size={16} /></button>;
};

const CreateCards: React.FC<{ room: RoomState; me: PlayerId; pt: boolean; onAction: FlashcardsViewProps['onAction'] }> = ({ room, me, pt, onAction }) => {
  const T = (a: string, b: string) => (pt ? a : b);
  const people = [room.players[me], ...Object.values(room.players).filter((p) => p.id !== me)];
  const [to, setTo] = useState<PlayerId>(me);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [example, setExample] = useState('');
  const [bulk, setBulk] = useState('');
  const [done, setDone] = useState('');
  const who = room.players[to];
  const lang = who.targetLang === 'en-CA' ? T('inglês', 'English') : T('português', 'Portuguese');
  const make = (f: string, b: string, ex: string, i: number): Flashcard => ({
    id: `custom_${Date.now()}_${i}`, lang: who.targetLang, deck: to === me ? T('Meus cards', 'My cards') : T(`De ${room.players[me].name}`, `From ${room.players[me].name}`), level: levelOf(who, 'vocab'),
    front: f, back: b, example: ex || f, exampleTranslation: ex ? '' : b, createdBy: me, giftedBy: to === me ? undefined : me, srs: NEW_SRS(),
  });
  const rows = bulk.split('\n').map((l) => l.split(/[|\t;]/).map((x) => x.trim())).filter(([f, b]) => f && b);
  const said = (n: number) => setDone(to === me ? T(`${n === 1 ? 'Card criado' : `${n} cards criados`}. Aparece entre as próximas palavras novas.`, `${n === 1 ? 'Card created' : `${n} cards created`}. It comes up with your next new words.`) : T(`Enviado para ${who.name}.`, `Sent to ${who.name}.`));
  return (
    <form className="fc-make" onSubmit={async (e) => { e.preventDefault(); if (!front.trim() || !back.trim()) return; if (await onAction('ADD_CARD', { targetPlayerId: to, authorId: me, card: make(front.trim(), back.trim(), example.trim(), 0) })) { said(1); setFront(''); setBack(''); setExample(''); } }}>
      {people.length > 1 && <div className="tu-tabs" role="group" aria-label={T('Para quem', 'For whom')}>{people.map((p) => <button key={p.id} type="button" aria-pressed={to === p.id} onClick={() => { setTo(p.id); setDone(''); }}>{p.id === me ? T('Para mim', 'For me') : T(`Para ${p.name}`, `For ${p.name}`)}</button>)}</div>}
      <label><span>{T(`Palavra ou frase em ${lang}`, `Word or phrase in ${lang}`)}</span><input className="input" value={front} onChange={(e) => setFront(e.target.value)} required /></label>
      <label><span>{T('O que significa', 'What it means')}</span><input className="input" value={back} onChange={(e) => setBack(e.target.value)} required /></label>
      <label><span>{T('Frase de exemplo, se quiser', 'Example sentence, optional')}</span><input className="input" value={example} onChange={(e) => setExample(e.target.value)} /></label>
      <button type="submit" className="btn btn-gold" disabled={!front.trim() || !back.trim()}>{to === me ? T('Criar card', 'Create card') : T(`Enviar para ${who.name}`, `Send to ${who.name}`)}</button>
      {done && <p role="status">{done}</p>}
      <details className="library"><summary>{T('Colar uma lista', 'Paste a list')}</summary>
        <p className="muted small">{T('Um card por linha: palavra | significado | exemplo', 'One card per line: word | meaning | example')}</p>
        <textarea className="textarea" rows={5} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={'wrap up | concluir | Let’s wrap up for today.'} aria-label={T('Lista de cards', 'List of cards')} />
        <button type="button" className="btn" disabled={!rows.length} onClick={async () => { if (await onAction('ADD_CARDS_BULK', { targetPlayerId: to, authorId: me, cards: rows.map(([f, b, ex], i) => make(f, b, ex || '', i)) })) { said(rows.length); setBulk(''); } }}>{rows.length ? T(`Criar ${rows.length} cards`, `Create ${rows.length} cards`) : T('Criar cards', 'Create cards')}</button>
      </details>
    </form>
  );
};
