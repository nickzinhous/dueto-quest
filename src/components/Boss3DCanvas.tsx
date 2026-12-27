import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BossDefinition } from '../data/bosses';
import { buildNessieVoxelRig, RigPartSpec, SculptVoxel } from '../three/nessieVoxelModel';

interface Boss3DCanvasProps {
  variant: BossDefinition['artVariant'];
  accent: string;
  hpPct: number; // 0..100 drives 4 distinct visual phases + defeat collapse!
  hitSeq?: number; // increment on hit -> knockback, slash arc, stylized voxel droplets
  missSeq?: number; // increment on miss -> boss bite/lunge attack!
  damageText?: string | null;
  isCrit?: boolean;
  height?: number;
  interactive?: boolean;
  onPoke?: () => void;
}

interface PartMeshBundle {
  group: THREE.Group;
  spec: RigPartSpec;
  solidMesh: THREE.InstancedMesh;
  solidVoxels: SculptVoxel[];
  emissiveMesh: THREE.InstancedMesh | null;
  emissiveVoxels: SculptVoxel[];
}

interface ParticleObj {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
  life: number;
  maxLife: number;
  gravity: number;
  color: THREE.Color;
  orbitAngle?: number;
  orbitRadius?: number;
  orbitY?: number;
  isOrbit?: boolean;
}

const MAX_PARTICLES = 240;
const DUMMY = new THREE.Object3D();
const TMP_COLOR = new THREE.Color();

function createPartBundle(
  spec: RigPartSpec,
  geo: THREE.BoxGeometry,
  solidMat: THREE.MeshStandardMaterial,
  emissiveMat: THREE.MeshBasicMaterial,
  voxelSize: number,
  isEnv = false
): PartMeshBundle {
  const group = new THREE.Group();
  const solidVoxels: SculptVoxel[] = [];
  const emissiveVoxels: SculptVoxel[] = [];

  for (const v of spec.voxels) {
    if (v.tag === 'eye' || v.tag === 'eyeCore' || v.tag === 'glow' || v.tag === 'woundCore') {
      emissiveVoxels.push(v);
    } else if (v.tag === 'crack') {
      solidVoxels.push(v);
      // Duplicate slight-outset emissive crack voxel hidden in Phase 1, ignited in Phase 2+!
      emissiveVoxels.push(v);
    } else {
      solidVoxels.push(v);
    }
  }

  const solidMesh = new THREE.InstancedMesh(geo, solidMat, Math.max(1, solidVoxels.length));
  solidMesh.castShadow = !isEnv;
  solidMesh.receiveShadow = true;

  for (let i = 0; i < solidVoxels.length; i++) {
    const v = solidVoxels[i];
    DUMMY.position.set(v.x * voxelSize, v.y * voxelSize, v.z * voxelSize);
    DUMMY.rotation.set(0, 0, 0);
    DUMMY.scale.set(1, 1, 1);
    DUMMY.updateMatrix();
    solidMesh.setMatrixAt(i, DUMMY.matrix);
    TMP_COLOR.setHex(v.color);
    solidMesh.setColorAt(i, TMP_COLOR);
  }
  solidMesh.instanceMatrix.needsUpdate = true;
  if (solidMesh.instanceColor) solidMesh.instanceColor.needsUpdate = true;
  group.add(solidMesh);

  let emissiveMesh: THREE.InstancedMesh | null = null;
  if (emissiveVoxels.length > 0) {
    emissiveMesh = new THREE.InstancedMesh(geo, emissiveMat, emissiveVoxels.length);
    for (let i = 0; i < emissiveVoxels.length; i++) {
      const v = emissiveVoxels[i];
      DUMMY.position.set(v.x * voxelSize, v.y * voxelSize, v.z * voxelSize);
      DUMMY.rotation.set(0, 0, 0);
      const hidden = v.tag === 'crack' || v.tag === 'woundCore';
      DUMMY.scale.setScalar(hidden ? 0 : 1.03);
      DUMMY.updateMatrix();
      emissiveMesh.setMatrixAt(i, DUMMY.matrix);
      TMP_COLOR.setHex(v.color);
      emissiveMesh.setColorAt(i, TMP_COLOR);
    }
    emissiveMesh.instanceMatrix.needsUpdate = true;
    if (emissiveMesh.instanceColor) emissiveMesh.instanceColor.needsUpdate = true;
    group.add(emissiveMesh);
  }

  return { group, spec, solidMesh, solidVoxels, emissiveMesh, emissiveVoxels };
}

