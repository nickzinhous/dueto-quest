import React from 'react';
import { ArrowRight, AudioLines, Blocks, Link2, PenLine, Play, Puzzle, Repeat2, Timer } from 'lucide-react';
import { PlayerProfile, RoomState } from '../types';
import { createInitialBossRaidState, getBossMeta } from '../data/bosses';
import { hitRate, MIX, seenCount, trainingBank, trainingForm, TrainingId, TrainingKind, TRAININGS } from '../data/trainings';
import './lessons.css';
import './training.css';

const ICON: Record<TrainingKind, React.ReactNode> = { flash: <Timer size={21} />, order: <Blocks size={21} />, pairs: <Link2 size={21} />, sounds: <AudioLines size={21} />, rewrite: <Repeat2 size={21} />, words: <Puzzle size={21} />, cloze: <PenLine size={21} /> };
const GROUPS: { pt: string; en: string; kinds: TrainingKind[] }[] = [
  { pt: 'Frases', en: 'Sentences', kinds: ['flash', 'order', 'rewrite'] },
  { pt: 'Palavras', en: 'Words', kinds: ['pairs', 'words', 'cloze'] },
  { pt: 'Ouvido', en: 'Ear', kinds: ['sounds'] },
];

/** The session of the day first, then each kind of exercise on its own. */
export const TrainingView: React.FC<{ me: PlayerProfile; room: RoomState; pt: boolean; onOpen: (id: TrainingId) => void; onOpenBoss: () => void }> = ({ me, room, pt, onOpen, onOpenBoss }) => {
  const T = (a: string, b: string) => (pt ? a : b);
  const raid = room.bossRaid || createInitialBossRaidState();
  const boss = getBossMeta(raid.bossIndex).def;
  const name = (pt ? boss.namePt : boss.nameEn).split(/ \(|, /)[0];
  const hp = Math.round((raid.hp / raid.maxHp) * 100);
  const bank = trainingBank(me.targetLang);
  const form = trainingForm();
  const weak = TRAININGS.map((t) => ({ t, rate: hitRate(t.id, form) })).filter((x) => x.rate !== null && x.rate < 0.75).sort((a, b) => a.rate! - b.rate!)[0]?.t;
  return (
    <div className="ls">
      <header className="page-header"><div><h1 className="page-title">{T('Treinos', 'Training')}</h1><p className="page-subtitle">{T('Exercícios curtos. Cada acerto também tira vida do boss da vez.', 'Short exercises. Every right answer also hurts the current boss.')}</p></div></header>
      <section className="tr-now" style={{ '--accent': boss.accent } as React.CSSProperties}>
        <div>
          <h2>{pt ? MIX.pt[0] : MIX.en[0]}</h2>
          <p>{weak
            ? T(`Doze questões, uns 6 minutos. Hoje com mais "${weak.pt[0].toLowerCase()}", que é onde você mais erra.`, `Twelve questions, about 6 minutes. Today with more "${weak.en[0].toLowerCase()}", where you miss the most.`)
            : T('Doze questões no seu nível, uns 6 minutos. Começa pelo ouvido e termina com você escrevendo.', 'Twelve questions at your level, about 6 minutes. It starts with listening and ends with you writing.')}</p>
          <button type="button" className="btn btn-gold" onClick={() => onOpen('mix')}><Play size={18} /> {T('Começar', 'Start')}</button>
        </div>
        <button type="button" className="tr-foe" onClick={onOpenBoss}>
          <img src={`/bosses/${boss.artVariant}.webp`} alt="" />
          <span className="tr-hp"><span>{name}</span><i><u style={{ width: `${hp}%` }} /></i></span>
        </button>
      </section>
      {GROUPS.map((g) => (
        <section key={g.en}>
          <h2>{pt ? g.pt : g.en}</h2>
          <ul className="ms-list tr-menu">
            {g.kinds.map((k) => {
              const t = TRAININGS.find((x) => x.id === k)!;
              const all = bank[k].length;
              const seen = seenCount(me.targetLang, k);
              const rate = hitRate(k, form);
              return (
                <li key={k}>
                  <button type="button" onClick={() => onOpen(k)}>
                    <span className="ms-icon" aria-hidden="true">{ICON[k]}</span>
                    <span className="ms-text"><b>{(pt ? t.pt : t.en)[0]}</b><small>{(pt ? t.pt : t.en)[1]}</small></span>
                    <span className="ms-side">{rate === null ? `${t.minutes} min` : T(`${Math.round(rate * 100)}% de acerto`, `${Math.round(rate * 100)}% right`)}<br />{T(`${seen} de ${all} vistos`, `${seen} of ${all} seen`)}</span>
                    <ArrowRight size={18} className="tr-arrow" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};
