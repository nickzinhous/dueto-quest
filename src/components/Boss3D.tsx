import React, { useEffect, useRef, useState } from 'react';
import { BossStage3D } from '../boss3d/stage';
import { BossDefinition } from '../data/bosses';

interface Boss3DProps {
  boss: BossDefinition;
  hpPct: number;
  hitSeq?: number;
  missSeq?: number;
  isCrit?: boolean;
  onReady?: () => void;
  onFail?: () => void;
  onPoke?: () => void;
  label: string;
}

/** The boss as a voxel character that lives on its piece of land. Drag to turn it, tap to make it show off. */
export const Boss3D: React.FC<Boss3DProps> = ({ boss, hpPct, hitSeq = 0, missSeq = 0, isCrit, onReady, onFail, onPoke, label }) => {
  const host = useRef<HTMLButtonElement | null>(null);
  const live = useRef({ hp: hpPct, hit: 0, atk: 0, act: 0, nextAct: 5, dead: hpPct <= 0 ? 1 : 0, yaw: -0.3, aim: -0.3, tilt: 0, tiltAim: 0, touched: 0, wake: () => {} });
  const cb = useRef({ onReady, onFail });
  cb.current = { onReady, onFail };
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  useEffect(() => { live.current.hp = hpPct; live.current.wake(); }, [hpPct]);
  useEffect(() => { if (hitSeq) { live.current.hit = isCrit ? 1.25 : 1; live.current.wake(); } }, [hitSeq, isCrit]);
  useEffect(() => { if (missSeq) { live.current.atk = 0.001; live.current.wake(); } }, [missSeq]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stopped = false;
    let raf = 0;
    let visible = true;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stage: BossStage3D;
    try {
      stage = new BossStage3D(boss.artVariant, calm);
    } catch {
      cb.current.onFail?.();
      return;
    }
    el.appendChild(stage.renderer.domElement);
    const size = () => { stage.resize(el.clientWidth || 300, el.clientHeight || 300); live.current.wake(); };
    let last = performance.now();
    const step = (dt: number) => {
      const s = live.current;
      s.hit = Math.max(0, s.hit - dt * 1.9);
      if (s.atk) s.atk = s.atk + dt / 1.25 >= 1 ? 0 : s.atk + dt / 1.25;
      // Left alone, it puts on its little show every now and then.
      if (s.act) s.act = s.act + dt / 2.6 >= 1 ? 0 : s.act + dt / 2.6;
      else if (!s.atk && s.hp > 0 && (s.nextAct -= dt) <= 0) { s.act = 0.001; s.nextAct = 9 + Math.random() * 8; }
      s.dead = s.hp <= 0 ? Math.min(1, s.dead + dt * 0.42) : 0;
      stage.time += dt;
      stage.hit = s.hit;
      stage.atk = s.hp > 0 ? s.atk : 0;
      stage.act = s.atk || s.hp <= 0 ? 0 : s.act;
      stage.dead = s.dead;
      stage.rage += ((s.hp <= 25 ? 1 : 0) - stage.rage) * Math.min(1, dt * 3);
      stage.hurt += (Math.min(1, Math.max(0, (70 - s.hp) / 70)) - stage.hurt) * Math.min(1, dt * 4);
      s.touched = Math.max(0, s.touched - dt);
      const idle = calm || s.touched > 0 ? 0 : Math.sin(stage.time * 0.3) * 0.2;
      if (!drag.current && s.touched <= 0) { s.aim += (-0.14 - s.aim) * Math.min(1, dt * 0.8); s.tiltAim += (0 - s.tiltAim) * Math.min(1, dt); }
      s.yaw += (s.aim + idle - s.yaw) * Math.min(1, dt * 5);
      s.tilt += (s.tiltAim - s.tilt) * Math.min(1, dt * 7);
      stage.draw({ yaw: s.yaw, tilt: s.tilt }, dt);
    };
    let ready = false;
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      const s = live.current;
      const settled = calm && !drag.current && Math.abs(s.yaw - s.aim) < 0.002 && s.touched <= 0 && (s.hp > 0 || s.dead >= 1);
      if (visible && !document.hidden && !settled) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (ready && !raf && !stopped && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    live.current.wake = wake;

    stage.load().then(() => {
      if (stopped) return;
      ready = true;
      size();
      step(0.016);
      cb.current.onReady?.();
      wake();
    }).catch(() => { if (!stopped) cb.current.onFail?.(); });

    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
    io.observe(el);
    document.addEventListener('visibilitychange', wake);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', wake);
      live.current.wake = () => {};
      stage.dispose();
    };
  }, [boss.artVariant]);

  const poke = () => {
    const s = live.current;
    if (!s.act && !s.atk && s.hp > 0) { s.act = 0.001; s.nextAct = 9; }
    s.wake();
    onPoke?.();
  };

  return (
    <button
      ref={host}
      type="button"
      className={`bs-3d ${grabbing ? 'grab' : ''}`}
      aria-label={label}
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, moved: false }; }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        if (!d.moved) {
          if (Math.hypot(dx, dy) < 6) return;
          d.moved = true;
          setGrabbing(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        const s = live.current;
        s.aim = Math.max(-1.25, Math.min(1.25, s.aim + dx * 0.009));
        s.tiltAim = Math.max(-0.2, Math.min(0.4, s.tiltAim + dy * 0.004));
        s.touched = 3;
        d.x = e.clientX;
        d.y = e.clientY;
        s.wake();
      }}
      onPointerUp={() => { const d = drag.current; drag.current = null; setGrabbing(false); if (d && !d.moved) poke(); }}
      onPointerCancel={() => { drag.current = null; setGrabbing(false); }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } }}
    />
  );
};
