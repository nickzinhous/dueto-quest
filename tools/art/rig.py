"""A small modelling kit for voxel characters that move.

A character is made of rounded shapes (ellipsoids, limbs, tubes, boxes) in model units: x to its left, y up, z to the
viewer, the ground at y = 0, about 100 units tall. Shapes live in groups; inside a group they melt together, and every
shape belongs to one bone or to a chain of bones. finish() turns the groups into voxels and writes public/voxels/<name>.rig:

  gzip( uint32 length, JSON {bones, count, cell, origin, ...}, then PLANES planes of one byte per visible face )
  x y z, side | r g b, light reaching it | kind, extra, bone a, bone b | share of bone b, soft normal x y z
  kind: 0 plain, 1 flame, 2 eye, 3 wet or polished, 4 smoke and foam
"""
import gzip, json, struct
import numpy as np
from scipy import ndimage as nd

RES = .92                                   # voxels per model unit
LO = np.array([-68., -14., -56.]); SIZE = np.array([136., 134., 118.])
N = np.round(SIZE * RES).astype(int)
AX = [((np.arange(n) + .5) / RES + l).astype(np.float32) for n, l in zip(N, LO)]
SIDES = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]
v = lambda *a: np.array(a, np.float32)
def hexc(h): return v(*(int(h[i:i + 2], 16) for i in (0, 2, 4)))
def lerp(a, b, t): return np.asarray(a) + (np.asarray(b) - np.asarray(a)) * t

_noise = {}
def noise(scale, seed=0):
    """Smooth 0..1 noise over the whole grid; scale is the size of a blob in model units (x, y, z)."""
    s = np.broadcast_to(scale, 3); key = (tuple(s), seed)
    if key not in _noise:
        n = np.ceil(SIZE / s).astype(int) + 2; r = np.random.default_rng(seed).random(n).astype(np.float32)
        q = [np.clip((a - l) / k, 0, None) for a, l, k in zip(AX, LO, s)]
        for ax in range(3):
            i = q[ax].astype(int); f = q[ax] - i; f = f * f * (3 - 2 * f); f = f.reshape([-1 if k == ax else 1 for k in range(3)])
            r = np.take(r, i, ax) * (1 - f) + np.take(r, i + 1, ax) * f
        _noise[key] = r
    return _noise[key]

class Group:
    def __init__(s, name):
        s.name = name; s.D = np.full(N, 9., np.float32); s.C = np.zeros((*N, 3), np.float32); s.K = np.zeros(N, np.uint8); s.E = np.zeros(N, np.uint8)
        s.A = np.zeros(N, np.uint8); s.B = np.zeros(N, np.uint8); s.W = np.zeros(N, np.float32)

