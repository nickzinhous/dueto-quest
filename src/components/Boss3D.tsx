import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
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

const cache = new Map<string, Promise<THREE.BufferGeometry>>();

/**
 * A sculpture is one image: colour on the left half, and on the right half depth (red),
 * thickness (green, zero where empty) and glow (blue). Each pixel is a column of voxels. Only the faces
 * that can be seen become triangles.
 */
async function loadSculpture(key: string): Promise<THREE.BufferGeometry> {
  const img = new Image();
  img.src = `/voxels/${key}.webp`;
  await img.decode();
  const w = img.width / 2;
  const h = img.height;
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('no 2d context');
  ctx.drawImage(img, 0, 0);
  const px = ctx.getImageData(0, 0, img.width, h).data;

  const front = new Int16Array(w * h).fill(-1);
  const back = new Int16Array(w * h).fill(0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * img.width + x + w) * 4;
      if (!px[i + 1]) continue;
      const f = Math.round(px[i] / 6);
      front[y * w + x] = f;
      back[y * w + x] = f - Math.round(px[i + 1] / 7);
    }
  }

  const pos: number[] = [];
  const nor: number[] = [];
  const soft: number[] = [];
  const col: number[] = [];
  const cell: number[] = [];
  const glow: number[] = [];
  const index: number[] = [];
  const scale = 5.4 / h;
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : front[y * w + x]);
  // A run of same-coloured cells along the depth is one quad, so the side walls stay cheap.
  const quad = (x: number, y: number, z0: number, z1: number, n: [number, number, number], sn: [number, number]) => {
    const ci = (y * img.width + x) * 4;
    const gi = (y * img.width + x + w) * 4;
    const cx = (x - w / 2) * scale;
    const cy = (h - y) * scale;
    const a = scale / 2;
    const zA = z0 * scale;
    const zB = z1 * scale;
    const v =
      n[2] !== 0
        ? [[-a, -a, zB], [a, -a, zB], [a, a, zB], [-a, a, zB]]
        : n[0] !== 0
          ? [[n[0] * a, -a, zA], [n[0] * a, -a, zB], [n[0] * a, a, zB], [n[0] * a, a, zA]]
          : [[-a, n[1] * a, zA], [a, n[1] * a, zA], [a, n[1] * a, zB], [-a, n[1] * a, zB]];
    const base = pos.length / 3;
    for (const p of v) {
      pos.push(cx + p[0], cy + p[1], p[2]);
      nor.push(n[0], n[1], n[2]);
      soft.push(sn[0], sn[1]);
      col.push(px[ci] / 255, px[ci + 1] / 255, px[ci + 2] / 255);
      cell.push(cx, cy, zB);
      glow.push(px[gi + 2] / 255);
    }
    index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const f = front[y * w + x];
      if (f < 0) continue;
      const b = back[y * w + x];
      const near = (v: number) => (v < 0 ? f : v);
      const sn: [number, number] = [near(at(x - 1, y)) - near(at(x + 1, y)), near(at(x, y + 1)) - near(at(x, y - 1))];
      quad(x, y, f, f, [0, 0, 1], sn);
      quad(x, y, b, b, [0, 0, -1], [0, 0]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nf = at(x + dx, y + dy);
        const n: [number, number, number] = [dx, -dy, 0];
        if (nf < 0) quad(x, y, b, f, n, sn);
        else {
          if (nf < f) quad(x, y, nf, f, n, sn);
          const nb = back[(y + dy) * w + x + dx];
          if (nb > b) quad(x, y, b, nb, n, sn);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  const set = (name: string, data: number[], size: number) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(data), size));
  set('position', pos, 3);
  set('normal', nor, 3);
  set('soft', soft, 2);
  set('tint', col, 3);
  set('cell', cell, 3);
  set('glow', glow, 1);
  g.setIndex(index);
  return g;
}

const sculpture = (key: string) => {
  let g = cache.get(key);
  if (!g) {
    g = loadSculpture(key);
    g.catch(() => cache.delete(key));
    cache.set(key, g);
  }
  return g;
};

