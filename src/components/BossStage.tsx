import React, { lazy, Suspense, useEffect, useState } from 'react';
import { BossDefinition } from '../data/bosses';
import './boss.css';

// three.js is heavy, so it only loads when a boss is on screen. The painting stands in until then.
const Boss3D = lazy(() => import('./Boss3D').then((m) => ({ default: m.Boss3D })));

interface BossStageProps {
  boss: BossDefinition;
  hpPct: number;
  pt: boolean;
  /** What the boss just said. Shown as a caption. */
  line?: string;
  hitSeq?: number;
  missSeq?: number;
  damageText?: string | null;
  isCrit?: boolean;
  onPoke?: () => void;
  children?: React.ReactNode;
}

const EMBERS = Array.from({ length: 9 }, (_, i) => ({ left: (i * 37 + 11) % 100, delay: -((i * 1.7) % 9), time: 6 + ((i * 13) % 6), size: 3 + (i % 3) }));

const phase = (hp: number, pt: boolean) =>
  hp <= 0 ? (pt ? 'Derrotado' : 'Defeated') : hp <= 25 ? (pt ? 'Furioso' : 'Enraged') : hp <= 50 ? (pt ? 'Muito ferido' : 'Badly hurt') : hp <= 75 ? (pt ? 'Ferido' : 'Wounded') : pt ? 'Intacto' : 'Unharmed';

/** The boss in 3D: it breathes, breaks when hit, lunges when the player misses and falls apart when beaten. */
export const BossStage: React.FC<BossStageProps> = ({ boss, hpPct, pt, line, hitSeq = 0, missSeq = 0, damageText, isCrit, onPoke, children }) => {
  const [move, setMove] = useState<'' | 'hit' | 'lunge'>('');

  useEffect(() => {
    if (!hitSeq) return;
    setMove('hit');
    const t = window.setTimeout(() => setMove(''), 480);
    return () => window.clearTimeout(t);
  }, [hitSeq]);
  useEffect(() => {
    if (!missSeq) return;
    setMove('lunge');
    const t = window.setTimeout(() => setMove(''), 620);
    return () => window.clearTimeout(t);
  }, [missSeq]);

  const name = (pt ? boss.namePt : boss.nameEn).split(/ \(|, /)[0];
  // '' while the sculpture loads; 'no' when this device has no WebGL and the painting stays.
  const [solid, setSolid] = useState<'' | 'yes' | 'no'>('');
  useEffect(() => setSolid((v) => (v === 'no' ? v : '')), [boss.key]);
  const src = `/bosses/${boss.artVariant}.webp`;
  return (
    <div className={`bs ${move} ${hpPct <= 0 ? 'dead' : hpPct <= 25 ? 'fury' : hpPct <= 50 ? 'hurt' : ''}`} style={{ '--accent': boss.accent } as React.CSSProperties}>
      <div className="bs-embers" aria-hidden="true">
        {EMBERS.map((e, i) => <i key={i} style={{ left: `${e.left}%`, width: e.size, height: e.size, animationDelay: `${e.delay}s`, animationDuration: `${e.time}s` }} />)}
      </div>
      <div className={`bs-boss ${solid === 'yes' ? 'solid' : ''}`}>
        <img key={boss.key} src={src} alt={solid === 'yes' ? '' : name} />
        {solid !== 'no' && (
          <Suspense fallback={null}>
            <Boss3D key={boss.key} boss={boss} hpPct={hpPct} hitSeq={hitSeq} missSeq={missSeq} isCrit={isCrit} onReady={() => setSolid('yes')} onFail={() => setSolid('no')} onPoke={onPoke} label={pt ? `${name} em 3D. Arraste para girar${onPoke ? ', toque para ouvir' : ''}` : `${name} in 3D. Drag to turn${onPoke ? ', tap to hear' : ''}`} />
          </Suspense>
        )}
      </div>
      {hpPct <= 75 && <span className="bs-phase">{phase(hpPct, pt)}</span>}
      {move === 'hit' && <i key={`s${hitSeq}`} className="bs-slash" aria-hidden="true" />}
      {move === 'hit' && damageText && <b key={`d${hitSeq}`} className={`bs-dmg ${isCrit ? 'crit' : ''}`}>{damageText}</b>}
      {children}
      <div className="bs-says" aria-live="polite">{line && <p key={line}><b>{name}</b>{line}</p>}</div>
    </div>
  );
};
