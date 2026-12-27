import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Mic, Volume2, X } from 'lucide-react';
import { Flashcard, SrsState } from '../types';
import { buildSteps, CardPlan, Step } from '../utils/cardPlan';
import { addDaysIso, computeNextSrs, ReviewRating } from '../utils/srs';
import { getSpeechRecognitionCtor, speakText, stopSpeaking } from '../utils/speech';
import { gradeMeaning, Verdict } from '../utils/gradeMeaning';
import { playSfx } from '../utils/gameFx';
import { UiLang } from '../utils/i18n';

interface Props {
  title: string;
  plan: CardPlan;
  /** Type the answer, or just turn the card over. */
  typed: boolean;
  uiLang: UiLang;
  onRate: (card: Flashcard, srs: SrsState, xp: number) => Promise<unknown>;
  onClose: () => void;
  children?: React.ReactNode;
}

const LANG_NAME = { 'en-CA': { pt: 'inglês', en: 'English' }, 'pt-BR': { pt: 'português', en: 'Portuguese' } };

/** Asks Gemini only when our own check says "wrong". Any failure keeps our verdict. */
async function askAi(card: Flashcard, guess: string, produce: boolean): Promise<Verdict | null> {
  try {
    const key = localStorage.getItem('dueto_gemini_api_key') || '';
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(key ? { 'x-gemini-key': key } : {}) },
      body: JSON.stringify({ task: 'grade_meaning', lang: card.lang, text: guess, card: { front: card.front, back: card.back, example: card.example }, produce }),
      signal: AbortSignal.timeout(6000),
    });
    const v = (await res.json())?.verdict;
    return v === 'right' || v === 'close' || v === 'wrong' ? v : null;
  } catch {
    return null;
  }
}

