import React, { useState } from 'react';
import { ArrowRight, Check, Ear, Play } from 'lucide-react';
import { CefrLevel, LangCode, PlayerProfile } from '../types';
import { LEVEL_ORDER } from '../utils/rating';
import { levelOf } from '../utils/nextUp';
import { earPractice, isDone, Lesson, LESSONS, lessonPractice, lessonsFor, nextLesson, Practice } from './lessons';
import './lessons.css';

export const LessonRow: React.FC<{ lesson: Lesson; done: boolean; next?: boolean; plain?: boolean; pt: boolean; onOpen: () => void }> = ({ lesson, done, next, plain, pt, onOpen }) => (
  <li>
    <button type="button" className={`ls-row ${done ? 'done' : ''} ${next ? 'next' : ''}`} onClick={onOpen}>
      <span className="ls-dot" aria-hidden="true">{done ? <Check size={17} /> : <Play size={14} fill="currentColor" />}</span>
      <span className="ls-name"><b>{lesson.title}</b><small>{lesson.goal}</small></span>
      <span className="ls-meta">{!plain && <>{lesson.theme}<br /></>}{lesson.minutes} min</span>
      <span className="sr-only">{done ? (pt ? 'concluída' : 'done') : ''}</span>
    </button>
  </li>
);

const THEMES: Record<LangCode, string[]> = {
  'en-CA': ['Gente', 'Família', 'Casa', 'Comida', 'Cidade', 'Viagem', 'Trabalho', 'Estudo', 'Dinheiro', 'Saúde', 'Tecnologia', 'Natureza', 'Cultura', 'Curiosidade', 'Mistério', 'Debate', 'Diálogo', 'Podcast'],
  'pt-BR': [...new Set(LESSONS.filter((l) => l.lang === 'pt-BR' && l.kind === 'listening').map((l) => l.theme))].sort(),
};

export const ListeningView: React.FC<{ me: PlayerProfile; pt: boolean; onOpen: (p: Practice) => void }> = ({ me, pt, onOpen }) => {
  const mine = levelOf(me, 'listening');
  const [level, setLevel] = useState<CefrLevel>(mine);
  const all = lessonsFor(me, 'listening');
  const done = all.filter((l) => isDone(me, l));
  const next = nextLesson(me, 'listening');
  // One unit per theme, in the same order at every level.
  const units = THEMES[me.targetLang].map((t) => [t, all.filter((l) => l.level === level && l.theme === t)] as const).filter(([, l]) => l.length);
  const openUnit = (units.find(([, l]) => l.some((x) => x.id === next.id)) || units.find(([, l]) => l.some((x) => !isDone(me, x))) || units[0])?.[0];
  return (
    <div className="ls">
      <header>
        <h1 className="page-title">Listening</h1>
        <p className="page-subtitle">{pt ? `Seu nível de escuta é ${mine}. ${done.length} de ${all.length} lições concluídas.` : `Your listening level is ${mine}. ${done.length} of ${all.length} lessons done.`}</p>
      </header>

      <section className="ls-next" style={{ '--pic': "url('/scenes/radio.webp')" } as React.CSSProperties}>
        <div>
          <p>{done.length ? (pt ? 'Sua próxima lição' : 'Your next lesson') : pt ? 'Comece por aqui' : 'Start here'}</p>
          <h2>{next.title}</h2>
          <p className="ls-goal">{next.goal}</p>
          <p>{next.level} · {next.theme} · {next.minutes} min</p>
          <button type="button" className="btn btn-gold" onClick={() => onOpen(lessonPractice(next))}><Play size={18} fill="currentColor" /> {pt ? 'Ouvir agora' : 'Listen now'}</button>
        </div>
      </section>

      <button type="button" className="ls-ear" onClick={() => onOpen(earPractice(me, pt))}>
        <Ear size={26} />
        <span><b>{pt ? 'Treino de ouvido' : 'Ear training'}</b><small>{pt ? `Oito áudios curtos em ${mine}, sempre diferentes: entender, responder e escrever o que ouviu.` : `Eight short clips at ${mine}, different every time: understand, reply, and write what you heard.`}</small></span>
        <ArrowRight size={20} />
      </button>

      <section>
        <h2>{pt ? 'Lições por nível e tema' : 'Lessons by level and theme'}</h2>
        <div className="ls-levels" role="group" aria-label={pt ? 'Nível' : 'Level'}>
          {LEVEL_ORDER.map((l) => {
            const inLevel = all.filter((x) => x.level === l);
            const ok = inLevel.filter((x) => isDone(me, x)).length;
            return (
              <button key={l} type="button" aria-pressed={l === level} onClick={() => setLevel(l)}>
                <b>{l}</b><small>{ok}/{inLevel.length}</small><i><u style={{ width: `${(ok / inLevel.length) * 100}%` }} /></i>
                {l === mine && <em>{pt ? 'você' : 'you'}</em>}
              </button>
            );
          })}
        </div>
        {units.map(([theme, lessons]) => {
          const ok = lessons.filter((l) => isDone(me, l)).length;
          return (
            <details key={`${level}${theme}`} className="ls-unit" open={theme === openUnit}>
              <summary><b>{theme}</b><span>{ok ? (pt ? `${ok} de ${lessons.length} feitas` : `${ok} of ${lessons.length} done`) : pt ? `${lessons.length} ${lessons.length === 1 ? 'lição' : 'lições'}` : `${lessons.length} ${lessons.length === 1 ? 'lesson' : 'lessons'}`}</span></summary>
              <ul className="ls-list">
                {lessons.map((l) => <LessonRow key={l.id} lesson={l} done={isDone(me, l)} next={l.id === next.id} plain pt={pt} onOpen={() => onOpen(lessonPractice(l))} />)}
              </ul>
            </details>
          );
        })}
      </section>
    </div>
  );
};
