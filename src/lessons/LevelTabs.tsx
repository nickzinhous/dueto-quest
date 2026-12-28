import React from 'react';
import { CefrLevel } from '../types';
import { LEVEL_ORDER } from '../utils/rating';
import './lessons.css';

/** The five levels as tabs, each with how much of it is done. */
export const LevelTabs: React.FC<{ level: CefrLevel; mine: CefrLevel; pt: boolean; items: { level: CefrLevel; done: boolean }[]; onPick: (l: CefrLevel) => void }> = ({ level, mine, pt, items, onPick }) => (
  <div className="ls-levels" role="group" aria-label={pt ? 'Nível' : 'Level'}>
    {LEVEL_ORDER.map((l) => {
      const inLevel = items.filter((x) => x.level === l);
      const ok = inLevel.filter((x) => x.done).length;
      return (
        <button key={l} type="button" aria-pressed={l === level} onClick={() => onPick(l)}>
          <b>{l}</b><small>{ok}/{inLevel.length}</small><i><u style={{ width: `${(ok / Math.max(1, inLevel.length)) * 100}%` }} /></i>
          {l === mine && <em>{pt ? 'você' : 'you'}</em>}
        </button>
      );
    })}
  </div>
);
