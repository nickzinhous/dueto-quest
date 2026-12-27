import React, { useEffect, useRef } from 'react';
import { BossDefinition } from '../data/bosses';

interface Boss3DCanvasProps {
  variant: BossDefinition['artVariant'];
  accent: string;
  hpPct: number; // 0..100 drives 4 progressive damage / bleeding / enrage phases!
  hitSeq?: number; // increment on every landed hit -> slash + 3D blood burst + knockback
  missSeq?: number; // increment on wrong answer -> boss lunges at camera!
  damageText?: string | null;
  isCrit?: boolean;
  height?: number;
  interactive?: boolean;
  onPoke?: () => void;
}

interface Voxel {
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
  part: 'body' | 'head' | 'jaw' | 'eye' | 'flame' | 'aura' | 'limb' | 'wing' | 'ring';
  glow?: boolean;
}

interface Particle3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'blood' | 'spark' | 'ember' | 'shatter';
}

interface FloatingText {
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  isCrit: boolean;
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

/**
 * Procedural 3D Voxel Blueprints for all 8 Scottish, Brazilian & Canadian Folklore Bosses!
 * Every creature is built from true 3D articulated voxel clusters (head, jaw, eyes, body, flames, rings).
 */
function buildBossVoxels(variant: BossDefinition['artVariant']): Voxel[] {
  const v: Voxel[] = [];
  const add = (
    x: number,
    y: number,
    z: number,
    color: string,
    part: Voxel['part'] = 'body',
    size = 1,
    glow = false
  ) => v.push({ x, y, z, size, color, part, glow });

  if (variant === 'nessie') {
    // Misty Loch Ness Monster: Rich arched aquatic dragon torso, double lake humps, wide horned head, toothed jaw & wave ring
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const nx = Math.sin(t * Math.PI * 1.15) * 2.5 - 0.6;
      const ny = 5.0 - t * 8.8;
      const nz = Math.cos(t * Math.PI * 0.85) * 1.5;
      add(nx, ny, nz, i % 2 === 0 ? '#1b7261' : '#26a68c', 'body', 1.65);
      add(nx, ny, nz + 0.95, '#99f6e4', 'body', 0.95);
      add(nx - 1.15, ny - 0.15, nz - 0.4, i % 2 === 0 ? '#ffd866' : '#34d399', 'flame', 0.78, true);
    }
    // Muscular submerged chest + two iconic Loch Ness humps rising out of water!
    for (let a = -5; a <= 5; a++) {
      const arch = Math.cos(a * 0.55) * 1.4;
      add(a * 1.15, 5.1 - Math.abs(arch) * 0.85, -2.1 + Math.sin(a * 0.7) * 1.2, '#145348', 'limb', 1.45);
      if (Math.abs(a) % 2 === 1) {
        add(a * 1.15, 3.8 - Math.abs(arch) * 0.7, -2.3, '#5ef0c1', 'flame', 0.62, true);
      }
    }
    // Crashing Loch waves halo
    for (let r = 0; r < 16; r++) {
      const ang = (r / 16) * Math.PI * 2;
      add(Math.cos(ang) * 5.8, 5.9, Math.sin(ang) * 4.5, r % 2 === 0 ? '#67d4ff' : '#2dd4a0', 'ring', 0.82, true);
    }
    // Wide Armored Dragon Head + Curved Horns + Fin Frills + Glowing Emerald Eyes + Fanged Jaw
    add(0.9, -4.3, 0.9, '#22b591', 'head', 2.25);
    add(2.5, -4.2, 1.55, '#1d977a', 'head', 1.75);
    add(3.6, -4.1, 1.9, '#2dd4a0', 'head', 1.2);
    add(-0.2, -5.8, 0.1, '#cffafe', 'head', 0.85);
    add(1.3, -6.0, 0.0, '#cffafe', 'head', 0.85);
    add(-0.6, -4.5, -0.5, '#f6bd41', 'wing', 0.9, true);
    add(1.9, -4.7, 2.45, '#5ef0c1', 'eye', 0.65, true);
    add(1.9, -4.7, -0.15, '#5ef0c1', 'eye', 0.65, true);
    add(2.3, -2.7, 1.5, '#134e4a', 'jaw', 1.55);
    add(3.4, -3.1, 1.85, '#ffffff', 'jaw', 0.48);
    add(2.6, -3.1, 2.15, '#ffffff', 'jaw', 0.44);
  } else if (variant === 'boitata') {
    // Boitatá: Massive coiled obsidian fire serpent with blazing ember spine & huge golden eyes
    for (let i = 0; i < 22; i++) {
      const ang = i * 0.48;
      const rad = 4.4 - i * 0.13;
      const x = Math.cos(ang) * rad;
      const z = Math.sin(ang) * rad;
      const y = 5.2 - i * 0.44;
      add(x, y, z, i % 3 === 0 ? '#ff6b35' : '#2b2028', 'body', 1.45, i % 3 === 0);
      if (i % 2 === 0) add(x, y - 1.15, z, '#ff9f1c', 'flame', 0.85, true);
    }
    // Serpent Head + Blazing Horns + Twin Giant Fire Eyes
    add(0, -4.6, 1.2, '#3a1d24', 'head', 2.2);
    add(0, -4.5, 2.7, '#d9381e', 'head', 1.6);
    add(-1.4, -6.2, 0.6, '#ff6b35', 'flame', 0.85, true);
    add(1.4, -6.2, 0.6, '#ff6b35', 'flame', 0.85, true);
    add(-0.85, -4.9, 2.4, '#ffe066', 'eye', 0.72, true);
    add(0.85, -4.9, 2.4, '#ffe066', 'eye', 0.72, true);
    add(0, -3.2, 2.6, '#ff4d2e', 'jaw', 1.4);
    add(0, -2.7, 3.8, '#ffe066', 'flame', 0.48, true);
  } else if (variant === 'curupira') {
    // Curupira: Amazon warrior spirit with towering flame hair, emerald leaf aura & spear
    for (let y = -1; y <= 3; y++) {
      for (let x = -1.5; x <= 1.5; x += 1.5) {
        add(x, y * 1.1, 0, '#9c5a3c', 'body', 1.35);
      }
    }
    // Legs with backward feet!
    add(-1.2, 4.4, 0, '#7e462d', 'limb', 1.1);
    add(1.2, 4.4, 0, '#7e462d', 'limb', 1.1);
    add(-1.2, 5.4, -1.1, '#2dd4a0', 'limb', 0.95);
    add(1.2, 5.4, -1.1, '#2dd4a0', 'limb', 0.95);
    // Head + Tribal Mask + Blazing Fire Hair
    add(0, -3.0, 0.2, '#b86b49', 'head', 2.0);
    add(-0.7, -3.2, 1.25, '#ffe066', 'eye', 0.55, true);
    add(0.7, -3.2, 1.25, '#ffe066', 'eye', 0.55, true);
    for (let f = -2; f <= 2; f++) {
      add(f * 0.75, -4.8 - (2 - Math.abs(f)) * 0.55, 0, f % 2 === 0 ? '#ff4500' : '#ffaa00', 'flame', 1.05, true);
    }
    // Floating emerald jungle ring & spear
    for (let r = 0; r < 10; r++) {
      const a = (r / 10) * Math.PI * 2;
      add(Math.cos(a) * 4.8, 0.5 + Math.sin(a * 2) * 0.8, Math.sin(a) * 3.8, '#2dd4a0', 'ring', 0.72, true);
    }
    for (let s = -4; s <= 4; s++) {
      add(3.6, s * 1.05, 0.8, s < -2 ? '#e2f1ff' : '#7c4d2b', 'wing', 0.55, s < -2);
    }
  } else if (variant === 'kelpie') {
    // Scottish Highland Kelpie: Rearing spectral cyan water horse with glowing blue runes
    for (let y = 0; y <= 3; y++) {
      add(0, y * 1.1, -0.5, '#1e4e6e', 'body', 1.9);
      add(-1.4, y * 1.0, -1.2, '#67d4ff', 'flame', 0.95, true);
    }
    // Rearing forelegs
    add(-1.8, 2.2, 2.0, '#2a6f97', 'limb', 1.1);
    add(1.8, 1.8, 2.2, '#2a6f97', 'limb', 1.1);
    add(-1.8, 3.2, 2.8, '#67d4ff', 'limb', 0.85, true);
    add(1.8, 2.9, 3.0, '#67d4ff', 'limb', 0.85, true);
    // Horse neck, elongated snout & water crest
    add(0, -2.0, 0.3, '#226488', 'head', 1.85);
    add(0, -3.9, 0.8, '#2b8cbe', 'head', 1.9);
    add(0, -3.7, 2.5, '#1e5b7a', 'jaw', 1.4);
    add(-0.85, -4.3, 1.7, '#7ef9ff', 'eye', 0.58, true);
    add(0.85, -4.3, 1.7, '#7ef9ff', 'eye', 0.58, true);
    add(-0.9, -5.6, 0.2, '#9ce9ff', 'head', 0.7);
    add(0.9, -5.6, 0.2, '#9ce9ff', 'head', 0.7);
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2;
      add(Math.cos(a) * 5.0, 4.8, Math.sin(a) * 4.2, '#38bdf8', 'ring', 0.75, true);
    }
  } else if (variant === 'cuca') {
    // Cuca: Emerald Alligator Sorceress with golden mane, violet witch robe & orbiting arcane runes
    for (let y = 0; y <= 4; y++) {
      add(0, y * 1.15, 0, '#3b1d5a', 'body', 2.0 + y * 0.16);
      add(0, y * 1.15, 1.1, '#7c3aed', 'body', 0.9);
    }
    // Spellcasting Claws
    add(-3.2, 0.6, 1.5, '#22c55e', 'wing', 1.15);
    add(3.2, 0.6, 1.5, '#22c55e', 'wing', 1.15);
    add(-3.4, -0.8, 1.8, '#c084fc', 'flame', 0.9, true);
    add(3.4, -0.8, 1.8, '#c084fc', 'flame', 0.9, true);
    // Crocodile Head + Snout + Golden Witch Hair
    add(0, -2.9, 0.4, '#16a34a', 'head', 2.1);
    add(0, -2.8, 2.2, '#22c55e', 'head', 1.5);
    add(0, -1.7, 2.2, '#15803d', 'jaw', 1.35);
    add(-0.85, -3.4, 1.55, '#ffe066', 'eye', 0.58, true);
    add(0.85, -3.4, 1.55, '#ffe066', 'eye', 0.58, true);
    for (let h = -2; h <= 2; h++) {
      add(h * 1.05, -4.4 + Math.abs(h) * 0.45, -0.7, '#f6bd41', 'flame', 1.05);
    }
    for (let r = 0; r < 10; r++) {
      const a = (r / 10) * Math.PI * 2;
      add(Math.cos(a) * 4.8, 1.2, Math.sin(a) * 3.8, '#c084fc', 'ring', 0.72, true);
    }
  } else if (variant === 'wendigo') {
    // Canadian Blizzard Wendigo: Towering ice stag skull, massive 3D branching frost antlers & blizzard halo
    for (let y = -0.5; y <= 4; y++) {
      add(0, y * 1.15, 0, '#1e3a5f', 'body', 1.65);
      add(-1.5, y * 1.1, 0.3, '#93c5fd', 'body', 0.65);
      add(1.5, y * 1.1, 0.3, '#93c5fd', 'body', 0.65);
    }
    // Clawed frost arms
    add(-3.2, 0.4, 1.2, '#334155', 'wing', 1.1);
    add(3.2, 0.4, 1.2, '#334155', 'wing', 1.1);
    // White Skull Head + Cyan Eyes
    add(0, -3.0, 0.5, '#e2f1ff', 'head', 2.05);
    add(0, -1.6, 0.9, '#cbd5e1', 'jaw', 1.3);
    add(-0.75, -3.1, 1.6, '#38bdf8', 'eye', 0.65, true);
    add(0.75, -3.1, 1.6, '#38bdf8', 'eye', 0.65, true);
    // Giant Branching 3D Antlers!
    for (let k = 1; k <= 4; k++) {
      add(-1.2 - k * 0.95, -4.1 - k * 0.75, -0.2, '#e0f7ff', 'head', 0.78);
      add(1.2 + k * 0.95, -4.1 - k * 0.75, -0.2, '#e0f7ff', 'head', 0.78);
      if (k >= 2) {
        add(-1.2 - k * 0.85, -4.9 - k * 0.8, 0.7, '#7dd3fc', 'flame', 0.58, true);
        add(1.2 + k * 0.85, -4.9 - k * 0.8, 0.7, '#7dd3fc', 'flame', 0.58, true);
      }
    }
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2;
      add(Math.cos(a) * 5.2, 3.8, Math.sin(a) * 4.4, '#bae6fd', 'ring', 0.65, true);
    }
  } else if (variant === 'saci') {
    // Saci-Pererê: Mischievous silhouette with glowing red cap riding a real spinning 3D cyclone funnel!
    for (let layer = 0; layer < 8; layer++) {
      const rad = 0.8 + layer * 0.56;
      const y = 5.4 - layer * 0.72;
      const count = 6 + layer;
      for (let j = 0; j < count; j++) {
        const a = (j / count) * Math.PI * 2 + layer * 0.6;
        add(
          Math.cos(a) * rad,
          y,
          Math.sin(a) * rad,
          layer % 2 === 0 ? '#ef4444' : '#f59e0b',
          'ring',
          0.68,
          layer >= 5
        );
      }
    }
    // Torso & mischievous arms
    add(0, -1.2, 0, '#181825', 'body', 1.85);
    add(-2.4, -1.4, 1.0, '#181825', 'wing', 1.0);
    add(2.4, -1.4, 1.0, '#181825', 'wing', 1.0);
    // Head + Glowing Eyes & Grin
    add(0, -3.2, 0.2, '#11111b', 'head', 2.0);
    add(-0.7, -3.4, 1.3, '#ffe066', 'eye', 0.58, true);
    add(0.7, -3.4, 1.3, '#ffe066', 'eye', 0.58, true);
    add(0, -2.5, 1.35, '#ffffff', 'jaw', 0.9);
    // Iconic Magical Red Cap (Gorro Vermelho!)
    add(0, -4.8, 0.1, '#dc2626', 'flame', 1.85, true);
    add(0.7, -6.1, -0.2, '#ef4444', 'flame', 1.25, true);
    add(1.6, -6.7, -0.5, '#f87171', 'flame', 0.8, true);
  } else {
    // Mula Sem Cabeça Flamejante: Armored spectral stallion with towering violet/gold hellfire neck!
    for (let x = -2; x <= 2; x++) {
      add(x * 1.05, 1.2, 0, '#1e1b2e', 'body', 1.8);
      add(x * 1.05, 0.1, 0, '#6d28d9', 'body', 1.15);
    }
    // Armored Legs + Glowing Iron Hooves
    for (const lx of [-2.0, 2.0]) {
      for (const lz of [-0.9, 0.9]) {
        add(lx, 3.2, lz, '#312e81', 'limb', 1.05);
        add(lx, 4.7, lz, '#ffd866', 'flame', 0.88, true);
      }
    }
    // Neck + Towering Roaring Hellfire Pillar instead of a head!!
    add(1.8, -1.1, 0, '#3b0764', 'head', 1.7);
    for (let f = 0; f < 6; f++) {
      const fy = -2.6 - f * 0.95;
      const sz = Math.max(0.7, 1.9 - f * 0.22);
      add(1.8 + Math.sin(f) * 0.35, fy, 0, f % 2 === 0 ? '#a855f7' : '#ff6b35', 'flame', sz, true);
      add(1.8 - Math.cos(f) * 0.5, fy + 0.3, 0.4, '#ffe066', 'eye', sz * 0.65, true);
    }
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2;
      add(Math.cos(a) * 5.2, 4.9, Math.sin(a) * 4.2, '#a855f7', 'ring', 0.72, true);
    }
  }

  return v;
}