const VERT = /* glsl */ `
attribute vec2 soft; attribute vec3 tint; attribute vec3 cell; attribute float glow;
uniform float uTime, uHit, uLunge, uDead, uMotion, uRage; uniform vec3 uImpact;
varying vec3 vTint, vN, vCell; varying vec2 vSoft; varying float vGlow, vFlash;
float hash(vec3 p) { return fract(sin(dot(floor(p * 28.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
void main() {
  vec3 p = position; float r = hash(cell); float up = cell.y / 5.4;
  float speed = mix(1.5, 3.2, uRage);
  // Breathing, then a slow sway that grows with height, so the feet stay planted.
  float breath = sin(uTime * speed) * uMotion;
  p.xz *= 1.0 + breath * 0.014 * smoothstep(0.1, 0.7, up); p.y *= 1.0 + breath * 0.008;
  float tw = sin(uTime * speed * 0.55 + up * 1.4) * 0.09 * up * uMotion;
  p.xz = mat2(cos(tw), sin(tw), -sin(tw), cos(tw)) * p.xz;
  p.x += sin(uTime * speed * 0.7 + up * 2.2) * 0.07 * up * up * uMotion;
  // Fire, eyes and magic flicker.
  p.y += glow * 0.035 * sin(uTime * 6.0 + cell.x * 5.0 + cell.y * 3.0) * uMotion;
  p.z += glow * 0.02 * sin(uTime * 5.0 + r * 6.28) * uMotion;
  // Lunge: the top leans over the player.
  p.z += uLunge * (0.5 + 2.1 * up * up); p.y -= uLunge * 0.55 * up * up;
  // Hit: a dent with a shock ring around it, and the whole body gives way.
  float d = distance(cell.xy, uImpact.xy); float ring = exp(-pow((d - (1.0 - uHit) * 3.4) * 2.2, 2.0)) * uHit;
  p.z += ring * (0.45 + r * 0.5); p.xy += normalize(cell.xy - uImpact.xy + 0.001) * ring * 0.16; p.z -= uHit * 0.5 * up;
  vFlash = ring * 0.9 + uHit * uHit * 0.35;
  // Defeat: it comes apart from the top down.
  float t = clamp(uDead * 2.4 - (1.0 - up) * 0.9 - r * 0.35, 0.0, 1.4);
  p.x += (r - 0.5) * 3.4 * t; p.z += (fract(r * 7.7) - 0.35) * 3.6 * t; p.y += 1.3 * t - 5.6 * t * t; p.y = max(p.y, 0.02 * r);
  p = mix(p, vec3(cell.x + (r - 0.5) * 3.4 * t, p.y, p.z), step(1.399, t));
  vTint = tint; vGlow = glow; vSoft = soft; vCell = cell; vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uAccent; uniform float uHurt, uTime, uRage; varying vec3 vTint, vN, vCell; varying vec2 vSoft; varying float vGlow, vFlash;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() {
  // The painting already holds its own shading, so the light only adds what turning it would change.
  vec3 n = normalize(vec3(vN.xy + vSoft * 0.13 * step(0.5, abs(vN.z)), vN.z));
  float key = max(dot(n, normalize(vec3(0.45, 0.55, 0.75))), 0.0);
  float rim = pow(max(dot(n, normalize(vec3(-0.85, 0.35, -0.1))), 0.0), 1.6);
  vec3 c = pow(vTint, vec3(2.2));
  vec3 lit = c * (0.72 + 1.15 * key) + (uAccent * 0.28 * c + uAccent * 0.02) * rim * 3.0;
  float crack = 1.0 - smoothstep(0.0, 0.05 + uHurt * 0.05, abs(noise(vCell * 2.3) - 0.5)); crack *= step(1.0 - uHurt * 0.85, noise(vCell * 0.9 + 7.0) + 0.12) * step(0.01, uHurt);
  lit = mix(lit, vec3(1.0, 0.16, 0.05) * (0.75 + 0.25 * sin(uTime * 4.0)), crack * 0.85);
  lit = mix(lit, c * (1.75 + 0.3 * sin(uTime * 6.0 + vCell.y * 4.0)), vGlow);
  lit = mix(lit, vec3(1.0, 0.95, 0.85), clamp(vFlash, 0.0, 0.8));
  gl_FragColor = vec4(pow(min(lit, vec3(1.0)), vec3(1.0 / 2.2)), 1.0);
}`;

