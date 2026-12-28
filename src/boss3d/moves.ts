/**
 * How each boss moves. Every frame starts from the rest pose and adds turns (radians) and shifts (model units) to its bones.
 *   t      seconds            atk   0..1 along an attack       act   0..1 along its own little show
 *   hit    1 right after a blow, falling to 0                  dead  0..1 along the defeat       rage  0..1
 */
export interface Ctx {
  t: number; atk: number; act: number; hit: number; dead: number; rage: number;
  rot(bone: string, x: number, y?: number, z?: number): void;
  move(bone: string, x: number, y?: number, z?: number): void;
  grow(bone: string, k: number): void;
}

const up = (p: number, a: number, b: number) => { const x = Math.min(1, Math.max(0, (p - a) / (b - a))); return x * x * (3 - 2 * x); };
/** 0 before a, 1 at b, back to 0 at c. */
const pulse = (p: number, a: number, b: number, c: number) => up(p, a, b) * (1 - up(p, b, c));
const sin = Math.sin;
/** Same turn shared along a chain, with a delay from link to link. */
const wave = (c: Ctx, name: string, n: number, f: (i: number) => [number, number, number], from = 0) => { for (let i = from; i < n; i++) c.rot(`${name}${i}`, ...f(i)); };

const cosine = Math.cos;
const SIDES2: [number, string][] = [[1, 'L'], [-1, 'R']];
/** Mostly still, with a sudden snap now and then. */
const twitch = (t: number) => { const k = Math.floor(t / 1.7); const r = sin(k * 91.7) * 43758.5; const on = r - Math.floor(r); return on > 0.45 ? 0 : pulse((t / 1.7) % 1, 0.1, 0.16, 0.7) * (on > 0.22 ? 1 : -1); };
/** Bends both knees and lowers the body, so the feet stay where they are. long is the leg from hip to ankle. */
const crouch = (c: Ctx, a: number, long: number) => {
  const k = Math.max(0, a);
  c.move('hips', 0, -long * (1 - cosine(k)), 0);
  for (const [, n] of SIDES2) { c.rot(`leg${n}`, -k); c.rot(`shin${n}`, k * 2); c.rot(`foot${n}`, -k); }
};
/** Beaten: tips over from the ground, forward or back. */
const fall = (c: Ctx, angle: number) => { const d = up(c.dead, 0, 0.55); c.rot('root', angle * d * d); };

