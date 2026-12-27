/**
 * Flagship High-Resolution Micro-Voxel Sculpt for Boss #1: Monstro do Lago Ness (Nessie)
 * Original voxel sculpture inspired by Dueto Quest's own concept art (public/bosses/nessie.jpg).
 *
 * Highlights:
 * - 2x finer micro-voxel grid (voxelSize = 0.145) with automatic hidden-interior face culling
 *   so surface detail is razor-sharp while GPU instance count stays lean for locked 60fps!
 * - Iconic graceful S-curve sea-dragon silhouette (broad armored belly plates -> arched neck ->
 *   symmetric sculpted dragon skull with glowing emerald eyes, separated fangs, curved ribbed horns,
 *   webbed cheek frills & continuous serrated dorsal crest).
 * - Rich 4-tone shaded palettes per material (scales, chevron belly armor, bone horns, webbed fins,
 *   loch water, surging foam plumes, misty Scottish Highland cliffs & pines).
 * - Structural damage tags ('crack', 'breakable', 'woundCore', 'eye') for 4 dramatically distinct phases.
 */

export type VoxelTag =
  | 'normal'
  | 'eye'
  | 'eyeCore'
  | 'glow'
  | 'crack'
  | 'breakable'
  | 'woundCore'
  | 'foam';

export interface SculptVoxel {
  x: number;
  y: number;
  z: number;
  color: number;
  tag: VoxelTag;
}

export interface RigPartSpec {
  id: 'body' | 'neckLower' | 'neckUpper' | 'head' | 'jaw' | 'tail' | 'env';
  pivot: [number, number, number]; // world-space voxel-grid pivot
  baseRotation?: [number, number, number]; // optional resting Euler rotation [x,y,z]
  voxels: SculptVoxel[]; // coordinates relative to pivot
}

export interface NessieRigBlueprint {
  voxelSize: number;
  parts: Record<RigPartSpec['id'], RigPartSpec>;
  totalVoxels: number;
}

// 4-tone rich painterly palettes per material
const SCALE_DARK = [0x0f2529, 0x163438, 0x1e4446, 0x265454];
const SCALE_MID = [0x1c4244, 0x265857, 0x326f6a, 0x3f877e];
const SCALE_HI = [0x31726b, 0x418c81, 0x56a898, 0x73c4b0];
const SCALE_RIDGE = [0x4c9487, 0x67b3a2, 0x8ad1be, 0xb2e8d6];
const BELLY_LIGHT = [0x8b997e, 0xa7b597, 0xc3d0b0, 0xdce6c8];
const BELLY_CREASE = [0x4a5748, 0x5d6c58, 0x708069];
const HORN_DARK = [0x4a3f33, 0x665847, 0x85745e];
const HORN_LIGHT = [0xa8967b, 0xc7b698, 0xe3d5ba, 0xf5ebd6];
const FIN_WEB = [0x15373c, 0x1f4f52, 0x2d6c69, 0x3e8c81];
const FIN_SPINE = [0x7e6b3d, 0xa89052, 0xd1b86d, 0xf0da8c];
const WATER_DEEP = [0x0b1f30, 0x102c42, 0x163b54, 0x1e4c69];
const FOAM_LIGHT = [0x89e2e6, 0xbef6f7, 0xe2fbfc, 0xf7ffff];
const CLIFF_ROCK = [0x172738, 0x1f3448, 0x294359, 0x35536b];
const PINE_FOLIAGE = [0x142f30, 0x1c413e, 0x26544c, 0x32695b];

function hash3(x: number, y: number, z: number): number {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return Math.abs(h ^ (h >> 16));
}

function pickTone(palette: number[], x: number, y: number, z: number, bias = 0.5): number {
  const n = (hash3(x, y, z) % 100) / 100;
  const clamped = Math.max(0, Math.min(0.999, n * 0.45 + bias * 0.55));
  return palette[Math.floor(clamped * palette.length)];
}

type Vec3 = [number, number, number];

