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

interface Scene { mesh: THREE.InstancedBufferGeometry; halo: THREE.BufferGeometry; glow: [number, number, number] }
const cache = new Map<string, Promise<Scene>>();
/** One voxel, in scene units: the tallest boss is about 5.4 units. */
const V = 5.4 / 132;

/**
 * A scene is a list of voxel faces that were already lit by tools/art/bake.c (sun, sky, bounced light and the glow of
 * fire and eyes), so the device only has to draw them. See tools/art/scene.py for the file format.
 */
async function loadScene(key: string): Promise<Scene> {
  const res = await fetch(`/voxels/${key}.vox`);
  if (!res.ok || !res.body) throw new Error('no voxel scene');
  const raw = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const view = new DataView(raw);
  const [cx, cz, ground] = [6, 8, 10].map((o) => view.getUint16(o, true));
  const glow = [12, 16, 20].map((o) => view.getFloat32(o, true)) as [number, number, number];
  const n = view.getUint32(24, true);
  const plane = (k: number) => new Uint8Array(raw, 28 + k * n, n);
  const pack = (...ks: number[]) => {
    const out = new Uint8Array(n * 4);
    ks.forEach((k, j) => { const src = plane(k); for (let i = 0; i < n; i++) out[i * 4 + j] = src[i]; });
    return out;
  };
  const mesh = new THREE.InstancedBufferGeometry();
  mesh.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3));
  mesh.setIndex([0, 1, 2, 0, 2, 3]);
  mesh.setAttribute('aCell', new THREE.InstancedBufferAttribute(pack(0, 1, 2, 3), 4));
  mesh.setAttribute('aLit', new THREE.InstancedBufferAttribute(pack(4, 5, 6, 7), 4, true));
  mesh.setAttribute('aExt', new THREE.InstancedBufferAttribute(pack(8, 9, 10, 10), 4));
  mesh.instanceCount = n;

  // A soft halo around what shines.
  const [x, y, z, side, , , , g, , mat] = Array.from({ length: 10 }, (_, k) => plane(k));
  const lit: number[] = [];
  for (let i = 0; i < n; i++) if (g[i] > 150 && side[i] === 4) lit.push(i);
  const step = Math.max(1, Math.floor(lit.length / 220));
  const pos: number[] = [];
  const kind: number[] = [];
  for (let i = 0; i < lit.length; i += step) { const f = lit[i]; pos.push((x[f] - cx) * V, (y[f] - ground) * V, (z[f] - cz + 1) * V); kind.push(mat[f] === 1 ? 1 : 0); }
  const halo = new THREE.BufferGeometry();
  halo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  halo.setAttribute('kind', new THREE.BufferAttribute(new Float32Array(kind), 1));
  mesh.userData.origin = new THREE.Vector3(cx, ground, cz);
  return { mesh, halo, glow };
}

const sceneOf = (key: string) => {
  let g = cache.get(key);
  if (!g) {
    g = loadScene(key);
    g.catch(() => cache.delete(key));
    cache.set(key, g);
  }
  return g;
};

