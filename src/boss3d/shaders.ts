/** Shaders of the voxel bosses. Every instance is one face of one voxel. */

export const MAX_BONES = 40;

const FACE = /* glsl */ `
vec3 corner(float s, vec2 q) {
  if (s < 0.5) return vec3(1.0, q.x, q.y); if (s < 1.5) return vec3(0.0, q.y, q.x); if (s < 2.5) return vec3(q.y, 1.0, q.x);
  if (s < 3.5) return vec3(q.x, 0.0, q.y); if (s < 4.5) return vec3(q.x, q.y, 1.0); return vec3(q.y, q.x, 0.0);
}
vec3 facing(float s) { return s < 0.5 ? vec3(1,0,0) : s < 1.5 ? vec3(-1,0,0) : s < 2.5 ? vec3(0,1,0) : s < 3.5 ? vec3(0,-1,0) : s < 4.5 ? vec3(0,0,1) : vec3(0,0,-1); }
vec2 upright(float s, vec3 c) { return s < 1.5 ? vec2(c.z, c.y) : s < 3.5 ? vec2(c.x, 1.0 - c.z) : vec2(c.x, c.y); }`;

const NOISE = /* glsl */ `
float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1130, 0.1057)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;

/** Sun, shadow and the light the boss itself gives. Shared by the character and the land. */
const LIGHT = /* glsl */ `
uniform sampler2D uShadow; uniform vec3 uSun, uLamp, uGlow; uniform float uLampPower;
float inShadow(vec4 s, float bias) {
  vec3 p = s.xyz / s.w * 0.5 + 0.5; if (p.x < 0.0 || p.y < 0.0 || p.x > 1.0 || p.y > 1.0 || p.z > 1.0) return 0.0;
  float a = 0.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) a += step(texture2D(uShadow, p.xy + vec2(float(i), float(j)) * 0.0016).r, p.z - bias);
  return a / 9.0;
}
vec3 lamp(vec3 w, vec3 n, float wrap) { vec3 l = uLamp - w; float d2 = dot(l, l); return uGlow * uLampPower * max(0.0, (dot(n, l) / sqrt(d2) + wrap) / (1.0 + wrap)) / (0.6 + d2); }
vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float edges(vec2 uv) {
  vec2 px = fwidth(uv); float seen = smoothstep(2.2, 6.0, 1.0 / max(max(px.x, px.y), 0.0001)); vec2 b = max(px * 1.1, vec2(0.12));
  float top = smoothstep(1.0 - b.y, 1.0, uv.y) + 0.5 * smoothstep(b.x, 0.0, uv.x); float low = smoothstep(b.y, 0.0, uv.y) + 0.5 * smoothstep(1.0 - b.x, 1.0, uv.x);
  return 1.0 + seen * (0.26 * top - 0.26 * low);
}`;

const BODY_HEAD = /* glsl */ `
attribute vec4 aCell, aCol, aBone, aSoft;
uniform vec4 uBones[${MAX_BONES * 3}]; uniform vec3 uOrigin, uImpact; uniform float uCell, uUnit, uTime, uHit, uDead, uMotion, uRage;
${FACE}${NOISE}
vec3 by(float b, vec3 p) { int i = int(b) * 3; vec4 q = vec4(p, 1.0); return vec3(dot(uBones[i], q), dot(uBones[i + 1], q), dot(uBones[i + 2], q)); }
vec3 turn(float b, vec3 p) { int i = int(b) * 3; return vec3(dot(uBones[i].xyz, p), dot(uBones[i + 1].xyz, p), dot(uBones[i + 2].xyz, p)); }
/** Where this corner is now, in scene units. n comes out as the two normals: of the cube and of the round shape. */
vec3 place(out vec3 flat_, out vec3 soft, out vec3 rest, out float flash) {
  float w = aSoft.x, kind = aBone.x; rest = uOrigin + (aCell.xyz + 0.5) * uCell; float main_ = w > 0.5 ? aBone.w : aBone.z;
  vec3 c = mix(by(aBone.z, rest), by(aBone.w, rest), w); vec3 off = (corner(aCell.w, position.xy) - 0.5) * uCell * (1.0 + 0.24 * w * (1.0 - w));
  flash = 0.0; float r = h3(aCell.xyz);
  if (kind > 0.5 && kind < 1.5) { // fire: cubes are born at the base, climb, shrink and go out
    float far = aBone.y / 255.0; float n = noise(vec3(rest.x * 0.16, rest.y * 0.13 - uTime * 2.1 * uMotion, rest.z * 0.16)); float s = smoothstep(far * 0.62 - 0.05, far * 0.62 + 0.3, n);
    off *= 1.45 * s * (1.0 - uDead); c.y += (n * 5.0 + 1.5) * far * uMotion; c.x += sin(uTime * 5.0 + rest.y * 0.25) * 2.2 * far * uMotion; c.z += cos(uTime * 4.1 + rest.y * 0.21) * 1.4 * far * uMotion;
  } else if (kind > 3.5) { // smoke and foam: slow, in puffs
    float far = aBone.y / 255.0; float n = noise(rest * 0.11 + vec3(uTime * 0.5, -uTime * 0.7, 0.0) * uMotion); off *= 1.5 * smoothstep(0.24 + far * 0.3, 0.55 + far * 0.25, n) * (1.0 - uDead); c += (vec3(n, h3(aCell.zyx), r) - 0.5) * 3.0 * uMotion;
  }
  vec3 p = c + turn(main_, off); flat_ = turn(main_, facing(aCell.w)); soft = turn(main_, aSoft.yzw * 2.0 - 1.0);
  // Hit: a shock wave crosses the voxels
  float d = distance(c.xy, uImpact.xy); float ring = exp(-pow((d - (1.0 - uHit) * 60.0) * 0.12, 2.0)) * uHit; p += normalize(c - uImpact + 0.01) * ring * (1.5 + r * 4.0); flash = ring * 0.8 + uHit * uHit * 0.35;
  // Defeat: it falls to pieces from the top down
  float t = clamp(uDead * 2.6 - 0.9 - (1.0 - clamp(rest.y / 100.0, 0.0, 1.0)) * 0.55 - r * 0.3, 0.0, 1.2);
  if (t > 0.0) { p.x += (r - 0.5) * 60.0 * t; p.z += (fract(r * 7.7) - 0.4) * 44.0 * t; p.y += 26.0 * t - 105.0 * t * t; p.y = max(p.y, min(c.y, r)); p += (c - p) * step(t, 0.0); }
  return p * uUnit;
}`;

export const BODY_VERT = /* glsl */ `${BODY_HEAD}
uniform mat4 uSunView; varying vec3 vCol, vFlat, vSoft, vWorld, vRest; varying vec4 vSun; varying vec2 vUv; varying float vAo, vKind, vFar, vFlash;
void main() {
  vec3 a, b, rest; float flash; vec3 p = place(a, b, rest, flash);
  vec4 w = modelMatrix * vec4(p, 1.0); vWorld = w.xyz; vFlat = mat3(modelMatrix) * a; vSoft = mat3(modelMatrix) * b; vRest = rest; vSun = uSunView * vec4(p, 1.0);
  vCol = pow(aCol.rgb, vec3(2.2)); vAo = aCol.a * 1.275; vKind = aBone.x; vFar = aBone.y / 255.0; vFlash = flash; vUv = upright(aCell.w, corner(aCell.w, position.xy));
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const BODY_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uSunCol, uSky, uLow; uniform float uHurt, uTime, uRage, uMotion, uBlink, uDead;
varying vec3 vCol, vFlat, vSoft, vWorld, vRest; varying vec4 vSun; varying vec2 vUv; varying float vAo, vKind, vFar, vFlash;
${NOISE}${LIGHT}
void main() {
  vec3 c;
  if (vKind > 0.5 && vKind < 1.5) c = vCol * (1.3 - 0.2 * vFar) * (0.85 + 0.3 * noise(vRest * 0.2 - vec3(0.0, uTime * 3.0, 0.0)));
  else if (vKind > 1.5 && vKind < 2.5) c = vFar > 0.5 ? mix(vCol * (1.3 + uRage * 1.4), vCol * 0.06, max(uBlink, step(0.5, uDead))) : vCol * (1.0 - 0.8 * uDead);
  else {
    vec3 f = normalize(vFlat), n = normalize(mix(f, normalize(vSoft + 0.001), 0.55)), v = normalize(cameraPosition - vWorld);
    float sun = max(0.0, dot(n, uSun)); sun *= 1.0 - inShadow(vSun, 0.0035 + 0.004 * (1.0 - sun)); sun *= smoothstep(-0.25, 0.1, dot(f, uSun));
    vec3 light = uSunCol * sun * mix(0.55, 1.0, min(1.0, vAo)) + mix(uLow, uSky, n.y * 0.5 + 0.5) * vAo + lamp(vWorld, n, 0.35) * mix(0.4, 1.0, min(1.0, vAo));
    c = vCol * light * edges(vUv); c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 0.86);
    float rim = pow(1.0 - max(0.0, dot(n, v)), 3.0) * max(0.0, dot(n, normalize(vec3(0.72, 0.45, -0.55)))); c += (uGlow * 0.9 + 0.35) * rim * (vCol * 2.0 + 0.05) * min(1.0, vAo);
    if (vKind > 2.5 && vKind < 3.5) { vec3 h = normalize(uSun + v); c += uSunCol * pow(max(0.0, dot(n, h)), 34.0) * 0.32 * (1.0 - inShadow(vSun, 0.006)) + uSky * pow(1.0 - max(0.0, dot(n, v)), 4.0) * 0.2; }
    float crack = 1.0 - smoothstep(0.0, 0.05 + uHurt * 0.04, abs(noise(vRest * 0.13) - 0.5)); crack *= step(1.0 - uHurt * 0.75, noise(vRest * 0.05 + 7.0) + 0.1) * step(0.01, uHurt);
    c = mix(c, (uGlow + vec3(0.5, 0.1, 0.0)) * 1.3 * (0.75 + 0.25 * sin(uTime * 4.0)), crack * 0.7);
    if (vKind > 3.5) c += vCol * 0.35;
  }
  c = mix(c, vec3(2.4, 2.2, 1.9), clamp(vFlash, 0.0, 0.8));
  gl_FragColor = vec4(pow(film(c), vec3(1.0 / 2.2)), 1.0);
}`;

export const SHADOW_VERT = /* glsl */ `${BODY_HEAD}
void main() { vec3 a, b, rest; float f; vec3 p = place(a, b, rest, f); gl_Position = aBone.x > 0.5 && aBone.x < 1.5 ? vec4(2.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
export const SHADOW_FRAG = 'void main() { gl_FragColor = vec4(1.0); }';

export const LAND_VERT = /* glsl */ `
attribute vec4 aCell, aLit, aExt; uniform vec3 uOrigin; uniform float uCell, uTime, uMotion, uSplash; uniform mat4 uSunView;
varying vec3 vLit, vWorld, vCell, vFlat; varying vec4 vSun; varying vec2 vUv; varying float vGlow, vMat, vRef, vSide;
${FACE}
void main() {
  float s = aCell.w; vec3 c = corner(s, position.xy); vUv = upright(s, c); vec3 cell = (aCell.xyz + 0.5 - uOrigin) * uCell, p = (aCell.xyz + c - uOrigin) * uCell;
  if (aExt.y > 2.5 && aExt.y < 3.5) { float r = length(p.xz); p.y += (sin(uTime * 1.3 + p.x * 2.1 + p.z * 1.7) * 0.022 + sin(r * 5.0 - uTime * 3.2) * (0.02 + uSplash * 0.16) * exp(-r * 0.6)) * uMotion - 0.02; }
  vLit = aLit.rgb * aLit.rgb * 4.0; vGlow = aLit.a; vMat = aExt.y; vRef = aExt.z / 255.0; vSide = s; vCell = cell; vFlat = mat3(modelMatrix) * facing(s); vSun = uSunView * vec4(p, 1.0);
  vec4 w = modelMatrix * vec4(p, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const LAND_FRAG = /* glsl */ `
precision highp float; uniform float uTime, uMotion;
varying vec3 vLit, vWorld, vCell, vFlat; varying vec4 vSun; varying vec2 vUv; varying float vGlow, vMat, vRef, vSide;
${NOISE}${LIGHT}
void main() {
  float top = step(1.5, vSide) * step(vSide, 2.5); vec3 c = vLit * (1.0 - 0.62 * inShadow(vSun, 0.004)); c += lamp(vWorld, vFlat, 0.3) * vRef * vRef * 1.4;
  if (vGlow > 0.4) c *= 1.1 + 0.25 * sin(uTime * 6.0 + vCell.y * 4.0 + vCell.x * 3.0) * uMotion;
  c *= mix(1.0, edges(vUv), vMat > 2.5 && vMat < 3.5 ? 0.35 : 1.0);
  if (vMat > 2.5 && vMat < 3.5) {
    vec3 v = normalize(cameraPosition - vWorld); float wave = noise(vec3(vCell.xz * 2.6, uTime * 0.5)); float r = length(vCell.xz); float ring = smoothstep(0.86, 1.0, sin(r * 7.0 - uTime * 2.6)) * exp(-r * 0.85);
    c = mix(c, vec3(0.22, 0.34, 0.42), 0.35 * pow(1.0 - max(v.y, 0.0), 3.0) * top) + vec3(0.5, 0.65, 0.7) * (smoothstep(0.74, 0.86, wave) * 0.4 + ring * 0.9) * top;
  }
  gl_FragColor = vec4(pow(film(c * 0.95), vec3(1.0 / 2.2)), 1.0);
}`;

/** Little cubes in the air: sparks, snow, leaves, drops, spores. */
export const MOTE_VERT = /* glsl */ `
attribute vec4 aSeed; uniform float uTime, uMotion, uKind; uniform vec3 uLamp; varying vec3 vN; varying float vS;
void main() {
  float life = 2.4 + aSeed.x * 3.0; float t = fract(uTime / life + aSeed.y); vec3 o; float s = 0.03 + aSeed.z * 0.045; float a = aSeed.w * 6.2832;
  if (uKind < 0.5) o = vec3(cos(a) * (0.5 + aSeed.x * 1.5), 0.6 + t * 4.4, sin(a) * (0.4 + aSeed.z) + 0.2) + vec3(sin(uTime * 1.7 + a * 3.0) * 0.25, 0.0, 0.0); // sparks and spores rise
  else if (uKind < 1.5) o = vec3(cos(a) * (0.6 + aSeed.x * 2.8), 5.8 - t * 5.6, sin(a) * (0.4 + aSeed.z * 1.8)) + vec3(sin(uTime * 0.8 + a * 2.0) * 0.5, 0.0, cos(uTime * 0.7 + a) * 0.3); // snow and leaves fall
  else { o = uLamp + vec3((aSeed.x - 0.5) * 0.9, -0.3 - t * t * 5.0, (aSeed.z - 0.5) * 0.6 - 0.5); s *= 0.8; if (o.y < 0.05) s = 0.0; } // drops
  s *= smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.75, t); float q = uTime * (0.6 + aSeed.x) + a; mat2 R = mat2(cos(q), sin(q), -sin(q), cos(q)); vec3 p = position * s; p.xz = R * p.xz; p.xy = R * p.xy; vN = normal; vS = aSeed.z;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(o + p, 1.0);
}`;
export const MOTE_FRAG = 'uniform vec3 uTint; varying vec3 vN; varying float vS; void main() { gl_FragColor = vec4(uTint * (0.72 + 0.28 * vN.y) * (0.75 + 0.4 * vS), 1.0); }';
