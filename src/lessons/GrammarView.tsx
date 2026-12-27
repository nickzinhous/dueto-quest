import React, { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { CefrLevel, LangCode, PlayerProfile } from '../types';
import { GRAMMAR, GrammarLesson } from '../data/grammar';
import { byLevel, levelOf } from '../utils/nextUp';
import { LEVEL_ORDER } from '../utils/rating';
import { SpeakButton } from './SpeakButton';
import { Practice } from './lessons';
import './lessons.css';

export const grammarFor = (lang: LangCode) => GRAMMAR.filter((g) => g.lang === lang);
const isDone = (me: PlayerProfile, g: GrammarLesson) => me.lessonsDone?.includes(g.id) ?? false;
export const grammarPractice = (g: GrammarLesson): Practice => ({ kind: 'grammar', title: g.title, grammar: g, questions: g.questions });

/** The first one not done yet, as close as possible to the player's grammar level. */
export function nextGrammar(me: PlayerProfile, after?: string): GrammarLesson {
  const all = byLevel(grammarFor(me.targetLang).filter((g) => g.id !== after), levelOf(me, 'grammar'));
  return all.find((g) => !isDone(me, g)) || all[0];
}

export const GrammarView: React.FC<{ me: PlayerProfile; pt: boolean; onOpen: (p: Practice) => void }> = ({ me, pt, onOpen }) => {
  const T = (a: string, b: string) => (pt ? a : b);
  const mine = levelOf(me, 'grammar');
  const [level, setLevel] = useState<CefrLevel>(mine);
  const all = grammarFor(me.targetLang);
  const next = nextGrammar(me);
  return (
    <div className="ls">
      <header>
        <h1 className="page-title">{T('Gramática', 'Grammar')}</h1>
        <p className="page-subtitle">{T(`Uma ideia por aula, com exemplos e seis exercícios. ${all.filter((g) => isDone(me, g)).length} de ${all.length} feitas.`, `One idea per lesson, with examples and six exercises. ${all.filter((g) => isDone(me, g)).length} of ${all.length} done.`)}</p>
      </header>
      <section className="gr-next">
        <div>
          <p>{T('Sua próxima aula', 'Your next lesson')} · {next.level}</p>
          <h2>{next.title}</h2>
          <p>{next.goal}</p>
          <button type="button" className="btn btn-gold" onClick={() => onOpen(grammarPractice(next))}>{T('Começar', 'Start')} <ArrowRight size={18} /></button>
        </div>
        <blockquote lang={me.targetLang}>{next.examples[0].text}<small lang={pt ? 'pt-BR' : 'en'}>{next.examples[0].translation}</small></blockquote>
      </section>
      <section>
        <h2>{T('Aulas por nível', 'Lessons by level')}</h2>
        <div className="ls-levels" role="group" aria-label={T('Nível', 'Level')}>
          {LEVEL_ORDER.map((l) => {
            const inLevel = all.filter((g) => g.level === l);
            const ok = inLevel.filter((g) => isDone(me, g)).length;
            return (
              <button key={l} type="button" aria-pressed={l === level} onClick={() => setLevel(l)}>
                <b>{l}</b><small>{ok}/{inLevel.length}</small><i><u style={{ width: `${(ok / Math.max(1, inLevel.length)) * 100}%` }} /></i>
                {l === mine && <em>{T('você', 'you')}</em>}
              </button>
            );
          })}
        </div>
        <ul className="ls-list">
          {all.filter((g) => g.level === level).map((g) => (
            <li key={g.id}>
              <button type="button" className={`ls-row ${isDone(me, g) ? 'done' : ''} ${g.id === next.id ? 'next' : ''}`} onClick={() => onOpen(grammarPractice(g))}>
                <span className="ls-dot" aria-hidden="true">{isDone(me, g) ? <Check size={17} /> : <ArrowRight size={16} />}</span>
                <span className="ls-name"><b>{g.title}</b><small>{g.goal}</small></span>
                {isDone(me, g) && <span className="sr-only">{T('concluída', 'done')}</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

/** The explanation shown before the exercises. */
export const GrammarPage: React.FC<{ g: GrammarLesson; pt: boolean; onStart?: () => void }> = ({ g, pt, onStart }) => {
  const T = (a: string, b: string) => (pt ? a : b);
  return (
    <>
      {g.paragraphs.map((p) => <p key={p} className="gr-p">{p}</p>)}
      <ul className="gr-ex">
        {g.examples.map((e) => <li key={e.text}><SpeakButton text={e.text} lang={g.lang} pt={pt} /><p lang={g.lang}>{e.text}<small>{e.translation}</small></p></li>)}
      </ul>
      <div className="gr-miss">
        <h2>{T('Erro comum', 'Common mistake')}</h2>
        <p className="no"><X size={18} aria-label={T('Errado', 'Wrong')} /> <s lang={g.lang}>{g.mistake.wrong}</s></p>
        <p className="ok"><Check size={18} aria-label={T('Certo', 'Right')} /> <b lang={g.lang}>{g.mistake.right}</b></p>
        <p>{g.mistake.why}</p>
      </div>
      {onStart && <button type="button" className="btn btn-gold pr-main" onClick={onStart}>{T('Praticar', 'Practise')} <ArrowRight size={19} /></button>}
    </>
  );
};
