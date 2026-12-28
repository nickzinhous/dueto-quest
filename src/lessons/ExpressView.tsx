import React from 'react';
import { ArrowRight, AudioLines, Check, Headphones, MessageSquare, Mic, PenLine, Timer, Video } from 'lucide-react';
import { PlayerProfile } from '../types';
import { expressDone, expressLevel, ExpressTask, nextTask, TARGET, tasksFor } from '../data/express';
import './lessons.css';
import './express.css';

export type VoiceTool = 'shadowing' | 'fluency' | 'dictation' | 'notes' | 'videos';

/** Speaking and writing: one task of each for today, then every other one. */
export const ExpressView: React.FC<{ me: PlayerProfile; pt: boolean; onOpen: (t: ExpressTask) => void; onTool: (t: VoiceTool) => void }> = ({ me, pt, onOpen, onTool }) => {
  const T = (a: string, b: string) => (pt ? a : b);
  const list = (mode: ExpressTask['mode']) => {
    const all = tasksFor(me, mode);
    const next = nextTask(me, mode);
    const level = expressLevel(me, mode);
    return (
      <section>
        <h2>{mode === 'speak' ? T('Falar', 'Speak') : T('Escrever', 'Write')}</h2>
        <ul className="ls-list">
          {all.map((t) => {
            const done = expressDone(me, t);
            return (
              <li key={t.id} className={done ? 'done' : t === next ? 'next' : ''}>
                <button type="button" className="ls-row" onClick={() => onOpen(t)}>
                  <span className="ls-dot" aria-hidden="true">{done ? <Check size={18} /> : mode === 'speak' ? <Mic size={18} /> : <PenLine size={18} />}</span>
                  <span className="ls-name"><b>{t.title}</b><small lang={t.lang}>{t.task}</small></span>
                  <span className="ls-meta">{t.level}{t.level === level && <><br />{T('seu nível', 'your level')}</>}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  };
  const speak = nextTask(me, 'speak');
  const write = nextTask(me, 'write');
  const card = (t: ExpressTask) => (
    <button type="button" className="ex-card" onClick={() => onOpen(t)}>
      <span className="ex-card-icon" aria-hidden="true">{t.mode === 'speak' ? <Mic size={24} /> : <PenLine size={24} />}</span>
      <small>{t.mode === 'speak' ? T('Fale', 'Speak') : T('Escreva', 'Write')}, {t.level}</small>
      <b>{t.title}</b>
      <span lang={t.lang}>{t.task}</span>
      <em>{t.mode === 'speak' ? T(`Uns ${TARGET[t.level].seconds} segundos`, `About ${TARGET[t.level].seconds} seconds`) : T(`Umas ${TARGET[t.level].words} palavras`, `About ${TARGET[t.level].words} words`)} <ArrowRight size={18} /></em>
    </button>
  );
  const TOOLS: [VoiceTool, React.ReactNode, string, string][] = [
    ['shadowing', <AudioLines size={19} />, T('Pronúncia', 'Pronunciation'), T('Ouça a frase, repita e veja sua nota.', 'Hear a sentence, repeat it and get a score.')],
    ['fluency', <Timer size={19} />, T('Três rodadas', 'Three rounds'), T('O mesmo assunto em 90, 60 e 45 segundos.', 'The same topic in 90, 60 and 45 seconds.')],
    ['dictation', <Headphones size={19} />, T('Ditado', 'Dictation'), T('Ouça e escreva o que foi dito.', 'Listen and write what was said.')],
    ['notes', <MessageSquare size={19} />, T('Áudios com amigos', 'Voice notes'), T('Grave, ouça e corrija os amigos.', 'Record, listen and correct each other.')],
    ['videos', <Video size={19} />, T('Vídeos', 'Videos'), T('Canais bons para o seu nível.', 'Good channels for your level.')],
  ];
  return (
    <div className="ls">
      <header className="page-header"><div><h1 className="page-title">{T('Fala e escrita', 'Speaking and writing')}</h1><p className="page-subtitle">{T('Responda do seu jeito, veja a correção e faça uma segunda versão melhor.', 'Answer your own way, see the correction, then do a better second version.')}</p></div></header>
      <div className="ex-cards">{card(speak)}{card(write)}</div>
      <section>
        <h2>{T('Outros treinos de voz', 'Other voice practice')}</h2>
        <div className="ex-tools">{TOOLS.map(([id, icon, name, what]) => <button key={id} type="button" onClick={() => onTool(id)}>{icon}<span><b>{name}</b><small>{what}</small></span></button>)}</div>
      </section>
      {list('speak')}
      {list('write')}
    </div>
  );
};
