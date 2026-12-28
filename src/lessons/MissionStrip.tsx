import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { Flashcard, PlayerProfile } from '../types';
import { MissionId, todaysMissions } from './missions';
import './lessons.css';

/** When a mission is done, a quiet strip offers the next one, so the player never has to go back to the menu. */
export const MissionStrip: React.FC<{ me: PlayerProfile; cards: Flashcard[]; pt: boolean; onStart: (id: MissionId) => void }> = ({ me, cards, pt, onStart }) => {
  const missions = todaysMissions(me, cards, pt);
  const done = missions.filter((m) => m.done).length;
  const seen = useRef(missions.filter((m) => m.done).map((m) => m.id));
  const [open, setOpen] = useState(false);
  const ids = missions.filter((m) => m.done).map((m) => m.id).join();
  // The room arrives from the server a moment after the page opens. What was already done is not news.
  const born = useRef(Date.now());
  useEffect(() => {
    const now = ids ? (ids.split(',') as MissionId[]) : [];
    if (Date.now() - born.current > 2500 && now.some((id) => !seen.current.includes(id))) setOpen(true);
    seen.current = now;
  }, [ids]);
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => setOpen(false), 9000);
    return () => window.clearTimeout(t);
  }, [open]);
  if (!open) return null;
  const next = missions.find((m) => !m.done);
  return (
    <aside className="ms-strip" role="status">
      <div>
        <b>{next ? (pt ? `Missão feita, ${done} de ${missions.length}` : `Mission done, ${done} of ${missions.length}`) : pt ? 'Todas as missões de hoje feitas' : 'All of today’s missions done'}</b>
        <span>{next ? `${pt ? 'Próxima' : 'Next'}: ${next.title[0].toLowerCase()}${next.title.slice(1)}` : pt ? 'Até amanhã, ou treine mais um pouco.' : 'See you tomorrow, or train a little more.'}</span>
      </div>
      {next && <button type="button" className="btn btn-gold" onClick={() => { setOpen(false); onStart(next.id); }}>{pt ? 'Começar' : 'Start'} <ArrowRight size={17} /></button>}
      <button type="button" className="btn btn-icon btn-ghost" onClick={() => setOpen(false)} aria-label={pt ? 'Fechar' : 'Close'}><X size={19} /></button>
    </aside>
  );
};