/** One round of cards, full screen: one thing to do at a time and one button to go on. */
export const CardReview: React.FC<Props> = ({ title, plan, typed, uiLang, onRate, onClose, children }) => {
  const pt = uiLang === 'pt';
  const T = (a: string, b: string) => (pt ? a : b);
  // Fixed when the round opens. A missed card comes back once, a few steps later.
  const [queue, setQueue] = useState<Step[]>(() => buildSteps(plan));
  const [at, setAt] = useState(0);
  const [guess, setGuess] = useState('');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [checking, setChecking] = useState(false);
  const [hearing, setHearing] = useState(false);
  const [missed, setMissed] = useState<Flashcard[]>([]);
  const [hits, setHits] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);

  const step = queue[at];
  const card = step?.card;
  // After two good reviews the card turns around: you see the meaning and say the word.
  const produce = Boolean(card && step.kind !== 'meet' && card.srs.repetitions >= 2);
  const answerLang = card ? (produce ? card.lang : card.lang === 'en-CA' ? 'pt-BR' : 'en-CA') : 'pt-BR';

  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = before; stopSpeaking(); };
  }, []);
  useEffect(() => {
    if (verdict || step?.kind === 'meet' || !typed) next.current?.focus({ preventScroll: true });
    else input.current?.focus({ preventScroll: true });
    if (step?.kind === 'meet' && card) speakText(card.front, card.lang);
  }, [at, verdict, flipped]);

  const gap = useMemo(() => {
    if (!card || !produce) return '';
    const word = card.front.split('/')[0].replace(/\(.*?\)/g, '').replace(/^to /, '').trim();
    const i = card.example.toLowerCase().indexOf(word.toLowerCase());
    return i < 0 ? '' : `${card.example.slice(0, i)}_____${card.example.slice(i + word.length)}`;
  }, [card, produce]);

  const check = async (text: string) => {
    if (!card || checking || verdict) return;
    let v = text.trim() ? gradeMeaning(card, text, produce) : 'wrong';
    if (v === 'wrong' && text.trim()) {
      setChecking(true);
      v = (await askAi(card, text, produce)) || v;
      setChecking(false);
    }
    setVerdict(v);
    playSfx(v === 'wrong' ? 'wrong' : 'correct');
    speakText(card.front, card.lang);
  };

  const go = () => {
    setGuess('');
    setVerdict(null);
    setFlipped(false);
    box.current?.scrollTo(0, 0);
    if (at + 1 >= queue.length) playSfx('chest');
    setAt((n) => n + 1);
  };
  const srsAfter = (rating: ReviewRating) =>
    // Right on the second try: see it again tomorrow.
    step.kind === 'retry' ? computeNextSrs(computeNextSrs(card.srs, 'again'), 'hard') : computeNextSrs(card.srs, rating);
  const rate = (rating: ReviewRating) => {
    const again = rating === 'again';
    if (again && step.kind === 'ask') {
      setQueue((q) => { const n = [...q]; n.splice(Math.min(n.length, at + 4), 0, { card, kind: 'retry' }); return n; });
      setMissed((m) => [...m, card]);
    }
    if (!again && step.kind === 'ask') setHits((n) => n + 1);
    void onRate(card, again && step.kind === 'retry' ? { ...srsAfter('hard'), repetitions: 0 } : srsAfter(rating), again || step.kind === 'retry' ? 4 : rating === 'easy' ? 12 : 9);
    go();
  };

  const dictate = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = answerLang;
    rec.onresult = (e: any) => setGuess(e.results?.[0]?.[0]?.transcript || '');
    rec.onerror = () => setHearing(false);
    rec.onend = () => setHearing(false);
    setHearing(true);
    rec.start();
  };

  const back = (days: number) => (days <= 1 ? T('Volta amanhã.', 'Back tomorrow.') : T(`Volta em ${days} dias.`, `Back in ${days} days.`));
  const suggested: ReviewRating = verdict === 'right' ? 'good' : verdict === 'close' ? 'hard' : 'again';
  const total = plan.due.length + plan.fresh.length;

  return (
    <div className="pr cr" role="dialog" aria-modal="true" aria-label={title} ref={box} tabIndex={-1} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
      <header>
        <button type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label={T('Fechar', 'Close')}><X size={22} /></button>
        <div className="pr-bar" role="progressbar" aria-label={T('Progresso', 'Progress')} aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={at}><i style={{ width: `${(at / queue.length) * 100}%` }} /></div>
        <span className="pr-count">{Math.min(at + 1, queue.length)}/{queue.length}</span>
      </header>

      {card && step.kind === 'meet' && (
        <main key={at}>
          <p className="pr-meta">{T('Palavra nova', 'New word')}</p>
          <div className="cr-card">
            <h1 lang={card.lang}>{card.front}</h1>
            <p className="cr-mean">{card.back}</p>
            <p className="cr-ex" lang={card.lang}>{card.example}<small>{card.exampleTranslation}</small></p>
            {card.note && <p className="pr-hint">{card.note}</p>}
          </div>
          <div className="pr-row">
            <button ref={next} type="button" className="btn btn-gold pr-main" onClick={go}>{T('Entendi', 'Got it')} <ArrowRight size={18} /></button>
            <button type="button" className="btn pr-main" onClick={() => speakText(card.front, card.lang)}><Volume2 size={18} /> {T('Ouvir', 'Listen')}</button>
          </div>
          <button type="button" className="pr-link" onClick={() => { void onRate(card, { ...computeNextSrs(card.srs, 'easy'), interval: 14, dueDate: addDaysIso(14) }, 0); setQueue((q) => q.filter((s, i) => i <= at || s.card.id !== card.id)); go(); }}>{T('Já conheço esta palavra', 'I already know this word')}</button>
        </main>
      )}

      {card && step.kind !== 'meet' && (
        <main key={at}>
          <p className="pr-meta">{produce ? T(`Como se diz em ${LANG_NAME[card.lang].pt}?`, `How do you say it in ${LANG_NAME[card.lang].en}?`) : T('O que significa?', 'What does it mean?')}</p>
          <div className={`cr-card ${verdict || flipped ? 'open' : ''}`}>
            <h1 lang={produce ? undefined : card.lang}>{produce ? card.back : card.front}</h1>
            {(produce ? gap : card.example) && !(verdict || flipped) && <p className="cr-ex" lang={card.lang}>{produce ? gap : card.example}</p>}
            {!produce && !(verdict || flipped) && <button type="button" className="tu-ic" onClick={() => speakText(card.front, card.lang)} aria-label={T('Ouvir', 'Listen')}><Volume2 size={19} /></button>}
            {(verdict || flipped) && (
              <>
                <p className="cr-mean" lang={produce ? card.lang : undefined}>{produce ? card.front : card.back}</p>
                <p className="cr-ex" lang={card.lang}>{card.example}<small>{card.exampleTranslation}</small></p>
                {card.note && <p className="pr-hint">{card.note}</p>}
              </>
            )}
          </div>

          {typed && !verdict && (
            <form className="pr-form" onSubmit={(e) => { e.preventDefault(); if (guess.trim()) void check(guess); }}>
              <div className="cr-field">
                <input ref={input} className="input" value={guess} onChange={(e) => setGuess(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} aria-label={T('Sua resposta', 'Your answer')} placeholder={T('Escreva o que você acha', 'Write what you think')} />
                {getSpeechRecognitionCtor() && <button type="button" className={`tu-ic ${hearing ? 'on' : ''}`} onClick={dictate} aria-label={T('Responder falando', 'Answer by voice')}><Mic size={19} /></button>}
              </div>
              <div className="pr-row">
                <button type="submit" className="btn btn-gold pr-main" disabled={!guess.trim() || checking}>{checking ? T('Avaliando', 'Checking') : T('Conferir', 'Check')}</button>
                <button type="button" className="btn pr-main" onClick={() => { setGuess(''); void check(''); }} disabled={checking}>{T('Não sei', 'I don’t know')}</button>
              </div>
            </form>
          )}
          {!typed && (flipped ? (
            <div className="pr-row">
              <button ref={next} type="button" className="btn btn-gold pr-main" onClick={() => rate('good')}>{T('Eu sabia', 'I knew it')}</button>
              <button type="button" className="btn pr-main" onClick={() => rate('again')}>{T('Eu não sabia', 'I didn’t')}</button>
            </div>
          ) : <button ref={next} type="button" className="btn btn-gold pr-main" onClick={() => { setFlipped(true); speakText(card.front, card.lang); }}>{T('Virar o card', 'Turn it over')}</button>)}
          {!typed && flipped && step.kind === 'ask' && <p className="pr-hint">{T('Seja sincero: é isso que decide quando a palavra volta.', 'Be honest: that decides when the word returns.')}</p>}
        </main>
      )}

      {card && verdict && (
        <footer className={verdict === 'wrong' ? 'no' : 'ok'} role="status">
          <div>
            <strong>{verdict === 'right' ? T('Isso mesmo', 'That’s it') : verdict === 'close' ? T('Quase', 'Close') : guess.trim() ? T('Ainda não', 'Not yet') : T('Guarde esta', 'Keep this one')}</strong>
            <p>{verdict === 'wrong' ? (step.kind === 'ask' ? T('Ela aparece de novo daqui a pouco.', 'It comes back in a moment.') : T('Ela volta amanhã.', 'It comes back tomorrow.')) : back(srsAfter(suggested).interval)}</p>
            {verdict !== 'right' && guess.trim() && <button type="button" className="cr-alt" onClick={() => rate('good')}>{T('Minha resposta também vale', 'My answer counts too')}</button>}
            {verdict === 'right' && step.kind === 'ask' && <button type="button" className="cr-alt" onClick={() => rate('easy')}>{T(`Foi fácil, volta em ${srsAfter('easy').interval} dias`, `That was easy, back in ${srsAfter('easy').interval} days`)}</button>}
          </div>
          <button ref={next} type="button" className="btn btn-gold" onClick={() => rate(suggested)}>{T('Continuar', 'Continue')} <ArrowRight size={18} /></button>
        </footer>
      )}

      {!card && (
        <main>
          <p className="pr-meta">{title}</p>
          <h1>{T(`${hits} de ${total} de primeira`, `${hits} of ${total} on the first try`)}</h1>
          <p className="pr-lead">{missed.length ? T('Estas voltam amanhã:', 'These come back tomorrow:') : T('Cada palavra volta sozinha no dia certo.', 'Each word comes back on the right day.')}</p>
          {missed.length > 0 && <ul className="pr-phrases">{missed.map((c) => <li key={c.id}><div><b lang={c.lang}>{c.front}</b><span>{c.back}</span></div><button type="button" className="tu-ic" onClick={() => speakText(c.front, c.lang)} aria-label={T('Ouvir', 'Listen')}><Volume2 size={18} /></button></li>)}</ul>}
          <div className="pr-row"><button type="button" className="btn btn-gold pr-main" onClick={onClose}><Check size={18} /> {T('Concluir', 'Finish')}</button>{children}</div>
        </main>
      )}
    </div>
  );
};
