import React, { useState } from 'react';
import { Headphones, Play } from 'lucide-react';
import { PlayerId, RoomState } from '../types';
import { assignRankedMatchmaking, getDefaultRating, getRankInfo, getSkillLabel, getSkillRatings, getWeakestSkill } from '../utils/rating';
import { UiLang } from '../utils/i18n';
import { CREATURES, CREATURE_IDS, CreatureId, SECRETS } from './content';
import { RunMode } from './engine';

export const TrainingHome: React.FC<{ room: RoomState; activePlayer: PlayerId; uiLang: UiLang; onStart: (mode: RunMode) => void }> = ({ room, activePlayer, uiLang, onStart }) => {
  const pt = uiLang === 'pt';
  const me = room.players[activePlayer];
  const own = new Set(me.secrets || []);
  const [open, setOpen] = useState<CreatureId | null>(null);
  const rank = getRankInfo(getDefaultRating(me));
  const m = assignRankedMatchmaking(me, 'overall');
  const levels = m.primaryLevel === m.stretchLevel || !m.stretchRatio ? m.primaryLevel : `${m.primaryLevel}${pt ? ' e um pouco de ' : ' with a little '}${m.stretchLevel}`;
  const weak = getSkillLabel(getWeakestSkill(getSkillRatings(me)), pt).toLowerCase();
  return (
    <div className="th">
      <section className="th-hero">
        <h1>{pt ? 'Os monstros estão de folga' : 'The monsters are off duty'}</h1>
        <p>
          {pt
            ? `E falam demais. Escute a fofoca, pegue o mentiroso e saia com um segredo. Você é ${rank.divisionLabelPt}, então hoje vem ${levels}, com reforço em ${weak}.`
            : `And they talk too much. Hear the gossip, catch the liar, leave with a secret. You’re ${rank.divisionLabelEn}, so today brings ${levels}, with extra ${weak}.`}
        </p>
        <div className="th-row">
          <button type="button" className="th-go" onClick={() => onStart('mix')}><Play size={21} fill="currentColor" /> {pt ? 'Treinar agora' : 'Train now'}</button>
          <button type="button" className="th-alt" onClick={() => onStart('listening')}><Headphones size={20} /> {pt ? 'Só listening' : 'Listening only'}</button>
        </div>
      </section>
      <h2>{pt ? `Segredos descobertos: ${own.size} de 24` : `Secrets uncovered: ${own.size} of 24`}</h2>
      <div className="th-faces">
        {CREATURE_IDS.map((id) => {
          const n = [0, 1, 2].filter((i) => own.has(`${id}:${i}`)).length;
          return (
            <button key={id} type="button" className={n ? '' : 'none'} aria-pressed={open === id} onClick={() => setOpen(open === id ? null : id)}>
              <img src={`/faces/${id}.jpg`} alt="" /><span>{CREATURES[id].name}<small>{n}/3</small></span>
            </button>
          );
        })}
      </div>
      {open && (
        <ul className="th-secrets" lang={me.targetLang}>
          {SECRETS[me.targetLang][open].map((s, i) => (own.has(`${open}:${i}`) ? <li key={i}>{s}</li> : <li key={i} className="closed" lang={pt ? 'pt-BR' : 'en'}>{pt ? 'Ainda guardado. Cada treino revela um.' : 'Still hidden. Every run reveals one.'}</li>))}
        </ul>
      )}
    </div>
  );
};