function evalCatmullRom(pts: Vec3[], t: number): Vec3 {
  const n = pts.length - 1;
  const scaled = Math.max(0, Math.min(n - 0.0001, t * n));
  const idx = Math.floor(scaled);
  const u = scaled - idx;
  const p0 = pts[Math.max(0, idx - 1)];
  const p1 = pts[idx];
  const p2 = pts[Math.min(n, idx + 1)];
  const p3 = pts[Math.min(n, idx + 2)];
  const u2 = u * u;
  const u3 = u2 * u;
  const out: Vec3 = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    out[c] =
      0.5 *
      (2 * p1[c] +
        (-p0[c] + p2[c]) * u +
        (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u2 +
        (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * u3);
  }
  return out;
}

function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function norm3(v: Vec3): Vec3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
function cross3(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

class VoxelGrid {
  private map = new Map<string, SculptVoxel>();

  set(x: number, y: number, z: number, color: number, tag: VoxelTag = 'normal', overwrite = true) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (!overwrite && this.map.has(key)) return;
    this.map.set(key, { x: ix, y: iy, z: iz, color, tag });
  }

  delete(x: number, y: number, z: number) {
    this.map.delete(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
  }

  fillEllipsoid(
    cx: number,
    cy: number,
    cz: number,
    rx: number,
    ry: number,
    rz: number,
    colorFn: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => { color: number; tag?: VoxelTag } | null
  ) {
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    const z0 = Math.floor(cz - rz);
    const z1 = Math.ceil(cz + rz);
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
          const nx = (x - cx) / Math.max(0.45, rx);
          const ny = (y - cy) / Math.max(0.45, ry);
          const nz = (z - cz) / Math.max(0.45, rz);
          if (nx * nx + ny * ny + nz * nz <= 1.0) {
            const res = colorFn(x, y, z, nx, ny, nz);
            if (res) this.set(x, y, z, res.color, res.tag || 'normal');
          }
        }
      }
    }
  }

  /**
   * Automatic hidden-interior voxel culler!
   * Drops voxels completely enclosed on all 6 sides by permanent solid voxels,
   * while ALWAYS preserving 'woundCore', 'eye', 'eyeCore', 'crack', and neighbors of 'breakable' armor!
   */
  toArray(pivot: [number, number, number], cullInterior = true): SculptVoxel[] {
    const [px, py, pz] = pivot;
    const out: SculptVoxel[] = [];
    const dirs: Vec3[] = [
      [1, 0, 0], [-1, 0, 0],
      [0, 1, 0], [0, -1, 0],
      [0, 0, 1], [0, 0, -1],
    ];
    for (const v of this.map.values()) {
      if (cullInterior && v.tag === 'normal') {
        let enclosed = true;
        for (const [dx, dy, dz] of dirs) {
          const nb = this.map.get(`${v.x + dx},${v.y + dy},${v.z + dz}`);
          if (!nb || nb.tag === 'breakable' || nb.tag === 'woundCore') {
            enclosed = false;
            break;
          }
        }
        if (enclosed) continue;
      }
      out.push({
        x: v.x - px,
        y: v.y - py,
        z: v.z - pz,
        color: v.color,
        tag: v.tag,
      });
    }
    return out;
  }
}