/** How the body moves. The land stays still. Shared by the voxels and by the halo. */
const MOVE = /* glsl */ `
uniform float uTime, uHit, uLunge, uDead, uMotion, uRage; uniform vec3 uImpact;
float hash(vec3 p) { return fract(sin(dot(floor(p * 28.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
vec3 move(vec3 p, vec3 cell, float glow, out float flash) {
  float r = hash(cell); float up = max(0.0, cell.y / 5.4); float speed = mix(1.5, 3.2, uRage);
  // Breathing, then a slow sway that grows with height, so the feet stay planted.
  float breath = sin(uTime * speed) * uMotion; float body = smoothstep(0.02, 0.3, up);
  p.xz *= 1.0 + breath * 0.014 * smoothstep(0.1, 0.7, up); p.y *= 1.0 + breath * 0.008 * body;
  float tw = sin(uTime * speed * 0.55 + up * 1.4) * 0.09 * up * uMotion;
  p.xz = mat2(cos(tw), sin(tw), -sin(tw), cos(tw)) * p.xz;
  p.x += sin(uTime * speed * 0.7 + up * 2.2) * 0.07 * up * up * uMotion;
  p.y += glow * 0.035 * sin(uTime * 6.0 + cell.x * 5.0 + cell.y * 3.0) * uMotion;
  // Lunge: the top leans over the player.
  p.z += uLunge * (0.3 * body + 2.1 * up * up); p.y -= uLunge * 0.55 * up * up;
  // Hit: a dent with a shock ring around it, and the whole body gives way.
  float d = distance(cell.xy, uImpact.xy); float ring = exp(-pow((d - (1.0 - uHit) * 3.4) * 2.2, 2.0)) * uHit;
  p.z += ring * (0.45 + r * 0.5) * body; p.xy += normalize(cell.xy - uImpact.xy + 0.001) * ring * 0.16 * body; p.z -= uHit * 0.5 * up;
  flash = ring * 0.8 + uHit * uHit * 0.3;
  // Defeat: it comes apart from the top down and the pieces stay on the ground.
  float t = clamp(uDead * 2.4 - (1.0 - up) * 0.9 - r * 0.35, 0.0, 1.4);
  p.x += (r - 0.5) * 3.4 * t; p.z += (fract(r * 7.7) - 0.35) * 2.6 * t; p.y += 1.3 * t - 5.6 * t * t; p.y = max(p.y, min(cell.y, 0.03 * r));
  return p;
}`;

const VERT = /* glsl */ `
attribute vec4 aCell, aLit, aExt; uniform vec3 uOrigin; uniform float uV;
varying vec3 vLit, vWorld, vCell; varying vec2 vUv; varying float vGlow, vFlash, vEmit, vMat, vRef, vSide;
${MOVE}
void main() {
  float s = aCell.w; vec2 q = position.xy; vec3 c;
  if (s < 0.5) c = vec3(1.0, q.x, q.y); else if (s < 1.5) c = vec3(0.0, q.y, q.x); else if (s < 2.5) c = vec3(q.y, 1.0, q.x);
  else if (s < 3.5) c = vec3(q.x, 0.0, q.y); else if (s < 4.5) c = vec3(q.x, q.y, 1.0); else c = vec3(q.y, q.x, 0.0);
  // where "up" is on the face, for the light on the edges
  vUv = s < 0.5 ? vec2(c.z, c.y) : s < 1.5 ? vec2(c.z, c.y) : s < 3.5 ? vec2(c.x, 1.0 - c.z) : vec2(c.x, c.y);
  vec3 cell = (aCell.xyz + 0.5 - uOrigin) * uV; vec3 p = (aCell.xyz + c - uOrigin) * uV; float flash = 0.0;
  if (aExt.y < 1.5) p = move(p, cell, aLit.a, flash);
  if (aExt.y > 2.5 && aExt.y < 3.5) p.y += sin(uTime * 1.3 + cell.x * 2.1 + cell.z * 1.7) * 0.022 * uMotion - 0.02;
  vLit = aLit.rgb * aLit.rgb * 4.0; vGlow = aLit.a; vEmit = aExt.x / 255.0; vMat = aExt.y; vRef = aExt.z / 255.0; vSide = s; vFlash = flash; vCell = cell;
  vec4 w = modelMatrix * vec4(p, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uGlow; uniform float uHurt, uTime, uRage, uMotion;
varying vec3 vLit, vWorld, vCell; varying vec2 vUv; varying float vGlow, vFlash, vEmit, vMat, vRef, vSide;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  float flicker = 1.0 + (0.14 * sin(uTime * 7.0) + 0.09 * sin(uTime * 12.7 + 1.0)) * uMotion;
  vec3 c = vLit + uGlow * vEmit * vEmit * 2.0 * vRef * vRef * 1.5 * flicker * (1.0 + uRage * 0.6);
  if (vGlow > 0.4) c *= mix(1.0, 1.15 + 0.35 * sin(uTime * 6.0 + vCell.y * 4.0 + vCell.x * 3.0) * uMotion, vGlow);
  // Each cube has worn edges that catch the light above and lose it below.
  vec2 px = fwidth(vUv); float size = 1.0 / max(max(px.x, px.y), 0.0001); float seen = smoothstep(2.2, 6.0, size); vec2 b = max(px * 1.1, vec2(0.13));
  float top = smoothstep(1.0 - b.y, 1.0, vUv.y) + 0.5 * smoothstep(b.x, 0.0, vUv.x); float low = smoothstep(b.y, 0.0, vUv.y) + 0.5 * smoothstep(1.0 - b.x, 1.0, vUv.x);
  c *= 1.0 + seen * (0.34 * top - 0.32 * low);
  if (vMat > 2.5 && vMat < 3.5) { // water: moving light, and a paler rim when seen from low down
    vec3 v = normalize(cameraPosition - vWorld); float wave = noise(vec3(vCell.xz * 2.6, uTime * 0.5)); float f = pow(1.0 - max(v.y, 0.0), 3.0);
    c = mix(c, vec3(0.22, 0.34, 0.42), 0.35 * f * step(1.5, vSide) * step(vSide, 2.5)) + vec3(0.5, 0.65, 0.7) * smoothstep(0.72, 0.86, wave) * 0.55 * step(1.5, vSide) * step(vSide, 2.5);
  }
  if (vMat < 1.5) {
    float crack = 1.0 - smoothstep(0.0, 0.05 + uHurt * 0.05, abs(noise(vCell * 2.3) - 0.5)); crack *= step(1.0 - uHurt * 0.85, noise(vCell * 0.9 + 7.0) + 0.12) * step(0.01, uHurt);
    c = mix(c, vec3(2.2, 0.34, 0.08) * (0.75 + 0.25 * sin(uTime * 4.0)), crack * 0.85);
    c = mix(c, vec3(2.4, 2.2, 1.9), clamp(vFlash, 0.0, 0.8));
  }
  gl_FragColor = vec4(pow(film(c * 0.95), vec3(1.0 / 2.2)), 1.0);
}`;

