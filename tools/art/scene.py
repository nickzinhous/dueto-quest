"""Puts each voxel sculpture on its own piece of land, lights it with bake.c and writes public/voxels/<boss>.vox (gzip).
File: uint16 X, Y, Z, boss centre x, z, ground height; float32 glow colour (3); uint32 faces; then 11 planes of one byte per face:
x y z side, lit r g b, glow, light received from the glow, material (1 body, 2 land, 3 water, 4 small lights), reflectance."""
import gzip, os, struct, subprocess, sys
import numpy as np
from PIL import Image
SRC, BAKE, OUT = sys.argv[1:4]
X, Y, Z = 184, 168, 132
CX, CZ, GY = X // 2, 62, 16
def noise(seed, s, shape):
    r = np.random.default_rng(seed); a, b = shape; g = r.random((a // s + 3, b // s + 3)); i, j = np.mgrid[:a, :b] / s; i0, j0 = i.astype(int), j.astype(int); u, v = i - i0, j - j0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
    return (g[i0, j0] * (1 - u) + g[i0 + 1, j0] * u) * (1 - v) + (g[i0, j0 + 1] * (1 - u) + g[i0 + 1, j0 + 1] * u) * v
class Scene:
    def __init__(s, seed):
        s.c = np.zeros((X, Y, Z, 3), np.float32); s.g = np.zeros((X, Y, Z), np.uint8); s.m = np.zeros((X, Y, Z), np.uint8); s.r = np.random.default_rng(seed); s.seed = seed
    def put(s, x, y, z, c, m=2, g=0, over=True, var=.10):
        x, y, z = int(round(x)), int(round(y)), int(round(z))
        if not (0 <= x < X and 0 <= y < Y and 0 <= z < Z) or (s.m[x, y, z] and not over) or s.m[x, y, z] == 1: return
        s.c[x, y, z] = np.array(c) * (1 + (s.r.random() - .5) * 2 * var); s.m[x, y, z] = m; s.g[x, y, z] = g
    def ball(s, x, y, z, rx, ry, rz, c, var=.12, rough=.18, m=2, over=False):
        for a in range(int(-rx - 1), int(rx + 2)):
            for b in range(int(-ry - 1), int(ry + 2)):
                for d in range(int(-rz - 1), int(rz + 2)):
                    if (a / rx) ** 2 + (b / ry) ** 2 + (d / rz) ** 2 < 1 - rough * s.r.random() * 1.6: s.put(x + a, y + b, z + d, c, m, 0, over, var)
    def line(s, p, q, r0, r1, c, var=.12, g=0, m=2):
        p, q = np.array(p, float), np.array(q, float); n = int(np.abs(q - p).max() * 1.5) + 1
        for i in range(n + 1):
            t = i / n; o = p + (q - p) * t; r = r0 + (r1 - r0) * t; k = int(np.ceil(r))
            for a in range(-k, k + 1):
                for b in range(-k, k + 1):
                    for d in range(-k, k + 1):
                        if a * a + b * b + d * d <= r * r + .3: s.put(o[0] + a, o[1] + b, o[2] + d, c, m, g, False, var)
    # ---- land
    def land(s, top, rock, amp=4, water=None, radius=86, level=None):
        i, j = np.mgrid[:X, :Z]; n = noise(s.seed, 18, (X, Z)) * .65 + noise(s.seed + 1, 7, (X, Z)) * .35
        ang = np.arctan2(j - CZ, i - CX); wob = 1 + .05 * np.sin(ang * 3 + s.seed) + .035 * np.sin(ang * 7 + s.seed * 2) + .02 * np.sin(ang * 13)
        d = np.hypot((i - CX) / 1.0, (j - CZ) / .72) / (radius * wob); s.d = d
        h = GY - 1 + (n - .5) * 2 * amp - np.clip(d - .82, 0, 1) * 14
        low = GY - 3 - (1 - np.clip(d, 0, 1) ** 2.2) * 13 - noise(s.seed + 3, 9, (X, Z)) * 5
        s.h = np.round(h).astype(int); top = np.array(top, float); rock = np.array(rock, float); tn = noise(s.seed + 5, 11, (X, Z)); fine = s.r.random((X, Z))
        for x in range(X):
            for z in range(Z):
                if d[x, z] >= 1: continue
                H = s.h[x, z]
                for y in range(max(0, int(low[x, z])), H + 1):
                    dep = H - y; layer = .86 + .14 * np.sin(y * 1.1 + tn[x, z] * 5)
                    if dep < 2: c = top[int(tn[x, z] * .999 * len(top))] * (.86 + .28 * fine[x, z])
                    else: c = rock * layer * (.85 + .3 * s.r.random())
                    s.c[x, y, z] = c; s.m[x, y, z] = 2
                if water is not None and H < level and d[x, z] < .985:
                    for y in range(H + 1, level + 1): s.c[x, y, z] = np.array(water) * (.9 + .2 * fine[x, z]); s.m[x, y, z] = 3
                    s.h[x, z] = level
    def spot(s, lo=.45, hi=.9, front=False, n=400):
        """A free place away from the boss. The front stays open, so nothing hides it."""
        for _ in range(n):
            a = s.r.random() * 6.283; k = lo + (hi - lo) * s.r.random(); x = CX + np.cos(a) * 86 * k; z = CZ + np.sin(a) * 62 * k
            if not front and z > CZ + 12 and abs(x - CX) < 52: continue
            xi, zi = int(x), int(z)
            if 0 <= xi < X and 0 <= zi < Z and s.d[xi, zi] < .93: return xi, s.h[xi, zi], zi
        return CX - 70, GY, CZ
    def pine(s, x, y, z, h, c, snow=0):
        s.line((x, y, z), (x, y + h, z), .8, .5, (70, 48, 34)); lv = int(h * .82)
        for i in range(lv):
            t = i / lv; saw = (i % 5) / 5; r = (1 - t) * h * .30 * (1.12 - saw * .5) + .6; k = int(r + 1); yy = y + h * .2 + i
            for a in range(-k, k + 1):
                for b in range(-k, k + 1):
                    if a * a + b * b <= r * r * (.75 + .5 * s.r.random()): s.put(x + a, yy, z + b, (225, 235, 245) if snow and saw > .55 and s.r.random() < snow else c, 2, 0, False, .2)
    def tree(s, x, y, z, h, c, r=None):
        r = r or h * .38; s.line((x, y, z), (x + s.r.integers(-2, 3), y + h * .6, z), 1.5, 1, (84, 60, 42))
        for _ in range(5): s.ball(x + s.r.normal() * r * .5, y + h * .72 + s.r.normal() * r * .25, z + s.r.normal() * r * .5, r * .68, r * .5, r * .68, np.array(c) * (.85 + .3 * s.r.random()), .22, .35)
    def dead(s, x, y, z, h, c=(74, 64, 60), depth=0, d=None, r=1.5):
        d = d if d is not None else np.array([s.r.normal() * .15, 1, s.r.normal() * .15]); d = d / np.linalg.norm(d); e = np.array([x, y, z]) + d * h * .5; s.line((x, y, z), e, r, r * .7, c)
        if depth < 3:
            for _ in range(2 + (depth == 0)): s.dead(*e, h * .62, c, depth + 1, d + s.r.normal(size=3) * np.array([.75, .3, .6]), r * .62)
    def rock(s, x, y, z, r, c, moss=None):
        s.ball(x, y + r * .25, z, r, r * .75, r * .9, c, .12, .22)
        if moss is not None:
            for a in range(int(-r), int(r + 1)):
                for b in range(int(-r), int(r + 1)):
                    for yy in range(int(y + r * 1.2), int(y), -1):
                        if 0 <= x + a < X and 0 <= z + b < Z and s.m[int(x + a), yy, int(z + b)] == 2:
                            if s.r.random() < .6: s.put(x + a, yy + 1, z + b, moss, 2, 0, False, .2)
                            break
    def grass(s, n, c, hmax=4, lo=.2):
        for _ in range(n):
            x, y, z = s.spot(lo, .95, True)
            if s.m[x, y, z] == 3: continue
            cc = np.array(c[s.r.integers(len(c))])
            for i in range(1, s.r.integers(2, hmax + 1)): s.put(x, y + i, z, cc * (.8 + i * .12), 2, 0, False, .15)
    def lamp(s, x, y, z, c, h=7, post=(60, 48, 40)):
        s.line((x, y, z), (x, y + h, z), .5, .5, post)
        for a in (0, 1):
            for b in (0, 1):
                for q in (1, 2): s.put(x + a, y + h + q, z + b, c, 4, 235, True, .03)
    def shroom(s, x, y, z, h, c, glow=0):
        s.line((x, y, z), (x, y + h, z), .6, .6, (214, 200, 178)); r = h * .55 + 1
        for a in range(int(-r), int(r + 1)):
            for b in range(int(-r), int(r + 1)):
                q = a * a + b * b
                if q <= r * r: s.put(x + a, y + h + (1 if q < r * r * .45 else 0), z + b, (240, 232, 214) if s.r.random() < .14 else c, 4 if glow else 2, glow, True, .08)
    def box(s, x0, x1, y0, y1, z0, z1, c, var=.1):
        for x in range(int(x0), int(x1) + 1):
            for y in range(int(y0), int(y1) + 1):
                for z in range(int(z0), int(z1) + 1): s.put(x, y, z, c, 2, 0, True, var)
    def boss(s, name, sink, zc=None):
        im = np.asarray(Image.open(f'{SRC}/{name}.webp').convert('RGB')).astype(int); w = im.shape[1] // 2; h = im.shape[0]; col = im[:, :w].astype(np.float32); f = im[:, w:, 0] // 2; b = im[:, w:, 1] // 2; gl = im[:, w:, 2]; mask = f > 0
        mid = int(np.median(((f + b) / 2)[mask])); z0 = (zc or CZ) - mid; x0 = CX - w // 2
        def bl(q, k):
            for ax in (0, 1):
                q = np.apply_along_axis(lambda v: np.convolve(v, np.ones(k) / k, 'same'), ax, q)
            return q
        mm = bl(mask.astype(float), 7); soft = np.dstack([bl(col[..., q] * mask, 7) for q in range(3)]) / np.maximum(mm, .02)[..., None]
        for yy, xx in zip(*np.where(mask)):
            y = GY - sink + h - 1 - yy; x = x0 + xx
            if not (0 <= x < X and 0 <= y < Y): continue
            F, B = f[yy, xx], b[yy, xx]
            for z in range(B, F):
                k = F - 1 - z; q = z0 + z
                if not 0 <= q < Z: continue
                t = min(1, max(0, (k - 1) / 7)); c = col[yy, xx] * (1 - t) + soft[yy, xx] * t
                s.c[x, y, q] = c * (1 + (s.r.random() - .5) * (.08 + .16 * t)); s.m[x, y, q] = 1; s.g[x, y, q] = gl[yy, xx] if k < 6 or gl[yy, xx] > 90 else gl[yy, xx] * .4
GREEN = [(52, 82, 40), (66, 98, 46), (46, 72, 40), (80, 104, 52)]
def nessie(s):
    s.land([(74, 84, 62), (86, 92, 70), (96, 96, 88)], (82, 82, 88), 7, (26, 74, 86), level=GY); s.boss('nessie', 3)
    for _ in range(9): x, y, z = s.spot(.7, .92); s.pine(x, y, z, s.r.integers(12, 22), (36, 70, 52))
    for _ in range(12): x, y, z = s.spot(.4, .92, True); s.rock(x, y, z, s.r.uniform(2.5, 6), (104, 106, 112), (72, 92, 56))
    # a ruined tower and a small boat with a lantern, for scale
    tx, tz = CX + 62, CZ - 14; ty = GY - 1
    for y in range(ty, ty + 26):
        for a in range(-6, 7):
            for b in range(-6, 7):
                q = np.hypot(a, b)
                if 4.6 < q < 6.4 and y - ty < 26 - max(0, (a + 5)) * 1.1 - s.r.random() * 2 and not (abs(a) < 2 and b > 0 and 8 < (y - ty) % 12 < 12): s.put(tx + a, y, tz + b, (122, 118, 112), 2, 0, True, .14)
    bx, bz = CX - 40, CZ + 34
    for a in range(-6, 7):
        wd = 2.4 * (1 - (abs(a) / 6.6) ** 2.4)
        for b in range(-3, 4):
            if abs(b) <= wd: s.put(bx + a, GY + 1, bz + b, (104, 66, 40))
            if abs(abs(b) - wd) < .8: s.put(bx + a, GY + 2, bz + b, (128, 84, 50))
    s.lamp(bx + 4, GY + 1, bz, (255, 196, 96), 5)
def boitata(s):
    s.land([(58, 44, 36), (70, 52, 40), (46, 38, 34), (62, 66, 38)], (72, 54, 46), 4); s.boss('boitata', 2)
    for _ in range(9): x, y, z = s.spot(.66, .92); s.dead(x, y, z, s.r.integers(16, 26), (44, 36, 34))
    for _ in range(9): x, y, z = s.spot(.4, .92, True); s.rock(x, y, z, s.r.uniform(2, 5), (62, 54, 52))
    for _ in range(70):
        x, y, z = s.spot(.15, .85, True); s.put(x, y, z, (255, 120, 30), 4, 210, True)
        if s.r.random() < .4: s.put(x, y + 1, z, (255, 170, 60), 4, 230, True)
    s.grass(120, [(92, 78, 42), (70, 82, 40)], 4)
def curupira(s):
    s.land(GREEN, (88, 66, 48), 4); s.boss('curupira', 3)
    for _ in range(9): x, y, z = s.spot(.68, .92); s.tree(x, y, z, s.r.integers(26, 44), (50, 96, 44))
    for _ in range(9): x, y, z = s.spot(.4, .9, True); s.shroom(x, y, z, s.r.integers(3, 8), (178, 58, 44))
    for _ in range(7): x, y, z = s.spot(.45, .92, True); s.rock(x, y, z, s.r.uniform(2, 5), (92, 92, 88), (78, 118, 52))
    s.grass(420, [(82, 130, 58), (104, 146, 66), (60, 104, 52)], 5)
def kelpie(s):
    s.land([(70, 84, 72), (84, 94, 84)], (70, 78, 90), 7, (20, 92, 104), level=GY); s.boss('kelpie', 4)
    for _ in range(12): x, y, z = s.spot(.55, .93, True); s.rock(x, y, z, s.r.uniform(2.5, 6), (84, 94, 106), (62, 98, 84))
    for _ in range(26):
        x, y, z = s.spot(.6, .93); 
        for _ in range(4): a, b = s.r.integers(-2, 3, 2); s.line((x + a, y, z + b), (x + a + s.r.integers(-1, 2), y + s.r.integers(7, 14), z + b), .4, .4, (84, 122, 82))
    for _ in range(5): x, y, z = s.spot(.75, .92); s.dead(x, y, z, 20, (66, 74, 84))
def cuca(s):
    s.land([(50, 58, 42), (62, 66, 46), (44, 48, 40)], (64, 54, 56), 6, (48, 66, 46), level=GY - 1); s.boss('cuca', 6)
    for _ in range(8): x, y, z = s.spot(.7, .92); s.dead(x, y, z, s.r.integers(18, 30), (58, 48, 56))
    for _ in range(12): x, y, z = s.spot(.42, .92, True); s.shroom(x, y, z, s.r.integers(3, 7), (150, 80, 210), 150)
    for _ in range(16): x, y, z = s.spot(.45, .9, True); [s.put(x + a, y + 1, z + b, (70, 118, 60)) for a in range(-2, 3) for b in range(-2, 3) if a * a + b * b < 6]
    for x in (CX - 66, CX + 64, CX - 48): s.lamp(x, GY, CZ + (22 if x != CX - 48 else -34), (190, 110, 255), 8)
    s.grass(160, [(76, 92, 52), (90, 84, 60)], 5)
def wendigo(s):
    s.land([(206, 218, 232), (222, 231, 242), (190, 204, 222)], (96, 104, 122), 5); s.boss('wendigo', 6)
    for _ in range(11): x, y, z = s.spot(.68, .93); s.pine(x, y, z, s.r.integers(20, 38), (40, 66, 66), .85)
    for _ in range(4): x, y, z = s.spot(.6, .9); s.dead(x, y, z, 22, (90, 88, 98))
    for _ in range(9):
        x, y, z = s.spot(.4, .92, True); s.rock(x, y, z, s.r.uniform(2, 5), (120, 130, 148), (232, 240, 248))
    for _ in range(12):
        x, y, z = s.spot(.42, .9, True); h = s.r.integers(4, 11); s.line((x, y, z), (x + s.r.integers(-3, 4), y + h, z + s.r.integers(-2, 3)), 1.5, .3, (150, 214, 240), .06)
def saci(s):
    s.land([(126, 82, 50), (142, 96, 58), (108, 72, 46), (98, 98, 50)], (104, 66, 44), 3); s.boss('saci', 1)
    for _ in range(6): x, y, z = s.spot(.72, .92); s.tree(x, y, z, s.r.integers(24, 36), (150, 116, 44))
    for i in range(9):
        a = 3.5 + i * .3; x, z = CX + np.cos(a) * 74, CZ + np.sin(a) * 52; s.line((x, GY - 2, z), (x, GY + 10, z), .9, .9, (112, 84, 58)); a2 = a + .3; x2, z2 = CX + np.cos(a2) * 74, CZ + np.sin(a2) * 52
        for k in (4, 8): s.line((x, GY + k, z), (x2, GY + k, z2), .5, .5, (128, 98, 68))
    for _ in range(130): x, y, z = s.spot(.15, .92, True); s.put(x, y + 1, z, [(210, 120, 40), (196, 76, 36), (222, 168, 62)][s.r.integers(3)])
    s.grass(240, [(150, 138, 66), (120, 126, 58)], 5)
def mula(s):
    s.land([(104, 92, 82), (92, 82, 76), (116, 102, 88), (76, 84, 54)], (84, 70, 66), 3); s.boss('mula', 2)
    # the village chapel, small and lit from inside
    x0, z0, y0 = CX + 46, CZ - 34, GY - 2; s.box(x0, x0 + 18, y0, y0 + 16, z0, z0 + 20, (206, 198, 186), .05); s.box(x0 + 5, x0 + 13, y0 + 16, y0 + 32, z0 + 12, z0 + 20, (212, 204, 192), .05)
    for i in range(11): s.box(x0 - 1 + i, x0 + 19 - i, y0 + 16 + i * .9, y0 + 16 + i * .9, z0 - 1, z0 + 20, (142, 66, 48), .14)
    for i in range(6): s.box(x0 + 4 + i, x0 + 14 - i, y0 + 33 + i, y0 + 33 + i, z0 + 11 + i * .4, z0 + 21 - i * .4, (142, 66, 48), .14)
    s.line((x0 + 9, y0 + 38, z0 + 16), (x0 + 9, y0 + 45, z0 + 16), .4, .4, (60, 50, 48)); s.line((x0 + 7, y0 + 43, z0 + 16), (x0 + 11, y0 + 43, z0 + 16), .4, .4, (60, 50, 48))
    for (a, b, c, d) in ((7, 11, 1, 8), (8, 10, 22, 27)):
        for x in range(a, b + 1):
            for y in range(c, d + 1): s.put(x0 + x, y0 + y, z0 + 20, (255, 186, 92), 4, 215, True, .04)
    for x, z in ((CX - 66, CZ + 18), (CX - 58, CZ - 32), (CX + 66, CZ + 20)): s.lamp(x, GY - 1, z, (255, 186, 92), 12)
    for _ in range(5): x, y, z = s.spot(.72, .92); (x < CX + 30) and s.tree(x, y, z, 26, (58, 78, 46))
    s.grass(190, [(92, 100, 58), (112, 108, 70)], 4)
def mapinguari(s):
    s.land(GREEN, (92, 64, 46), 5); s.boss('mapinguari', 3)
    for _ in range(10): x, y, z = s.spot(.68, .92); s.tree(x, y, z, s.r.integers(30, 50), (44, 88, 44), 12)
    for _ in range(8): x, y, z = s.spot(.42, .9, True); s.rock(x, y, z, s.r.uniform(2.5, 6), (88, 88, 82), (76, 116, 50))
    for _ in range(26):
        x, y, z = s.spot(.4, .9, True)
        for k in range(6): a = k * 1.05; s.line((x, y, z), (x + np.cos(a) * 5, y + 5, z + np.sin(a) * 5), .4, .4, (70, 124, 56)); s.line((x + np.cos(a) * 5, y + 5, z + np.sin(a) * 5), (x + np.cos(a) * 8, y + 3, z + np.sin(a) * 8), .4, .4, (88, 146, 64))
    s.grass(260, [(74, 122, 54), (96, 138, 62)], 5)
def fearliath(s):
    s.land([(104, 108, 112), (120, 124, 128), (84, 94, 78), (196, 206, 216)], (86, 90, 98), 8); s.boss('fearliath', 5)
    for _ in range(16): x, y, z = s.spot(.5, .93); s.rock(x, y, z, s.r.uniform(4, 11), (102, 106, 114), (206, 216, 226))
    for x, z in ((CX - 64, CZ + 20), (CX + 64, CZ + 14)):   # cairns that mark the trail
        y = s.h[x, z]
        for i, r in enumerate((5, 4, 3.2, 2.4, 1.6)): s.ball(x, y + i * 3 + 1, z, r, 2, r, (128, 130, 134), .1, .1)
    s.grass(170, [(110, 106, 74), (92, 96, 70)], 4)
def loupgarou(s):
    s.land([(98, 70, 44), (112, 78, 46), (84, 66, 44), (72, 78, 44)], (78, 60, 52), 4); s.boss('loupgarou', 5)
    cs = [(188, 84, 34), (206, 128, 42), (160, 54, 34)]
    for i in range(10): x, y, z = s.spot(.68, .92); s.tree(x, y, z, s.r.integers(26, 44), cs[i % 3])
    for _ in range(4): x, y, z = s.spot(.7, .9); s.pine(x, y, z, 34, (38, 60, 48))
    for _ in range(170): x, y, z = s.spot(.15, .94, True); s.put(x, y + 1, z, cs[s.r.integers(3)])
    for _ in range(5): x, y, z = s.spot(.45, .85, True); s.line((x, y, z), (x, y + 4, z), 2.6, 2.4, (96, 68, 46)); s.line((x, y + 5, z), (x, y + 5, z), 2, 2, (190, 156, 110))
    s.grass(170, [(130, 112, 58), (98, 98, 52)], 4)
def corposeco(s):
    s.land([(72, 62, 60), (84, 72, 66), (60, 54, 56)], (70, 58, 60), 4); s.boss('corposeco', 6)
    for _ in range(8): x, y, z = s.spot(.7, .92); s.dead(x, y, z, s.r.integers(20, 32), (62, 54, 58))
    for _ in range(13):
        x, y, z = s.spot(.46, .9, True); h = s.r.integers(7, 12); lean = s.r.normal() * .12
        for yy in range(h):
            for a in range(-3, 4):
                if yy < h - 1 or abs(a) < 2.5: [s.put(x + a + yy * lean, y + yy, z + b, (124, 122, 128), 2, 0, True, .1) for b in (0, 1)]
    for x, z in ((CX - 62, CZ + 24), (CX + 60, CZ + 22), (CX + 40, CZ - 36)): s.lamp(x, GY - 1, z, (178, 128, 255), 7)
    s.grass(150, [(98, 88, 74), (82, 76, 70)], 4)
#            sun colour          sky               from below          glow light
LIGHT = {'nessie': ((2.5, 2.65, 2.7), (.62, .85, 1.0), (.18, .3, .3), (.25, 1.0, .75)), 'boitata': ((2.3, 1.85, 1.5), (.42, .44, .62), (.3, .16, .1), (1.0, .42, .1)), 'curupira': ((2.9, 2.6, 2.1), (.55, .75, .8), (.22, .24, .14), (1.0, .45, .12)),
 'kelpie': ((2.2, 2.6, 2.9), (.5, .8, 1.05), (.14, .3, .34), (.2, .9, 1.0)), 'cuca': ((2.4, 2.3, 2.2), (.55, .5, .85), (.24, .16, .32), (.7, .3, 1.0)), 'wendigo': ((2.2, 2.5, 2.9), (.6, .78, 1.1), (.3, .36, .5), (.3, .75, 1.0)),
 'saci': ((3.0, 2.4, 1.8), (.62, .6, .72), (.3, .18, .12), (1.0, .4, .14)), 'mula': ((2.3, 2.1, 2.2), (.5, .48, .8), (.22, .16, .24), (1.0, .55, .35)), 'mapinguari': ((2.9, 2.6, 2.1), (.55, .72, .72), (.2, .22, .14), (.9, .9, .3)),
 'fearliath': ((2.5, 2.6, 2.8), (.62, .75, .98), (.26, .3, .36), (.6, .85, 1.0)), 'loupgarou': ((2.8, 2.4, 2.1), (.52, .58, .9), (.26, .18, .14), (1.0, .6, .2)), 'corposeco': ((2.4, 2.2, 2.4), (.55, .5, .85), (.22, .17, .28), (.7, .45, 1.0))}
if __name__ == '__main__':
    for seed, n in enumerate(LIGHT):
        if len(sys.argv) > 4 and n not in sys.argv[4:]: continue
        s = Scene(40 + seed); globals()[n](s); sun, sky, low, glow = LIGHT[n]; d = np.array([-.46, .66, .60]); d /= np.linalg.norm(d)
        t = f'/tmp/vx/{n}'; A = lambda q: q.transpose(2, 1, 0, *range(3, q.ndim)).tobytes()
        open(t + '.in', 'wb').write(struct.pack('<3i', X, Y, Z) + struct.pack('<18f', *d, *sun, *sky, *low, *(np.array([.72, .3, -.63])), *(np.array(glow) * 2.2 + .35)) + A(np.clip(s.c, 0, 255).astype(np.uint8)) + A(s.g) + A(s.m))
        print(n, subprocess.run([BAKE, t + '.in', t + '.out'], capture_output=True, text=True).stdout.strip(), end=' ')
        q = np.fromfile(t + '.out', np.uint8).reshape(-1, 12); o = np.lexsort((q[:, 0], q[:, 2], q[:, 1], q[:, 3], q[:, 9])); q = q[o]
        raw = struct.pack('<6H3fI', X, Y, Z, CX, CZ, GY, *glow, len(q)) + b''.join(q[:, k].tobytes() for k in range(11)); z = gzip.compress(raw, 9); open(f'{OUT}/{n}.vox', 'wb').write(z); print(len(z) // 1024, 'kB', flush=True); os.remove(t + '.in'); os.remove(t + '.out')
