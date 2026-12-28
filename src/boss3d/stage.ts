import * as THREE from 'three';
import { LAND_CELL, LandFile, loadLand, loadRig, RigFile, UNIT } from './load';
import { Ctx, MOVES } from './moves';
import { BODY_FRAG, BODY_VERT, LAND_FRAG, LAND_VERT, MAX_BONES, MOTE_FRAG, MOTE_VERT, SHADOW_FRAG, SHADOW_VERT } from './shaders';

/** Sun, sky and light from below, the same ones used for the land in tools/art/scene.py. */
const LIGHT: Record<string, [number[], number[], number[]]> = {
  nessie: [[2.5, 2.65, 2.7], [0.62, 0.85, 1], [0.18, 0.3, 0.3]], boitata: [[2.3, 1.85, 1.5], [0.42, 0.44, 0.62], [0.3, 0.16, 0.1]], curupira: [[2.9, 2.6, 2.1], [0.55, 0.75, 0.8], [0.22, 0.24, 0.14]],
  kelpie: [[2.2, 2.6, 2.9], [0.5, 0.8, 1.05], [0.14, 0.3, 0.34]], cuca: [[2.4, 2.3, 2.2], [0.55, 0.5, 0.85], [0.24, 0.16, 0.32]], wendigo: [[2.2, 2.5, 2.9], [0.6, 0.78, 1.1], [0.3, 0.36, 0.5]],
  saci: [[3, 2.4, 1.8], [0.62, 0.6, 0.72], [0.3, 0.18, 0.12]], mula: [[2.3, 2.1, 2.2], [0.5, 0.48, 0.8], [0.22, 0.16, 0.24]], mapinguari: [[2.9, 2.6, 2.1], [0.55, 0.72, 0.72], [0.2, 0.22, 0.14]],
  fearliath: [[2.5, 2.6, 2.8], [0.62, 0.75, 0.98], [0.26, 0.3, 0.36]], loupgarou: [[2.8, 2.4, 2.1], [0.52, 0.58, 0.9], [0.26, 0.18, 0.14]], corposeco: [[2.4, 2.2, 2.4], [0.55, 0.5, 0.85], [0.22, 0.17, 0.28]],
};
const SUN = new THREE.Vector3(-0.46, 0.66, 0.6).normalize();
/** What floats in the air: kind (0 rises, 1 falls, 2 drips), how many, colour. */
const MOTES: Record<string, [number, number, [number, number, number]]> = {
  drops: [2, 26, [0.55, 0.85, 0.95]], sparks: [0, 44, [1, 0.62, 0.2]], leaves: [1, 26, [0.45, 0.72, 0.28]], autumn: [1, 34, [0.9, 0.5, 0.16]], snow: [1, 70, [0.95, 0.98, 1]], spores: [0, 40, [0.72, 0.42, 1]], ash: [0, 34, [0.75, 0.6, 1]], spray: [0, 40, [0.6, 0.95, 1]],
};

export interface Look { yaw: number; tilt: number }

