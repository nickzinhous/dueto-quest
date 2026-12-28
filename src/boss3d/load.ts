import * as THREE from 'three';

/** One land voxel and one model unit of a character, in scene units. */
export const LAND_CELL = 5.4 / 132;
export const UNIT = 0.056;

export interface Bone { name: string; parent: number; at: THREE.Vector3 }
export interface RigFile { geometry: THREE.InstancedBufferGeometry; bones: Bone[]; cell: number; origin: THREE.Vector3; glow: THREE.Color; lamp: [string, number, number, number]; motes: string; scale: number }
export interface LandFile { geometry: THREE.InstancedBufferGeometry; origin: THREE.Vector3 }

async function unzip(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`no ${url}`);
  return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

/** Every voxel face is one instance of this square. */
function faces(n: number): THREE.InstancedBufferGeometry {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = n;
  return g;
}

const packer = (raw: ArrayBuffer, start: number, n: number) => (...ks: number[]) => {
  const out = new Uint8Array(n * 4);
  ks.forEach((k, j) => { const src = new Uint8Array(raw, start + k * n, n); for (let i = 0; i < n; i++) out[i * 4 + j] = src[i]; });
  return out;
};

/** The character: see tools/art/rig.py for the format. */
export async function loadRig(key: string): Promise<RigFile> {
  const raw = await unzip(`/voxels/${key}.rig`);
  const size = new DataView(raw).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, size)));
  const n: number = head.count;
  const pack = packer(raw, 4 + size, n);
  const g = faces(n);
  g.setAttribute('aCell', new THREE.InstancedBufferAttribute(pack(0, 1, 2, 3), 4));
  g.setAttribute('aCol', new THREE.InstancedBufferAttribute(pack(4, 5, 6, 7), 4, true));
  g.setAttribute('aBone', new THREE.InstancedBufferAttribute(pack(8, 9, 10, 11), 4));
  g.setAttribute('aSoft', new THREE.InstancedBufferAttribute(pack(12, 13, 14, 15), 4, true));
  return {
    geometry: g, cell: head.cell, origin: new THREE.Vector3(...(head.origin as [number, number, number])), glow: new THREE.Color().setRGB(...(head.glow as [number, number, number])),
    lamp: head.lamp, motes: head.motes, scale: head.scale || 1,
    bones: head.bones.map(([name, parent, x, y, z]: [string, number, number, number, number]) => ({ name, parent, at: new THREE.Vector3(x, y, z) })),
  };
}

/** The land, already lit by tools/art/bake.c. See tools/art/scene.py. */
export async function loadLand(key: string): Promise<LandFile> {
  const raw = await unzip(`/voxels/${key}.vox`);
  const view = new DataView(raw);
  const [cx, cz, ground] = [6, 8, 10].map((o) => view.getUint16(o, true));
  const n = view.getUint32(24, true);
  const pack = packer(raw, 28, n);
  const g = faces(n);
  g.setAttribute('aCell', new THREE.InstancedBufferAttribute(pack(0, 1, 2, 3), 4));
  g.setAttribute('aLit', new THREE.InstancedBufferAttribute(pack(4, 5, 6, 7), 4, true));
  g.setAttribute('aExt', new THREE.InstancedBufferAttribute(pack(8, 9, 10, 10), 4));
  return { geometry: g, origin: new THREE.Vector3(cx, ground, cz) };
}
