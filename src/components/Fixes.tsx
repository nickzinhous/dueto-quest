import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { Flashcard, PlayerProfile } from '../types';
import { levelOf } from '../utils/nextUp';
import { Fix } from '../utils/selfCheck';
import { getTodayKey } from '../utils/srs';
import './tutor.css';

/** Corrections as flashcards: the mistake on the front, the right sentence on the back. */
export const fixCards = (fixes: Fix[], me: PlayerProfile, pt: boolean): Flashcard[] =>
  fixes.map((f, i) => ({
    id: `ai_card_${Date.now()}_${i}`, lang: me.targetLang, deck: 'Caderno de Erros', level: levelOf(me, 'speaking'),
    front: `${pt ? 'Corrija' : 'Correct this'}: ${f.from}`, back: f.to, example: f.to, exampleTranslation: '', note: f.why, createdBy: me.id,
    srs: { easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() },
  }));

export const Fixes: React.FC<{ fixes: Fix[]; pt: boolean; onSave: () => Promise<unknown> }> = ({ fixes, pt, onSave }) => {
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
