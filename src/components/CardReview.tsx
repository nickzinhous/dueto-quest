import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Mic, Volume2, X } from 'lucide-react';
import { Flashcard } from '../types';
import { computeNextSrs, ReviewRating } from '../utils/srs';
import { getSpeechRecognitionCtor, speakText } from '../utils/speech';
import { gradeMeaning, Verdict } from '../utils/gradeMeaning';
import { playSfx, triggerRewardFx } from '../utils/gameFx';
import { UiLang } from '../utils/i18n';

interface Props {
  cards: Flashcard[];
  uiLang: UiLang;
  onRate: (card: Flashcard, rating: ReviewRating) => Promise<unknown>;
  onDone: () => void;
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

export const CardReview: React.FC<Props> = ({ cards, uiLang, onRate, onDone }) => {
  const pt = uiLang === 'pt';
  // The list is fixed when the session opens. A missed card comes back once at the end.
  const [queue, setQueue] = useState(() => cards.map((card) => ({ card, retry: false })));
  const [at, setAt] = useState(0);
  const [guess, setGuess] = useState('');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [checking, setChecking] = useState(false);
  const [hearing, setHearing] = useState(false);
  const [hits, setHits] = useState(0);
  const [missed, setMissed] = useState<Flashcard[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const next = useRef<HTMLButtonElement>(null);

  const step = queue[at];
  const card = step?.card;
  // After two good reviews the card turns around: you see the meaning and write the word.
  const produce = Boolean(card && card.srs.repetitions >= 2);
  const answerLang = card ? (produce ? card.lang : card.lang === 'en-CA' ? 'pt-BR' : 'en-CA') : 'pt-BR';

  useEffect(() => {
    if (verdict) next.current?.focus();
    else input.current?.focus();
  }, [at, verdict]);

  const gap = useMemo(() => {
    if (!card || !produce) return '';
    const word = card.front.split('/')[0].replace(/\(.*?\)/g, '').replace(/^to /, '').trim();
    const i = card.example.toLowerCase().indexOf(word.toLowerCase());
    return i < 0 ? '' : `${card.example.slice(0, i)}_____${card.example.slice(i + word.length)}`;
  }, [card, produce]);

  const reveal = async (text: string) => {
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

  const rate = async (rating: ReviewRating) => {
    if (!card) return;
    if (rating === 'again') {
      if (!step.retry) {
        setQueue((q) => [...q, { card, retry: true }]);
        setMissed((m) => [...m, card]);
      }
    } else if (!step.retry) setHits((n) => n + 1);
    // the second try only trains; the schedule was already set by the first one
    if (!step.retry) onRate(card, rating);
    if (rating !== 'again') triggerRewardFx(rating === 'easy' ? '+12 XP' : '+9 XP', false, 'correct');
    setGuess('');
    setVerdict(null);
    setAt((n) => n + 1);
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

  if (!card) {
    const total = cards.length;
    return (
      <section className="fcr-end">
        <h2>{pt ? `${hits} de ${total} na primeira` : `${hits} of ${total} on the first try`}</h2>
        {missed.length > 0 && (
          <>
            <p>{pt ? 'Estas voltam na próxima vez:' : 'These come back next time:'}</p>
            <ul>{missed.map((c) => <li key={c.id}><b>{c.front}</b><span>{c.back}</span></li>)}</ul>
          </>
        )}
        <button type="button" className="th-go" onClick={onDone}>{pt ? 'Mais uma rodada' : 'One more round'}</button>
      </section>
    );
  }

  const easy = computeNextSrs(card.srs, 'easy').interval;
  const suggested: ReviewRating = verdict === 'right' ? 'good' : verdict === 'close' ? 'hard' : 'again';
  const title = verdict === 'right' ? (pt ? 'Isso mesmo!' : 'That’s it!') : verdict === 'close' ? (pt ? 'Quase lá' : 'So close') : guess.trim() ? (pt ? 'Ainda não' : 'Not yet') : pt ? 'Guarde esta' : 'Keep this one';

  return (
    <section className="fcr">
      <div className="fcr-bar" role="progressbar" aria-valuenow={at} aria-valuemax={queue.length}><i style={{ width: `${(at / queue.length) * 100}%` }} /></div>
      <div className="fcr-card">
        <p className="fcr-ask">
          {produce ? (pt ? `Como se diz em ${LANG_NAME[card.lang].pt}?` : `How do you say it in ${LANG_NAME[card.lang].en}?`) : pt ? 'O que significa?' : 'What does it mean?'}
        </p>
        <h2>{produce ? card.back : card.front}</h2>
        {produce ? gap && <p className="fcr-ex">{gap}</p> : <p className="fcr-ex">{card.example}</p>}
        {!produce && (
          <button type="button" className="btn" onClick={() => speakText(`${card.front}. ${card.example}`, card.lang)}><Volume2 size={18} /> {pt ? 'Ouvir' : 'Listen'}</button>
        )}
      </div>

      {!verdict ? (
        <form className="fcr-form" onSubmit={(e) => { e.preventDefault(); if (guess.trim()) reveal(guess); }}>
          <div className="fcr-field">
            <input ref={input} className="input" value={guess} onChange={(e) => setGuess(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false}
              aria-label={pt ? 'Sua resposta' : 'Your answer'}
              placeholder={produce ? (pt ? `Escreva em ${LANG_NAME[card.lang].pt}` : `Write it in ${LANG_NAME[card.lang].en}`) : pt ? 'Escreva o que você acha que significa' : 'Write what you think it means'} />
            {getSpeechRecognitionCtor() && <button type="button" className={`btn btn-icon ${hearing ? 'btn-gold' : ''}`} onClick={dictate} aria-label={pt ? 'Responder falando' : 'Answer by voice'}><Mic size={18} /></button>}
          </div>
          <div className="fcr-row">
            <button type="submit" className="btn btn-gold" disabled={!guess.trim() || checking}>{checking ? (pt ? 'Avaliando...' : 'Checking...') : pt ? 'Conferir' : 'Check'}</button>
            <button type="button" className="btn btn-ghost" onClick={() => { setGuess(''); reveal(''); }} disabled={checking}>{pt ? 'Não sei' : 'I don’t know'}</button>
          </div>
        </form>
      ) : (
        <div className={`fcr-result ${verdict}`} role="status">
          <h3>{verdict === 'wrong' ? <X size={24} /> : <Check size={24} />} {title}</h3>
          {guess.trim() && verdict !== 'right' && <p>{pt ? 'Você escreveu' : 'You wrote'}: {guess}</p>}
          <p className="fcr-answer"><b>{card.front}</b>: {card.back}</p>
          <p>{card.exampleTranslation}</p>
          {card.note && <p className="fcr-note">{card.note}</p>}
          <div className="fcr-row">
            <button ref={next} type="button" className="btn btn-gold" onClick={() => rate(suggested)}>{pt ? 'Próxima' : 'Next'}</button>
            {verdict === 'right' && !step.retry && <button type="button" className="btn" onClick={() => rate('easy')}>{pt ? `Fácil, volta em ${easy} dias` : `Easy, back in ${easy} days`}</button>}
            {verdict !== 'right' && guess.trim() && <button type="button" className="btn" onClick={() => rate('good')}>{pt ? 'Minha resposta vale' : 'My answer counts'}</button>}
          </div>
        </div>
      )}
    </section>
  );
};