/** The boss, its land and its light on one canvas. It only draws when told to. */
export class BossStage3D {
  readonly renderer: THREE.WebGLRenderer;
  /** Seconds since it woke up. */
  time = 0;
  atk = 0; act = 0; hit = 0; dead = 0; rage = 0; hurt = 0;
  private scene = new THREE.Scene();
  private shadowScene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.5, 60);
  private sunCam = new THREE.OrthographicCamera(-5, 5, 5, -5, 1, 22);
  private shadow = new THREE.WebGLRenderTarget(1024, 1024, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  private turn = new THREE.Group();
  private u: Record<string, THREE.IUniform>;
  private trash: { dispose(): void }[] = [];
  private rig?: RigFile;
  private index = new Map<string, number>();
  private pose: { r: THREE.Euler; p: THREE.Vector3; s: number }[] = [];
  private world: THREE.Matrix4[] = [];
  private flat = new Float32Array(MAX_BONES * 12);
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private blink = 0;

  constructor(private key: string, private calm: boolean) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.autoClear = true;
    this.shadow.depthTexture = new THREE.DepthTexture(1024, 1024, THREE.UnsignedIntType);
    this.sunCam.position.copy(SUN).multiplyScalar(11).add(new THREE.Vector3(0, 2.6, 0));
    this.sunCam.lookAt(0, 2.6, 0);
    this.sunCam.updateMatrixWorld();
    const [sun, sky, low] = (LIGHT[key] || LIGHT.nessie).map((c) => new THREE.Vector3(...(c as [number, number, number])));
    this.u = {
      uTime: { value: 0 }, uMotion: { value: calm ? 0 : 1 }, uHit: { value: 0 }, uDead: { value: 0 }, uRage: { value: 0 }, uHurt: { value: 0 }, uBlink: { value: 0 }, uSplash: { value: 0 },
      uBones: { value: this.flat }, uImpact: { value: new THREE.Vector3(4, 62, 10) }, uUnit: { value: UNIT }, uSun: { value: SUN.clone() }, uSunCol: { value: sun.multiplyScalar(0.74) }, uSky: { value: sky.multiplyScalar(0.72) }, uLow: { value: low },
      uSunView: { value: this.sunCam.projectionMatrix.clone().multiply(this.sunCam.matrixWorldInverse) }, uShadow: { value: this.shadow.depthTexture }, uLamp: { value: new THREE.Vector3(0, 4, 1) }, uLampPower: { value: 1 }, uGlow: { value: new THREE.Color() },
    };
    this.scene.add(this.turn);
  }

  async load() {
    const [rig, land] = await Promise.all([loadRig(this.key), loadLand(this.key)]);
    this.rig = rig;
    rig.bones.forEach((b, i) => { this.index.set(b.name, i); this.pose.push({ r: new THREE.Euler(0, 0, 0, 'YXZ'), p: new THREE.Vector3(), s: 1 }); this.world.push(new THREE.Matrix4()); });
    this.u.uGlow.value.copy(rig.glow);
    this.u.uUnit.value = UNIT * rig.scale;
    const mesh = (geometry: THREE.BufferGeometry, vertexShader: string, fragmentShader: string, own: Record<string, THREE.IUniform>, to: THREE.Object3D) => {
      const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...this.u, ...own } });
      const o = new THREE.Mesh(geometry, material);
      o.frustumCulled = false;
      this.trash.push(geometry, material);
      to.add(o);
      return o;
    };
    const own = { uOrigin: { value: rig.origin }, uCell: { value: rig.cell } };
    mesh(rig.geometry, BODY_VERT, BODY_FRAG, own, this.turn);
    mesh(rig.geometry, SHADOW_VERT, SHADOW_FRAG, own, this.shadowScene);
    this.addLand(land, mesh);
    this.addMotes(rig.motes, mesh);
  }

  private addLand(land: LandFile, mesh: (g: THREE.BufferGeometry, v: string, f: string, o: Record<string, THREE.IUniform>, to: THREE.Object3D) => THREE.Mesh) {
    mesh(land.geometry, LAND_VERT, LAND_FRAG, { uOrigin: { value: land.origin }, uCell: { value: LAND_CELL } }, this.turn);
  }

  private addMotes(kind: string, mesh: (g: THREE.BufferGeometry, v: string, f: string, o: Record<string, THREE.IUniform>, to: THREE.Object3D) => THREE.Mesh) {
    const set = MOTES[kind];
    if (!set || this.calm) return;
    const [way, n, tint] = set;
    const box = new THREE.BoxGeometry(1, 1, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.index = box.index;
    g.setAttribute('position', box.getAttribute('position'));
    g.setAttribute('normal', box.getAttribute('normal'));
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, rnd), 4));
    g.instanceCount = n;
    mesh(g, MOTE_VERT, MOTE_FRAG, { uKind: { value: way }, uTint: { value: new THREE.Vector3(...tint) } }, this.turn);
  }

  resize(w: number, h: number) {
    this.renderer.setSize(w, h, false);
    const c = this.camera;
    c.aspect = w / h;
    // The island is about 7 wide, and with the boss 6.6 tall: step back until both fit.
    const fit = Math.max(6.9, 7.1 / c.aspect);
    const far = fit / 2 / Math.tan((c.fov * Math.PI) / 360) + 0.6;
    c.position.set(0, 2.6 + far * 0.17, far);
    c.lookAt(0, 2.55, 0);
    c.updateProjectionMatrix();
  }

  /** Moves the bones for this instant. */
  private animate() {
    const rig = this.rig!;
    for (const p of this.pose) { p.r.set(0, 0, 0); p.p.set(0, 0, 0); p.s = 1; }
    const at = (n: string) => { const i = this.index.get(n); if (i === undefined) throw new Error(`${this.key} has no bone ${n}`); return this.pose[i]; };
    const calm = this.calm;
    const ctx: Ctx = {
      t: calm ? 0.6 : this.time, atk: calm ? 0 : this.atk, act: calm ? 0 : this.act, hit: calm ? 0 : this.hit * this.hit, dead: this.dead, rage: this.rage,
      rot: (n, x, y = 0, z = 0) => { const p = at(n); p.r.x += x; p.r.y += y; p.r.z += z; },
      move: (n, x, y = 0, z = 0) => { const p = at(n).p; p.x += x; p.y += y; p.z += z; },
      grow: (n, k) => { at(n).s *= k; },
    };
    MOVES[this.key]?.(ctx);
    rig.bones.forEach((b, i) => {
      const p = this.pose[i];
      const w = this.world[i].compose(new THREE.Vector3(b.at.x + p.p.x, b.at.y + p.p.y, b.at.z + p.p.z), this.q.setFromEuler(p.r), new THREE.Vector3(p.s, p.s, p.s)).multiply(this.m.makeTranslation(-b.at.x, -b.at.y, -b.at.z));
      if (b.parent >= 0) w.premultiply(this.world[b.parent]);
      const e = w.elements;
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) this.flat[i * 12 + r * 4 + k] = e[k * 4 + r];
    });
    const [bone, x, y, z] = rig.lamp;
    this.u.uLamp.value.set(x, y, z).applyMatrix4(this.world[this.index.get(bone)!]).multiplyScalar(this.u.uUnit.value);
  }

  /** Draws one frame. */
  draw(look: Look, dt = 0) {
    if (!this.rig) return;
    const u = this.u;
    const t = this.time;
    this.turn.rotation.set(look.tilt, look.yaw, 0);
    this.turn.position.x = !this.calm && this.hit > 0 ? Math.sin(t * 60) * this.hit * 0.05 : 0;
    this.turn.updateMatrixWorld();
    if (!this.calm && this.blink <= 0 && Math.random() < dt / 3.6) this.blink = 0.16;
    this.blink = Math.max(0, this.blink - dt);
    this.animate();
    u.uTime.value = t;
    u.uHit.value = this.calm ? 0 : this.hit;
    u.uDead.value = this.dead;
    u.uRage.value = this.rage;
    u.uHurt.value = this.hurt;
    u.uBlink.value = this.blink > 0 ? 1 : 0;
    u.uSplash.value = Math.max(this.hit, Math.sin(Math.min(1, this.atk) * Math.PI));
    u.uSun.value.copy(SUN).applyQuaternion(this.turn.quaternion);
    // The lamp is worked out in the turned world, where the pixels are.
    u.uLampPower.value = (2.6 + this.rage * 1.4) * (1 + (this.calm ? 0 : 0.12 * Math.sin(t * 7) + 0.07 * Math.sin(t * 12.7))) * (1 - this.dead);
    this.renderer.setRenderTarget(this.shadow);
    this.renderer.clear();
    this.renderer.render(this.shadowScene, this.sunCam);
    this.renderer.setRenderTarget(null);
    const own = u.uLamp.value.clone();
    u.uLamp.value.applyMatrix4(this.turn.matrixWorld);
    this.renderer.render(this.scene, this.camera);
    u.uLamp.value.copy(own);
  }

  dispose() {
    this.trash.forEach((x) => x.dispose());
    this.shadow.depthTexture?.dispose();
    this.shadow.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