/**
 * GIANT REAL-TIME 60FPS 3D VOXEL BOSS ENGINE!
 * - True 3D camera projection, directional face shading & depth sorting
 * - 4 visual damage phases (Intact -> Cracked -> Heavily Bleeding -> Enraged Red Fury -> 3D Shatter)
 * - Diagonal energy slash + 35-particle 3D crimson pixel-blood physics on hit
 * - Boss counter-attack lunge toward camera on miss
 * - Mouse/touch drag to rotate 3D boss & click to test slash!
 */
export const Boss3DCanvas: React.FC<Boss3DCanvasProps> = ({
  variant,
  accent,
  hpPct,
  hitSeq = 0,
  missSeq = 0,
  damageText = null,
  isCrit = false,
  height = 280,
  interactive = true,
  onPoke,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const voxelsRef = useRef<Voxel[]>([]);
  const particlesRef = useRef<Particle3D[]>([]);
  const floatsRef = useRef<FloatingText[]>([]);

  // Live animation refs (no React re-renders needed at 60fps!)
  const stateRef = useRef({
    hpPct,
    accent,
    hitFlash: 0, // 0..1
    slashTimer: 0, // 0..1
    shake: 0,
    lunge: 0, // boss attacks camera on miss!
    shattered: false,
    yawOffset: 0,
    pitchOffset: 0.14,
    dragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    didDrag: false,
  });

  stateRef.current.hpPct = hpPct;
  stateRef.current.accent = accent;

  useEffect(() => {
    voxelsRef.current = buildBossVoxels(variant);
    stateRef.current.shattered = false;
    particlesRef.current = [];
  }, [variant]);

  // Trigger dramatic 3D HIT FX (Slash + 36 Pixel Blood Cubes + Recoil + Floating Damage!)
  useEffect(() => {
    if (hitSeq <= 0) return;
    const st = stateRef.current;
    st.hitFlash = 1.0;
    st.slashTimer = 1.0;
    st.shake = isCrit ? 15 : 9;

    const bloodColors = ['#ef4444', '#dc2626', '#ff2e54', '#b91c1c', '#991b1b'];
    const burstCount = isCrit ? 56 : 36;
    for (let i = 0; i < burstCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.09 + Math.random() * (isCrit ? 0.38 : 0.27);
      const isSpark = i < 12 && isCrit;
      particlesRef.current.push({
        x: (Math.random() - 0.5) * 2.8,
        y: (Math.random() - 0.5) * 3.8 - 0.8,
        z: (Math.random() - 0.5) * 2.2 + 1.0,
        vx: Math.cos(ang) * spd,
        vy: -0.15 - Math.random() * 0.32,
        vz: Math.sin(ang) * spd + 0.09,
        size: isSpark ? 0.6 : 0.44 + Math.random() * 0.6,
        color: isSpark ? '#ffe066' : bloodColors[i % bloodColors.length],
        life: 0,
        maxLife: 0.72 + Math.random() * 0.62,
        gravity: isSpark ? 0.008 : 0.015,
        kind: isSpark ? 'spark' : 'blood',
      });
    }

    if (damageText) {
      floatsRef.current.push({
        text: damageText,
        x: (Math.random() - 0.5) * 44,
        y: -24,
        vy: -1.45,
        life: 0,
        maxLife: 1.05,
        color: isCrit ? '#ffe066' : '#ff4d6d',
        isCrit,
      });
    }

    // If HP reaches 0%, blast EVERY voxel of the boss outward in a 3D Shatter Explosion!
    if (st.hpPct <= 0 && !st.shattered) {
      st.shattered = true;
      for (const vx of voxelsRef.current) {
        particlesRef.current.push({
          x: vx.x,
          y: vx.y,
          z: vx.z,
          vx: (vx.x * 0.08) + (Math.random() - 0.5) * 0.35,
          vy: -0.25 - Math.random() * 0.35,
          vz: (vx.z * 0.08) + (Math.random() - 0.5) * 0.35,
          size: vx.size * 0.9,
          color: vx.color,
          life: 0,
          maxLife: 1.8,
          gravity: 0.015,
          kind: 'shatter',
        });
      }
    }
  }, [hitSeq, damageText, isCrit]);

  // Trigger BOSS COUNTER-ATTACK LUNGE when player misses!
  useEffect(() => {
    if (missSeq <= 0) return;
    stateRef.current.lunge = 1.0;
    stateRef.current.shake = 10;
    floatsRef.current.push({
      text: 'BOSS COUNTER!',
      x: 0,
      y: -14,
      vy: -1.0,
      life: 0,
      maxLife: 0.95,
      color: '#ff6b81',
      isCrit: false,
    });
  }, [missSeq]);

  // Main 60fps 3D Software Renderer Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now * 0.001;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      const cssW = Math.max(240, rect.width || 560);
      const cssH = Math.max(160, rect.height || height);
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const st = stateRef.current;
      const hp = st.hpPct;
      const wounded = hp <= 74;
      const heavyBleed = hp <= 49;
      const enraged = hp <= 25 && hp > 0;

      // Decay combat animation timers
      st.hitFlash = Math.max(0, st.hitFlash - dt * 2.8);
      st.slashTimer = Math.max(0, st.slashTimer - dt * 2.6);
      st.shake = Math.max(0, st.shake - dt * 32);
      st.lunge = Math.max(0, st.lunge - dt * 2.5);

      // Continuous ambient bleeding / enrage particles based on HP damage stage!
      if (!st.shattered && Math.random() < (enraged ? 0.55 : heavyBleed ? 0.34 : wounded ? 0.14 : 0.09)) {
        const isBleed = wounded && Math.random() < (heavyBleed ? 0.78 : 0.55);
        particlesRef.current.push({
          x: (Math.random() - 0.5) * 4.5,
          y: (Math.random() - 0.5) * 5.0 - 0.5,
          z: (Math.random() - 0.5) * 3.0,
          vx: (Math.random() - 0.5) * 0.04,
          vy: isBleed ? 0.04 + Math.random() * 0.06 : -0.05 - Math.random() * 0.06,
          vz: (Math.random() - 0.5) * 0.04,
          size: isBleed ? 0.34 + Math.random() * 0.25 : 0.28 + Math.random() * 0.24,
          color: isBleed ? (Math.random() < 0.5 ? '#dc2626' : '#ef4444') : enraged ? '#ff3b5c' : st.accent,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.6,
          gravity: isBleed ? 0.01 : -0.002,
          kind: isBleed ? 'blood' : 'ember',
        });
      }

      // Clear with deep dark arena atmosphere gradient
      const bgGrad = ctx.createRadialGradient(cssW / 2, cssH * 0.46, 12, cssW / 2, cssH * 0.5, cssW * 0.62);
      bgGrad.addColorStop(0, enraged ? 'rgba(180, 22, 48, 0.34)' : `${st.accent}28`);
      bgGrad.addColorStop(0.58, 'rgba(13, 17, 32, 0.95)');
      bgGrad.addColorStop(1, '#090d1a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cssW, cssH);

      // Screen shake offset
      const shakeX = st.shake > 0.2 ? (Math.random() - 0.5) * st.shake : 0;
      const shakeY = st.shake > 0.2 ? (Math.random() - 0.5) * st.shake : 0;
      const cx = cssW / 2 + shakeX;
      const cy = cssH * 0.53 + shakeY;
      const scale = Math.min(cssW, cssH) * 0.056;

      // 3D Retro Perspective Arena Floor Grid + Glowing Pedestal Ring + Growing Crimson Blood Pool when Wounded!
      ctx.save();
      ctx.strokeStyle = enraged ? 'rgba(255, 59, 92, 0.26)' : `${st.accent}30`;
      ctx.lineWidth = 1.2;
      const floorY = cy + scale * 5.95;
      ctx.beginPath();
      ctx.ellipse(cx, floorY, scale * 7.2, scale * 1.95, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, floorY, scale * 4.6, scale * 1.22, 0, 0, Math.PI * 2);
      ctx.fillStyle = enraged ? 'rgba(255, 38, 72, 0.22)' : `${st.accent}1b`;
      ctx.fill();
      ctx.stroke();

      // Dynamic growing pixel blood pool beneath wounded/bleeding/enraged boss!
      if (hp <= 74 && hp > 0) {
        const bleedFactor = Math.min(1, (75 - hp) / 55);
        const poolRx = scale * (2.2 + bleedFactor * 4.2);
        const poolRy = scale * (0.55 + bleedFactor * 1.05);
        const bloodGrad = ctx.createRadialGradient(cx, floorY, 2, cx, floorY, poolRx);
        bloodGrad.addColorStop(0, `rgba(185, 28, 28, ${0.42 + bleedFactor * 0.34})`);
        bloodGrad.addColorStop(0.7, `rgba(220, 38, 38, ${0.22 + bleedFactor * 0.22})`);
        bloodGrad.addColorStop(1, 'rgba(153, 27, 27, 0)');
        ctx.fillStyle = bloodGrad;
        ctx.beginPath();
        ctx.ellipse(cx, floorY + 2, poolRx, poolRy, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Camera rotation (smooth auto-orbit + mouse tilt + recoil tilt on hit!)
      const autoYaw = Math.sin(t * (enraged ? 1.8 : 0.72)) * 0.46 + st.yawOffset;
      const recoilYaw = st.hitFlash * -0.35;
      const yaw = autoYaw + recoilYaw;
      const pitch = st.pitchOffset + Math.sin(t * 1.1) * 0.04;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const camDist = 17.5 - Math.sin(st.lunge * Math.PI) * 5.2 + st.hitFlash * 2.2;

      const project = (x: number, y: number, z: number) => {
        const rx = x * cosY - z * sinY;
        const rz1 = x * sinY + z * cosY;
        const ry = y * cosP - rz1 * sinP;
        const rz = y * sinP + rz1 * cosP + camDist;
        const persp = 15.5 / Math.max(3.5, rz);
        return {
          sx: cx + rx * scale * persp,
          sy: cy + ry * scale * persp,
          persp,
          depth: rz,
        };
      };

      // Gather depth-sorted 3D cubes (boss voxels + 3D particles)
      type DrawCube = {
        sx: number;
        sy: number;
        px: number;
        depth: number;
        color: string;
        glow: boolean;
        isHitFlash: boolean;
      };
      const queue: DrawCube[] = [];

      if (!st.shattered) {
        const voxels = voxelsRef.current;
        const bob = Math.sin(t * (enraged ? 6.2 : 2.6)) * (enraged ? 0.35 : 0.22);
        const stagger = heavyBleed ? Math.sin(t * 11) * 0.08 : 0;

        for (let i = 0; i < voxels.length; i++) {
          const vx = voxels[i];
          // Progressive damage: chip off a few outer armor blocks when HP < 45%
          if (heavyBleed && vx.part === 'body' && i % 7 === 0) continue;

          let x = vx.x + stagger;
          let y = vx.y + bob;
          let z = vx.z;

          // Articulated per-part 3D animations!
          if (vx.part === 'ring') {
            const spin = t * (enraged ? 2.6 : 1.15);
            const rx = vx.x * Math.cos(spin) - vx.z * Math.sin(spin);
            const rz = vx.x * Math.sin(spin) + vx.z * Math.cos(spin);
            x = rx;
            z = rz;
            y = vx.y + Math.sin(t * 3 + i) * 0.25;
          } else if (vx.part === 'flame') {
            y += Math.sin(t * 9 + i * 1.3) * 0.32;
            x += Math.cos(t * 7 + i) * 0.14;
          } else if (vx.part === 'jaw') {
            y += Math.abs(Math.sin(t * (enraged ? 7 : 2.8))) * 0.42;
          } else if (vx.part === 'wing') {
            y += Math.sin(t * 4.2 + (vx.x > 0 ? 0 : Math.PI)) * 0.55;
          } else if (vx.part === 'head' || vx.part === 'eye') {
            y += Math.sin(t * 3.1) * 0.18;
          }

          const p = project(x, y, z);
          // Wounded crimson cracks on body voxels when damaged
          let col = vx.color;
          if (vx.part === 'eye' && enraged) col = '#ff2e54';
          else if (wounded && vx.part === 'body' && i % (heavyBleed ? 3 : 5) === 0) col = '#b91c1c';

          queue.push({
            sx: p.sx,
            sy: p.sy,
            px: vx.size * scale * p.persp * 0.88,
            depth: p.depth,
            color: col,
            glow: Boolean(vx.glow) || (enraged && vx.part === 'eye'),
            isHitFlash: st.hitFlash > 0.32,
          });
        }
      }

      // Update & project 3D Blood / Spark / Shatter Particles
      const nextParts: Particle3D[] = [];
      for (const pt of particlesRef.current) {
        pt.life += dt;
        if (pt.life >= pt.maxLife) continue;
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.z += pt.vz;
        pt.vy += pt.gravity;
        // Floor bounce/splatter for blood & shatter blocks!
        if (pt.y > 5.8) {
          pt.y = 5.8;
          pt.vy *= -0.25;
          pt.vx *= 0.65;
          pt.vz *= 0.65;
        }
        nextParts.push(pt);
        const p = project(pt.x, pt.y, pt.z);
        const fade = 1 - pt.life / pt.maxLife;
        queue.push({
          sx: p.sx,
          sy: p.sy,
          px: Math.max(2.5, pt.size * scale * p.persp * fade),
          depth: p.depth,
          color: pt.color,
          glow: pt.kind === 'spark' || pt.kind === 'ember',
          isHitFlash: false,
        });
      }
      particlesRef.current = nextParts;

      // Painter's Algorithm Depth Sort (back-to-front)
      queue.sort((a, b) => b.depth - a.depth);

      // Draw crisp 3D Isometric-Shaded Voxel Cubes (top face + front face + side face!)
      for (const c of queue) {
        const s = c.px;
        const half = s * 0.5;
        const iso = s * 0.26;
        const baseColor = c.isHitFlash ? '#ff4d6d' : c.color;

        if (c.glow) {
          ctx.shadowColor = baseColor;
          ctx.shadowBlur = 12;
        } else {
          ctx.shadowBlur = 0;
        }

        // Front face
        ctx.fillStyle = baseColor;
        ctx.fillRect(Math.round(c.sx - half), Math.round(c.sy - half), Math.ceil(s), Math.ceil(s));

        // Top lit 3D bevel face
        ctx.fillStyle = c.isHitFlash ? '#ffffff' : shadeHex(baseColor, 1.28);
        ctx.beginPath();
        ctx.moveTo(c.sx - half, c.sy - half);
        ctx.lineTo(c.sx - half + iso, c.sy - half - iso);
        ctx.lineTo(c.sx + half + iso, c.sy - half - iso);
        ctx.lineTo(c.sx + half, c.sy - half);
        ctx.closePath();
        ctx.fill();

        // Right shaded 3D side face
        ctx.fillStyle = shadeHex(baseColor, 0.68);
        ctx.beginPath();
        ctx.moveTo(c.sx + half, c.sy - half);
        ctx.lineTo(c.sx + half + iso, c.sy - half - iso);
        ctx.lineTo(c.sx + half + iso, c.sy + half - iso);
        ctx.lineTo(c.sx + half, c.sy + half);
        ctx.closePath();
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Diagonal Glowing Energy Slash + Expanding Shockwave Ring on Hit!
      if (st.slashTimer > 0.05) {
        const p = 1 - st.slashTimer;
        ctx.save();
        ctx.translate(cx, cy - scale * 0.4);
        // Expanding crimson/gold impact shockwave ring
        ctx.beginPath();
        ctx.arc(0, 0, scale * (1.2 + p * 6.5), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 224, 102, ${st.slashTimer * 0.7})`;
        ctx.lineWidth = 3 * st.slashTimer;
        ctx.stroke();

        // Main diagonal slash blade
        ctx.rotate(-0.62);
        const len = cssW * 0.52 * (0.4 + p * 0.88);
        const grad = ctx.createLinearGradient(-len / 2, 0, len / 2, 0);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.32, '#ffe066');
        grad.addColorStop(0.5, '#ffffff');
        grad.addColorStop(0.68, '#ff2e54');
        grad.addColorStop(1, 'rgba(255,46,84,0)');
        ctx.globalAlpha = st.slashTimer;
        ctx.fillStyle = grad;
        ctx.shadowColor = '#ff2e54';
        ctx.shadowBlur = 20;
        ctx.fillRect(-len / 2, -5.5, len, 11 * st.slashTimer);
        ctx.restore();
      }

      // Crackling Red Lightning Arcs in Phase 4 ENRAGE (<= 25% HP!)
      if (enraged && !st.shattered && Math.sin(t * 24) > 0.35) {
        ctx.save();
        ctx.strokeStyle = '#ff4d6d';
        ctx.shadowColor = '#ff2e54';
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2;
        const side = Math.sin(t * 13) > 0 ? 1 : -1;
        let lx = cx + side * scale * 4.2;
        let ly = cy - scale * 4.5;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        for (let seg = 0; seg < 4; seg++) {
          lx += (Math.random() - 0.5) * 22 - side * 8;
          ly += scale * 1.8;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Red Vignette Flash on Boss Counter-Attack Lunge
      if (st.lunge > 0.05) {
        ctx.fillStyle = `rgba(239, 68, 68, ${st.lunge * 0.24})`;
        ctx.fillRect(0, 0, cssW, cssH);
      }

      // Floating Arcade Damage Numbers (-48.500 CRIT!)
      const nextFloats: FloatingText[] = [];
      for (const fl of floatsRef.current) {
        fl.life += dt;
        if (fl.life >= fl.maxLife) continue;
        fl.y += fl.vy;
        fl.vy *= 0.96;
        nextFloats.push(fl);
        const alpha = Math.min(1, (1 - fl.life / fl.maxLife) * 1.6);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `900 ${fl.isCrit ? 22 : 17}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#090d1a';
        ctx.strokeText(fl.text, cx + fl.x, cy + fl.y);
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, cx + fl.x, cy + fl.y);
        ctx.restore();
      }
      floatsRef.current = nextFloats;

      // Subtle Damage Stage Indicator Pill inside Canvas top-left
      const stageText =
        hp <= 0
          ? 'DERROTADO!'
          : enraged
            ? 'FASE 4 · FÚRIA FINAL'
            : heavyBleed
              ? 'FASE 3 · SANGRANDO'
              : wounded
                ? 'FASE 2 · FERIDO'
                : 'FASE 1 · INTACTO';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = enraged ? '#ff5d73' : heavyBleed ? '#fb923c' : 'rgba(244,247,255,0.68)';
      ctx.textAlign = 'left';
      ctx.fillText(`3D VOXEL · ${stageText}`, 12, 20);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [height]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;
    stateRef.current.dragging = true;
    stateRef.current.didDrag = false;
    stateRef.current.lastMouseX = e.clientX;
    stateRef.current.lastMouseY = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!interactive || !stateRef.current.dragging) return;
    const dx = e.clientX - stateRef.current.lastMouseX;
    const dy = e.clientY - stateRef.current.lastMouseY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) stateRef.current.didDrag = true;
    stateRef.current.yawOffset += dx * 0.012;
    stateRef.current.pitchOffset = Math.max(-0.4, Math.min(0.6, stateRef.current.pitchOffset + dy * 0.008));
    stateRef.current.lastMouseX = e.clientX;
    stateRef.current.lastMouseY = e.clientY;
  };

  const handlePointerUp = () => {
    if (!interactive) return;
    const wasClick = stateRef.current.dragging && !stateRef.current.didDrag;
    stateRef.current.dragging = false;
    if (wasClick && onPoke) onPoke();
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        stateRef.current.dragging = false;
      }}
      style={{
        width: '100%',
        height,
        display: 'block',
        borderRadius: 18,
        border: `1.5px solid ${hpPct <= 25 ? '#ff3b5c' : `${accent}66`}`,
        cursor: interactive ? 'grab' : 'default',
        touchAction: 'none',
      }}
      title={interactive ? 'Arraste para girar em 3D ou clique para testar golpe!' : undefined}
    />
  );
};