/** Both horses. They face the player's left. */
function horse(c: Ctx, rears: boolean) {
  const { t, atk, act, hit } = c;
  const load = pulse(atk, 0, 0.24, 0.4);
  const buck = rears ? 0 : pulse(act, 0.25, 0.45, 0.62) + pulse(act, 0.6, 0.75, 0.92); // the mule kicks the air twice
  const up_ = rears ? Math.max(pulse(atk, 0.12, 0.42, 0.66), pulse(act, 0.1, 0.42, 0.88) * 0.9) : 0;
  const kick = rears ? 0 : pulse(atk, 0.3, 0.46, 0.8) + buck * 0.75;
  const spin = rears ? 0 : pulse(atk, 0.02, 0.3, 1);
  const toss = pulse(act, 0.05, 0.35, 0.95);
  const breath = sin(t * 1.5);
  const sway = sin(t * 0.8);
  c.rot('root', 0, spin * (rears ? 0 : -1.35) + pulse(atk, 0, 0.4, 1) * (rears ? 0.55 : 0), 0);
  c.move('root', sway * 1.2, 0, (pulse(atk, 0.12, 0.42, 0.7) + pulse(atk, 0.3, 0.46, 0.8)) * 6);
  c.rot('body', 0, 0, -up_ * 0.52 + kick * 0.42 + breath * 0.008 - hit * 0.12 + up(c.dead, 0, 0.5) * 0.3);
  c.move('body', up_ * 12, breath * 0.4 + up_ * 5 + kick * 6 - up(c.dead, 0, 0.5) * 16, 0);
  const paw = pulse((t / 4) % 1, 0.1, 0.2, 0.45) * (1 - Math.min(1, atk * 8));
  const step = Math.abs(sin(t * 6)) * toss;
  const leg = (n: string, a: number, b: number, h: number) => { c.rot(`up${n}`, 0, 0, a); c.rot(`lo${n}`, 0, 0, b); c.rot(`ho${n}`, 0, 0, h); };
  leg('FL', -up_ * 0.75 - paw * 0.6 - step * 0.35 - kick * 0.42, up_ * (1.2 + sin(t * 16) * 0.35) + paw * (0.9 + sin(t * 14) * 0.3) + step * 0.7, up_ * 0.4 + paw * 0.4);
  leg('FR', -up_ * 0.45 - kick * 0.42 - toss * 0.1, up_ * (1.35 + cosine(t * 16) * 0.35) + toss * 0.1, up_ * 0.4);
  leg('BL', up_ * 0.62 + kick * 0.75 - load * 0.12, kick * -0.35 + load * 0.2, 0);
  leg('BR', up_ * 0.62 + kick * 0.95 - load * 0.12, kick * -0.5 + load * 0.2, 0);
  wave(c, 'neck', 3, (i) => [sin(t * 0.9 - i * 0.5) * 0.04, sin(t * 0.7 - i * 0.4) * 0.12 + toss * sin(t * 8 - i * 0.6) * 0.07, breath * 0.05 - up_ * 0.05 + load * 0.12 - toss * 0.08 + sin(t * 0.6) * 0.03 - hit * 0.12]);
  c.rot('head', sin(t * 0.8) * 0.05 + toss * sin(t * 8 - 2) * 0.16, sin(t * 0.7 - 1.4) * 0.16, up_ * 0.35 + load * 0.2 - toss * 0.12);
  c.rot('jaw', 0, 0, 0.04 + up_ * 0.4 + toss * 0.3 + hit * 0.3);
  wave(c, 'tail', 4, (i) => [sin(t * 1.9 - i * 0.7) * 0.16, 0, sin(t * 1.2 - i * 0.6) * 0.08 + (up_ + kick) * 0.12]);
  if (rears) { c.rot('foam', 0, t * 0.16); c.grow('foam', 1 + up_ * 0.12); }
}

