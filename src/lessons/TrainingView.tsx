import React from 'react';
import { ArrowRight, AudioLines, Blocks, Link2, PenLine, Puzzle, Repeat2, Timer } from 'lucide-react';
import { PlayerProfile, RoomState } from '../types';
import { createInitialBossRaidState, getBossMeta } from '../data/bosses';
import { TrainingId, trainingBank, TRAININGS } from '../data/trainings';
import './lessons.css';
import './training.css';

const ICON: Record<TrainingId, React.ReactNode> = { flash: <Timer size={21} />, order: <Blocks size={21} />, pairs: <Link2 size={21} />, sounds: <AudioLines size={21} />, rewrite: <Repeat2 size={21} />, words: <Puzzle size={21} />, cloze: <PenLine size={21} /> };

/** A different training is suggested each day. */
export const trainingOfDay = () => TRAININGS[Math.floor(Date.now() / 86400000) % TRAININGS.length].id;

export const TrainingView: React.FC<{ me: PlayerProfile; room: RoomState; pt: boolean; onOpen: (id: TrainingId) => void; onOpenBoss: () => void }> = ({ me, room, pt, onOpen, onOpenBoss }) => {
  const T = (a: string, b: string) => (pt ? a : b);
  const raid = room.bossRaid || createInitialBossRaidState();
  const boss = getBossMeta(raid.bossIndex).def;
  const name = (pt ? boss.namePt : boss.nameEn).split(/ \(|, /)[0];
  const hp = Math.round((raid.hp / raid.maxHp) * 100);
  const today = trainingOfDay();
  const bank = trainingBank(me.targetLang);
  return (
    <div className="ls">
      <header className="page-header"><div><h1 className="page-title">{T('Treinos', 'Training')}</h1><p className="page-subtitle">{T('Rodadas curtas contra o boss da vez, no seu nível.', 'Short rounds against the current boss, at your level.')}</p></div></header>
      <section className="tr-now" style={{ '--accent': boss.accent } as React.CSSProperties}>
        <img src={`/bosses/${boss.artVariant}.webp`} alt="" />
        <div>
          <h2>{name}</h2>
          <p>{T('Cada resposta certa tira vida dele, para você e seus amigos.', 'Every right answer hurts it, for you and your friends.')}</p>
          <div className="tr-hp"><span>{T(`${hp}% de vida`, `${hp}% health`)}</span><i><u style={{ width: `${hp}%` }} /></i></div>
          <button type="button" className="pr-link" onClick={onOpenBoss}>{T('Abrir a batalha completa', 'Open the full battle')}</button>
        </div>
      </section>
      <ul className="ms-list">
        {[...TRAININGS].sort((a, b) => Number(b.id === today) - Number(a.id === today)).map((t) => (
          <li key={t.id}>
            <button type="button" className={t.id === today ? 'next' : ''} onClick={() => onOpen(t.id)}>
              <span className="ms-icon" aria-hidden="true">{ICON[t.id]}</span>
              <span className="ms-text"><b>{(pt ? t.pt : t.en)[0]}</b><small>{(pt ? t.pt : t.en)[1]}</small></span>
              <span className="ms-side">{t.id === today ? T('Sugestão de hoje', 'Today’s pick') : `${t.minutes} min`}<br />{t.id === 'cloze' ? T(`${bank.cloze.length} textos`, `${bank.cloze.length} texts`) : `${bank[t.id].length} ${T('itens', 'items')}`}</span>
              <ArrowRight size={18} className="tr-arrow" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
