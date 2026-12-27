import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus, Volume2, X } from 'lucide-react';
import { Flashcard, LangCode, PlayerProfile } from '../types';
import { Entry, lookUp } from '../utils/dictionary';
import { levelOf } from '../utils/nextUp';
import { speakText } from '../utils/speech';
import { getTodayKey } from '../utils/srs';
import './cards.css';

type Act = (type: string, payload: Record<string, unknown>) => Promise<unknown>;

/** Word, suggested meanings and one button. Used at the top of Cards and inside the lessons. */
export const SaveWord: React.FC<{ me: PlayerProfile; pt: boolean; onAction: Act; word?: string; example?: string; have: (front: string) => boolean; onSaved?: () => void }> = ({ me, pt, onAction, word = '', example, have, onSaved }) => {
  const T = (a: string, b: string) => (pt ? a : b);
  const lang = me.targetLang;
  const [front, setFront] = useState(word);
  const [back, setBack] = useState('');
  const [entry, setEntry] = useState<Entry | null>(null);
  const [looked, setLooked] = useState('');
  const [said, setSaid] = useState('');
  const own = useRef(false); // the person typed a meaning: suggestions stop filling the field
  const wordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let on = true;
    const text = front.trim();
    if (text.length < 2) { setEntry(null); setLooked(''); if (!own.current) setBack(''); return; }
    const t = window.setTimeout(() => lookUp(text, lang).catch(() => null).then((e) => {
      if (!on) return;
      setEntry(e);
      setLooked(text);
      if (!own.current) setBack(e ? e.meanings[0] : '');
      if (e && word && text === word) setFront(e.word); // the sentence already shows the form that was tapped
    }), word && text === word ? 0 : 250);
    return () => { on = false; window.clearTimeout(t); };
  }, [front, lang]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const f = front.trim();
    const b = back.trim();
    if (!f || !b) return;
    if (have(f)) return setSaid(T(`“${f}” já está nos seus cards.`, `“${f}” is already in your cards.`));
    const card: Flashcard = {
      id: `own_${Date.now()}`, lang, deck: T('Minhas palavras', 'My words'), level: levelOf(me, 'vocab'), front: f, back: b, example: example || '', exampleTranslation: '', createdBy: me.id,
      srs: { easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() },
    };
    if (!(await onAction('ADD_CARD', { targetPlayerId: me.id, authorId: me.id, card }))) return setSaid(T('Sem conexão com o servidor. Tente de novo.', 'No connection to the server. Try again.'));
    setSaid(T(`“${f}” entrou nos seus cards. Ela é a próxima palavra nova.`, `“${f}” is in your cards. It is your next new word.`));
    own.current = false;
    if (onSaved) return void window.setTimeout(onSaved, 1100);
    setFront(''); setBack('');
    wordRef.current?.focus();
  };
  const done = Boolean(onSaved && said && have(front.trim()));
  return (
    <form className="sw" onSubmit={save}>
      <div className="sw-row">
        <label><span>{lang === 'en-CA' ? T('Palavra ou expressão em inglês', 'Word or phrase in English') : T('Palavra ou expressão em português', 'Word or phrase in Portuguese')}</span>
          <span className="sw-in"><input ref={wordRef} className="input" value={front} lang={lang} autoCapitalize="off" autoComplete="off" onChange={(e) => { setFront(e.target.value); setSaid(''); }} placeholder={lang === 'en-CA' ? 'stubborn' : 'saudade'} />
            {front.trim() && <button type="button" className="tu-ic" onClick={() => speakText(front, lang)} aria-label={T('Ouvir a palavra', 'Hear the word')}><Volume2 size={18} /></button>}</span></label>
        <label><span>{T('O que significa', 'What it means')}</span><input className="input" value={back} onChange={(e) => { own.current = Boolean(e.target.value); setBack(e.target.value); }} placeholder={word ? '' : lang === 'en-CA' ? 'teimoso' : 'missing someone'} /></label>
        <button type="submit" className="btn btn-gold" disabled={!front.trim() || !back.trim() || done}>{done ? <Check size={18} /> : <Plus size={18} />} {T('Guardar', 'Save')}</button>
      </div>
      {entry && (
        <p className="sw-tips">{entry.word !== front.trim().toLowerCase() && <span>{T('vem de', 'from')} <button type="button" onClick={() => setFront(entry.word)} lang={lang}>{entry.word}</button></span>}
          {entry.meanings.map((m) => <button key={m} type="button" aria-pressed={back === m} onClick={() => { own.current = true; setBack(m); }}>{m}</button>)}</p>
      )}
      {!entry && looked && looked === front.trim() && !back && <p className="sw-note">{T('Essa não está no dicionário. Escreva o significado com as suas palavras.', 'Not in the dictionary. Write the meaning in your own words.')}</p>}
      {said && <p className="sw-note" role="status">{said}</p>}
    </form>
  );
};

/** A text where every word can be tapped to save it. */
export const TapText: React.FC<{ text: string; onWord: (word: string, sentence: string) => void }> = ({ text, onWord }) => {
  const sentences = useMemo(() => text.match(/[^.!?]+[.!?…"”’)]*\s*|[.!?]+\s*/g) || [text], [text]);
  return <>{sentences.map((s, i) => s.split(/(\p{L}+(?:['’-]\p{L}+)*)/u).map((w, j) => (j % 2 ? <span key={`${i}-${j}`} className="tap" onClick={() => onWord(w, s.trim())}>{w}</span> : w)))}</>;
};

/** Small panel over a lesson with the word that was tapped. */
export const WordPanel: React.FC<{ pick: { word: string; sentence: string }; me: PlayerProfile; pt: boolean; onAction: Act; have: (front: string) => boolean; onClose: () => void }> = ({ pick, me, pt, onAction, have, onClose }) => (
  <aside className="sw-panel" role="dialog" aria-label={pt ? 'Guardar palavra' : 'Save a word'} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') onClose(); }}>
    <header><p lang={me.targetLang}>{pick.sentence}</p><button type="button" className="tu-ic" onClick={onClose} aria-label={pt ? 'Fechar' : 'Close'}><X size={20} /></button></header>
    <SaveWord key={pick.word + pick.sentence} me={me} pt={pt} onAction={onAction} word={pick.word === 'I' ? 'I' : pick.word.toLowerCase()} example={pick.sentence} have={have} onSaved={onClose} />
  </aside>
);