class Rig:
    def __init__(s, name, glow):
        s.name = name; s.glow = glow; s.bones = []; s.ix = {}; s.groups = []; s.col = v(128, 128, 128); s.b = 0; s.meta = {}
        s.bone('root', None, (0, 0, 0))
    def bone(s, name, parent, at):
        s.ix[name] = len(s.bones); s.bones.append([name, -1 if parent is None else s.ix[parent], *[round(float(a), 2) for a in at]]); return name
    def chain(s, name, parent, pts):
        """Bones name0, name1... one at each point."""
        out = []
        for i, p in enumerate(pts): out.append(s.bone(f'{name}{i}', parent if i == 0 else out[-1], p))
        return out
    def group(s, name): s.g = Group(name); s.groups.append(s.g); return s
    def use(s, name): s.g = next(g for g in s.groups if g.name == name); return s
    # ---- shapes
    def _add(s, lo, hi, fn, col, bone, k=0, kind=0, extra=0, cut=False, paint=False, only=None):
        lo = np.floor((np.minimum(lo, hi) - k - 2 - LO) * RES).astype(int); hi = np.ceil((np.maximum(lo / RES + LO, hi) + k + 2 - LO) * RES).astype(int)
        lo = np.clip(lo, 0, N); hi = np.clip(hi, 0, N)
        if (hi <= lo).any(): return s
        sl = tuple(slice(a, b) for a, b in zip(lo, hi)); P = [AX[i][sl[i]].reshape([-1 if j == i else 1 for j in range(3)]) for i in range(3)]
        r = fn(P); d, t = r if isinstance(r, tuple) else (r, None); d = np.broadcast_to(d, [b - a for a, b in zip(lo, hi)])
        g = s.g; D = g.D[sl].copy()
        if cut:
            ins = -d; g.D[sl] = np.maximum(D, ins); near = d < 2.2
            if col is not None: g.C[sl][near] = (col if not callable(col) else col(P, t))[near] if callable(col) else col
            return s
        if paint:
            m = (d < 0) & (D < 1.5)
            if only is not None: m &= only(P)
            c = col(P, t) if callable(col) else col
            g.C[sl][m] = c[m] if callable(col) else c
            g.K[sl][m] = kind; g.E[sl][m] = extra; return s
        if k > 0:
            h = np.clip(.5 + .5 * (D - d) / k, 0, 1); g.D[sl] = D * (1 - h) + d * h - k * h * (1 - h)
        else: h = (d < D).astype(np.float32); g.D[sl] = np.minimum(D, d)
        win = d < D; c = np.broadcast_to(col(P, t) if callable(col) else np.asarray(col, np.float32), (*d.shape, 3)); hh = np.where(D > 6, 1, h)[..., None]
        g.C[sl] = g.C[sl] * (1 - hh) + c * hh
        g.K[sl][win] = kind
        e = extra(P, t) if callable(extra) else extra
        g.E[sl][win] = np.broadcast_to(e, d.shape)[win]
        if isinstance(bone, (list, tuple)):
            q = np.clip(np.broadcast_to(t, d.shape), 0, 1) * (len(bone) - 1); a = np.minimum(q.astype(int), len(bone) - 2); ids = np.array([s.ix[b] for b in bone])
            g.A[sl][win] = ids[a][win]; g.B[sl][win] = ids[a + 1][win]; g.W[sl][win] = (q - a)[win]
        else: i = s.ix[bone]; g.A[sl][win] = i; g.B[sl][win] = i; g.W[sl][win] = 0
        return s
    def ball(s, c, r, col, bone, rot=None, **o):
        c = np.asarray(c, np.float32); r = np.broadcast_to(np.asarray(r, np.float32), 3); R = rotation(rot); m = r.max()
        def f(P):
            q = local(P, c, R); a = np.sqrt(sum((q[i] / r[i]) ** 2 for i in range(3))); b = np.sqrt(sum((q[i] / r[i] ** 2) ** 2 for i in range(3)))
            return np.where(a < .05, -r.min(), a * (a - 1) / np.maximum(b, 1e-4))
        return s._add(c - m, c + m, f, col, bone, **o)
    def limb(s, a, b, ra, rb, col, bone, flat=None, **o):
        """A round cone from a to b. flat = (axis, factor) squashes it."""
        a = np.asarray(a, np.float32); b = np.asarray(b, np.float32); ab = b - a; L = max(1e-6, float(ab @ ab)); m = max(ra, rb)
        def f(P):
            t = np.clip(sum((P[i] - a[i]) * ab[i] for i in range(3)) / L, 0, 1); w = [P[i] - a[i] - ab[i] * t for i in range(3)]
            if flat: w[flat[0]] = w[flat[0]] / flat[1]
            return np.sqrt(sum(q * q for q in w)) - (ra + (rb - ra) * t), t
        return s._add(np.minimum(a, b) - m, np.maximum(a, b) + m, f, col, bone, **o)
    def tube(s, pts, rad, col, bones, flat=None, steps=8, **o):
        """A smooth tube through the points. The colour function gets t from 0 to 1 along it."""
        C = spline(pts, steps); R = np.interp(np.linspace(0, 1, len(C)), np.linspace(0, 1, len(rad)), rad); n = len(C) - 1; m = max(rad)
        def f(P):
            best = None
            for i in range(n):
                a, b = C[i], C[i + 1]; ab = b - a; L = max(1e-6, float(ab @ ab)); t = np.clip(sum((P[j] - a[j]) * ab[j] for j in range(3)) / L, 0, 1); w = [P[j] - a[j] - ab[j] * t for j in range(3)]
                if flat: w[flat[0]] = w[flat[0]] / flat[1]
                d = np.sqrt(sum(q * q for q in w)) - (R[i] + (R[i + 1] - R[i]) * t); t = (i + t) / n
                if best is None: best = [d, t]
                else: k = d < best[0]; best = [np.where(k, d, best[0]), np.where(k, t, best[1])]
            return best[0], best[1]
        return s._add(C.min(0) - m, C.max(0) + m, f, col, bones, **o)
    def box(s, c, h, col, bone, rot=None, r=0, **o):
        c = np.asarray(c, np.float32); h = np.asarray(h, np.float32) - r; R = rotation(rot); m = np.linalg.norm(h) + r
        def f(P):
            q = [np.abs(a) - h[i] for i, a in enumerate(local(P, c, R))]
            return np.sqrt(sum(np.maximum(a, 0) ** 2 for a in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r
        return s._add(c - m, c + m, f, col, bone, **o)
    def spike(s, a, b, r, col, bone, tip=None, **o):
        c = (lambda P, t: lerp(col, tip, np.clip(t * 1.25 - .15, 0, 1)[..., None])) if tip is not None else col
        return s.limb(a, b, r, .15, c, bone, **o)
    def flame(s, a, b, ra, bone, hot, mid, end, sway=3., seed=0, **o):
        """Fire. The extra byte says how far from its base a voxel is; the browser makes it burn."""
        n = noise((5, 8, 5), 70 + seed)
        a = np.asarray(a, np.float32); b = np.asarray(b, np.float32); ab = b - a; L = float(ab @ ab)
        def f(P):
            t = np.clip(sum((P[i] - a[i]) * ab[i] for i in range(3)) / L, 0, 1); w = [P[i] - a[i] - ab[i] * t for i in range(3)]
            ww = np.sin(t * 5 + seed) * sway * t; return np.sqrt((w[0] - ww) ** 2 + w[1] ** 2 + (w[2] + ww * .5) ** 2) - ra * (1 - t) ** .75 * (1 + .25 * np.sin(t * 9 + seed)), t
        def c(P, t): t = np.broadcast_to(t, np.broadcast_shapes(*[p.shape for p in P]))[..., None]; return np.where(t < .4, lerp(hot, mid, t / .4), lerp(mid, end, (t - .4) / .6))
        return s._add(np.minimum(a, b) - ra - sway, np.maximum(a, b) + ra + sway, f, c, bone, kind=1, extra=lambda P, t: np.clip(t * 255, 0, 255).astype(np.uint8), **o)
    # ---- surface
    def fur(s, amp=1.6, size=(2.2, 9, 2.2), seed=1, dark=.55, mask=None):
        """Hanging strands: the surface goes in and out, darker inside."""
        n = noise(size, seed) * .7 + noise((1.6, 5, 1.6), seed + 1) * .3; g = s.g; m = (g.K == 0) & (g.D < 6)
        if mask is not None: m &= mask
        g.D[m] -= (amp * 2 * (n - .42))[m]; f = np.clip(dark + (n - .3) * 1.6, dark, 1.28); g.C[m] *= f[m][:, None]; return s
    def tint(s, fn, mask=None):
        """fn(x, y, z, colour) for the plain part of the group."""
        g = s.g; m = g.D < 2
        if mask is not None: m &= mask
        i = np.nonzero(m); g.C[m] = fn(AX[0][i[0]], AX[1][i[1]], AX[2][i[2]], g.C[m]); return s
    def scales(s, size=3.2, depth=.24, along=1):
        """Rows of offset scales, darker at the lower edge."""
        def f(x, y, z, c):
            w = np.arctan2(x, z + 60) * 60 if along == 1 else y; r = (y if along == 1 else x) / size; row = np.floor(r); q = (w / size + (row % 2) * .5) % 1 - .5; h = r % 1; edge = np.clip(np.abs(q) * 2 + (1 - h) * .9 - .75, 0, 1); return c * (1.08 - depth * 1.6 * edge)[:, None]
        return s.tint(f)
    # ---- output
    def finish(s, out, stats=True):
        solid = [g.D < 0 for g in s.groups]; un = np.zeros(N, np.float32)
        for q, g in zip(solid, s.groups):
            un = np.maximum(un, q & (g.K != 1) & (g.K != 4))
        a1 = nd.gaussian_filter(un, 1.6); a2 = nd.gaussian_filter(un, 5.5); taken = np.full(N, 255, np.uint8); rows = []; rnd = np.random.default_rng(5)
        jit = 1 + (rnd.random(N) - .5) * .15; patch = .93 + .14 * noise(7, 3)
        for gi, (g, q) in enumerate(zip(s.groups, solid)):
            lab, k = nd.label(q, np.ones((3, 3, 3)))
            if k > 1: sz = np.bincount(lab.ravel()); q &= (sz >= 7)[lab]
            q &= ~((taken == g.A) & (g.W < .02)); ga = nd.gaussian_filter(q.astype(np.float32), 1.8); gr = np.stack(np.gradient(ga), -1); gr = -gr / np.maximum(np.linalg.norm(gr, axis=-1, keepdims=True), 1e-4)
            airy = (g.K == 1) | (g.K == 4)
            for si, dr in enumerate(SIDES):
                nb = np.roll(q & ~airy, [-a for a in dr], (0, 1, 2)); face = q & ~airy & ~nb; x, y, z = np.nonzero(face)
                sparse = q & airy & (np.indices(N).sum(0) % 2 == 0); x2, y2, z2 = np.nonzero(sparse); x, y, z = np.r_[x, x2], np.r_[y, y2], np.r_[z, z2]
                X, Y, Z = (np.clip(a + b, 0, n - 1) for a, b, n in zip((x, y, z), dr, N))
                hid = (taken[X, Y, Z] == g.A[x, y, z]) & (g.W[x, y, z] < .02); x, y, z, X, Y, Z = (a[~hid] for a in (x, y, z, X, Y, Z))
                own = 1 - .8 * (ga[X, Y, Z] - .3); ao = np.clip(1 - 1.5 * (a1[X, Y, Z] - .28) - 1.0 * (a2[X, Y, Z] - .4), .12, 1.15); ao = np.where(un[X, Y, Z] > 0, np.clip(own * .5, .1, .6), ao)
                c = np.clip(g.C[x, y, z] * (jit * patch)[x, y, z][:, None], 0, 255); c = np.where((g.K[x, y, z] == 2)[:, None], np.clip(g.C[x, y, z], 0, 255), c); nn = gr[x, y, z]
                rows.append(np.column_stack([x, y, z, np.full(len(x), si), c, np.clip(ao * 200, 0, 255), g.K[x, y, z], g.E[x, y, z], g.A[x, y, z], g.B[x, y, z], g.W[x, y, z] * 255, nn * 127 + 128]).astype(np.uint8))
            taken[q & (g.W < .02)] = g.A[q & (g.W < .02)]
        q = np.concatenate(rows); q = q[np.lexsort((q[:, 0], q[:, 2], q[:, 1], q[:, 3], q[:, 10]))]
        head = json.dumps({'bones': s.bones, 'count': len(q), 'cell': 1 / RES, 'origin': LO.tolist(), 'glow': list(s.glow), **s.meta}).encode()
        raw = struct.pack('<I', len(head)) + head + b''.join(q[:, k].tobytes() for k in range(q.shape[1])); zipped = gzip.compress(raw, 9); open(f'{out}/{s.name}.rig', 'wb').write(zipped)
        if stats: print(s.name, len(q), 'faces', len(zipped) // 1024, 'kB', len(s.bones), 'bones', flush=True)

def rotation(r):
    if r is None: return np.eye(3, dtype=np.float32)
    x, y, z = np.radians(r); X = np.array([[1, 0, 0], [0, np.cos(x), -np.sin(x)], [0, np.sin(x), np.cos(x)]]); Y = np.array([[np.cos(y), 0, np.sin(y)], [0, 1, 0], [-np.sin(y), 0, np.cos(y)]]); Z = np.array([[np.cos(z), -np.sin(z), 0], [np.sin(z), np.cos(z), 0], [0, 0, 1]])
    return (Y @ X @ Z).astype(np.float32)
def local(P, c, R):
    q = [P[i] - c[i] for i in range(3)]; return [q[0] * R[0, i] + q[1] * R[1, i] + q[2] * R[2, i] for i in range(3)]
def spline(pts, steps):
    p = np.asarray(pts, np.float32); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for i in range(len(p) - 1):
        a, b, c, d = q[i:i + 4]
        for t in np.linspace(0, 1, steps, endpoint=False): out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [p[-1]], np.float32)