/**
 * HIGH-CRAFT THREE.JS INSTANCEDMESH 3D VOXEL BOSS ENGINE (60fps Desktop & Mobile!)
 * Currently showcases Boss #1 (Monstro do Lago Ness / Nessie) with ~3,000 micro-voxels,
 * articulated neck/head/jaw/tail rig, Scottish Loch environment, soft shadows, rim light,
 * and 4 radically distinct damage phases + full combat animations!
 */
export const Boss3DCanvas: React.FC<Boss3DCanvasProps> = ({
  variant,
  accent,
  hpPct,
  hitSeq = 0,
  missSeq = 0,
  damageText = null,
  isCrit = false,
  height = 355,
  interactive = true,
  onPoke,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [voxelCount, setVoxelCount] = useState(0);
  const [floatingPop, setFloatingPop] = useState<{ id: number; text: string; isCrit: boolean; isCounter?: boolean } | null>(null);

  const liveRef = useRef({
    hpPct,
    hitTimer: 0,
    attackTimer: 0,
    defeatTimer: 0,
    isDefeated: false,
    yaw: 0.08,
    targetYaw: 0.08,
    pitch: 0.08,
    targetPitch: 0.08,
    dragging: false,
    didDrag: false,
    dragAxis: null as 'h' | 'v' | null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    applyPhaseFn: null as ((hp: number) => void) | null,
    spawnHitFn: null as ((crit: boolean) => void) | null,
    spawnDefeatFn: null as (() => void) | null,
  });

  liveRef.current.hpPct = hpPct;

  // React to HP Phase changes instantly without rebuilding Three.js scene!
  useEffect(() => {
    const st = liveRef.current;
    st.applyPhaseFn?.(hpPct);
    if (hpPct <= 0 && !st.isDefeated) {
      st.isDefeated = true;
      st.defeatTimer = 0.01;
      st.spawnDefeatFn?.();
    } else if (hpPct > 0 && st.isDefeated) {
      st.isDefeated = false;
      st.defeatTimer = 0;
    }
  }, [hpPct]);

  // React to Hit FX
  useEffect(() => {
    if (hitSeq <= 0) return;
    liveRef.current.hitTimer = 1.0;
    liveRef.current.spawnHitFn?.(isCrit);
    if (damageText) {
      setFloatingPop({ id: hitSeq, text: damageText, isCrit });
      const tm = window.setTimeout(() => setFloatingPop(null), 900);
      return () => window.clearTimeout(tm);
    }
  }, [hitSeq, damageText, isCrit]);

  // React to Boss Counter-Attack (missSeq)
  useEffect(() => {
    if (missSeq <= 0) return;
    liveRef.current.attackTimer = 1.0;
    setFloatingPop({ id: Date.now(), text: 'ATAQUE DO BOSS!', isCrit: false, isCounter: true });
    const tm = window.setTimeout(() => setFloatingPop(null), 950);
    return () => window.clearTimeout(tm);
  }, [missSeq]);

  // Initialize Three.js WebGL InstancedMesh Scene (only for Nessie flagship model!)
  useEffect(() => {
    if (variant !== 'nessie') return;
    const container = mountRef.current;
    if (!container) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const rig = buildNessieVoxelRig();
    setVoxelCount(rig.totalVoxels);
    const s = rig.voxelSize;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Atmospheric Scottish Moonlit Twilight Backdrop Texture (Normal vs Fury!)
    const makeSkyTex = (furyMode: boolean) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const g = c.getContext('2d');
      if (g) {
        const bg = g.createLinearGradient(0, 0, 0, 512);
        if (furyMode) {
          bg.addColorStop(0, '#0f0612');
          bg.addColorStop(0.45, '#2b0d1f');
          bg.addColorStop(0.72, '#4a1428');
          bg.addColorStop(1, '#140812');
        } else {
          bg.addColorStop(0, '#091422');
          bg.addColorStop(0.42, '#10263a');
          bg.addColorStop(0.7, '#1d4558');
          bg.addColorStop(1, '#091826');
        }
        g.fillStyle = bg;
        g.fillRect(0, 0, 512, 512);

        // Soft moonlit mist halo behind Nessie's neck arch (makes silhouette pop!)
        const halo = g.createRadialGradient(246, 265, 18, 246, 265, 215);
        if (furyMode) {
          halo.addColorStop(0, 'rgba(255, 72, 102, 0.42)');
          halo.addColorStop(0.5, 'rgba(180, 32, 68, 0.16)');
          halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          halo.addColorStop(0, 'rgba(116, 224, 214, 0.34)');
          halo.addColorStop(0.48, 'rgba(54, 146, 160, 0.14)');
          halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        g.fillStyle = halo;
        g.fillRect(0, 0, 512, 512);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const skyTexNormal = makeSkyTex(false);
    const skyTexFury = makeSkyTex(true);

    // Scene & Atmospheric Scottish Loch Mist
    const scene = new THREE.Scene();
    const fogColorNormal = new THREE.Color(0x11283b);
    const fogColorFury = new THREE.Color(0x280d1d);
    scene.background = skyTexNormal;
    const fog = new THREE.FogExp2(fogColorNormal.getHex(), 0.027);
    scene.fog = fog;

    // Camera framed generously so full coils + tall neck arch + curved horn tips command the stage!
    const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.2, 120);
    camera.position.set(0.5, 3.9, 14.9);
    camera.lookAt(0.2, 3.05, 0);

    // Cinematic 4-Light Rig (Cool Moonlight Bounce + Key Shadow + Crisp Emerald Rim + Eye Glow)
    const hemi = new THREE.HemisphereLight(0xb2ecf5, 0x0f2133, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.35);
    keyLight.position.set(10, 18, 14);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 45;
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 11;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x52ffd0, 2.6);
    rimLight.position.set(-13, 12, -12);
    scene.add(rimLight);

    const eyeLight = new THREE.PointLight(0x45ffbe, 3.2, 14);
    eyeLight.position.set(1.6, 4.9, 2.6);
    scene.add(eyeLight);

    // Shared geometries & PBR materials
    const voxelGeo = new THREE.BoxGeometry(s * 0.985, s * 0.985, s * 0.985);
    const solidMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.14,
    });
    const envMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.58,
      metalness: 0.2,
    });
    const emissiveMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });

    // Root turntable group (rotates smoothly when dragging 3D!)
    const rootGroup = new THREE.Group();
    rootGroup.position.set(0, -0.3, 0);
    scene.add(rootGroup);

    // Build all articulated InstancedMesh bundles
    const envB = createPartBundle(rig.parts.env, voxelGeo, envMat, emissiveMat, s, true);
    rootGroup.add(envB.group);

    // Large seamless dark loch water plane melting smoothly into the distant misty twilight fog
    const waterPlaneGeo = new THREE.CircleGeometry(42, 48);
    const waterPlaneMat = new THREE.MeshStandardMaterial({
      color: 0x091c2b,
      roughness: 0.48,
      metalness: 0.22,
    });
    const waterPlane = new THREE.Mesh(waterPlaneGeo, waterPlaneMat);
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.position.y = -0.11;
    waterPlane.receiveShadow = true;
    rootGroup.add(waterPlane);

    const bossRoot = new THREE.Group();
    rootGroup.add(bossRoot);

    const bodyB = createPartBundle(rig.parts.body, voxelGeo, solidMat, emissiveMat, s);
    const neckLB = createPartBundle(rig.parts.neckLower, voxelGeo, solidMat, emissiveMat, s);
    const neckUB = createPartBundle(rig.parts.neckUpper, voxelGeo, solidMat, emissiveMat, s);
    const headB = createPartBundle(rig.parts.head, voxelGeo, solidMat, emissiveMat, s);
    const jawB = createPartBundle(rig.parts.jaw, voxelGeo, solidMat, emissiveMat, s);
    const tailB = createPartBundle(rig.parts.tail, voxelGeo, solidMat, emissiveMat, s);

    // Wire hierarchical articulated bone pivots!
    const subPivot = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [
      (a[0] - b[0]) * s,
      (a[1] - b[1]) * s,
      (a[2] - b[2]) * s,
    ];

    bossRoot.add(bodyB.group);
    neckLB.group.position.set(...subPivot(rig.parts.neckLower.pivot, rig.parts.body.pivot));
    bodyB.group.add(neckLB.group);

    neckUB.group.position.set(...subPivot(rig.parts.neckUpper.pivot, rig.parts.neckLower.pivot));
    neckLB.group.add(neckUB.group);

    const headBaseRot: [number, number, number] = rig.parts.head.baseRotation || [0, 0, 0];
    headB.group.position.set(...subPivot(rig.parts.head.pivot, rig.parts.neckUpper.pivot));
    headB.group.rotation.set(headBaseRot[0], headBaseRot[1], headBaseRot[2]);
    neckUB.group.add(headB.group);

    // Jaw pivot is already in local head coordinates for clean anatomical Z-axis hinge!
    jawB.group.position.set(
      rig.parts.jaw.pivot[0] * s,
      rig.parts.jaw.pivot[1] * s,
      rig.parts.jaw.pivot[2] * s
    );
    headB.group.add(jawB.group);

    tailB.group.position.set(
      rig.parts.tail.pivot[0] * s,
      rig.parts.tail.pivot[1] * s,
      rig.parts.tail.pivot[2] * s
    );
    bossRoot.add(tailB.group);

    const bossBundles = [bodyB, neckLB, neckUB, headB, jawB, tailB];

    // 3D Energy Slash Arc Plane (flashes across Nessie on Hit!)
    const slashGeo = new THREE.PlaneGeometry(7.2, 0.34);
    const slashMat = new THREE.MeshBasicMaterial({
      color: 0xffe066,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    const slashMesh = new THREE.Mesh(slashGeo, slashMat);
    slashMesh.position.set(0.3, 3.3, 2.4);
    slashMesh.rotation.z = -0.58;
    rootGroup.add(slashMesh);

    // High-Performance 3D Particle Pool (Single InstancedMesh for Mist, Drops, Sparks, Fury Aura & Shatter!)
    const partGeo = new THREE.BoxGeometry(s * 0.85, s * 0.85, s * 0.85);
    const partMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const particleMesh = new THREE.InstancedMesh(partGeo, partMat, MAX_PARTICLES);
    particleMesh.frustumCulled = false;
    rootGroup.add(particleMesh);

    const particles: ParticleObj[] = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: -99,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      scale: 0,
      life: 0,
      maxLife: 1,
      gravity: 0,
      color: new THREE.Color(0xffffff),
    }));

    const spawnParticle = (cfg: Omit<ParticleObj, 'active' | 'life'>) => {
      const slot = particles.find((p) => !p.active);
      if (!slot) return;
      Object.assign(slot, cfg, { active: true, life: 0 });
    };

    // Update ALL 4 Damage Phases cleanly via InstancedMesh transforms & colors!
    const applyPhaseVisuals = (hp: number) => {
      const wounded = hp <= 74;
      const broken = hp <= 49;
      const fury = hp <= 25 && hp > 0;

      // Update Lighting & Atmospheric Sky per Phase
      scene.background = fury ? skyTexFury : skyTexNormal;
      fog.color.copy(fury ? fogColorFury : fogColorNormal);
      waterPlaneMat.color.setHex(fury ? 0x1b0b16 : 0x091c2b);
      rimLight.color.setHex(fury ? 0xff2e54 : broken ? 0xf9735b : 0x52ffd0);
      rimLight.intensity = fury ? 3.6 : 2.6;
      eyeLight.color.setHex(fury ? 0xff2244 : wounded ? 0xf59e0b : 0x45ffbe);
      eyeLight.intensity = fury ? 4.8 : 3.2;

      for (const b of bossBundles) {
        // 1. Solid voxels: hide broken horn tip / dorsal spine tips in Phase 3+!
        for (let i = 0; i < b.solidVoxels.length; i++) {
          const v = b.solidVoxels[i];
          const isSnappedOff = broken && v.tag === 'breakable';
          DUMMY.position.set(v.x * s, v.y * s, v.z * s);
          DUMMY.rotation.set(0, 0, 0);
          DUMMY.scale.setScalar(isSnappedOff ? 0 : 1);
          DUMMY.updateMatrix();
          b.solidMesh.setMatrixAt(i, DUMMY.matrix);

          if (v.tag === 'crack' && wounded) {
            TMP_COLOR.setHex(fury ? 0xff1e42 : 0xd9381e);
          } else {
            TMP_COLOR.setHex(v.color);
          }
          b.solidMesh.setColorAt(i, TMP_COLOR);
        }
        b.solidMesh.instanceMatrix.needsUpdate = true;
        if (b.solidMesh.instanceColor) b.solidMesh.instanceColor.needsUpdate = true;

        // 2. Emissive voxels: eyes (emerald -> scarlet), glowing cracks (Phase 2+), woundCore (Phase 3+)!
        if (b.emissiveMesh) {
          for (let i = 0; i < b.emissiveVoxels.length; i++) {
            const v = b.emissiveVoxels[i];
            let show = true;
            let hex = v.color;
            if (v.tag === 'eye') {
              hex = fury ? 0xff1f4b : broken ? 0xffa62b : v.color;
            } else if (v.tag === 'eyeCore') {
              hex = fury ? 0xffe4e6 : broken ? 0xfff3c4 : v.color;
            } else if (v.tag === 'crack') {
              show = wounded;
              hex = fury ? 0xff2a55 : 0xff6b2b;
            } else if (v.tag === 'woundCore') {
              show = broken;
              hex = fury ? 0xff1e42 : 0xdc2626;
            }
            DUMMY.position.set(v.x * s, v.y * s, v.z * s);
            DUMMY.rotation.set(0, 0, 0);
            const scaleAmt = v.tag === 'eye' || v.tag === 'eyeCore' ? 1.14 : 1.05;
            DUMMY.scale.setScalar(show ? scaleAmt : 0);
            DUMMY.updateMatrix();
            b.emissiveMesh.setMatrixAt(i, DUMMY.matrix);
            TMP_COLOR.setHex(hex);
            b.emissiveMesh.setColorAt(i, TMP_COLOR);
          }
          b.emissiveMesh.instanceMatrix.needsUpdate = true;
          if (b.emissiveMesh.instanceColor) b.emissiveMesh.instanceColor.needsUpdate = true;
        }
      }
    };

    const spawnHitParticles = (crit: boolean) => {
      const count = crit ? 62 : 38;
      const palette = crit
        ? [0xff2e54, 0xdc2626, 0xb91c1c, 0xffe066, 0xff7b54]
        : [0xef4444, 0xdc2626, 0x991b1b, 0x5ef0c1];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * (crit ? 4.8 : 3.2);
        spawnParticle({
          x: (Math.random() - 0.5) * 2.2,
          y: 2.2 + Math.random() * 2.8,
          z: 0.4 + (Math.random() - 0.5) * 1.6,
          vx: Math.cos(ang) * spd,
          vy: 1.5 + Math.random() * 4.2,
          vz: Math.sin(ang) * spd + 0.6,
          scale: 0.55 + Math.random() * 0.75,
          maxLife: 0.7 + Math.random() * 0.6,
          gravity: 11.5,
          color: new THREE.Color(palette[i % palette.length]),
        });
      }
    };

    const spawnDefeatExplosion = () => {
      const palette = [0x2d6d64, 0x1c4240, 0xded3bb, 0xff2e54, 0xffe066, 0x5eead4];
      for (let i = 0; i < 160; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.0 + Math.random() * 6.5;
        spawnParticle({
          x: (Math.random() - 0.5) * 4.0,
          y: 0.8 + Math.random() * 5.0,
          z: (Math.random() - 0.5) * 3.0,
          vx: Math.cos(ang) * spd,
          vy: 2.5 + Math.random() * 6.2,
          vz: Math.sin(ang) * spd,
          scale: 0.85 + Math.random() * 1.1,
          maxLife: 1.4 + Math.random() * 0.9,
          gravity: 13.0,
          color: new THREE.Color(palette[i % palette.length]),
        });
      }
    };

    liveRef.current.applyPhaseFn = applyPhaseVisuals;
    liveRef.current.spawnHitFn = spawnHitParticles;
    liveRef.current.spawnDefeatFn = spawnDefeatExplosion;
    applyPhaseVisuals(liveRef.current.hpPct);

    // ResizeObserver for crisp layout on desktop + mobile (frames full boss + sharp eyes & jaw on narrow phones!)
    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width || container.clientWidth || 300));
      const h = Math.max(170, Math.round(rect.height || container.clientHeight || height));
      const aspect = w / h;
      camera.aspect = aspect;
      const portraitPull = aspect < 1.15 ? 14.9 * Math.min(1.22, 1.1 / Math.max(0.75, aspect)) : 14.9;
      camera.position.set(aspect < 1.15 ? 0.35 : 0.5, aspect < 1.15 ? 3.85 : 3.9, portraitPull);
      camera.lookAt(0.2, 3.05, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.render(scene, camera);
    };
    handleResize();
    const initResizeRaf = requestAnimationFrame(handleResize);
    const initResizeTimer = window.setTimeout(handleResize, 140);
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Main 60fps Animation Loop
    let rafId = 0;
    let lastNow = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const t = now * 0.001;
      const st = liveRef.current;
      const hp = st.hpPct;
      const wounded = hp <= 74;
      const broken = hp <= 49;
      const fury = hp <= 25 && hp > 0;

      // Smooth damped drag-to-orbit turntable
      st.yaw += (st.targetYaw - st.yaw) * Math.min(1, dt * 10);
      st.pitch += (st.targetPitch - st.pitch) * Math.min(1, dt * 10);
      const autoIdleYaw = reduceMotion || st.dragging ? 0 : Math.sin(t * 0.45) * 0.14;
      rootGroup.rotation.y = st.yaw + autoIdleYaw;
      rootGroup.rotation.x = st.pitch;

      // Decay combat timers
      st.hitTimer = Math.max(0, st.hitTimer - dt * 2.6);
      st.attackTimer = Math.max(0, st.attackTimer - dt * 1.55);

      // Brief Hit Flash Emissive Pulse
      if (st.hitTimer > 0.35) {
        solidMat.emissive.setHex(0x881326);
        solidMat.emissiveIntensity = (st.hitTimer - 0.35) * 1.35;
      } else {
        solidMat.emissive.setHex(0x000000);
        solidMat.emissiveIntensity = 0;
      }

      // 3D Energy Slash Arc animation
      if (st.hitTimer > 0.1) {
        slashMat.opacity = Math.min(1, st.hitTimer * 1.3);
        const prog = 1 - st.hitTimer;
        slashMesh.scale.set(0.35 + prog * 1.15, Math.max(0.1, st.hitTimer * 1.4), 1);
      } else {
        slashMat.opacity = 0;
      }

      // Defeat collapse vs Living Articulated Animations
      if (st.isDefeated) {
        st.defeatTimer = Math.min(1, st.defeatTimer + dt * 1.1);
        const p = st.defeatTimer;
        bossRoot.position.y = -p * 5.8;
        bossRoot.rotation.z = p * 0.55;
        bossRoot.scale.setScalar(Math.max(0.01, 1 - p * 0.92));
      } else {
        bossRoot.scale.setScalar(1);
        const speed = fury ? 4.4 : broken ? 2.7 : 1.75;
        const motionAmp = reduceMotion ? 0.15 : 1;

        // Attack lunge curve: pull back -> snap forward toward camera -> recover!
        let lungeZ = 0;
        let lungePitch = 0;
        let attackJaw = 0;
        if (st.attackTimer > 0) {
          const ap = 1 - st.attackTimer; // 0 -> 1
          if (ap < 0.3) {
            const k = ap / 0.3;
            lungeZ = -k * 1.2;
            lungePitch = -k * 0.25;
            attackJaw = k * 0.5;
          } else if (ap < 0.62) {
            const k = (ap - 0.3) / 0.32;
            lungeZ = -1.2 + Math.sin(k * Math.PI) * 3.8;
            lungePitch = -0.25 + k * 0.55;
            attackJaw = 0.52;
          } else {
            const k = (ap - 0.62) / 0.38;
            lungeZ = (1 - k) * 0.5;
            lungePitch = (1 - k) * 0.2;
            attackJaw = (1 - k) * 0.45;
          }
        }

        // Recoil shake on Hit!
        const recoilZ = -Math.sin(st.hitTimer * Math.PI) * 1.15;
        const recoilX = st.hitTimer > 0.05 ? Math.sin(t * 75) * st.hitTimer * 0.38 : 0;
        const furyJitter = fury && !reduceMotion ? Math.sin(t * 38) * 0.05 : 0;

        bossRoot.position.set(recoilX + furyJitter, Math.sin(t * speed) * 0.16 * motionAmp, lungeZ + recoilZ);
        bossRoot.rotation.set(lungePitch - st.hitTimer * 0.22, 0, Math.sin(t * speed * 0.7) * 0.04 * motionAmp);

        // Articulated Bone Chain Motion (Respiração Parado + Fury Agitation!)
        neckLB.group.rotation.z = Math.sin(t * speed) * 0.065 * motionAmp;
        neckLB.group.rotation.x = Math.cos(t * speed * 0.85) * 0.045 * motionAmp;
        neckUB.group.rotation.z = Math.sin(t * speed - 0.7) * 0.08 * motionAmp;
        neckUB.group.rotation.x = Math.sin(t * speed * 0.9) * 0.05 * motionAmp;
        headB.group.rotation.x = headBaseRot[0] + Math.sin(t * speed - 1.1) * 0.055 * motionAmp;
        headB.group.rotation.y = headBaseRot[1] + Math.cos(t * speed * 0.65) * 0.08 * motionAmp;
        headB.group.rotation.z = headBaseRot[2] + Math.sin(t * speed * 0.85) * 0.04 * motionAmp + st.hitTimer * 0.25;

        // Articulated Lower Jaw Chomp (menacing half-open snarl showing fangs + crimson throat, wide bite on Attack!)
        const idleJaw = (fury ? 0.32 : 0.17) + Math.abs(Math.sin(t * speed * 0.9)) * (fury ? 0.22 : 0.09);
        jawB.group.rotation.z = -(idleJaw + attackJaw) * motionAmp;

        // Sweeping Spiked Tail Wag
        tailB.group.rotation.y = Math.sin(t * speed * 1.1) * 0.22 * motionAmp;
        tailB.group.rotation.z = Math.cos(t * speed * 0.9) * 0.1 * motionAmp;

        // Subtle Fury Pulsing Eye Light
        if (fury) {
          eyeLight.intensity = 3.6 + Math.sin(t * 14) * 1.4;
        }
      }

      // Ambient Themed Particles (Loch Mist / Wounded Crimson Drops / Fury Orbiting Energy!)
      if (!reduceMotion && !st.isDefeated) {
        if (Math.random() < (fury ? 0.45 : broken ? 0.28 : 0.14)) {
          if (fury && Math.random() < 0.65) {
            spawnParticle({
              x: 0,
              y: 0,
              z: 0,
              vx: 0,
              vy: 1.6 + Math.random() * 1.2,
              vz: 0,
              scale: 0.48 + Math.random() * 0.35,
              maxLife: 1.3,
              gravity: 0,
              color: new THREE.Color(Math.random() < 0.6 ? 0xff2244 : 0xffaa00),
              isOrbit: true,
              orbitAngle: Math.random() * Math.PI * 2,
              orbitRadius: 2.2 + Math.random() * 1.6,
              orbitY: 0.3 + Math.random() * 2.0,
            });
          } else if (wounded && Math.random() < (broken ? 0.72 : 0.45)) {
            // Stylized crimson voxel droplets dripping into the loch (no realistic gore!)
            spawnParticle({
              x: (Math.random() - 0.5) * 2.8,
              y: 1.8 + Math.random() * 3.2,
              z: (Math.random() - 0.5) * 2.0,
              vx: (Math.random() - 0.5) * 0.4,
              vy: -0.2,
              vz: (Math.random() - 0.5) * 0.4,
              scale: 0.36 + Math.random() * 0.26,
              maxLife: 1.0,
              gravity: 7.5,
              color: new THREE.Color(Math.random() < 0.5 ? 0xdc2626 : 0xff2e54),
            });
          } else {
            // Soft rising Scottish Loch mist & emerald bioluminescent spores
            spawnParticle({
              x: (Math.random() - 0.5) * 8.5,
              y: 0.15,
              z: (Math.random() - 0.5) * 6.5,
              vx: (Math.random() - 0.5) * 0.35,
              vy: 0.55 + Math.random() * 0.75,
              vz: (Math.random() - 0.5) * 0.35,
              scale: 0.32 + Math.random() * 0.3,
              maxLife: 2.2,
              gravity: -0.15,
              color: new THREE.Color(Math.random() < 0.55 ? 0x5eead4 : 0xcffafe),
            });
          }
        }
      }

      // Step & upload Particle InstancedMesh
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const pt = particles[i];
        if (!pt.active) {
          DUMMY.position.set(0, -100, 0);
          DUMMY.scale.setScalar(0);
          DUMMY.updateMatrix();
          particleMesh.setMatrixAt(i, DUMMY.matrix);
          continue;
        }
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          pt.active = false;
          DUMMY.scale.setScalar(0);
          DUMMY.updateMatrix();
          particleMesh.setMatrixAt(i, DUMMY.matrix);
          continue;
        }
        if (pt.isOrbit && pt.orbitAngle !== undefined && pt.orbitRadius !== undefined && pt.orbitY !== undefined) {
          pt.orbitAngle += dt * 4.5;
          pt.orbitY += pt.vy * dt;
          pt.x = Math.cos(pt.orbitAngle) * pt.orbitRadius;
          pt.z = Math.sin(pt.orbitAngle) * pt.orbitRadius;
          pt.y = pt.orbitY;
        } else {
          pt.vy -= pt.gravity * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.z += pt.vz * dt;
          if (pt.y < 0.05 && pt.gravity > 0) {
            pt.y = 0.05;
            pt.vy *= -0.28;
            pt.vx *= 0.6;
            pt.vz *= 0.6;
          }
        }
        const fade = Math.max(0, 1 - pt.life / pt.maxLife);
        DUMMY.position.set(pt.x, pt.y, pt.z);
        DUMMY.rotation.set(pt.life * 4, pt.life * 3, 0);
        DUMMY.scale.setScalar(pt.scale * fade);
        DUMMY.updateMatrix();
        particleMesh.setMatrixAt(i, DUMMY.matrix);
        particleMesh.setColorAt(i, pt.color);
      }
      particleMesh.instanceMatrix.needsUpdate = true;
      if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(initResizeRaf);
      window.clearTimeout(initResizeTimer);
      cancelAnimationFrame(rafId);
      ro.disconnect();
      liveRef.current.applyPhaseFn = null;
      liveRef.current.spawnHitFn = null;
      liveRef.current.spawnDefeatFn = null;
      skyTexNormal.dispose();
      skyTexFury.dispose();
      waterPlaneGeo.dispose();
      waterPlaneMat.dispose();
      voxelGeo.dispose();
      partGeo.dispose();
      slashGeo.dispose();
      solidMat.dispose();
      envMat.dispose();
      emissiveMat.dispose();
      partMat.dispose();
      slashMat.dispose();
      renderer.dispose();
    };
  }, [variant]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;
    liveRef.current.dragging = true;
    liveRef.current.didDrag = false;
    liveRef.current.dragAxis = null;
    liveRef.current.startX = e.clientX;
    liveRef.current.startY = e.clientY;
    liveRef.current.lastX = e.clientX;
    liveRef.current.lastY = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!interactive || !liveRef.current.dragging) return;
    const totalDx = e.clientX - liveRef.current.startX;
    const totalDy = e.clientY - liveRef.current.startY;
    // On touch devices, yield immediately to native vertical page scroll when swiping vertically!
    if (e.pointerType === 'touch' && liveRef.current.dragAxis === null) {
      if (Math.hypot(totalDx, totalDy) > 6) {
        liveRef.current.dragAxis = Math.abs(totalDy) > Math.abs(totalDx) * 1.1 ? 'v' : 'h';
      } else {
        return;
      }
    }
    if (liveRef.current.dragAxis === 'v') {
      liveRef.current.dragging = false;
      return;
    }
    const dx = e.clientX - liveRef.current.lastX;
    const dy = e.clientY - liveRef.current.lastY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) liveRef.current.didDrag = true;
    liveRef.current.targetYaw += dx * 0.012;
    if (e.pointerType !== 'touch') {
      liveRef.current.targetPitch = Math.max(-0.22, Math.min(0.45, liveRef.current.targetPitch + dy * 0.006));
    }
    liveRef.current.lastX = e.clientX;
    liveRef.current.lastY = e.clientY;
  };

  const handlePointerUp = () => {
    if (!interactive) return;
    const wasClick = liveRef.current.dragging && !liveRef.current.didDrag;
    liveRef.current.dragging = false;
    liveRef.current.dragAxis = null;
    if (wasClick && onPoke) onPoke();
  };

  const stageLabel =
    hpPct <= 0
      ? 'DERROTADO'
      : hpPct <= 25
        ? 'FASE 4 · FÚRIA FINAL'
        : hpPct <= 49
          ? 'FASE 3 · SANGRANDO'
          : hpPct <= 74
            ? 'FASE 2 · FERIDO'
            : 'FASE 1 · INTACTO';

  const stageColor =
    hpPct <= 25 && hpPct > 0
      ? '#ff4d6d'
      : hpPct <= 49
        ? '#fb923c'
        : hpPct <= 74
          ? '#ffd866'
          : '#5ef0c1';

  // Clean preview placeholder for bosses #2–#8 until Nic approves Boss #1 (Nessie) quality benchmark!
  if (variant !== 'nessie') {
    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height,
          borderRadius: 18,
          background: 'radial-gradient(circle at center, rgba(30, 42, 74, 0.9), #090e1c)',
          border: `1.5px solid ${accent}66`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: 20,
          textAlign: 'center',
        }}
      >
        <img
          src={`/bosses/${variant}.jpg`}
          alt={variant}
          style={{
            width: Math.min(190, height - 90),
            height: Math.min(190, height - 90),
            borderRadius: 18,
            objectFit: 'cover',
            border: `2px solid ${accent}`,
            boxShadow: `0 12px 32px ${accent}44`,
          }}
        />
        <span className="pill pill-voice">
          Arte conceito · Escultura 3D Voxel em produção após aprovação do Nessie
        </span>
      </div>
    );
  }

  return (
    <div
      className={interactive ? 'boss-canvas-shell' : undefined}
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: 18,
        overflow: 'hidden',
        border: `1.5px solid ${hpPct <= 25 && hpPct > 0 ? '#ff3b5c' : `${accent}66`}`,
        background: '#07111c',
        cursor: interactive ? 'grab' : 'default',
        touchAction: 'pan-y',
        userSelect: 'none',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        liveRef.current.dragging = false;
        liveRef.current.dragAxis = null;
      }}
      onPointerLeave={() => {
        liveRef.current.dragging = false;
        liveRef.current.dragAxis = null;
      }}
      title={interactive ? 'Arraste para girar 360° em 3D · Clique para testar golpe!' : undefined}
    >
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* Top-Left Crisp Stage Badge */}
      <div
        className="mono boss-stage-badge"
        style={{
          position: 'absolute',
          left: 12,
          top: 10,
          padding: '4px 10px',
          borderRadius: 999,
          background: 'rgba(7, 15, 26, 0.78)',
          border: `1px solid ${stageColor}66`,
          color: stageColor,
          fontSize: 11.5,
          fontWeight: 800,
          pointerEvents: 'none',
          backdropFilter: 'blur(6px)',
        }}
      >
        {stageLabel}
        <span className="desktop-only"> · {voxelCount.toLocaleString('pt-BR')} voxels</span>
      </div>

      {/* Floating Damage / Counter Popup */}
      {floatingPop && (
        <div
          key={floatingPop.id}
          className="boss-dmg-float"
          style={{
            top: '28%',
            fontSize: floatingPop.isCrit ? 26 : 20,
            color: floatingPop.isCounter ? '#ff5d73' : floatingPop.isCrit ? '#ffe066' : '#ff4d6d',
          }}
        >
          {floatingPop.text}
        </div>
      )}
    </div>
  );
};
