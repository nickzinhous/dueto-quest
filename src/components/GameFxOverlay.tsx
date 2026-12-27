import React, { useEffect, useState } from 'react';
import { FxEvent, subscribeGameFx } from '../utils/gameFx';

const CONFETTI_COLORS = ['#ff5e48', '#14d48f', '#ffb800', '#8b5cf6', '#38bdf8', '#f472b6'];

export const GameFxOverlay: React.FC = () => {
  const [popups, setPopups] = useState<FxEvent[]>([]);
  const [confettiBurst, setConfettiBurst] = useState<number>(0);

  useEffect(() => {
    return subscribeGameFx((evt) => {
      setPopups((prev) => [...prev, evt]);
      if (evt.confetti) {
        setConfettiBurst(evt.id);
      }
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== evt.id));
      }, 1600);
      if (evt.confetti) {
        window.setTimeout(() => {
          setConfettiBurst((cur) => (cur === evt.id ? 0 : cur));
        }, 2300);
      }
    });
  }, []);

  const pieces = confettiBurst
    ? Array.from({ length: 34 }, (_, i) => ({
        id: `${confettiBurst}_${i}`,
        left: `${(i * 2.95 + (i % 3) * 1.4) % 98}%`,
        delay: `${(i % 9) * 0.07}s`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 8 + (i % 5) * 2,
      }))
    : [];

  return (
    <div className="fx-layer" aria-hidden="true">
      {popups.map((p) => (
        <div key={p.id} className="xp-pop">
          {p.label}
        </div>
      ))}

      {pieces.map((c) => (
        <span
          key={c.id}
          className="confetti-piece"
          style={{
            left: c.left,
            animationDelay: c.delay,
            background: c.color,
            width: c.size,
            height: c.size * 1.3,
          }}
        />
      ))}
    </div>
  );
};