export function buildNessieVoxelRig(): NessieRigBlueprint {
  const body = new VoxelGrid();
  const neckLower = new VoxelGrid();
  const neckUpper = new VoxelGrid();
  const head = new VoxelGrid();
  const jaw = new VoxelGrid();
  const tail = new VoxelGrid();
  const env = new VoxelGrid();

  // =========================================================================
  // 1. CONTINUOUS S-CURVE SEA-DRAGON SPINE (Chest -> Lower Neck -> Upper Neck Arch)
  // Matches nessie.jpg's iconic majestic swan-serpent curve!
  // =========================================================================
  const spineControl: Vec3[] = [
    [2.0, -3.0, 1.2],   // submerged chest root
    [0.5, 4.5, 2.2],    // broad plated chest surging out of water
    [-6.5, 13.5, 0.8],  // muscular S-curve sweeping left
    [-10.2, 23.5, -1.2],// sweeping upward-left peak
    [-5.2, 32.5, -0.4], // high graceful crest
    [2.2, 34.0, 1.8],   // arching over toward head
    [6.8, 30.8, 3.2],   // skull attachment!
  ];

  const neckLowerPivot = evalCatmullRom(spineControl, 0.28);
  const neckUpperPivot = evalCatmullRom(spineControl, 0.62);
  const headPivot = evalCatmullRom(spineControl, 0.96);

  const SPINE_STEPS = 105;
  for (let i = 0; i <= SPINE_STEPS; i++) {
    const t = i / SPINE_STEPS;
    const p = evalCatmullRom(spineControl, t);
    const pNext = evalCatmullRom(spineControl, Math.min(1, t + 0.015));
    const tang = norm3(sub3(pNext, p));
    // Dorsal outward normal lies mostly in XY plane (perpendicular to tangent, pointing up/left-outer!)
    const sideAxis: Vec3 = norm3(cross3(tang, [0, 0, 1])); // points outward from the curve!
    // Ensure dorsal direction points toward outer crest (negative X when rising, positive Y at top!)
    const dorsal: Vec3 = sideAxis[1] < -0.2 && t > 0.45 ? [-sideAxis[0], -sideAxis[1], -sideAxis[2]] : sideAxis;
    // Actually compute clean analytical outward normal:
    // For chest/lower neck (t < 0.55): belly faces (+0.7, -0.2, +0.65), back faces (-0.75, +0.35, -0.45)
    // For upper crest (t >= 0.55): belly faces downward (-Y, +Z), back faces upward (+Y, -X)!
    const rawBelly: Vec3 = norm3([
      (1 - t) * 0.72 + t * -0.15,
      -0.25 - t * 0.78,
      0.65 - t * 0.25,
    ]);
    const backDir: Vec3 = [-rawBelly[0], -rawBelly[1], -rawBelly[2]];

    // Smooth muscular taper from broad chest (r=6.4) -> slender upper neck (r=3.3)
    const rMain = 6.4 - t * 3.1 + Math.sin(t * Math.PI) * 0.45;
    const rLat = rMain * 0.88;

    // Assign to articulated segment with subtle overlap at joints so bending never opens seams
    const targetGrid = t < 0.30 ? body : t < 0.64 ? neckLower : neckUpper;

    targetGrid.fillEllipsoid(p[0], p[1], p[2], rMain, rMain * 0.92, rLat, (x, y, z, nx, ny, nz) => {
      if (y < -1) return null;
      const dotBelly = nx * rawBelly[0] + ny * rawBelly[1] + nz * rawBelly[2];
      const dotBack = -dotBelly;

      // Sculpted chevron armored belly plates with dark segment creases every 2.5 steps!
      if (dotBelly > 0.46 && Math.abs(nz) < 0.88) {
        const plateIdx = Math.floor(t * 28 + Math.abs(nz) * 0.7);
        const isCrease = (t * 28 + Math.abs(nz) * 0.7) % 1 < 0.22;
        return {
          color: isCrease
            ? pickTone(BELLY_CREASE, x, y, z, 0.4)
            : pickTone(BELLY_LIGHT, x, y, z, (plateIdx % 2 === 0 ? 0.82 : 0.55) + dotBelly * 0.15),
        };
      }

      // Stylized diagonal lightning-vein cracks on upper/mid flanks (ignite in Phase 2+)
      const crackWave = Math.abs(Math.sin(t * 22 + nz * 2.5) + Math.cos(y * 0.42 - x * 0.35));
      const isCrack = crackWave < 0.17 && y > 3 && dotBack > -0.1 && (hash3(x, y, z) % 3 !== 0);

      // Breakable flank armor chunks right over wound zones (snap off in Phase 3!)
      const nearChestWound = Math.hypot(x - 0, y - 8, z - 3) < 4.3 && nz > 0.1;
      const nearNeckWound = Math.hypot(x + 8.5, y - 19, z - 1.5) < 3.6 && nz > 0.05;
      const isBreakableArmor = (nearChestWound || nearNeckWound) && (nx * nx + ny * ny + nz * nz) > 0.52;

      // 4-tone directional scale lighting (bright jade ridge on top/back, deep abyssal teal underneath!)
      const scaleHighlight = Math.max(0, Math.min(1, 0.45 + ny * 0.38 + dotBack * 0.25));
      const palette = scaleHighlight > 0.72 ? SCALE_HI : scaleHighlight > 0.42 ? SCALE_MID : SCALE_DARK;
      return {
        color: pickTone(palette, x, y, z, scaleHighlight),
        tag: isBreakableArmor ? 'breakable' : isCrack ? 'crack' : 'normal',
      };
    });

    // Exposed glowing crimson crystal wound cores tucked cleanly under the 2 breakable armor zones!
    if (i === 24) {
      body.fillEllipsoid(0, 8, 2.0, 2.2, 2.4, 1.8, (x, y, z) => ({
        color: hash3(x, y, z) % 2 === 0 ? 0xe11d48 : 0x9f1239,
        tag: 'woundCore',
      }));
    }
    if (i === 52) {
      neckLower.fillEllipsoid(-8.2, 19.2, 0.8, 1.9, 2.2, 1.5, (x, y, z) => ({
        color: hash3(x, y, z) % 2 === 0 ? 0xf43f5e : 0x881337,
        tag: 'woundCore',
      }));
    }

    // CONTINUOUS SERRATED WEBBED DORSAL FIN CREST (Zero floating dots!)
    if (t > 0.07 && t < 0.94) {
      // Sawtooth spike profile: tall sweeping fins every ~12% along the neck, connected by scalloped webbing!
      const saw = (t * 9.5) % 1;
      const finBaseH = 2.6 + Math.sin(t * Math.PI) * 1.4;
      const spikeExtra = saw < 0.32 ? (saw / 0.32) * 4.4 : ((1 - saw) / 0.68) * 1.6;
      const totalFinH = finBaseH + spikeExtra;
      const isSpineRib = saw > 0.24 && saw < 0.36;

      // Step densely from embedded skin (d = -1) outward along dorsal back vector
      for (let d = 0; d <= totalFinH; d += 0.6) {
        const fx = p[0] + backDir[0] * (rMain * 0.82 + d);
        const fy = p[1] + backDir[1] * (rMain * 0.82 + d);
        const fz = p[2] + backDir[2] * (rLat * 0.72 + d * 0.45);
        const tipFrac = d / Math.max(1, totalFinH);
        const isTip = tipFrac > 0.78;
        const col = isSpineRib || isTip
          ? pickTone(FIN_SPINE, Math.round(fx), Math.round(fy), Math.round(fz), tipFrac)
          : pickTone(FIN_WEB, Math.round(fx), Math.round(fy), Math.round(fz), tipFrac);
        const tag: VoxelTag = isTip && spikeExtra > 2.2 ? 'breakable' : 'normal';
        targetGrid.set(fx, fy, fz, col, tag);
        // 2-voxel thickness at fin root for solid sculptural presence
        if (tipFrac < 0.45) {
          targetGrid.set(fx, fy, fz + (dorsal[2] >= 0 ? 0.7 : -0.7), pickTone(FIN_WEB, i, Math.round(d), 1, 0.35));
        }
      }
    }
  }

  // =========================================================================
  // 2. MASSIVE ARCHING FOREGROUND & BACKGROUND LOCH COILS (Iconic Nessie Silhouette!)
  // =========================================================================
  // Left Foreground Arching Sea-Serpent Coil
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const ang = t * Math.PI;
    const cx = -23.5 + t * 18.5;
    const cy = -1.2 + Math.sin(ang) * 11.4;
    const cz = 7.8 - t * 6.5;
    const r = 3.7 + Math.sin(ang) * 1.3;
    body.fillEllipsoid(cx, cy, cz, r, r, r * 0.95, (x, y, z, _nx, ny, nz) => {
      if (y < -1) return null;
      const isBelly = ny < -0.45 && nz > 0.2;
      if (isBelly) return { color: pickTone(BELLY_LIGHT, x, y, z, 0.6) };
      const crack = ny > 0.2 && Math.abs(Math.sin(t * 18 + nz * 3)) < 0.14;
      const shade = Math.max(0, Math.min(1, 0.45 + ny * 0.45 + nz * 0.15));
      return {
        color: pickTone(shade > 0.68 ? SCALE_HI : shade > 0.38 ? SCALE_MID : SCALE_DARK, x, y, z, shade),
        tag: crack ? 'crack' : 'normal',
      };
    });
    // Continuous serrated dorsal ridge atop left coil
    if (cy > 1.5) {
      const saw = (t * 6) % 1;
      const finH = 1.8 + (saw < 0.35 ? (saw / 0.35) * 3.2 : ((1 - saw) / 0.65) * 1.0);
      for (let h = 0; h <= finH; h += 0.65) {
        const tip = h / finH > 0.75;
        body.set(
          cx - h * 0.15,
          cy + r * 0.85 + h,
          cz - h * 0.2,
          tip ? pickTone(FIN_SPINE, i, Math.round(h), 0, 0.85) : pickTone(FIN_WEB, i, Math.round(h), 0, 0.55),
          tip && finH > 3.2 ? 'breakable' : 'normal'
        );
      }
    }
  }

  // Right Background Arching Coil breaching through mist
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const ang = t * Math.PI;
    const cx = 10.5 + t * 16.5;
    const cy = -1.2 + Math.sin(ang) * 10.2;
    const cz = -7.5 + t * 5.2;
    const r = 3.2 + Math.sin(ang) * 1.0;
    body.fillEllipsoid(cx, cy, cz, r, r, r, (x, y, z, _nx, ny) => {
      if (y < -1) return null;
      const shade = Math.max(0, Math.min(1, 0.4 + ny * 0.5));
      return { color: pickTone(shade > 0.65 ? SCALE_MID : SCALE_DARK, x, y, z, shade) };
    });
    if (cy > 1.5) {
      const saw = (t * 5) % 1;
      const finH = 1.6 + (saw < 0.35 ? (saw / 0.35) * 2.8 : 0.9);
      for (let h = 0; h <= finH; h += 0.7) {
        const tip = h / finH > 0.75;
        body.set(
          cx,
          cy + r * 0.85 + h,
          cz - h * 0.15,
          tip ? pickTone(FIN_SPINE, i, Math.round(h), 2, 0.8) : pickTone(FIN_WEB, i, Math.round(h), 2, 0.5),
          tip && finH > 3.0 ? 'breakable' : 'normal'
        );
      }
    }
  }

  // =========================================================================
  // 3. HERO SYMMETRIC SEA-DRAGON SKULL (Built cleanly in local head coordinates!)
  // Local axes: +X = forward snout, +Y = top of skull, ±Z = symmetric right/left cheeks!
  // Base rotation angles head proudly front-right & slightly downward toward viewer!
  // =========================================================================
  // Muscular cranium & occipital armor
  head.fillEllipsoid(0, 1.0, 0, 5.4, 4.4, 4.9, (x, y, z, nx, ny, nz) => {
    if (y < -2.2 && x > 1) return null; // carve clean upper palate cavity!
    const isCrack = ny > 0.25 && Math.abs(Math.sin(x * 0.7 + z * 0.6)) < 0.13;
    const hi = Math.max(0, Math.min(1, 0.48 + ny * 0.38 + nx * 0.12));
    return {
      color: pickTone(hi > 0.72 ? SCALE_HI : hi > 0.42 ? SCALE_MID : SCALE_DARK, x, y, z, hi),
      tag: isCrack ? 'crack' : 'normal',
    };
  });

  // Sculpted Tapered Dragon Snout (+X = 3 .. 14.5)
  for (let s = 0; s <= 24; s++) {
    const t = s / 24;
    const sx = 2.5 + t * 11.8;
    const sy = 0.8 - t * 0.75;
    const rz = 4.3 - t * 2.15;
    const ry = 3.0 - t * 1.15;
    head.fillEllipsoid(sx, sy, 0, 1.5, ry, rz, (x, y, z, _nx, ny, nz) => {
      if (y < -1.1) return null; // flat vaulted upper palate for clean fang rows!
      // Raised ridged nose-bridge crest along center top
      const onBridge = Math.abs(nz) < 0.32 && ny > 0.55;
      const hi = Math.max(0, Math.min(1, 0.5 + ny * 0.42));
      return {
        color: onBridge
          ? pickTone(SCALE_RIDGE, x, y, z, 0.75)
          : pickTone(hi > 0.68 ? SCALE_HI : SCALE_MID, x, y, z, hi),
      };
    });
  }

  // Sculpted armored snout ridge bumps along nose bridge
  for (let rx = 3; rx <= 13; rx += 2) {
    const ry = 3.4 - ((rx - 3) / 10) * 1.4;
    head.set(rx, ry, 0, pickTone(SCALE_RIDGE, rx, 1, 0, 0.85));
    head.set(rx, ry - 0.5, 1, pickTone(SCALE_HI, rx, 1, 1, 0.7));
    head.set(rx, ry - 0.5, -1, pickTone(SCALE_HI, rx, 1, -1, 0.7));
  }

  // Flared Sculpted Nostrils near snout tip (symmetric ±Z)
  for (const side of [-1, 1]) {
    head.set(12.2, 0.8, side * 2.1, 0x071217);
    head.set(12.8, 0.8, side * 1.8, 0x071217);
    head.set(12.0, 1.5, side * 2.2, pickTone(SCALE_RIDGE, 12, 2, side, 0.85));
    head.set(13.0, 1.4, side * 1.9, pickTone(SCALE_RIDGE, 13, 2, side, 0.85));
  }

  // DEEP SCULPTED EYE SOCKETS + MENACING ARMORED BROWS + BLAZING GLOWING EMERALD EYES (Both Sides!)
  for (const side of [-1, 1]) {
    // Carve dark armored socket rim so the glowing eye POPS like neon fire!
    for (let ex = 1; ex <= 6; ex++) {
      for (let ey = 0; ey <= 3; ey++) {
        head.set(ex, ey, side * 4.2, 0x071216);
      }
    }
    // Sweeping angry dragon brow ridge overhanging the eye (angled down toward snout!)
    for (let bx = 0; bx <= 6; bx++) {
      const browY = 3.8 - bx * 0.24;
      const browZ = side * (4.4 + (bx < 4 ? 0.8 : 0.4));
      head.set(bx, browY, browZ, pickTone(SCALE_RIDGE, bx, 4, side, 0.85));
      head.set(bx, browY + 0.8, side * (4.0 + (bx < 4 ? 0.5 : 0.2)), pickTone(SCALE_HI, bx, 5, side, 0.75));
    }
    // Armored cheekbone ridge beneath the eye
    for (let cx = 1; cx <= 5; cx++) {
      head.set(cx, -0.3, side * 4.7, pickTone(SCALE_HI, cx, 0, side, 0.7));
    }
    // BLAZING EMERALD GLOWING EYE (3x2 bright emerald + intense pure white-mint core!)
    head.set(2.2, 1.6, side * 4.7, 0x10e89b, 'eye');
    head.set(3.2, 1.6, side * 4.7, 0x5effcb, 'eye');
    head.set(4.2, 1.2, side * 4.6, 0x10e89b, 'eye');
    head.set(2.8, 1.0, side * 4.7, 0x0ed48e, 'eye');
    head.set(3.6, 1.3, side * 4.9, 0xe8fff6, 'eyeCore'); // razor-sharp glowing iris highlight!
  }

  // RAZOR-SHARP SEPARATED UPPER FANGS (Symmetric left & right rows — NO solid white block!)
  const upperFangX = [4.0, 6.2, 8.4, 10.5, 12.6, 13.8];
  for (const fx of upperFangX) {
    const t = (fx - 2.5) / 11.8;
    const fz = Math.max(1.3, 3.8 - t * 2.1);
    const isCanine = fx === 12.6 || fx === 8.4;
    for (const side of [-1, 1]) {
      head.set(fx, -1.6, side * fz, 0xf8fafc);
      if (isCanine) {
        head.set(fx, -2.5, side * fz, 0xe2e8f0); // extra-long wicked sea-dragon canine fang!
      }
    }
  }
  // Front incisor pair at snout tip
  head.set(14.0, -1.7, 0.8, 0xf8fafc);
  head.set(14.0, -1.7, -0.8, 0xf8fafc);

  // TWIN MAJESTIC CURVED RIBBED DRAGON HORNS (Sweeping back, outward & upward — Right horn breaks in Phase 3!)
  for (const side of [-1, 1]) {
    for (let k = 0; k <= 28; k++) {
      const t = k / 28;
      // Graceful S-curve horn sweeping backward (-X), fanning outward (±Z), curving up (+Y)
      const hx = -0.5 - t * 11.5;
      const hy = 3.2 + Math.sin(t * Math.PI * 0.62) * 5.2 + t * t * 5.4;
      const hz = side * (2.6 + t * 3.8 + Math.sin(t * Math.PI) * 0.9);
      const rad = Math.max(0.55, 1.65 - t * 1.15);
      // Right horn (side === 1) upper half SNAPS OFF CLEANLY in Phase 3 (Sangue)!
      const isBrokenTip = side === 1 && t > 0.44;
      const isHornStumpWound = side === 1 && t >= 0.38 && t <= 0.46;
      const ringBand = k % 4 < 2;
      const palette = ringBand ? HORN_LIGHT : HORN_DARK;

      head.fillEllipsoid(hx, hy, hz, rad, rad, rad, (x, y, z, _nx, ny) => ({
        color: isHornStumpWound
          ? 0xe11d48
          : pickTone(palette, x, y, z, Math.max(0, 0.4 + ny * 0.4 + t * 0.25)),
        tag: isBrokenTip ? 'breakable' : isHornStumpWound ? 'woundCore' : 'normal',
      }));
    }
  }

  // SWEPT-BACK AQUATIC CHEEK FRILLS (Fanned webbed dragon ear-fins on both cheeks!)
  for (const side of [-1, 1]) {
    for (let ray = 0; ray < 4; ray++) {
      const finLen = 5.5 + (ray === 1 || ray === 2 ? 2.2 : 0);
      for (let d = 0; d <= finLen; d += 0.7) {
        const tf = d / finLen;
        const fx = -1.5 - d * 1.05;
        const fy = -1.2 + ray * 1.55 - d * 0.15 + (ray - 1.5) * d * 0.22;
        const fz = side * (4.4 + d * 0.62);
        const isTip = tf > 0.78;
        head.set(
          fx,
          fy,
          fz,
          isTip ? pickTone(FIN_SPINE, ray, Math.round(d), side, 0.85) : pickTone(FIN_WEB, ray, Math.round(d), side, 0.6),
          isTip && side === 1 ? 'breakable' : 'normal'
        );
      }
    }
  }

  // Crown ridge spikes running between the two horns
  for (let sx = -4; sx <= 1; sx += 2) {
    head.set(sx, 5.2, 0, pickTone(FIN_WEB, sx, 5, 0, 0.6));
    head.set(sx - 0.8, 6.1, 0, pickTone(FIN_SPINE, sx, 6, 0, 0.85), 'breakable');
  }

  // =========================================================================
  // 4. ARTICULATED LOWER JAW (Local coords relative to jaw hinge inside head!)
  // Hinges cleanly around Z-axis (`jaw.rotation.z = -openAngle`) so bite is anatomically exact!
  // =========================================================================
  const jawLocalPivot: Vec3 = [1.4, -2.1, 0];
  for (let s = 0; s <= 20; s++) {
    const t = s / 20;
    const jx = t * 11.4;
    const jy = -0.6 - t * 0.35;
    const rz = 3.7 - t * 1.95;
    jaw.fillEllipsoid(jx, jy, 0, 1.3, 1.35 - t * 0.3, rz, (x, y, z, _nx, ny, nz) => {
      // Hollow inner mouth channel so crimson tongue shows clearly when jaw opens!
      if (y > -0.3 && Math.abs(nz) < 0.62 && x > 1.5 && x < 10.5) return null;
      const isChin = ny < -0.35;
      return {
        color: isChin
          ? pickTone(BELLY_LIGHT, x, y, z, 0.6)
          : pickTone(SCALE_DARK, x, y, z, 0.5),
      };
    });
    // Crimson inner mouth floor & muscular tongue
    if (t > 0.12 && t < 0.84) {
      for (let tz = -1; tz <= 1; tz++) {
        jaw.set(jx, -0.35, tz * 0.9, s % 3 === 0 ? 0x9f1239 : 0x7f1d2d);
      }
    }
  }
  // Spiky chin barbels under lower jaw tip (matches nessie.jpg!)
  jaw.set(9.2, -2.4, 0, pickTone(SCALE_HI, 9, -2, 0, 0.7));
  jaw.set(10.6, -2.5, 0, pickTone(FIN_SPINE, 10, -2, 0, 0.75));
  jaw.set(7.5, -2.2, 1.4, pickTone(SCALE_MID, 7, -2, 1, 0.6));
  jaw.set(7.5, -2.2, -1.4, pickTone(SCALE_MID, 7, -2, -1, 0.6));

  // Separated Lower Fangs interlocking neatly with upper teeth!
  const lowerFangX = [3.0, 5.2, 7.4, 9.6, 11.4];
  for (const fx of lowerFangX) {
    const t = fx / 11.4;
    const fz = Math.max(1.1, 3.2 - t * 1.75);
    const isCanine = fx === 11.4 || fx === 7.4;
    for (const side of [-1, 1]) {
      jaw.set(fx, 0.6, side * fz, 0xf8fafc);
      if (isCanine) jaw.set(fx, 1.35, side * fz, 0xffffff);
    }
  }

  // =========================================================================
  // 5. SWEEPING SPIKED AQUATIC TAIL (Rising behind right coil for 360° presence!)
  // =========================================================================
  const tailPivot: Vec3 = [22.5, 0.5, -6.5];
  for (let i = 0; i <= 34; i++) {
    const t = i / 34;
    const tx = tailPivot[0] + Math.sin(t * Math.PI * 0.85) * 6.5 + t * 2.8;
    const ty = tailPivot[1] + t * 18.5;
    const tz = tailPivot[2] - Math.sin(t * Math.PI) * 3.8 + t * 2.2;
    const r = Math.max(1.0, 3.4 - t * 2.3);
    tail.fillEllipsoid(tx, ty, tz, r, 1.5, r, (x, y, z, _nx, ny) => ({
      color: pickTone(ny > 0 ? SCALE_MID : SCALE_DARK, x, y, z, 0.55),
    }));
    // Broad serrated aquatic paddle fin on top half of tail!
    if (t > 0.35) {
      const span = Math.sin(((t - 0.35) / 0.65) * Math.PI) * 5.2;
      for (let f = 0; f <= span; f += 0.65) {
        const tip = f / Math.max(1, span) > 0.78;
        tail.set(
          tx + f * 0.9,
          ty + f * 0.25,
          tz - f * 0.35,
          tip ? pickTone(FIN_SPINE, i, Math.round(f), 0, 0.85) : pickTone(FIN_WEB, i, Math.round(f), 0, 0.55),
          tip ? 'breakable' : 'normal'
        );
      }
    }
  }

  // =========================================================================
  // 6. THEMED SCOTTISH LOCH NESS DIORAMA (Continuous Water + Foam Plumes + Cliffs!)
  // =========================================================================
  // Continuous solid voxel water surface (NO ugly checkerboard holes!)
  for (let x = -34; x <= 34; x++) {
    for (let z = -26; z <= 22; z++) {
      const dist = Math.hypot(x / 34, (z + 2) / 24);
      if (dist > 1.0) continue;

      const dChest = Math.hypot(x - 1.5, z - 1.8);
      const dCoilL = Math.hypot(x + 14.5, z - 4.5);
      const dCoilR = Math.hypot(x - 18.5, z + 5.0);
      const dTail = Math.hypot(x - 23.0, z + 6.5);

      const inSplashRing =
        (dChest > 5.0 && dChest < 10.2) ||
        (dCoilL > 3.2 && dCoilL < 7.8) ||
        (dCoilR > 2.8 && dCoilR < 6.8) ||
        (dTail > 2.0 && dTail < 5.2);

      // Surging white/aqua foam spray rings & wave crests around every breach point!
      if (inSplashRing && hash3(x, 0, z) % 4 !== 0) {
        const intensity = hash3(x, 1, z) % 100;
        env.set(x, 0, z, pickTone(FOAM_LIGHT, x, 0, z, intensity / 100), 'foam');
        if (intensity > 52) {
          env.set(x, 1, z, pickTone(FOAM_LIGHT, x, 1, z, 0.85), 'foam');
        }
        if (intensity > 82 && (dChest < 9.0 || dCoilL < 6.8)) {
          env.set(x, 2, z, 0xf4ffff, 'foam');
          if (intensity > 92) env.set(x, 3, z, 0xffffff, 'foam');
        }
      } else {
        // Organic stepped ripple surface (100% solid, zero holes!)
        const ripple = Math.sin(x * 0.32 + z * 0.28) + Math.cos(Math.hypot(x, z) * 0.45);
        const wy = ripple > 0.85 ? 0 : -1;
        env.set(x, wy, z, pickTone(WATER_DEEP, x, wy, z, Math.max(0.1, 1 - dist * 0.65)));
      }
    }
  }

  // Misty Scottish Highland Cliffs & Layered Pine Silhouettes framing left & right background!
  const cliffs = [
    { cx: -27, cz: -18, rx: 9.5, ry: 15.5, rz: 6.5 },
    { cx: -17, cz: -21, rx: 8.0, ry: 11.5, rz: 5.5 },
    { cx: 26, cz: -18, rx: 10.0, ry: 16.5, rz: 6.5 },
    { cx: 16, cz: -21, rx: 7.5, ry: 11.0, rz: 5.5 },
  ];
  for (const cl of cliffs) {
    env.fillEllipsoid(cl.cx, cl.ry * 0.38, cl.cz, cl.rx, cl.ry * 0.62, cl.rz, (x, y, z, _nx, ny, nz) => {
      if (y < 0) return null;
      // Stepped craggy Scottish slate cliff faces catching moonlight!
      const shade = Math.max(0.15, Math.min(1, 0.35 + ny * 0.4 + nz * 0.25));
      return { color: pickTone(CLIFF_ROCK, x, y, z, shade) };
    });
    // Crisp layered Highland pine trees crowning each rocky cliff!
    for (let px = -5; px <= 5; px += 3) {
      const tx = Math.round(cl.cx + px);
      const tz = Math.round(cl.cz + (px % 2));
      const baseY = Math.round(cl.ry * (0.86 - Math.abs(px) * 0.035));
      if (baseY < 5) continue;
      for (let h = 0; h < 7; h++) {
        const w = h < 2 ? 2 : h < 5 ? 1 : 0;
        for (let ox = -w; ox <= w; ox++) {
          for (let oz = -Math.min(1, w); oz <= Math.min(1, w); oz++) {
            if (Math.abs(ox) + Math.abs(oz) <= w + 1) {
              env.set(tx + ox, baseY + h, tz + oz, pickTone(PINE_FOLIAGE, tx + ox, h, tz + oz, h / 7));
            }
          }
        }
      }
    }
  }

  // Assemble articulated rig parts with interior face culling enabled!
  const pivots: Record<RigPartSpec['id'], [number, number, number]> = {
    body: [0, 0, 0],
    neckLower: [Math.round(neckLowerPivot[0]), Math.round(neckLowerPivot[1]), Math.round(neckLowerPivot[2])],
    neckUpper: [Math.round(neckUpperPivot[0]), Math.round(neckUpperPivot[1]), Math.round(neckUpperPivot[2])],
    head: [Math.round(headPivot[0]), Math.round(headPivot[1]), Math.round(headPivot[2])],
    // jaw voxels are already built in jaw-local coordinates with pivot = [0,0,0] relative to jawLocalPivot inside head!
    jaw: [jawLocalPivot[0], jawLocalPivot[1], jawLocalPivot[2]],
    tail: tailPivot,
    env: [0, 0, 0],
  };

  const parts: Record<RigPartSpec['id'], RigPartSpec> = {
    body: { id: 'body', pivot: pivots.body, voxels: body.toArray(pivots.body, true) },
    neckLower: { id: 'neckLower', pivot: pivots.neckLower, voxels: neckLower.toArray(pivots.neckLower, true) },
    neckUpper: { id: 'neckUpper', pivot: pivots.neckUpper, voxels: neckUpper.toArray(pivots.neckUpper, true) },
    // Head angles proudly front-right (+X,+Z) and slightly downward toward viewer like nessie.jpg!
    head: {
      id: 'head',
      pivot: pivots.head,
      baseRotation: [0.06, -0.46, -0.26],
      voxels: head.toArray([0, 0, 0], true),
    },
    jaw: {
      id: 'jaw',
      pivot: pivots.jaw, // offset inside head's local coordinate system!
      voxels: jaw.toArray([0, 0, 0], true),
    },
    tail: { id: 'tail', pivot: pivots.tail, voxels: tail.toArray(pivots.tail, true) },
    env: { id: 'env', pivot: pivots.env, voxels: env.toArray(pivots.env, true) },
  };

  const totalVoxels = Object.values(parts).reduce((sum, p) => sum + p.voxels.length, 0);

  return {
    voxelSize: 0.145,
    parts,
    totalVoxels,
  };
}
