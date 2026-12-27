import React from 'react';
import { BookOpen, Check, Compass, Headphones, Layers, Mic, PencilRuler, PenLine, RotateCcw, Zap } from 'lucide-react';
import { PlayerProfile } from '../types';
import { RANK_TIERS } from '../utils/rating';
import { Mission, MissionId, pathToGoal, weekGoals } from './missions';
import './lessons.css';

const ICON: Record<MissionId, React.ReactNode> = {
  training: <Zap size={21} />, grammar: <PencilRuler size={21} />, review: <RotateCcw size={21} />, ranked: <Compass size={21} />, listening: <Headphones size={21} />, cards: <Layers size={21} />, reading: <BookOpen size={21} />, speaking: <Mic size={21} />, writing: <PenLine size={21} />,
};

export const MissionList: React.FC<{ missions: Mission[]; pt: boolean; onStart: (id: MissionId) => void }> = ({ missions, pt, onStart }) => {
  const next = missions.find((m) => !m.done)?.id;
  return (
    <ul className="ms-list">
      {missions.map((m) => (
        <li key={m.id}>
          <button type="button" className={`${m.done ? 'done' : ''} ${m.id === next ? 'next' : ''}`} onClick={() => onStart(m.id)}>
            <span className="ms-icon" aria-hidden="true">{m.done ? <Check size={21} /> : ICON[m.id]}</span>
            <span className="ms-text"><b>{m.title}</b><small>{m.why}</small></span>
            <span className="ms-side">{m.done ? (pt ? 'Feita' : 'Done') : m.have ? `${m.have}/${m.need}` : `${m.minutes} min`}</span>
          </button>
        </li>
      ))}
    </ul>
  );
};

/** Where the player is between A1 and C1, and the pace that remains. */
export const PathCard: React.FC<{ me: PlayerProfile; pt: boolean; children?: React.ReactNode }> = ({ me, pt, children }) => {
  const p = pathToGoal(me);
  const pct = (r: number) => Math.max(0, Math.min(100, ((r - 400) / 1600) * 100));
  const left = p.goal.rating - p.rating;
  return (
    <section className="ms-path">
      <h2>{pt ? `Rumo ao ${p.goal.level}` : `On the way to ${p.goal.level}`}</h2>
      <p>
        {left <= 0
          ? pt ? 'Você chegou à meta. Agora é manter.' : 'You reached the goal. Now keep it.'
          : pt ? `Faltam ${left} pontos e ${p.daysLeft} dias. Dá ${p.perWeek} pontos por semana na ranqueada.` : `${left} points and ${p.daysLeft} days to go. That is ${p.perWeek} ranked points a week.`}
        {left > 0 && Math.abs(p.ahead) >= 10 && <b className={p.ahead > 0 ? 'up' : 'down'}> {p.ahead > 0 ? (pt ? `Você está ${p.ahead} à frente do plano.` : `You are ${p.ahead} ahead of the plan.`) : pt ? `Você está ${-p.ahead} atrás do plano.` : `You are ${-p.ahead} behind the plan.`}</b>}
      </p>
      <div className="ms-track">
        <i style={{ width: `${pct(p.rating)}%` }} />
        <span className="ms-you" style={{ left: `${pct(p.rating)}%` }}>{p.rating}</span>
        {RANK_TIERS.map((t) => <span key={t.level} className={`ms-stop ${p.rating >= t.minRating ? 'on' : ''}`} style={{ left: `${pct(t.minRating)}%` }}>{t.level}</span>)}
      </div>
      {children}
    </section>
  );
};

const MONTHS = { pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };

/** This week and the way to December 2027, at the top of the Plan page. */
export const MissionsView: React.FC<{ me: PlayerProfile; pt: boolean; onOpenLevelTest: () => void }> = ({ me, pt, onOpenLevelTest }) => {
  const { months, goal } = pathToGoal(me);
  return (
    <div className="ls ms-plan">
      <header className="page-header"><div><h1 className="page-title">{pt ? 'Plano' : 'Plan'}</h1><p className="page-subtitle">{pt ? 'Sua semana, o caminho até dezembro de 2027 e os dias de estudo.' : 'Your week, the way to December 2027, and your study days.'}</p></div></header>
      <section>
        <h2>{pt ? 'Esta semana' : 'This week'}</h2>
        <ul className="ms-week">
          {weekGoals(me, pt).map((g) => (
            <li key={g.label} className={g.have >= g.need ? 'done' : ''}><span>{g.label}</span><b>{Math.min(g.have, g.need)}/{g.need}</b><i><u style={{ width: `${Math.min(100, (g.have / g.need) * 100)}%` }} /></i></li>
          ))}
        </ul>
      </section>
      <PathCard me={me} pt={pt}>
        <h3>{pt ? 'Seu plano para 2027' : 'Your plan for 2027'}</h3>
        <ol className="ms-months">
          {months.map((m) => <li key={m.month} className={m.reached ? 'done' : ''}><span>{MONTHS[pt ? 'pt' : 'en'][m.month]}</span><b>{m.target}</b><small>{m.level}</small></li>)}
        </ol>
        <p className="ms-note">{pt
          ? `Cada mês mostra a pontuação para chegar ao ${goal.level} em dezembro. É uma medida do site, não um certificado. Refaça o teste de nível todo mês para conferir.`
          : `Each month shows the rating that leads to ${goal.level} in December. It is this site’s measure, not a certificate. Retake the level test every month to check.`}</p>
        <button type="button" className="btn" onClick={onOpenLevelTest}>{pt ? 'Fazer o teste de nível' : 'Take the level test'}</button>
      </PathCard>
    </div>
  );
};