/** The boss as a living voxel sculpture. Drag to turn it, tap to hear it. */
export const Boss3D: React.FC<Boss3DProps> = ({ boss, hpPct, hitSeq = 0, missSeq = 0, isCrit, onReady, onFail, onPoke, label }) => {
  const host = useRef<HTMLButtonElement | null>(null);
  const live = useRef({ hp: hpPct, hit: 0, lunge: 0, dead: hpPct <= 0 ? 1 : 0, yaw: -0.3, aim: -0.3, tilt: 0, tiltAim: 0, touched: 0, wake: () => {} });
  const cb = useRef({ onReady, onFail });
  cb.current = { onReady, onFail };
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  useEffect(() => { live.current.hp = hpPct; live.current.wake(); }, [hpPct]);
  useEffect(() => { if (hitSeq) { live.current.hit = isCrit ? 1.25 : 1; live.current.wake(); } }, [hitSeq, isCrit]);
  useEffect(() => { if (missSeq) { live.current.lunge = 1; live.current.wake(); } }, [missSeq]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stopped = false;
    let raf = 0;
    let visible = true;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      cb.current.onFail?.();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 60);
    const turn = new THREE.Group();
    scene.add(turn);
    const u = {
      uTime: { value: 0 }, uHit: { value: 0 }, uLunge: { value: 0 }, uDead: { value: live.current.dead }, uMotion: { value: calm ? 0 : 1 }, uRage: { value: 0 }, uHurt: { value: 0 },
      uImpact: { value: new THREE.Vector3(0.2, 3, 0) }, uAccent: { value: new THREE.Color(boss.accent) },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: THREE.DoubleSide });
    const shade = new THREE.Mesh(new THREE.CircleGeometry(2.7, 40), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 v; void main(){ gl_FragColor = vec4(0.0, 0.0, 0.02, 0.5 * pow(max(0.0, 1.0 - length(v)), 1.5)); }',
    }));
    shade.rotation.x = -Math.PI / 2;
    shade.scale.y = 0.55;
    shade.position.y = -0.02;
    turn.add(shade);

    const size = () => {
      const w = el.clientWidth || 300;
      const h = el.clientHeight || 300;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // The figure is about 5.6 wide and 5.4 tall: step back until both fit.
      const fit = Math.max(6.1, 6.1 / camera.aspect);
      camera.position.set(0, 3.3, fit / 2 / Math.tan((camera.fov * Math.PI) / 360) + 0.6);
      camera.lookAt(0, 2.62, 0);
      camera.updateProjectionMatrix();
      live.current.wake();
    };
    let last = performance.now();
    const step = (dt: number) => {
      const s = live.current;
      u.uTime.value += dt;
      s.hit = Math.max(0, s.hit - dt * 2);
      s.lunge = Math.max(0, s.lunge - dt * 1.5);
      s.dead = s.hp <= 0 ? Math.min(1, s.dead + dt * 0.55) : 0;
      const p = 1 - s.lunge;
      u.uHit.value = calm ? 0 : s.hit;
      u.uLunge.value = calm || s.lunge <= 0 ? 0 : p < 0.25 ? -p * 1.1 : Math.sin(((p - 0.25) / 0.75) * Math.PI) * 1.15;
      u.uDead.value = s.dead;
      u.uRage.value += ((s.hp <= 25 ? 1 : 0) - u.uRage.value) * Math.min(1, dt * 3);
      u.uHurt.value += (Math.min(1, Math.max(0, (78 - s.hp) / 78)) - u.uHurt.value) * Math.min(1, dt * 4);
      s.touched = Math.max(0, s.touched - dt);
      const idle = calm || s.touched > 0 ? 0 : Math.sin(u.uTime.value * 0.42) * 0.34;
      if (!drag.current && s.touched <= 0) { s.aim += (-0.12 - s.aim) * Math.min(1, dt * 0.8); s.tiltAim += (0 - s.tiltAim) * Math.min(1, dt); }
      s.yaw += (s.aim + idle - s.yaw) * Math.min(1, dt * 5);
      s.tilt += (s.tiltAim - s.tilt) * Math.min(1, dt * 7);
      turn.rotation.set(s.tilt, s.yaw, 0);
      turn.position.x = !calm && s.hit > 0 ? Math.sin(u.uTime.value * 60) * s.hit * 0.07 : 0;
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      renderer.render(scene, camera);
      const s = live.current;
      const settled = calm && !drag.current && Math.abs(s.yaw - s.aim) < 0.002 && s.touched <= 0 && (s.hp > 0 || s.dead >= 1);
      if (visible && !document.hidden && !settled) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf && !stopped && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    live.current.wake = wake;

    let mesh: THREE.Mesh | null = null;
    sculpture(boss.artVariant).then((g) => {
      if (stopped) return;
      mesh = new THREE.Mesh(g, mat);
      mesh.frustumCulled = false;
      turn.add(mesh);
      size();
      step(0.016);
      renderer.render(scene, camera);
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
      shade.geometry.dispose();
      (shade.material as THREE.Material).dispose();
      mat.dispose();
      mesh?.geometry.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [boss.artVariant, boss.accent]);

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
      onPointerUp={() => { const d = drag.current; drag.current = null; setGrabbing(false); if (d && !d.moved) onPoke?.(); }}
      onPointerCancel={() => { drag.current = null; setGrabbing(false); }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPoke?.(); } }}
    />
  );
};