const HALO_VERT = /* glsl */ `
attribute float kind; uniform float uPx; varying float vA;
${MOVE}
void main() { float flash; vec3 p = position; if (kind > 0.5) p = move(p, position, 1.0, flash);
  vA = (0.8 + 0.2 * sin(uTime * 6.0 + position.x * 7.0) * uMotion) * (1.0 - uDead * kind);
  vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = uPx * mix(1.5, 1.15, kind) / -m.z; }`;
const HALO_FRAG = 'uniform vec3 uGlow; varying float vA; void main() { float d = length(gl_PointCoord * 2.0 - 1.0); float a = pow(max(0.0, 1.0 - d), 2.2) * 0.055 * vA; gl_FragColor = vec4(uGlow * a, a * 0.25); }';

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
      uImpact: { value: new THREE.Vector3(0.2, 3, 0) }, uGlow: { value: new THREE.Color(boss.accent) }, uOrigin: { value: new THREE.Vector3() }, uV: { value: V }, uPx: { value: 1 },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u });
    const haloMat = new THREE.ShaderMaterial({ vertexShader: HALO_VERT, fragmentShader: HALO_FRAG, uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });

    const size = () => {
      const w = el.clientWidth || 300;
      const h = el.clientHeight || 300;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // The island is about 7 wide, and with the boss 6.3 tall: step back until both fit.
      const fit = Math.max(6.5, 7.1 / camera.aspect);
      const far = fit / 2 / Math.tan((camera.fov * Math.PI) / 360) + 0.6;
      camera.position.set(0, 2.45 + far * 0.2, far);
      camera.lookAt(0, 2.4, 0);
      u.uPx.value = (renderer.domElement.height / 2 / Math.tan((camera.fov * Math.PI) / 360)) * 1.0;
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

    let made: Scene | null = null;
    sceneOf(boss.artVariant).then((g) => {
      if (stopped) return;
      made = g;
      u.uOrigin.value.copy(g.mesh.userData.origin as THREE.Vector3);
      u.uGlow.value.setRGB(...g.glow);
      const mesh = new THREE.Mesh(g.mesh, mat);
      const halo = new THREE.Points(g.halo, haloMat);
      mesh.frustumCulled = false;
      halo.frustumCulled = false;
      turn.add(mesh, halo);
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
      mat.dispose();
      haloMat.dispose();
      made?.mesh.dispose();
      made?.halo.dispose();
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