export const MOVES: Record<string, (c: Ctx) => void> = {
  // Sways like a swan, looks around, then shakes the water off with a roar. Attacks like a heron: back, then down.
  nessie(c) {
    const { t, atk, act, hit, dead } = c;
    const back = pulse(atk, 0, 0.3, 0.5);
    const bite = pulse(atk, 0.34, 0.52, 1);
    const roar = pulse(act, 0.05, 0.35, 0.95);
    const shake = sin(t * 26) * pulse(act, 0.25, 0.5, 0.85);
    wave(c, 'neck', 7, (i) => [sin(t * 0.9 - i * 0.55) * 0.05 - back * 0.15 + bite * 0.17 - roar * 0.05 - hit * 0.13 + dead * 0.16, sin(t * 0.55 - i * 0.35) * 0.07 + shake * 0.05, sin(t * 0.7 - i * 0.6) * 0.055 + shake * 0.03 + hit * 0.05 * sin(i)], 1);
    c.rot('head', sin(t * 0.9 - 2.6) * 0.09 + back * 0.6 - bite * 0.85 + roar * 0.12 - hit * 0.3, sin(t * 0.55 - 2.4) * 0.26 + shake * 0.4, sin(t * 0.8) * 0.06);
    c.rot('jaw', 0.02 + sin(t * 1.4) * 0.05 + pulse(atk, 0.1, 0.42, 0.66) * 0.75 + roar * 0.5 + hit * 0.3);
    c.move('root', 0, sin(t * 1.1) * 0.9 - up(dead, 0, 0.8) * 26, bite * 15);
    c.move('hump', 0, sin(t * 1.1 - 1.2) * 2.4, 0);
    c.move('tail', 0, sin(t * 0.8 - 2) * 2 + roar * 5, 0);
    wave(c, 'tl', 3, (i) => [0, 0, sin(t * 1.7 - i * 0.7) * 0.17 + roar * sin(t * 12 - i) * 0.12]);
    c.rot('finL', 0, sin(t * 1.3) * 0.25, sin(t * 1.3 + 1) * 0.2 + bite * 0.5);
    c.rot('finR', 0, -sin(t * 1.3 + 0.6) * 0.25, -sin(t * 1.3 + 1.6) * 0.2 - bite * 0.5);
  },

  // Coils slide under it while the neck draws an S. It spits its tongue, then strikes fast and low.
  boitata(c) {
    const { t, atk, act, hit, dead } = c;
    const back = pulse(atk, 0, 0.34, 0.5);
    const bite = pulse(atk, 0.38, 0.5, 0.95);
    const flare = pulse(act, 0.05, 0.4, 0.95);
    const sweep = flare * sin(t * 7); // tosses its fire from side to side
    for (let i = 0; i < 9; i++) c.move(`coil${i}`, sin(t * 0.9 - i * 0.8) * 0.5, sin(t * 1.3 - i * 0.9) * 0.45 + flare * 0.3, 0);
    wave(c, 'neck', 7, (i) => [sin(t * 1.1 - i * 0.8) * 0.07 - back * 0.16 + bite * 0.2 - hit * 0.12 - flare * 0.07 + dead * 0.2, sin(t * 0.8 - i * 0.9) * 0.1 + sweep * 0.09, sin(t * 0.95 - i * 0.95) * 0.12 + hit * 0.06 + sweep * 0.08], 2);
    c.rot('head', back * 0.7 - bite * 0.75 + flare * 0.1 + sin(t * 1.1 - 4) * 0.08, sin(t * 0.8 - 3) * 0.22 + sweep * 0.2, -sin(t * 0.95 - 4) * 0.2 - sweep * 0.2);
    c.rot('jaw', 0.04 + pulse(atk, 0.2, 0.44, 0.56) * 0.85 + flare * 0.7 + hit * 0.3);
    const lick = Math.max(0, sin(t * 1.7)) ** 8;
    c.move('tongue', 0, 0, -9 + lick * 11 + flare * 6);
    c.rot('tongue', sin(t * 22) * 0.18 * lick);
    c.grow('head', 1 + flare * 0.05);
  },

  // Restless: hops from foot to foot, spins the spear, whistles at the trees. Attacks with a jump and a thrust.
  curupira(c) {
    const { t, atk, act, hit, dead } = c;
    const load = pulse(atk, 0, 0.25, 0.42);
    const stab = pulse(atk, 0.34, 0.5, 0.9);
    const jump = pulse(atk, 0.22, 0.42, 0.62);
    const spin = up(act, 0.12, 0.85) * Math.PI * 4;
    const show = pulse(act, 0.02, 0.4, 0.98);
    const bounce = Math.abs(sin(t * 2.4));
    crouch(c, 0.1 + bounce * 0.12 + load * 0.5 + hit * 0.25, 32);
    c.move('root', sin(t * 1.2) * 1.4, jump * 11, stab * 10);
    c.rot('hips', 0, sin(t * 1.2) * 0.1 - load * 0.4 + stab * 0.5, sin(t * 1.2) * 0.04);
    c.rot('chest', 0.08 + load * 0.1 + stab * 0.25 - hit * 0.35, sin(t * 1.2 + 0.4) * 0.1 - load * 0.35 + stab * 0.5, 0);
    c.rot('head', -0.05 + hit * 0.3 - show * 0.12, sin(t * 0.7) * 0.4 * (1 - load) * (1 - stab), sin(t * 1.9) * 0.08);
    c.rot('armR', -0.15 + load * 0.75 - stab * 1.1 - show * 0.9, 0, -0.12 - show * 0.35);
    c.rot('foreR', -0.1 - load * 0.7 + stab * 0.45, 0, 0);
    c.rot('spear', load * 0.9 + stab * 1.75 + sin(t * 2.4) * 0.05, 0, spin);
    c.rot('armL', sin(t * 2.4) * 0.12 - stab * 0.5 + hit * 0.4, 0, 0.18 + show * 0.5 + load * 0.4);
    c.rot('foreL', -0.35 - show * 0.6);
    c.grow('hair', 1 + show * 0.12 + stab * 0.1 - dead * 0.5);
    c.rot('hair', sin(t * 2.4) * 0.05, 0, sin(t * 1.2 - 0.6) * 0.09);
    fall(c, -1.35);
  },

  // Tosses its mane, paws the water, looks back. Attacks by rearing up and coming down with both hooves.
  kelpie(c) { horse(c, true); },
  // Never still: stamps, swings the fire. Attacks by spinning round into a kick with both back legs.
  mula(c) { horse(c, false); c.grow('fire', 1 + c.act * 0.12 + pulse(c.atk, 0.2, 0.5, 1) * 0.25); c.rot('fire', 0, 0, sin(c.t * 1.6) * 0.1); },

  // Stirs the pot with a sway of the hips and cackles. Attacks by throwing both fires at the player.
  cuca(c) {
    const { t, atk, act, hit, dead } = c;
    const load = pulse(atk, 0, 0.3, 0.46);
    const cast = pulse(atk, 0.36, 0.52, 0.95);
    const laugh = pulse(act, 0.05, 0.3, 0.95);
    const ha = Math.abs(sin(t * 11)) * laugh;
    c.rot('hips', 0, sin(t * 0.9) * 0.1, sin(t * 0.9) * 0.05);
    c.move('hips', sin(t * 0.9) * 1.6, sin(t * 1.8) * 0.5 + ha * 1.4, 0);
    c.rot('robe', sin(t * 1.8) * 0.02, 0, -sin(t * 0.9) * 0.06);
    c.rot('chest', 0.06 - load * 0.22 + cast * 0.4 - hit * 0.3 - laugh * 0.16 + dead * 0.6, sin(t * 0.9 + 0.5) * 0.08, sin(t * 0.9 + 0.4) * 0.05);
    c.rot('head', -0.02 + load * 0.15 - cast * 0.2 - laugh * 0.35 + hit * 0.2, sin(t * 0.6) * 0.3 * (1 - cast), sin(t * 0.9 + 1.2) * 0.1);
    c.rot('jaw', 0.05 + ha * 0.42 + cast * 0.6 + hit * 0.3 + Math.max(0, sin(t * 0.8)) * 0.06);
    c.rot('hair', sin(t * 1.8 - 0.8) * 0.04 + hit * 0.2, 0, -sin(t * 0.9 - 0.2) * 0.07);
    for (const [q, n] of SIDES2) {
      c.rot(`arm${n}`, -0.1 - load * 0.9 - cast * 0.75 + sin(t * 1.3 + q) * 0.1, 0, q * (0.1 + load * 0.55 - cast * 0.2 + laugh * 0.25));
      c.rot(`fore${n}`, sin(t * 1.3 + q - 0.5) * 0.12 + load * 0.35 + cast * 0.55, q * sin(t * 1.3) * 0.12, 0);
      c.rot(`hand${n}`, sin(t * 2.6 + q) * 0.14, 0, sin(t * 1.9 + q * 2) * 0.16);
      c.move(`fire${n}`, -q * cast * 22, sin(t * 3 + q) * 0.8 - cast * 18, cast * 52);
      c.grow(`fire${n}`, 1 + load * 0.6 + laugh * 0.35 - cast * 0.3);
    }
    c.rot('pot', sin(t * 5) * 0.012, 0, sin(t * 4.1) * 0.014 + hit * 0.06);
    wave(c, 'tail', 3, (i) => [0, sin(t * 1.4 - i * 0.7) * 0.22, 0]);
  },

  // Breathes slow, then the head jerks to an angle no neck should reach. Attacks with one long sweep of the claws.
  wendigo(c) {
    const { t, atk, act, hit } = c;
    const load = pulse(atk, 0, 0.32, 0.48);
    const slash = pulse(atk, 0.38, 0.52, 0.95);
    const howl = pulse(act, 0.05, 0.35, 0.95);
    const jerk = twitch(t);
    crouch(c, 0.12 + sin(t * 1.1) * 0.04 + load * 0.25 + hit * 0.2, 36);
    c.move('root', 0, 0, slash * 9);
    c.rot('chest', 0.1 + sin(t * 1.1) * 0.04 - load * 0.2 + slash * 0.4 - howl * 0.35 - hit * 0.35, load * 0.5 - slash * 0.6 + jerk * 0.05, 0);
    c.grow('chest', 1 + sin(t * 1.1) * 0.012);
    c.rot('head', sin(t * 1.1 - 0.6) * 0.05 - howl * 0.45 + slash * 0.1, sin(t * 0.5) * 0.24 + slash * 0.4 - load * 0.4, jerk * 0.42 + sin(t * 0.7) * 0.06);
    c.rot('jaw', 0.05 + howl * 0.6 + slash * 0.5 + Math.abs(jerk) * 0.2 + hit * 0.3);
    c.rot('mantle', sin(t * 1.1 - 0.4) * 0.03);
    c.rot('armL', -0.15 + sin(t * 1.1) * 0.05 - load * 1.7 - slash * 1.25 - howl * 0.3, 0, 0.08 + load * 0.5 - slash * 0.55 + howl * 0.6);
    c.rot('foreL', -0.12 - load * 0.7 + slash * 0.25 - howl * 0.4);
    c.rot('handL', load * 0.5 - slash * 0.5 + sin(t * 2.2) * 0.12);
    c.rot('armR', 0.02 + sin(t * 1.1 + 0.7) * 0.06 + slash * 0.35 - howl * 0.3, 0, -0.08 - howl * 0.6);
    c.rot('foreR', -0.16 - howl * 0.4 + jerk * 0.2);
    c.rot('handR', sin(t * 2 + 1) * 0.14, 0, jerk * 0.3);
    fall(c, 0.5);
  },

  // Hops on one leg on top of his whirlwind and laughs. Attacks by spinning like a top.
  saci(c) {
    const { t, atk, act, hit } = c;
    const hop = Math.abs(sin(t * 2.6));
    const whirl = up(atk, 0.12, 0.8) * Math.PI * 6;
    const rise = pulse(atk, 0.05, 0.45, 0.95);
    const show = pulse(act, 0.05, 0.4, 0.95);
    const ha = Math.abs(sin(t * 12)) * show;
    const flip = up(act, 0.22, 0.72); // a somersault in the air
    c.move('hips', sin(t * 1.3) * 2, 3 + hop * 5 + rise * 3 + sin(flip * Math.PI) * 26, rise * 8);
    c.rot('hips', 0.04 - hit * 0.3 + flip * Math.PI * 2, sin(t * 0.8) * 0.3 + whirl, sin(t * 1.3) * 0.1);
    c.rot('legL', -0.18 - (1 - hop) * 0.34);
    c.rot('shinL', 0.24 + (1 - hop) * 0.6);
    c.rot('footL', -0.1 - (1 - hop) * 0.25 + hop * 0.35);
    c.rot('chest', 0.05 + sin(t * 2.6) * 0.04 - show * 0.2, sin(t * 1.3 + 0.5) * 0.12, -sin(t * 1.3) * 0.12);
    c.rot('head', -show * 0.25 + hit * 0.3, sin(t * 0.9) * 0.24, sin(t * 1.3 + 1) * 0.16);
    for (const [q, n] of SIDES2) {
      c.rot(`arm${n}`, sin(t * 2.6 + q) * 0.12, 0, q * (0.1 + hop * 0.2 + rise * 0.6 - show * 0.1));
      c.rot(`fore${n}`, 0, 0, q * (sin(t * 2.6 + q) * 0.14 + rise * 0.7 + ha * 0.16));
      c.rot(`hand${n}`, 0, 0, q * (sin(t * 3.4 + q) * 0.26 - 0.1));
    }
    c.rot('cap1', 0, 0, sin(t * 2.6 - 0.9) * 0.16 - rise * 0.4);
    c.rot('cap2', 0, 0, sin(t * 2.6 - 1.6) * 0.3 - rise * 0.6);
    c.grow('whirl0', 1 + rise * 0.16 + show * 0.05);
    for (let i = 0; i < 5; i++) {
      c.rot(`whirl${i}`, sin(t * 1.9 + i) * 0.05, i ? t * 0.45 : -t * 4.2 - whirl * 0.6, cosine(t * 1.7 + i) * 0.05);
      c.move(`whirl${i}`, sin(t * 2.2 - i * 0.7) * (1 + i * 0.5), 0, 0);
    }
    fall(c, -1.2);
  },

  // The mouth on the belly never stops chewing. Scratches itself, roars from the belly, and slams down both arms.
  mapinguari(c) {
    const { t, atk, act, hit } = c;
    const load = pulse(atk, 0, 0.34, 0.5);
    const slam = pulse(atk, 0.42, 0.54, 0.95);
    const roar = pulse(act, 0.05, 0.35, 0.95);
    const chew = sin(t * 1.9);
    crouch(c, 0.08 + sin(t * 1) * 0.03 + slam * 0.3 + hit * 0.15, 24);
    c.move('root', sin(t * 0.8) * 1, 0, slam * 6);
    c.rot('hips', 0, 0, sin(t * 0.8) * 0.035);
    c.rot('chest', 0.02 + sin(t * 1) * 0.02 - load * 0.22 + slam * 0.3 - roar * 0.16 - hit * 0.2, sin(t * 0.5) * 0.06, sin(t * 0.8 + 0.4) * 0.04);
    c.move('gumU', 0, 0.6 + chew * 0.7 + roar * 4 + load * 3 - slam * 2.4 + hit * 2, 0);
    c.move('gumD', 0, -0.6 - chew * 0.7 - roar * 3 - load * 2 + slam * 2 - hit, 0);
    wave(c, 'tongue', 3, (i) => [sin(t * 2 - i * 0.8) * 0.14 - roar * 0.5, sin(t * 1.4 - i) * 0.12 + roar * sin(t * 14 - i) * 0.16, sin(t * 1.3 - i * 0.7) * 0.16]);
    c.rot('head', sin(t * 1 - 0.5) * 0.04 - load * 0.2 + slam * 0.15 - roar * 0.2, sin(t * 0.45) * 0.34, sin(t * 0.8) * 0.06);
    c.rot('jaw', roar * 0.35 + slam * 0.3 + hit * 0.3);
    const itch = pulse((t / 9) % 1, 0.1, 0.2, 0.5) * (1 - load) * (1 - slam) * (1 - roar);
    c.rot('armL', sin(t * 0.8) * 0.06 - load * 2.4 - slam * 0.95 - roar * 0.3, 0, 0.05 + load * 0.2 + roar * 0.45 - slam * 0.15);
    c.rot('foreL', -0.08 - load * 0.35 - slam * 0.1 - roar * 0.5);
    c.rot('armR', -sin(t * 0.8) * 0.06 - load * 2.4 - slam * 0.95 - roar * 0.3 - itch * 0.35, 0, -0.05 - load * 0.2 - roar * 0.45 + slam * 0.15 + itch * 0.1);
    c.rot('foreR', -0.08 - load * 0.35 - slam * 0.1 - roar * 0.5 - itch * 1.35 + itch * sin(t * 13) * 0.16, itch * 0.7);
    fall(c, -0.55);
  },

  // A mountain that breathes. Slow weight from side to side, long looks. Attacks with one heavy stamp and a fist.
  fearliath(c) {
    const { t, atk, act, hit } = c;
    const load = pulse(atk, 0, 0.38, 0.54);
    const blow = pulse(atk, 0.44, 0.58, 0.98);
    const call = pulse(act, 0.05, 0.42, 0.98);
    const sway = sin(t * 0.7);
    c.move('hips', sway * 2, -0.8 + Math.abs(sway) * 0.8 - blow * 2.4, blow * 6);
    c.rot('hips', 0, sway * 0.05, sway * 0.045);
    c.rot('legL', -Math.max(0, sway) * 0.06 - load * 0.45, 0, -sway * 0.045);
    c.rot('shinL', Math.max(0, sway) * 0.1 + load * 0.6);
    c.rot('legR', -Math.max(0, -sway) * 0.06, 0, -sway * 0.045);
    c.rot('chest', 0.05 + sin(t * 0.9) * 0.025 - load * 0.16 + blow * 0.34 - call * 0.18 - hit * 0.2, load * -0.4 + blow * 0.45, -sway * 0.03);
    c.grow('chest', 1 + sin(t * 0.9) * 0.01 + call * 0.03);
    c.rot('cape', 0.05 + sin(t * 0.9 - 1) * 0.05 + blow * 0.2, 0, -sway * 0.08);
    c.rot('head', 0.05 - call * 0.4 + hit * 0.15, sin(t * 0.33) * 0.45 * (1 - blow), sway * 0.05);
    c.rot('jaw', 0.03 + call * 0.5 + blow * 0.35 + hit * 0.2);
    c.rot('armR', sin(t * 0.7 + 1) * 0.07 - load * 2.1 - blow * 1.35 - call * 0.2, 0, -0.06 - load * 0.25 - call * 0.35);
    c.rot('foreR', -0.06 - load * 0.9 + blow * 0.1 - call * 0.3);
    c.rot('armL', -sin(t * 0.7 + 1) * 0.07 + blow * 0.35 - call * 0.2, 0, 0.06 + call * 0.35);
    c.rot('foreL', -0.06 - call * 0.3);
    c.rot('mist', 0, t * 0.09);
    fall(c, 0.35);
  },

  // Panting, ears turning, tail low. Throws its head back and howls. Attacks with a leap and two rakes.
  loupgarou(c) {
    const { t, atk, act, hit } = c;
    const load = pulse(atk, 0, 0.24, 0.4);
    const rake1 = pulse(atk, 0.3, 0.44, 0.66);
    const rake2 = pulse(atk, 0.5, 0.64, 0.95);
    const howl = pulse(act, 0.04, 0.3, 0.96);
    const pant = sin(t * 5) * (1 - howl);
    crouch(c, 0.14 + sin(t * 1.6) * 0.03 + load * 0.4 - howl * 0.1 + hit * 0.2, 34);
    c.move('root', 0, pulse(atk, 0.22, 0.4, 0.6) * 9, (rake1 + rake2) * 8);
    c.rot('chest', 0.16 + pant * 0.02 + load * 0.2 + (rake1 + rake2) * 0.15 - howl * 0.42 - hit * 0.35, rake1 * -0.45 + rake2 * 0.45 + sin(t * 0.8) * 0.05, 0);
    c.rot('head', -0.12 - howl * 0.85 - load * 0.1 + hit * 0.25, sin(t * 0.62) * 0.36 * (1 - howl) * (1 - load), sin(t * 0.9) * 0.07 + howl * sin(t * 3) * 0.04);
    c.rot('jaw', 0.12 + pant * 0.05 + howl * 0.45 + (rake1 + rake2) * 0.5 + hit * 0.3);
    c.rot('earL', -howl * 0.4 + load * -0.3, twitch(t + 3) * 0.4, twitch(t + 1) * 0.25);
    c.rot('earR', -howl * 0.4 + load * -0.3, twitch(t + 8) * 0.4, -twitch(t + 5) * 0.25);
    c.rot('armL', -0.2 + sin(t * 1.6) * 0.04 + howl * 0.35 - load * 0.9 - rake1 * 1.6, 0, 0.12 + howl * 0.45 + load * 0.4 - rake1 * 0.45);
    c.rot('foreL', -0.3 - load * 0.9 + rake1 * 0.1 - howl * 0.25);
    c.rot('armR', -0.2 + sin(t * 1.6 + 0.6) * 0.04 + howl * 0.35 - load * 0.9 - rake2 * 1.6, 0, -0.12 - howl * 0.45 - load * 0.4 + rake2 * 0.45);
    c.rot('foreR', -0.3 - load * 0.9 + rake2 * 0.1 - howl * 0.25);
    for (const [q, n] of SIDES2) c.rot(`hand${n}`, sin(t * 2.4 + q) * 0.12, 0, 0);
    wave(c, 'tail', 3, (i) => [0, sin(t * 2.1 - i * 0.7) * 0.2, 0]);
    fall(c, -1.1);
  },

  // Moves like something that forgot how: stops, jumps to the next pose, shivers. Attacks by lurching with open hands.
  corposeco(c) {
    const { t, atk, act, hit } = c;
    const s = Math.floor(t * 5) / 5 + up((t * 5) % 1, 0, 0.45) / 5; // steps instead of a flow
    const load = pulse(atk, 0, 0.3, 0.44);
    const grab = pulse(atk, 0.38, 0.5, 0.98);
    const scream = pulse(act, 0.04, 0.24, 0.96);
    const shiver = sin(t * 38) * (0.012 + scream * 0.05 + load * 0.03);
    const jerk = twitch(t * 1.2 + 4);
    crouch(c, 0.16 + sin(s * 1.2) * 0.05 + load * 0.3 + hit * 0.2, 30);
    c.move('root', 0, 0, grab * 13);
    c.rot('hips', 0, sin(s * 0.9) * 0.08, 0);
    c.rot('chest', 0.22 + sin(s * 1.2) * 0.06 - load * 0.3 + grab * 0.3 - scream * 0.4 - hit * 0.4, shiver + jerk * 0.15, sin(s * 0.8) * 0.06);
    c.rot('head', -0.16 + sin(s * 1.1) * 0.08 - scream * 0.3, sin(s * 0.7) * 0.34 + shiver * 2, jerk * 0.6 + sin(s * 0.6) * 0.16);
    c.rot('jaw', 0.08 + scream * 0.65 + grab * 0.6 + Math.abs(jerk) * 0.3 + hit * 0.3);
    c.rot('hair', sin(t * 1.3) * 0.04 + scream * 0.1 + grab * 0.25, 0, -jerk * 0.2 + shiver);
    c.rot('cloak', 0.04 + sin(t * 1.1) * 0.04 + grab * 0.3);
    for (const [q, n] of SIDES2) {
      const a = q > 0 ? 0 : 1.7;
      c.rot(`arm${n}`, -0.3 + sin(s * 1.3 + a) * 0.14 - load * 0.35 - grab * 1.15 - scream * 0.25, 0, q * (0.06 + load * 0.55 - grab * 0.3 + scream * 0.5));
      c.rot(`fore${n}`, -0.2 + sin(s * 1.7 + a) * 0.18 - load * 0.5 + grab * 0.4, shiver * 3, 0);
      c.rot(`hand${n}`, sin(s * 3.1 + a) * 0.3 - grab * 0.4, 0, sin(s * 2.3 + a) * 0.2);
    }
    fall(c, 0.9);
  },
};
