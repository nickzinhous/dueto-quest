"""The twelve bosses, modelled from scratch as voxel characters. Usage: python bosses.py <out folder> [names]
How each one moves is in src/boss3d/moves.ts."""
import sys
from rig import *

def eye(m, c, r, col, bone, socket=None, **o):
    if socket is not None: m.ball(c, np.asarray(r) * 1.7, socket, bone, paint=True)
    return m.ball(c, r, col, bone, kind=2, extra=255, **o)

def nessie():
    m = Rig('nessie', (.25, 1, .75)); back, side, belly, fin = hexc('163f42'), hexc('235f57'), hexc('9aa883'), hexc('b0563c')
    pts = [(-4, 4, -12), (-2, 20, -6), (3, 36, 0), (4, 52, 0), (0, 68, 0), (-3, 82, 6), (-1, 90, 15)]
    neck = m.chain('neck', 'root', pts); m.bone('head', neck[-1], (-1, 91, 17)); m.bone('jaw', 'head', (-1, 86, 20)); m.bone('hump', 'root', (-32, 0, -20)); m.bone('tail', 'root', (-50, 0, -8))
    m.chain('tl', 'tail', [(-52, 0, -4), (-57, 14, -2), (-55, 26, 0)]); m.bone('finL', 'root', (18, 4, 0)); m.bone('finR', 'root', (-20, 4, 6))
    skin = lambda P, t: back
    m.group('body'); C = spline(pts, 8)
    m.tube(pts, [19, 15, 11, 9.5, 8.6, 8, 7.4], side, neck, k=3); m.ball((-6, 0, -14), (24, 13, 20), side, neck[0], k=8)
    # pale throat, dark back, and a crest that follows the neck
    def coat(x, y, z, c):
        i = np.argmin(((np.stack([x, y, z], -1)[:, None] - C[None, ::2]) ** 2).sum(-1), 1); d = np.stack([x, y, z], -1) - C[::2][i]; f = d[:, 2] / np.maximum(np.linalg.norm(d, axis=1), 1); band = (np.sin(y * .9 + x * .1) > .72)
        c = np.where((f > .62)[:, None], belly * (1 - .12 * ((y % 4.4) < 1.1))[:, None], np.where((f < -.1)[:, None], back, side)); return np.where((band & (f <= .5) & (f > -.6))[:, None], c * .72, c)
    m.tint(coat, m.g.C.sum(-1) > 0)
    m.scales(3.4, .16); m.g.K[(m.g.D < 2)] = 3
    m.group('crest')
    for i in range(4, len(C) - 1, 3):
        t = i / (len(C) - 1); p = C[i]; d = C[min(i + 2, len(C) - 1)] - C[i - 2]; d /= np.linalg.norm(d); n = np.cross(d, (1, 0, 0)); n = n if n[2] < 0 else -n; n = n / np.linalg.norm(n); r = np.interp(t, np.linspace(0, 1, 7), [19, 15, 11, 9.5, 8.6, 8, 7.4]); h = 7 + 4 * np.sin(t * 3.1)
        m.spike(p + n * (r - 2), p + n * (r + h) + d * 5 * -1, 2.6, fin * .8, neck[min(6, int(round(t * 6)))], tip=hexc('ffc27a'), flat=(0, .55))
    H = v(-1, 92, 22)
    m.group('head')
    m.ball(H + (0, 1, -1), (10, 9, 11), side, 'head', k=4); m.ball(H + (0, -1, 13), (7.6, 5.2, 12), side, 'head', k=6); m.ball(H + (0, 1.5, 22), (5.6, 4, 4), side, 'head', k=3); m.ball(H + (0, 6, -2), (6, 4, 9), back, 'head', k=4)
    for q in (-1, 1):
        m.ball(H + (q * 6.6, 5, 5), (3.4, 3.2, 4.2), back, 'head', k=2); m.limb(H + (q * 9, 5.6, 2), H + (q * 5.6, 7.4, 13), 2.3, 1.5, back * .8, 'head', k=1)
        eye(m, H + (q * 8.3, 3.2, 8.6), (1.9, 1.9, 2.9), hexc('7dffce'), 'head'); m.ball(H + (q * 2.6, 4.6, 24.5), 1.2, hexc('10302e'), 'head', paint=True)
        for j, (a, l) in enumerate(((30, 15), (5, 13), (-22, 9))): e = np.radians(a); m.spike(H + (q * 8, 2 - j * 2, -4), H + (q * (8 + l * .75), 2 - j * 2 + np.sin(e) * l, -4 - l * .5), 2, fin * .85, 'head', tip=hexc('ffc27a'), flat=(2, .6))
        for i in range(5): m.spike(H + (q * (6.6 - i * .35), -4, 9 + i * 3.2), H + (q * (6.4 - i * .4), -8.2 + (i % 2), 9.6 + i * 3.2), 1.05, hexc('f7efd8'), 'head')
    m.group('jaw'); m.ball(H + (0, -8.4, 9), (6.4, 3, 13), side, 'jaw', k=2); m.ball(H + (0, -6.6, 10), (4.6, 1.8, 11), hexc('b2434a'), 'jaw'); m.ball(H + (0, -10.4, 9), (5.6, 2.2, 11), belly, 'jaw', k=2)
    for q in (-1, 1):
        for i in range(4): m.spike(H + (q * 5, -7.4, 10 + i * 3.2), H + (q * 5, -4.2, 10.4 + i * 3.2), .9, hexc('f7efd8'), 'jaw')
    m.group('hump'); m.ball((-32, -2, -20), (15, 15, 13), side, 'hump'); m.ball((-32, 2, -21), (11, 13.6, 11), back, 'hump', k=2); m.scales(3.4, .2); m.g.K[m.g.D < 2] = 3
    for i in range(3): m.spike((-38 + i * 6, 12, -20), (-41 + i * 6, 19 - abs(i - 1) * 2, -23), 2.4, fin * .8, 'hump', tip=hexc('ffc27a'), flat=(2, .6))
    m.group('tail'); m.tube([(-50, -6, -6), (-54, 6, -4), (-58, 17, -2), (-54, 27, 0)], [7, 6, 4.4, 2.4], side, ['tl0', 'tl1', 'tl2']); m.spike((-55, 24, 0), (-44, 37, 2), 3.4, fin * .9, 'tl2', tip=hexc('ffc27a'), flat=(2, .5)); m.spike((-55, 24, 0), (-63, 36, 0), 3.2, fin * .9, 'tl2', tip=hexc('ffc27a'), flat=(2, .5)); m.g.K[m.g.D < 2] = 3
    for q, b in ((1, 'finL'), (-1, 'finR')):
        m.group(b); z = 6 if q < 0 else 2; m.tube([(q * 13, 4, z), (q * 24, 5, z + 6), (q * 35, 1, z + 13), (q * 41, -3, z + 18)], [6, 6.5, 5, 2], side, b, flat=(1, .5)); m.scales(3, .18); m.g.K[m.g.D < 2] = 3
    m.meta = {'lamp': ['head', -1, 96, 36], 'motes': 'drops', 'scale': .93}; return m


def skeleton(m, hips=(0, 42, 0), chest=(0, 58, 0), neck=(0, 76, 2), head=(0, 80, 4), jaw=(0, 80, 8), sh=(15, 73, 0), el=(23, 56, -2), wr=(27, 40, 6), hj=(7, 40, 0), kn=(9, 22, 3), an=(9, 6, 0)):
    """Two arms, two legs. L is the character's left, on +x."""
    m.bone('hips', 'root', hips); m.bone('chest', 'hips', chest); m.bone('neck', 'chest', neck); m.bone('head', 'neck', head); m.bone('jaw', 'head', jaw); X = lambda p, q: (p[0] * q, p[1], p[2])
    for q, n in ((1, 'L'), (-1, 'R')):
        m.bone('arm' + n, 'chest', X(sh, q)); m.bone('fore' + n, 'arm' + n, X(el, q)); m.bone('hand' + n, 'fore' + n, X(wr, q)); m.bone('leg' + n, 'hips', X(hj, q)); m.bone('shin' + n, 'leg' + n, X(kn, q)); m.bone('foot' + n, 'shin' + n, X(an, q))
BOTH = ((1, 'L'), (-1, 'R'))
def shade(c, k): return np.clip(np.asarray(c) * k, 0, 255)
def claws(m, wr, dirs, r, col, bone, tip, base, br=2.2, nail=.5):
    """Fingers from the wrist: a joint and a nail each."""
    for d in dirs:
        d = np.asarray(d, float); a = np.asarray(wr, float); mid = a + d * (1 - nail); m.limb(a, mid, br, br * .75, base, bone, k=.6); m.spike(mid, a + d, r, col, bone, tip=tip)
def teeth(m, a, b, n, down, r, col, bone, bend=(0, 0, 0)):
    a, b, bend = (np.asarray(p, float) for p in (a, b, bend))
    for i in range(n):
        t = (i + .5) / n; p = a + (b - a) * t + bend * np.sin(t * np.pi); m.spike(p, p + np.asarray(down) * (.75 + .5 * ((i * 7) % 3) / 2), r, col, bone)

def boitata():
    m = Rig('boitata', (1, .42, .1)); dark, mid, belly = hexc('3a1a16'), hexc('6d2a1a'), hexc('d98a3a'); hot, org, red = hexc('ffd35a'), hexc('ff7a18'), hexc('b01c08')
    coil = [(30 * np.cos(a) * (1.35 - i * .035), 8 + i * 1.15, 26 * np.sin(a) * (1.2 - i * .03) - 8) for i, a in enumerate(np.linspace(.9, .9 + 4.1 * np.pi, 17))]
    cb = [m.bone(f'coil{i}', 'root', coil[i * 2]) for i in range(9)]
    pts = [(coil[-1][0], coil[-1][1], coil[-1][2]), (6, 28, -26), (-6, 40, -20), (-10, 54, -8), (-4, 68, 0), (0, 78, 2), (0, 85, 9)]
    neck = m.chain('neck', 'root', pts); m.bone('head', neck[-1], (0, 86, 11)); m.bone('jaw', 'head', (0, 82, 14)); m.bone('tongue', 'jaw', (0, 80, 24))
    m.group('coil'); m.tube(coil, [2, 5, 7.5, 9, 9.5, 9.5, 9.5, 9.5], mid, cb, steps=4); m.group('neck'); m.tube(pts, [9.5, 9.5, 9, 8.6, 8, 7.4, 7], mid, neck)
    for g, path in (('coil', spline(coil, 4)), ('neck', spline(pts, 8))):
        m.use(g)
        def coat(x, y, z, c):
            d2 = ((np.stack([x, y, z], -1)[:, None] - path[None, ::2]) ** 2).sum(-1); i = np.argmin(d2, 1); d = np.stack([x, y, z], -1) - path[::2][i]; f = d[:, 2] / np.maximum(np.linalg.norm(d, axis=1), 1) if g == 'neck' else -d[:, 1] / np.maximum(np.linalg.norm(d, axis=1), 1); u = i * 1.0
            zig = np.abs((u * .9 + np.arctan2(d[:, 0], d[:, 1]) * 1.3) % 3 - 1.5); c = np.where((zig < .32)[:, None], org * 1.0, np.where((zig < .7)[:, None], red, np.where((f < -.2)[:, None], dark, mid))); return np.where((f > .66)[:, None], belly * (1 - .2 * ((u % 2) < 1))[:, None], c)
        m.tint(coat); m.scales(3.2, .22); m.g.K[m.g.D < 2] = 3
    m.group('fire'); C = spline(pts, 8); R = np.random.default_rng(3)
    for i in range(6, len(C) - 3, 5):
        t = i / (len(C) - 1); d = C[i + 1] - C[i - 1]; n = np.cross(d, (1, 0, 0)); n = n if n[2] < 0 else -n; n /= np.linalg.norm(n); m.flame(C[i] + n * 6, C[i] + n * 15 + (0, 10, 0), 5, neck[min(6, int(round(t * 6)))], hot, org, red, seed=i)
    CC = spline(coil, 4)
    for i in range(14, len(CC) - 6, 9): m.flame(CC[i] + (0, 7, 0), CC[i] + (R.normal() * 2, 20 + R.random() * 6, 0), 5, cb[min(8, int(round(i / (len(CC) - 1) * 8)))], hot, org, red, seed=i)
    H = v(0, 88, 15); m.group('head')
    m.ball(H, (11, 7.6, 11), mid, 'head', k=3); m.ball(H + (0, -.5, 12), (7.8, 5, 11), mid, 'head', k=5); m.ball(H + (0, 4, 0), (7, 5, 10), dark, 'head', k=3); m.ball(H + (0, 1, 20), (4.6, 3, 3.6), dark, 'head', k=3)
    for q in (-1, 1):
        m.limb(H + (q * 10.5, 4, 1), H + (q * 4.4, 5.6, 14), 2.6, 1.6, dark, 'head', k=1.5); eye(m, H + (q * 8.8, 2, 8), (2, 1.8, 3.2), hexc('ffe86a'), 'head')
        for j, (x, y, z) in enumerate(((10.6, .2, 2.5), (11, 2.6, -2), (7, .8, 13.8), (10, -2.6, -2))): eye(m, H + (q * x, y, z), 1.15, hexc('ffb02e'), 'head')
        m.spike(H + (q * 7, 5, -5), H + (q * 12, 15, -16), 3, dark, 'head', tip=org); m.spike(H + (q * 10, 1, -5), H + (q * 19, 6, -13), 2.4, dark, 'head', tip=org); m.spike(H + (q * 3.8, -3, 20), H + (q * 4, -11, 20.5), 1.7, hexc('fff3d0'), 'head')
        teeth(m, H + (q * 7.4, -3.4, 6), H + (q * 5.6, -3.4, 17), 4, (0, -3.4, 0), 1, hexc('fff3d0'), 'head'); m.ball(H + (q * 2.2, 2.4, 23), 1, hexc('1a0808'), 'head', paint=True)
    m.flame(H + (0, 5, -4), H + (0, 24, -14), 7.5, 'head', hot, org, red, seed=4)
    for q in (-1, 1): m.flame(H + (q * 6, 4, -6), H + (q * 12, 18, -14), 5, 'head', hot, org, red, seed=5 + q)
    m.group('jaw'); m.ball(H + (0, -7.4, 8), (7.4, 2.8, 12.5), mid, 'jaw'); m.ball(H + (0, -5.7, 9), (5.6, 1.6, 10.6), hexc('8d1410'), 'jaw'); m.ball(H + (0, -9, 8), (6.2, 2, 11), belly, 'jaw', k=1.5)
    for q in (-1, 1): m.spike(H + (q * 3.6, -6, 18), H + (q * 3.8, 0, 18.8), 1.3, hexc('fff3d0'), 'jaw'); teeth(m, H + (q * 6, -6, 7), H + (q * 5, -6, 15), 3, (0, 3, 0), .9, hexc('fff3d0'), 'jaw')
    m.group('tongue'); m.limb(H + (0, -5, 14), H + (0, -5.4, 27), 1.3, .9, hexc('ff4a26'), 'tongue', kind=2, extra=0)
    for q in (-1, 1): m.limb(H + (0, -5.4, 27), H + (q * 3, -4.4, 33), .9, .7, hexc('ff4a26'), 'tongue', kind=2, extra=0)
    m.meta = {'lamp': ['head', 0, 98, 24], 'motes': 'sparks', 'scale': .88}; return m

def curupira():
    m = Rig('curupira', (1, .45, .12)); skin, sk2, leaf, l2, paint = hexc('74432c'), hexc('5a3222'), hexc('38562a'), hexc('557838'), hexc('a83a22')
    skeleton(m, hips=(0, 38, 0), chest=(0, 50, 0), neck=(0, 64, 1), head=(0, 67, 2), jaw=(0, 66, 8), sh=(13, 61, 0), el=(22, 49, 2), wr=(25, 38, 13), hj=(6.5, 36, 0), kn=(11, 20, 4), an=(12, 5, 1)); m.bone('spear', 'handR', (-25, 37, 15)); m.bone('hair', 'head', (0, 82, 0))
    m.group('body'); m.ball((0, 38, 0), (9, 7, 6.6), skin, 'hips'); m.limb((0, 40, 0), (0, 54, .6), 7, 9, skin, 'chest', k=3, flat=(2, .78)); m.ball((0, 56, 1), (12, 8, 7.4), skin, 'chest', k=3); m.limb((0, 62, 0), (0, 69, 1.6), 4, 4, sk2, 'neck', k=1.5)
    for q in (-1, 1): m.ball((q * 5, 57, 6), (5.2, 3.6, 2.6), skin, 'chest', k=1.5); m.ball((q * 12.6, 61, 0), 5, skin, 'chest', k=2); [m.ball((q * 2.7, 45 + i * 3.6, 6), (2.3, 1.6, 1.5), shade(skin, 1.08), 'chest', k=.8) for i in range(2)]
    m.box((0, 55, 7), (12, .9, 5), paint, 'chest', paint=True); m.box((0, 51.6, 7), (9, .7, 5), hexc('e8d9b0'), 'chest', paint=True)
    for i in range(15): a = i / 15 * 6.283; m.ball((np.sin(a) * 6.4, 64 - 1.6 * np.cos(a), 1 + np.cos(a) * 5.6), 1.35, hexc('efe0ba') if i % 3 else paint, 'chest')
    m.group('skirt')
    for ring, (y, L, r) in enumerate(((39, 15, 9.4), (40, 9, 10))):
        for i in range(16): a = (i + ring * .5) / 16 * 6.283; d = v(np.sin(a), 0, np.cos(a) * .82); m.limb(v(0, y, 0) + d * r, v(0, y - L * (.85 + .3 * ((i * 5) % 3) / 2), 0) + d * (r + 4), 1.9, 1.1, (leaf if (i + ring) % 2 else l2) * (.85 + .1 * (i % 3)), 'hips')
    for q, n in BOTH:
        m.group('arm' + n); m.limb((q * 13, 61, 0), (q * 22, 49, 2), 4.4, 3.6, skin, 'arm' + n); m.ball((q * 15.5, 58, .6), (4.4, 5, 4.2), skin, 'arm' + n, k=2); m.limb((q * 18.6, 53.6, 1), (q * 19.6, 52.2, 1.2), 4.5, 4.4, paint, 'arm' + n)
        m.group('fore' + n); m.limb((q * 22, 49, 2), (q * 25, 38, 13), 3.9, 2.8, skin, 'fore' + n); m.limb((q * 24.4, 40.5, 10.6), (q * 24.8, 39, 12.2), 3.5, 3.4, leaf, 'fore' + n)
        m.group('hand' + n); m.ball((q * 25, 37, 15), (3.6, 3.6, 3.8), skin, 'hand' + n); [m.limb((q * 25, 35 + i * 1.7, 17), (q * 22, 35 + i * 1.7, 18.4), 1.1, 1, sk2, 'hand' + n) for i in range(3)]
        m.group('leg' + n); m.limb((q * 6.5, 36, 0), (q * 11, 20, 4), 6, 4.4, skin, 'leg' + n); m.limb((q * 9.6, 25.5, 2.6), (q * 10, 24, 3), 5.2, 5.1, paint, 'leg' + n)
        m.group('shin' + n); m.limb((q * 11, 20, 4), (q * 12, 6, 1), 4.5, 3, skin, 'shin' + n); m.ball((q * 11.4, 15, 1.6), (3.8, 5.4, 3.9), skin, 'shin' + n, k=2)
        # his feet point backwards: the tracks lead hunters the wrong way
        m.group('foot' + n); m.ball((q * 12, 3.4, 3), (3.6, 3.4, 3.6), skin, 'foot' + n); m.limb((q * 12, 3, 2), (q * 13, 2, -12), 3, 3.4, skin, 'foot' + n, k=2, flat=(1, .7)); [m.ball((q * (10.4 + i * 1.9), 1.9, -15.4 + i * .6), 1.4, sk2, 'foot' + n) for i in range(4)]
    m.group('spear'); m.limb((-25, 2, 15), (-25, 78, 15), 1.15, 1.05, hexc('5a3a22'), 'spear'); m.box((-25, 83, 15), (2.6, 6.4, .9), hexc('9c8a62'), 'spear', rot=(0, 0, 0)); m.spike((-25, 87, 15), (-25, 95, 15), 2.6, hexc('9c8a62'), 'spear', flat=(2, .4)); m.box((-25, 84, 15.4), (.9, 5, .8), hexc('ff8a2a'), 'spear', kind=2, extra=0)
    for i in range(5): m.limb((-25, 76 - i * .8, 15), (-25 + np.sin(i * 1.26) * 5, 68, 15 + np.cos(i * 1.26) * 5), 1, .7, leaf if i % 2 else paint, 'spear')
    H = v(0, 75, 3); m.group('head'); m.ball(H, (10.4, 10.6, 9.6), skin, 'head'); m.ball(H + (0, -5.4, 3), (7.6, 5, 7), skin, 'head', k=3); m.ball(H + (0, -1.4, 9.8), (1.9, 2.2, 1.8), sk2, 'head', k=1.2); m.box(H + (0, -5.8, 9), (4.6, 1.5, 3), hexc('2a0d08'), 'head', paint=True)
    teeth(m, H + (-3.8, -4.6, 9.4), H + (3.8, -4.6, 9.4), 6, (0, -1.7, .1), .62, hexc('fff3d6'), 'head', (0, 0, .5))
    for q in (-1, 1): m.limb(H + (q * 8, 4.6, 6), H + (q * 1.8, 1.9, 10), 1.5, 1.3, hexc('a02c10'), 'head'); eye(m, H + (q * 4.4, 1, 8.7), (2.1, 1.5, 1.3), hexc('ffd24a'), 'head', socket=hexc('3a1510')); m.spike(H + (q * 9.4, 0, 0), H + (q * 18, 5, -4), 2.6, skin, 'head', tip=sk2, flat=(2, .6)); m.box(H + (q * 6.6, -2.4, 8), (2.6, .8, 3), paint, 'head', rot=(0, 0, q * 14), paint=True)
    m.group('hair'); hot, org, red = hexc('ffc648'), hexc('ff6a14'), hexc('a81408'); m.ball(H + (0, 6, -2), (10.8, 8, 10), hexc('d8401a'), 'hair', kind=2, extra=0)
    for i, (x, z, L, r) in enumerate(((0, -1, 30, 9), (-6, 0, 22, 7), (6, 0, 23, 7), (-9, -5, 17, 6), (9, -5, 18, 6), (0, -8, 22, 7.5), (0, 5, 15, 5))): m.flame(H + (x, 7, z), H + (x * 1.7 + 3, 9 + L, z * 1.6 - 4), r, 'hair', hot, org, red, seed=i)
    m.meta = {'lamp': ['hair', 2, 98, 12], 'motes': 'leaves', 'scale': .92}; return m

def horse(m, coat, dark, hoof, legs=None):
    """Body, four legs of three parts, a neck of three and a tail, facing the viewer's left at three quarters."""
    m.bone('body', 'root', (14, 46, -4)); m.bone('front', 'body', (0, 50, 0)); NK = [(-8, 58, 2), (-16, 70, 5), (-21, 81, 8)]; m.chain('neck', 'front', NK); m.bone('head', 'neck2', (-23, 86, 9)); m.bone('jaw', 'head', (-27, 80, 11)); T = [(32, 54, -8), (40, 48, -10), (45, 38, -11), (48, 26, -12)]; m.chain('tail', 'body', T)
    m.group('body'); m.ball((22, 48, -5), (15, 13, 12), coat, 'body'); m.ball((8, 47, -3), (17, 12, 11), coat, 'body', k=6); m.ball((-6, 50, 0), (12, 14, 10.5), coat, 'body', k=6); m.ball((27, 52, -5), (9, 9, 11), coat, 'body', k=4); m.ball((-11, 48, 1.4), (7, 9, 7.6), coat, 'body', k=3)
    m.group('neck'); m.tube([(-4, 54, 1), *NK], [12.5, 10, 7.8, 6.6], coat, ['front', 'neck0', 'neck1', 'neck2'], flat=(2, .72))
    P = {'FL': ((-9, 42, 8), (-13, 24, 9), (-10, 9, 9)), 'FR': ((-7, 42, -7), (-3, 24, -8), (-5, 9, -9)), 'BL': ((25, 42, 5), (32, 24, 6), (28, 9, 7)), 'BR': ((25, 42, -14), (21, 24, -15), (27, 9, -16))}
    for n, (a, b, c) in P.items():
        back = n[0] == 'B'; m.bone('up' + n, 'body', a); m.bone('lo' + n, 'up' + n, b); m.bone('ho' + n, 'lo' + n, c); a, b, c = v(*a), v(*b), v(*c); m.group('up' + n); m.limb(a + (0, 3, 0), b, 8.4 if back else 7, 4, coat, 'up' + n); m.group('lo' + n); m.ball(b, (4.3, 4.6, 4.2), coat, 'lo' + n); m.limb(b, c, 3.7, 2.7, dark, 'lo' + n, k=1); m.group('ho' + n); m.ball(c, 3.5, dark, 'ho' + n); m.limb(c + (0, -1, 0), c + (-2.4, -8, .4), 3, 4.4, dark, 'ho' + n, k=1); m.limb(c + (-2.2, -6, .4), c + (-2.6, -8.6, .4), 4.6, 5, hoof, 'ho' + n)
    return T

def kelpie():
    m = Rig('kelpie', (.2, .9, 1)); coat, dark, kelp, foam, eyec = hexc('1b3039'), hexc('0f1d24'), hexc('2f6b4a'), hexc('a8eef2'), hexc('8ffcff'); T = horse(m, coat, dark, hexc('7fb9c0'))
    H = v(-25, 86, 10); m.group('head'); m.ball(H, (7.4, 7.4, 6), coat, 'head'); m.limb(H + (-2, -1, 1), H + (-15, -12, 4), 6, 4, coat, 'head', k=2.5); m.ball(H + (-16.6, -13.4, 4.4), (4, 3.8, 3.9), dark, 'head', k=2); m.limb(H + (-3, 3, 5.4), H + (-9, -2, 7), 1.6, 1.2, dark, 'head', k=1)
    for q in (-1, 1): eye(m, H + (-4.6, 0, 1 + q * 5.6), (2.3, 1.9, 1.6), eyec, 'head', socket=dark); m.spike(H + (3, 5, q * 3.4), H + (2, 15, q * 5), 2.4, coat, 'head', tip=dark); m.ball(H + (-19.4, -12.6, 4.4 + q * 2.4), 1.1, eyec, 'head', kind=2, extra=0)
    m.group('jaw'); m.limb(H + (-4, -7, 1.4), H + (-14, -16.6, 4), 3.2, 2.4, dark, 'jaw')
    for i in range(4): m.spike(H + (-9 - i * 1.7, -12.6 - i * 1.5, 6.6), H + (-10.4 - i * 1.7, -10 - i * 1.5, 7), .8, hexc('e6fbf5'), 'jaw')
    # ribs show through the wet skin, runes glow on its side
    m.use('body')
    for i in range(5): m.limb((-2 + i * 5, 55, 9), (0 + i * 5, 38, 8.6), 1.1, .9, hexc('7fa8a8'), 'body', k=.8)
    for i, (x, y) in enumerate(((24, 52), (28, 45), (21, 43), (-9, 53))): m.ball((x, y, 8 if x > 0 else 9), (1.3, 3.4, 6), eyec, 'body', paint=True, kind=2); m.ball((x + 1.6, y + (1 if i % 2 else -1), 8 if x > 0 else 9), (2.4, 1.1, 6), eyec, 'body', paint=True, kind=2)
    m.tint(lambda x, y, z, c: c * (.78 + .5 * np.clip((y - 34) / 34, 0, 1))[:, None])
    for g in ('body', 'neck', 'head'): m.use(g); m.g.K[(m.g.D < 2) & (m.g.K == 0)] = 3
    m.group('mane'); R = np.random.default_rng(4)
    for i in range(20):
        t = i / 19; p = np.array([lerp((-25, 94, 9), (-2, 64, -2), t)])[0] + (R.normal() * 1.4, 0, R.normal() * 2); b = 'head' if t < .16 else 'neck2' if t < .45 else 'neck1' if t < .72 else 'neck0'; q = p + (10 + R.random() * 6, -6 - R.random() * 12 + 6 * (t < .3), R.normal() * 6 + 3)
        m.limb(p, q, 3.2, 1.5, foam if i % 3 == 0 else hexc('4fb3c4') if i % 3 == 1 else kelp, b, kind=4 if i % 3 != 2 else 0, extra=70 + int(t * 60)); i % 3 == 2 and m.limb(q, q + (4, -12, 1), 1.5, .9, kelp, b)
    m.group('tail'); m.tube(T, [3, 6.4, 6.4, 2.4], hexc('4fb3c4'), ['tail0', 'tail1', 'tail2', 'tail3'], kind=4, extra=90); m.tube([p + v(-1, 0, 2) for p in T], [2, 2.4, 2, 1], kelp, ['tail0', 'tail1', 'tail2', 'tail3'])
    m.group('foam'); m.bone('foam', 'root', (0, 0, 0))
    for i in range(26): a = i / 26 * 6.283; r = 1 + .22 * np.sin(i * 2.4); m.ball((6 + np.cos(a) * 37 * r, 1.4 + 2.5 * abs(np.sin(i * 1.7)), -2 + np.sin(a) * 22 * r), (7, 4.4 + 2 * np.sin(i * 1.3), 6), foam if i % 2 else hexc('62c3d0'), 'foam', kind=4, extra=60)
    m.meta = {'lamp': ['head', -34, 86, 24], 'motes': 'spray', 'scale': .92}; return m

def mula():
    m = Rig('mula', (1, .5, .35)); coat, dark, iron = hexc('4a2f2a'), hexc('2a1b1b'), hexc('8b8f9c'); T = horse(m, coat, dark, iron); hot, org, red = hexc('ffd36a'), hexc('ff6a1c'), hexc('a3164a')
    m.use('body'); m.tint(lambda x, y, z, c: c * (.8 + .4 * np.clip((y - 36) / 30, 0, 1))[:, None])
    # a worn saddle and an iron collar with a priest's medal: whoever she was, she cannot take it off
    m.group('saddle'); m.ball((10, 53, -3), (11, 8.4, 12.6), hexc('5b1f2a'), 'body'); m.ball((10, 56, -3), (8.6, 6.4, 10), hexc('7a4a28'), 'body', k=1); m.limb((1, 59, -3), (1, 65, -3), 2, 1.6, hexc('7a4a28'), 'body', k=1.5); m.ball((19, 61, -3), (2.2, 3, 7), hexc('7a4a28'), 'body', k=1.5)
    for i in range(9): m.limb((1 + i * 2.3, 46.6, 9), (1 + i * 2.3, 43, 9.4), .9, .6, hexc('d6a540'), 'body')
    m.limb((8, 48, 9.6), (8, 33, 11), .8, .8, dark, 'body'); m.box((8, 31, 11.4), (2.6, 2.4, 1.2), iron, 'body'); m.ball((8, 31, 11.4), (1.4, 1.3, 3), None, 'body', cut=True)
    m.group('collar'); p0, p1 = v(-17.6, 72, 5.6), v(-22, 82, 8.4); d = (p1 - p0) / np.linalg.norm(p1 - p0); m.limb(p1 - d * 3, p1 + d * 1, 9.6, 9.8, iron, 'neck2', flat=(2, .8)); m.limb(p1 - d * 2.2, p1 + d * .2, 10.4, 10.6, shade(iron, .7), 'neck2', flat=(2, .8))
    for i in range(7): a = i / 7 * 3.14; m.ball(p1 - d * 1 + (np.cos(a) * -8, np.cos(a) * -3, 3 + np.sin(a) * 7.4), 1.5, hexc('d6a540'), 'neck2')
    m.limb((-22, 71, 13), (-23, 64, 14), .7, .7, iron, 'neck1'); m.ball((-23, 62, 14.4), (2.8, 3, 1.2), hexc('ffcf5a'), 'neck1', kind=2, extra=0)
    m.group('fire'); m.bone('fire', 'neck2', (-23, 83, 8)); m.ball((-23.4, 85, 8.6), (7.4, 4, 6), hot, 'fire', kind=2, extra=0)
    for i, (x, y, z, r) in enumerate(((-2, 32, -2, 10), (-14, 24, 4, 8), (10, 26, -4, 9), (20, 16, -6, 7), (-20, 14, 4, 6), (2, 20, 8, 7), (6, 36, -8, 7))): m.flame((-23 + x * .25, 84, 8 + z * .3), (-22 + x, 86 + y, 8 + z), r, 'fire', hot, org, red, sway=4, seed=i)
    m.group('tail'); [m.flame(a, b, 5.4 - i * .6, f'tail{i}', hot, org, red, seed=11 + i) for i, (a, b) in enumerate((((32, 54, -8), (46, 62, -11)), ((37, 52, -9), (54, 50, -12)), ((40, 47, -10), (55, 38, -12))))]; m.limb((30, 54, -8), (38, 50, -9), 3, 2, dark, 'tail0')
    for n, c in (('FL', (-10, 9, 9)), ('FR', (-5, 9, -9)), ('BL', (28, 9, 7)), ('BR', (27, 9, -16))): m.group('spark' + n); m.flame(v(*c) + (3, -3, 0), v(*c) + (9, 8, -1), 3.4, 'ho' + n, hot, org, red, sway=1.5, seed=len(n) + ord(n[1]))
    m.meta = {'lamp': ['fire', -22, 98, 18], 'motes': 'sparks', 'scale': .87}; return m

def cuca():
    m = Rig('cuca', (.7, .3, 1)); sk, sk2, bel, robe, rob2, hair, hai2, glow = hexc('3f6b35'), hexc('274a2a'), hexc('a9a86a'), hexc('3a2347'), hexc('57306a'), hexc('c9a350'), hexc('94702f'), hexc('c98cff')
    skeleton(m, hips=(0, 34, -4), chest=(0, 48, -5), neck=(0, 64, 0), head=(0, 68, 2), jaw=(0, 68, 8), sh=(15, 60, -2), el=(27, 48, 4), wr=(31, 56, 16)); m.bone('robe', 'hips', (0, 34, -4)); m.bone('pot', 'root', (0, 0, 24)); m.bone('fireL', 'handL', (33, 62, 20)); m.bone('fireR', 'handR', (-33, 62, 20)); m.chain('tail', 'hips', [(8, 12, -18), (22, 6, -22), (36, 5, -16)])
    m.group('robe'); m.limb((0, 40, -4), (0, 4, -5), 10, 21, robe, 'robe', flat=(2, .8))
    for i in range(18): a = i / 18 * 6.283; d = v(np.sin(a), 0, np.cos(a) * .8); m.limb(v(0, 26, -4) + d * 12, v(0, 1.5 + 3 * ((i * 7) % 3), -5) + d * (21 + (i % 2) * 2), 2.8, 2.2, rob2 if i % 2 else robe, 'robe', k=2)
    m.fur(1.1, (2.4, 14, 2.4), 9, .7)
    m.group('tail'); m.tube([(4, 14, -14), (14, 8, -22), (26, 6, -23), (40, 6, -14)], [8, 7, 5, 1.6], sk, ['tail0', 'tail1', 'tail2']); [m.spike((8 + i * 5, 14 - i * 1.1, -20 - (i % 2)), (9 + i * 5, 19 - i * 1.2, -21), 2, sk2, f'tail{min(2, i // 2)}') for i in range(6)]
    m.group('body'); m.limb((0, 36, -4), (0, 56, -4), 11, 12, rob2, 'chest', flat=(2, .82)); m.ball((0, 58, -3), (16, 8, 10), robe, 'chest', k=4); m.limb((0, 60, -1), (0, 68, 1), 7, 7, sk, 'neck', k=2); m.box((0, 50, 7), (3.6, 9, 5), bel * .8, 'chest', paint=True); m.box((0, 36, -4), (13, 1.6, 12), hexc('b98a34'), 'chest', paint=True)
    for i in range(9): m.ball((-9 + i * 2.25, 57 - 3.4 * np.sin(i / 8 * 3.14), 7), 1.35, hexc('e9dfc0') if i % 2 else glow, 'chest', kind=0 if i % 2 else 2)
    for i in range(20): a = i / 20 * 6.283; d = v(np.sin(a), 0, np.cos(a) * .72); m.limb(v(0, 63, -3) + d * 12, v(0, 53 - 4 * (i % 2), -3) + d * 18, 2.3, 1.2, rob2 if i % 2 else hexc('6f3d86'), 'chest')
    for q, n in BOTH:
        m.group('arm' + n); m.limb((q * 15, 60, -2), (q * 27, 48, 4), 5, 5.4, robe, 'arm' + n); m.group('fore' + n); m.limb((q * 27, 48, 4), (q * 30, 54, 12), 5.6, 7, rob2, 'fore' + n); m.limb((q * 29, 52, 10), (q * 31, 56, 16), 2.9, 2.5, sk, 'fore' + n)
        m.group('hand' + n); m.ball((q * 31.4, 57, 17), (3.6, 2.6, 3.6), sk, 'hand' + n); claws(m, (q * 31.4, 58, 17), [(q * 5, 5, 1), (q * 2, 6.6, 4), (q * -2.4, 6, 4.6), (q * -5, 3, 2)], 1.4, sk2, 'hand' + n, hexc('efe6c4'), sk, 1.6, .5); m.group('fire' + n); m.flame((q * 32, 65, 19), (q * 33, 82, 19), 5.4, 'fire' + n, hexc('c78aff'), hexc('8a35f0'), hexc('3c1290'), sway=2, seed=q + 3)
    H = v(0, 74, 6); m.group('head'); m.ball(H, (11.4, 9, 11), sk, 'head'); m.limb(H + (0, -1, 6), H + (0, -2, 25), 8, 5, sk, 'head', k=4, flat=(1, .66)); m.ball(H + (0, .4, 26), (4.8, 3, 3.6), sk2, 'head', k=2); m.ball(H + (0, 4, 4), (6, 4, 9), sk2, 'head', k=3)
    for q in (-1, 1):
        m.ball(H + (q * 6.2, 6.4, 6), (4, 3.6, 4.4), sk, 'head', k=1.5); eye(m, H + (q * 7.4, 6.8, 9), (2.5, 2.1, 2), hexc('ffe04a'), 'head'); m.limb(H + (q * 10, 9.6, 4.6), H + (q * 3.4, 8, 10.8), 1.8, 1.4, sk2, 'head'); m.ball(H + (q * 1.9, 2.4, 28.6), 1.1, hexc('0f1c10'), 'head', paint=True); teeth(m, H + (q * 7, -4, 8), H + (q * 4.2, -4.6, 26), 7, (0, -3.4, 0), 1.05, hexc('f6efd2'), 'head')
        for i in range(4): m.ball(H + (q * 2.4, 2.6 - i * .4, 13 + i * 3.4), 1.4, sk2, 'head', k=.6)
    m.group('jaw'); m.limb(H + (0, -8, 5), H + (0, -8.6, 23), 6.4, 4, bel, 'jaw', flat=(1, .5)); m.limb(H + (0, -6.4, 6), H + (0, -7, 22), 5, 2.8, hexc('9c3a4a'), 'jaw', flat=(1, .5)); [teeth(m, H + (q * 5.6, -7, 9), H + (q * 3.4, -7.4, 23), 5, (0, 3, 0), .95, hexc('f6efd2'), 'jaw') for q in (-1, 1)]
    m.group('hair'); m.bone('hair', 'head', (0, 82, 0)); m.ball(H + (0, 5, -4), (13, 9.6, 11), hair, 'hair'); R = np.random.default_rng(8)
    for i in range(34):
        a = lerp(-2.5, 2.5, i / 33); d = v(np.sin(a), 0, -np.cos(a) * .9); p = H + (0, 8, -5) + d * 9; e = H + (0, -14 - R.random() * 12, -6) + d * (19 + R.random() * 5); mid_ = (p + e) / 2 + d * 5 + (0, 4, 0); m.tube([p, mid_, e], [3.3, 3, 1], hair if i % 3 else hai2, ['hair', 'hair'], steps=4)
    for q in (-1, 1): m.tube([H + (q * 3, 12, 4), H + (q * 11, 14, 3), H + (q * 15, 4, 5)], [3, 3, 1.4], hair, ['hair', 'hair'], steps=4)
    m.fur(1.3, (1.8, 7, 1.8), 6, .62)
    m.group('pot'); iron = hexc('2b2a33'); m.ball((0, 10, 26), (15, 11, 12), iron, 'pot'); m.ball((0, 22, 26), (13, 8, 10), None, 'pot', cut=True); m.limb((-1, 17.4, 26), (1, 17.4, 26), 12.6, 12.6, shade(iron, 1.5), 'pot', flat=(1, .14)); m.ball((0, 16.8, 26), (11.4, 1.8, 9), glow, 'pot', kind=2, extra=0); [m.ball((np.cos(i * 2.2) * 7, 18.4, 26 + np.sin(i * 2.2) * 5.4), 1.8 - i * .15, hexc('ecd8ff'), 'pot', kind=2, extra=0) for i in range(6)]
    for q in (-1, 1): m.limb((q * 9, 6, 28), (q * 11, -1, 30), 2, 1.6, iron, 'pot'); m.limb((q * 6, 0, 28), (q * -8, 1, 24), 1.8, 1.5, hexc('5a3a24'), 'pot')
    m.flame((0, 16, 26), (0, 32, 26), 7, 'pot', hexc('c78aff'), hexc('8a3cf0'), hexc('3f1690'), seed=8)
    m.meta = {'lamp': ['pot', 0, 34, 34], 'motes': 'spores', 'scale': 1.02}; return m

def wendigo():
    m = Rig('wendigo', (.3, .75, 1)); fur, skin, bone, ice = hexc('2b333d'), hexc('4d5661'), hexc('b3ad98'), hexc('9fe4ff')
    skeleton(m, hips=(0, 44, -4), chest=(0, 54, -4), neck=(0, 72, 6), head=(0, 74, 12), jaw=(0, 72, 14), sh=(18, 70, 0), el=(31, 46, -2), wr=(30, 22, 12), hj=(7, 43, -4), kn=(13, 25, 7), an=(12, 11, -8))
    m.group('body'); m.ball((0, 44, -4), (8, 6, 6), skin, 'hips'); m.limb((0, 44, -4), (0, 56, -4), 5.4, 7, shade(skin, .8), 'chest', k=3); m.ball((0, 63, -1), (14, 12, 9.6), skin, 'chest', k=3)
    for i in range(5):
        y = 70 - i * 4; w = 13.4 - i * .9
        for q in (-1, 1): m.tube([(q * 1.6, y - 1.6, 9.6 - i * .5), (q * w * .7, y - .6, 7.6 - i * .4), (q * w, y + 1.6, 0)], [1.3, 1.4, 1.2], bone * .82, ['chest', 'chest'], steps=4)
    m.ball((0, 58, 7), (9, 9, 5), hexc('12202a'), 'chest', paint=True, only=lambda P: (np.floor(P[1] / 2) % 2 == 0) & (np.abs(P[0]) > 1.6) & (P[2] > 4)); m.limb((0, 74, 8), (0, 52, 8), 1.2, 1, bone * .8, 'chest')
    m.ball((0, 59, 2), 4.6, ice, 'chest', kind=2, extra=0)
    m.group('mantle'); m.bone('mantle', 'chest', (0, 70, 0)); m.ball((0, 72, -4), (21, 9, 12), fur, 'mantle'); m.ball((0, 66, -10), (15, 14, 8), fur, 'mantle', k=4)
    R = np.random.default_rng(2)
    for i in range(30): a = i / 30 * 6.283; d = v(np.sin(a) * 1.45, 0, np.cos(a) * .85); m.spike(v(0, 71, -4) + d * 11.6, v(0, 60 - R.random() * 8, -4) + d * 15.5, 3.2, shade(fur, .8 + R.random() * .5), 'mantle', tip=hexc('a9bccb'))
    m.fur(1.6, (2, 8, 2), 4, .6); m.tint(lambda x, y, z, c: lerp(c, hexc('b9c9d6'), (np.clip((y - 75) / 9, 0, .7))[:, None]))
    for q, n in BOTH:
        m.group('arm' + n); m.limb((q * 18, 69, 0), (q * 31, 46, -2), 4.8, 3, skin, 'arm' + n); m.limb((q * 18, 69, 0), (q * 25, 56, -1), 7, 4, fur, 'arm' + n, k=1); m.fur(1.4, (2, 7, 2), 7, .6, mask=m.g.C.sum(-1) < 250)
        m.group('fore' + n); m.ball((q * 31, 46, -2), 3.7, skin, 'fore' + n); m.limb((q * 31, 46, -2), (q * 30, 22, 12), 3.3, 2.5, skin, 'fore' + n, k=1); m.spike((q * 32, 46, -4), (q * 36, 51, -11), 2, bone, 'fore' + n)
        m.group('hand' + n); m.ball((q * 30, 20, 13), (3.8, 4.2, 3), shade(skin, .8), 'hand' + n); claws(m, (q * 30, 18, 14), [(q * 7, -10, 5), (q * 2.6, -13.4, 7), (q * -2.4, -13, 7), (q * -6.6, -9, 4)], 1.6, hexc('1d2a35'), 'hand' + n, ice, shade(skin, .8), 1.9, .62)
        m.group('leg' + n); m.limb((q * 7, 43, -4), (q * 13, 25, 7), 5.6, 3.6, skin, 'leg' + n); m.group('shin' + n); m.limb((q * 13, 25, 7), (q * 12, 11, -8), 3.8, 2.4, skin, 'shin' + n); m.group('foot' + n); m.limb((q * 12, 11, -8), (q * 13, 2.6, 2), 2.7, 2.6, shade(skin, .7), 'foot' + n); [m.spike((q * (13 + i * 2.2), 2.4, 2), (q * (13.6 + i * 3.6), 1, 10), 1.7, hexc('1d2a35'), 'foot' + n, tip=bone) for i in (-1, 0, 1)]
    m.group('rags'); [m.limb((np.sin(a) * 7.6, 44, -4 + np.cos(a) * 6), (np.sin(a) * 10, 30 - 5 * (i % 3), -4 + np.cos(a) * 9), 2.4, 1.2, hexc('4a3a33') * (.8 + .2 * (i % 3)), 'hips') for i, a in enumerate(np.linspace(0, 6.283, 14, endpoint=False))]
    m.limb((0, 72, 2), (0, 77, 10), 5, 4.6, fur, 'neck')
    # a deer skull with the lights still on
    H = v(0, 80, 13); m.group('head'); m.ball(H, (8.6, 8.4, 9), bone, 'head'); m.limb(H + (0, -3, 5), H + (0, -13, 15), 6, 3.4, bone, 'head', k=3, flat=(0, .85)); m.ball(H + (0, -13, 16.4), (3, 2.4, 2.4), shade(bone, .8), 'head', k=1.5); m.limb(H + (0, -8, 13), H + (0, -13, 18.4), 1.4, 1.8, hexc('1a1d22'), 'head', paint=True)
    for q in (-1, 1):
        m.ball(H + (q * 5, .6, 6.6), (3.6, 3.1, 4), hexc('0c1218'), 'head', paint=True); m.ball(H + (q * 5.2, .4, 8), (3.4, 2.8, 3.6), hexc('0c1218'), 'head', cut=True); eye(m, H + (q * 4.8, .2, 5.6), 1.5, ice, 'head'); m.limb(H + (q * 8, 4.6, 5), H + (q * 1.6, 3.4, 9.4), 1.7, 1.3, shade(bone, .9), 'head', k=.6); teeth(m, H + (q * 4.4, -10, 9), H + (q * 2, -15, 16), 4, (0, -2.8, 0), .9, bone, 'head'); m.spike(H + (q * 8, 1, -3), H + (q * 17, -1, -6), 2.4, fur, 'head', flat=(2, .6))
        # antlers
        A = [H + (q * 4, 7, -2), H + (q * 13, 14, -5), H + (q * 24, 17, -4), H + (q * 31, 29, -1)]; m.tube(A, [2.4, 2.2, 1.9, .7], shade(hexc('8d7c64'), 1), ['head', 'head'], steps=5)
        for (b, e) in (((13, 14, -5), (12, 27, -2)), ((19, 16, -4.6), (21, 31, -3)), ((25, 18, -4), (36, 20, 0)), ((9, 11.6, -4), (11, 15, 7)), ((29, 26, -2), (25, 35, 0))): m.spike(H + v(q * b[0], b[1], b[2]), H + v(q * e[0], e[1], e[2]), 1.8, hexc('8d7c64'), 'head', tip=hexc('e6eef2'))
        for x, y in ((13, 13), (19, 15.4), (26, 18)): m.spike(H + (q * x, y - 1, -4.6), H + (q * x, y - 8, -4.4), 1, ice, 'head')
    m.group('jaw'); m.limb(H + (0, -8, 3), H + (0, -16.6, 11.6), 4.2, 2.2, shade(bone, .82), 'jaw', flat=(0, .9)); [teeth(m, H + (q * 3.2, -10, 8), H + (q * 1.8, -14.6, 13), 3, (0, 2.4, .8), .8, bone, 'jaw') for q in (-1, 1)]
    m.meta = {'lamp': ['head', 0, 82, 34], 'motes': 'snow', 'scale': .95}; return m

def saci():
    m = Rig('saci', (1, .42, .14)); skin, sk2, cap, ca2, short = hexc('3b2620'), hexc('2a1a17'), hexc('b3201a'), hexc('7c1412'), hexc('8a2a1c')
    skeleton(m, hips=(0, 42, 0), chest=(0, 52, 0), neck=(0, 66, 1), head=(0, 69, 2), jaw=(0, 68, 7), sh=(12.4, 62, 0), el=(23, 53, 2), wr=(24, 66, 10), hj=(1, 40, 0), kn=(2, 24, 3), an=(2, 8, 0)); m.chain('cap', 'head', [(0, 85, 0), (7, 95, -4), (16, 94, -7)]); m.chain('whirl', 'root', [(0, 0, 0), (0, 8, 0), (0, 16, 0), (0, 24, 0), (0, 32, 0)])
    m.group('body'); m.ball((0, 41, 0), (8.4, 6.6, 6.4), short, 'hips'); m.limb((0, 44, 0), (0, 58, .6), 6, 8, skin, 'chest', k=1, flat=(2, .78)); m.ball((0, 59, .6), (11.4, 6.6, 6.8), skin, 'chest', k=3); m.limb((0, 63, 0), (0, 71, 1.4), 3.7, 3.7, sk2, 'neck', k=1.4); [m.ball((q * 4.6, 59.4, 5.4), (4.6, 3.2, 2.4), shade(skin, 1.1), 'chest', k=1.4) for q in (-1, 1)]; [m.ball((q * 2.5, 48 + i * 3.4, 5.4), (2.1, 1.5, 1.4), shade(skin, 1.12), 'chest', k=.7) for q in (-1, 1) for i in range(2)]
    m.box((0, 45.6, 0), (8.4, 1.2, 8), hexc('d9a441'), 'hips', paint=True); m.limb((-4, 38, .4), (-5.4, 32, .6), 5, 5.2, short, 'hips', k=2); m.ball((-5.4, 29.4, .6), (4.2, 1.6, 4.2), ca2, 'hips')
    m.group('legL'); m.limb((1, 40, 0), (2, 24, 3), 5.6, 4.4, skin, 'legL'); m.limb((1, 40, 0), (1.7, 30, 1.6), 6.4, 6.6, short, 'legL', k=.6); m.group('shinL'); m.limb((2, 24, 3), (2, 8, 0), 4.4, 3, skin, 'shinL'); m.ball((2, 18, .4), (3.9, 5.2, 4), skin, 'shinL', k=2); m.group('footL'); m.limb((2, 5, -1), (2.4, 3.4, 9), 3.4, 3.8, skin, 'footL', flat=(1, .74)); [m.ball((-.8 + i * 2, 3, 12.6 - i * .5), 1.4, sk2, 'footL') for i in range(4)]
    for q, n in BOTH:
        el, wr = ((23, 53, 2), (24, 66, 10)) if q > 0 else ((-23, 53, 2), (-24, 66, 10))
        m.group('arm' + n); m.limb((q * 12.4, 62, 0), el, 4.1, 3.2, skin, 'arm' + n); m.group('fore' + n); m.limb(el, wr, 3.3, 2.4, skin, 'fore' + n); m.group('hand' + n); m.ball((q * 24, 68, 11), (3.3, 3.4, 2.6), skin, 'hand' + n); claws(m, (q * 24, 70, 11), [(q * 4.4, 4.6, 0), (q * 1.6, 6.6, 1), (q * -1.6, 6.4, 1.4), (q * -4, 3.4, 2)], 1, sk2, 'hand' + n, hexc('ffb35a'), skin, 1.3, .34)
    H = v(0, 77, 3); m.group('head'); m.ball(H, (9.8, 9.8, 9), skin, 'head'); m.ball(H + (0, -5, 3), (7, 4.6, 6.4), skin, 'head', k=3); m.ball(H + (0, -1.2, 9.4), (2.3, 1.9, 1.7), sk2, 'head', k=1); m.tube([H + (-6, -3.6, 7), H + (-2, -6.6, 9.6), H + (3, -6.4, 9.4), H + (7, -2.6, 6.6)], [1.1, 1.7, 1.7, 1], hexc('fff1d0'), ['head', 'head'], steps=5, kind=2, extra=0); [m.box(H + (x, -5.6, 9.6), (.35, 2.4, 2.6), hexc('5a2417'), 'head', paint=True) for x in (-3.4, -.6, 2.2, 5)]
    for q in (-1, 1): eye(m, H + (q * 4.2, .8, 8.2), (2.3, 1.7, 1.4), hexc('ffb52e'), 'head', socket=hexc('160c0a')); m.limb(H + (q * 7.4, 4.4 - (q < 0) * 1, 6.4), H + (q * 1.8, 2.8, 9.6), 1.3, 1.1, sk2, 'head'); m.ball(H + (q * 9.6, 0, 0), (1.8, 3, 2.4), skin, 'head'); m.ball(H + (q * 10.6, -3, .6), 1.2, hexc('f0b43c'), 'head')
    m.tube([H + (5.4, -5, 8.6), H + (9, -6.6, 14), H + (11, -6, 17)], [.8, .9, 1], hexc('6b3f22'), ['head', 'head'], steps=5); m.ball(H + (11.6, -4, 18), (2.6, 3.4, 2.6), hexc('7d4a28'), 'head'); m.ball(H + (11.6, -1, 18), (1.9, 1.3, 1.9), hexc('ff7a22'), 'head', kind=2, extra=0)
    [m.ball(H + (12 + i * .8, 3 + i * 5.4, 17 - i * 1.4), 1.6 + i * .8, hexc('b9aaa4'), 'head', kind=4, extra=70 + i * 40) for i in range(4)]
    m.group('cap'); m.ball(H + (0, 7.4, -1.4), (10.6, 5.4, 10), cap, 'cap0'); m.tube([H + (0, 9, -2), H + (3, 15, -5), H + (10, 17, -9), H + (17, 9, -11)], [9.4, 7, 4.6, 1.2], cap, ['cap0', 'cap1', 'cap2', 'cap2'], k=2); m.ball(H + (0, 6.2, -1), (11, 2, 10.6), ca2, 'cap0', k=.6)
    m.tint(lambda x, y, z, c: c * (.78 + .34 * np.clip(np.sin(x * .5 + y * .35), 0, 1))[:, None])
    # the whirlwind he rides
    for i in range(5):
        r0 = 9 + i * 5.6; b = f'whirl{i}'; m.group(b)
        for j in range(11 + i * 4):
            a = j / (11 + i * 4) * 6.283 + i; wob = 1 + .12 * np.sin(j * 2.1); y = 3 + i * 7 + 2.6 * np.sin(a * 2 + i); c = [hexc('e8893a'), hexc('b8452a'), hexc('6b3a30'), hexc('ffc26a')][(j * 3 + i) % 4]; m.ball((np.cos(a) * r0 * wob, y, np.sin(a) * r0 * wob * .9), (3.4 + i * .5, 1.5, 3.2 + i * .4), c, b, rot=(0, -np.degrees(a), 12), kind=4, extra=int(50 + 80 * ((j * 7) % 5) / 5))
    m.meta = {'lamp': ['whirl2', 0, 24, 38], 'motes': 'autumn', 'scale': .98}; return m

def mapinguari():
    m = Rig('mapinguari', (.9, .9, .3)); fur, fu2, moss, skin, nail = hexc('5a3422'), hexc('3a2219'), hexc('5d7a30'), hexc('7d5a45'), hexc('d9cda6')
    skeleton(m, hips=(0, 28, 0), chest=(0, 44, 0), neck=(0, 72, 6), head=(0, 76, 9), jaw=(0, 74, 14), sh=(24, 68, 0), el=(38, 48, 2), wr=(38, 27, 12), hj=(12, 27, 0), kn=(16, 15, 5), an=(16, 5, 2)); m.bone('gumU', 'chest', (0, 50, 16)); m.bone('gumD', 'hips', (0, 36, 14)); m.chain('tongue', 'gumD', [(0, 38, 18), (0, 33, 28), (0, 24, 33)])
    def hide(k): m.fur(1.9, (2.4, 9, 2.4), k, .55); m.tint(lambda x, y, z, c: lerp(c, moss, (np.clip((y - 60) / 24, 0, .8) * (noise(6, 5)[tuple(np.clip(((a - l) * RES).astype(int), 0, n - 1) for a, l, n in zip((x, y, z), LO, N))] > .5))[:, None]))
    m.group('body'); m.ball((0, 60, -3), (26, 17, 17), fur, 'chest'); m.ball((0, 46, 0), (21, 16, 16), fur, 'chest', k=6); hide(11)
    m.group('low'); m.ball((0, 31, 0), (22, 14, 16), fur, 'hips'); hide(12)
    # the mouth on the belly
    for g in ('body', 'low'): m.use(g); m.ball((0, 43, 17), (15.4, 9.4, 13), hexc('4a0f12'), 'chest', cut=True); m.ball((0, 43, 15), (16.4, 10.6, 14), hexc('6d1a1c'), 'chest', paint=True); m.g.K[(m.g.D < 2) & (np.abs(m.g.C - hexc('6d1a1c')).sum(-1) < 1)] = 3
    m.group('gumU'); m.tube([(-16, 45, 13), (-9, 52, 17), (0, 54, 18.6), (9, 52, 17), (16, 45, 13)], [2, 2.6, 2.8, 2.6, 2], hexc('6b2226'), ['gumU', 'gumU'], kind=3, steps=5); teeth(m, (-14, 47, 15), (14, 47, 15), 9, (0, -8.4, 1.4), 1.9, hexc('efe3bd'), 'gumU', (0, 6, 3.6))
    m.group('gumD'); m.tube([(-16, 43, 13), (-9, 35, 17.4), (0, 33, 19), (9, 35, 17.4), (16, 43, 13)], [2, 2.6, 2.8, 2.6, 2], hexc('6b2226'), ['gumD', 'gumD'], kind=3, steps=5); teeth(m, (-13, 41, 15.4), (13, 41, 15.4), 8, (0, 7.6, 1.2), 1.8, hexc('efe3bd'), 'gumD', (0, -6.6, 3.8))
    m.group('tongue'); m.tube([(0, 40, 8), (0, 37, 18), (1, 32, 26), (3, 23, 31), (6, 17, 31)], [5, 5, 4.6, 4, 2.4], hexc('96262f'), ['gumD', 'tongue0', 'tongue1', 'tongue2'], flat=(1, .6), kind=3)
    for q, n in BOTH:
        m.group('arm' + n); m.limb((q * 24, 66, 0), (q * 38, 48, 2), 10.4, 8, fur, 'arm' + n); hide(13); m.group('fore' + n); m.limb((q * 38, 48, 2), (q * 38, 27, 12), 8.4, 7.6, fur, 'fore' + n); hide(14); m.group('hand' + n); m.ball((q * 38, 24, 13), (7, 6, 6), skin, 'hand' + n); claws(m, (q * 38, 22, 15), [(q * -5.4, -11, 9), (q * 0, -13, 11), (q * 5.4, -11.6, 9)], 2.5, shade(nail, .8), 'hand' + n, hexc('fff6d8'), skin, 3, .68)
        m.group('leg' + n); m.limb((q * 12, 27, 0), (q * 16, 14, 5), 10, 8, fur, 'leg' + n); hide(15); m.group('shin' + n); m.limb((q * 16, 14, 5), (q * 16, 6, 2), 7.6, 6.4, fur, 'shin' + n); hide(16); m.group('foot' + n); m.ball((q * 16.4, 3.6, 6), (7, 4, 9), skin, 'foot' + n); [m.spike((q * 16.4 + i * 4, 3, 13), (q * 16.4 + i * 5, 1, 20), 2, nail, 'foot' + n) for i in (-1, 0, 1)]
    H = v(0, 83, 10); m.group('head'); m.ball(H, (13, 11.6, 11), fur, 'head'); m.ball(H + (0, 7, -3), (10, 7, 9), fu2, 'head', k=3); hide(17); m.ball(H + (0, -5, 8.4), (8, 5.6, 6), skin, 'head', k=2); m.limb(H + (-8, 5.4, 8), H + (8, 5.4, 8), 2.8, 2.8, fu2, 'head', k=1); m.ball(H + (0, 1.2, 9), (6, 4.6, 3), hexc('2a1712'), 'head', paint=True); m.ball(H + (0, 1, 9.4), (4.8, 3.6, 3), hexc('ffc83a'), 'head', kind=2, extra=255); m.ball(H + (0, 1, 12.2), (1.3, 3, 1.4), hexc('3a1206'), 'head'); m.ball(H + (0, -4, 14), (2.8, 1.7, 1.4), hexc('2a1712'), 'head')
    m.group('jaw'); m.ball(H + (0, -10, 7), (7, 3, 6.4), shade(skin, .85), 'jaw'); [m.spike(H + (q * 4.6, -9, 11.6), H + (q * 5.4, -1.6, 13.4), 1.5, hexc('efe3bd'), 'jaw') for q in (-1, 1)]
    m.meta = {'lamp': ['chest', 0, 46, 36], 'motes': 'leaves', 'scale': .97}; return m

def fearliath():
    m = Rig('fearliath', (.6, .85, 1)); fur, fu2, pale, face, stone = hexc('55606b'), hexc('363f49'), hexc('94a3b0'), hexc('171c22'), hexc('63666d')
    skeleton(m, hips=(0, 34, -2), chest=(0, 50, -2), neck=(0, 82, 4), head=(0, 84, 7), jaw=(0, 82, 12), sh=(22, 80, -2), el=(33, 54, 0), wr=(35, 27, 8), hj=(10, 33, -2), kn=(12, 17, 3), an=(12, 5, 0)); m.bone('cape', 'chest', (0, 84, -8))
    def coat(k): m.fur(2.1, (2.6, 14, 2.6), k, .5); m.tint(lambda x, y, z, c: lerp(c, pale, np.clip((y - 78) / 22, 0, .7)[:, None]) * (.7 + .34 * np.clip(y / 80, 0, 1))[:, None])
    m.group('body'); m.limb((0, 40, -2), (0, 72, -2), 18, 22, fur, 'chest', flat=(2, .7)); m.ball((0, 79, -3), (26, 13, 14), fur, 'chest', k=6); coat(21)
    m.group('low'); m.limb((0, 40, -2), (0, 27, -2), 18.4, 16, fur, 'hips', flat=(2, .72)); [m.limb((np.sin(a) * 14, 36, -2 + np.cos(a) * 10), (np.sin(a) * 17, 15 - (i % 3) * 3, -2 + np.cos(a) * 13), 3.4, 1.6, fu2 if i % 2 else fur, 'hips', k=1) for i, a in enumerate(np.linspace(0, 6.283, 18, endpoint=False))]; coat(22)
    m.group('cape'); [m.limb((x, 86 - abs(x) * .3, -9), (x * 1.25, 36 + (i % 3) * 4, -19 - (i % 2) * 2), 3.8, 2, fu2 if i % 2 else fur, 'cape', k=1) for i, x in enumerate(np.linspace(-20, 20, 12))]; coat(23)
    for q, n in BOTH:
        m.group('arm' + n); m.limb((q * 22, 79, -2), (q * 33, 54, 0), 9.6, 7.4, fur, 'arm' + n); coat(24); m.group('fore' + n); m.limb((q * 33, 54, 0), (q * 35, 27, 8), 7.8, 6.4, fur, 'fore' + n); [m.limb((q * 33 + i * 3.4, 48, 0), (q * 36 + i * 4, 24 - abs(i) * 2, -3), 3, 1.4, fu2, 'fore' + n, k=1) for i in (-1, 0, 1)]; coat(25); m.group('hand' + n); m.ball((q * 35, 24, 9), (5.4, 5.4, 4.6), face, 'hand' + n); claws(m, (q * 35, 21, 10), [(q * 5.4, -9, 3), (q * 1.8, -11.4, 5), (q * -2, -11, 5), (q * -5.4, -8, 3)], 1.7, face, 'hand' + n, hexc('dfe9ef'), shade(face, 1.4), 2.3, .45)
        m.group('leg' + n); m.limb((q * 10, 33, -2), (q * 12, 16, 3), 9, 7.4, fur, 'leg' + n); coat(26); m.group('shin' + n); m.limb((q * 12, 17, 3), (q * 12, 5, 0), 7.4, 7, fur, 'shin' + n); coat(27); m.group('foot' + n); m.ball((q * 12.4, 3.4, 5), (6.6, 4, 9), face, 'foot' + n)
        # old stones of the cairns, grown into its shoulders
        m.use('body'); [m.ball((q * x, y, z), r, stone * (.85 + .1 * i), 'chest') for i, (x, y, z, r) in enumerate(((17, 90, -3, (7, 4, 6)), (18, 95.6, -3, (5, 3, 4.4)), (17.4, 100, -3, (3.4, 2.4, 3))))]
    m.limb((0, 80, 0), (0, 87, 6), 9, 8, fur, 'neck')
    H = v(0, 92, 8); m.group('head'); m.ball(H, (10.6, 11.4, 10), fur, 'head'); m.ball(H + (0, 6, -2), (9, 8, 9), pale * .85, 'head', k=3); m.fur(1.7, (2, 10, 2), 28, .55); m.ball(H + (0, -1.6, 6), (7, 7.4, 5), face, 'head', k=1); m.limb(H + (-6.4, 4.4, 9.6), H + (6.4, 4.4, 9.6), 2.4, 2.4, fu2, 'head', k=1); m.ball(H + (0, -2, 11), (1.8, 2.6, 1.6), shade(face, 1.5), 'head', k=1)
    for q in (-1, 1): eye(m, H + (q * 3.4, .6, 10), (1.9, 1.3, 1.3), hexc('d8f6ff'), 'head', socket=hexc('0c1014')); [m.limb(H + (q * (6 + i * 1.6), 9 - i * 2, 5 - i * 2), H + (q * (9.4 + i * 1.6), -11 - i * 2, 7 - i * 3), 2.2, 1, pale if i % 2 else fur, 'head', k=.6) for i in range(4)]
    m.group('jaw'); m.ball(H + (0, -8, 7), (5.6, 3, 5), shade(face, .9), 'jaw'); [m.limb(H + (x, -9, 9), H + (x * 1.2, -23 + abs(x) * 1.2, 11), 1.9, .8, pale if i % 2 else fur, 'jaw', k=.6) for i, x in enumerate((-6, -3.6, -1.2, 1.2, 3.6, 6))]
    m.group('mist'); m.bone('mist', 'root', (0, 0, 0)); [m.ball((np.cos(a) * 40 * (1 + .2 * np.sin(i * 2.3)), 3 + 2 * np.sin(i * 1.9), -3 + np.sin(a) * 26), (8.6, 3.6, 7), hexc('aebccb') * (.8 + .15 * (i % 2)), 'mist', kind=4, extra=90) for i, a in enumerate(np.linspace(0, 6.283, 20, endpoint=False))]
    m.meta = {'lamp': ['head', 0, 92, 30], 'motes': 'snow', 'scale': .92}; return m

def loupgarou():
    m = Rig('loupgarou', (1, .6, .2)); fur, fu2, pale, red, blk, jean = hexc('4b4650'), hexc('2d2a33'), hexc('8d8285'), hexc('9c2a22'), hexc('281a1c'), hexc('34425c')
    skeleton(m, hips=(0, 40, -3), chest=(0, 50, -2), neck=(0, 72, 6), head=(0, 76, 10), jaw=(0, 75, 16), sh=(20, 70, 0), el=(31, 52, -2), wr=(33, 33, 10), hj=(9, 39, -3), kn=(14, 23, 8), an=(13, 12, -7)); T = m.chain('tail', 'hips', [(0, 38, -10), (6, 30, -22), (14, 28, -32)])
    def coat(k, a=1.5): m.fur(a, (2, 7, 2), k, .6)
    # what is left of a lumberjack's plaid shirt
    def plaid(P, t): X_, Y_ = np.broadcast_arrays(P[0] + P[2] * .6, P[1])[:2]; a = (np.floor(X_ / 3.6) % 2 == 0).astype(int) + (np.floor(Y_ / 3.6) % 2 == 0).astype(int); return np.where((a == 0)[..., None], blk, np.where((a == 1)[..., None], red * .62, red)) * np.ones((*np.broadcast_shapes(*[p.shape for p in P]), 1))
    m.group('body'); m.limb((0, 42, -3), (0, 56, -2), 9, 12, fu2, 'chest', flat=(2, .8)); m.ball((0, 64, -1), (20, 12, 12.6), fur, 'chest', k=5); m.ball((0, 60, 7), (9, 10, 6), pale, 'chest', k=2); coat(31)
    m.group('shirt'); m.ball((0, 63, -1.6), (21.4, 13.6, 13.8), plaid, 'chest'); m.limb((0, 58, -2), (0, 46, -3), 14, 12.4, plaid, 'chest', k=3, flat=(2, .84)); m.ball((0, 58, 15), (8, 22, 14), None, 'chest', cut=True); [m.ball((x, y, z), (3.4, 5.4, 6), None, 'chest', cut=True) for x, y, z in ((-14, 45, 6), (13, 48, 8), (-6, 42, 9), (8, 41, 4), (0, 41, -14), (-12, 43, -10), (17, 57, 8))]; m.ball((0, 80, 4), (12, 9, 12), None, 'chest', cut=True)
    m.group('low'); m.ball((0, 40, -3), (10, 7, 8), jean, 'hips'); m.box((0, 45, -3), (13, 1.5, 12), hexc('5c3a22'), 'hips', paint=True); m.box((0, 45, 5), (2, 1.8, 3), hexc('d9a441'), 'hips', paint=True)
    m.limb((0, 70, 2), (0, 78, 9), 9.6, 8, fur, 'neck'); coat(32, 1.2)
    for q, n in BOTH:
        m.group('arm' + n); m.limb((q * 20, 69, 0), (q * 31, 52, -2), 7, 5.4, fur, 'arm' + n); m.limb((q * 20, 69, 0), (q * 27, 58, -1), 8.4, 7.6, plaid, 'arm' + n, k=.4); m.group('fore' + n); m.limb((q * 31, 52, -2), (q * 33, 33, 10), 6, 5, fur, 'fore' + n); [m.spike((q * 32, 50 - i * 4, -4 + i * 2), (q * 36, 45 - i * 4, -11 + i * 2), 2.6, fu2, 'fore' + n) for i in range(4)]; coat(33); m.group('hand' + n); m.ball((q * 33, 31, 11), (5.4, 5, 4.4), fu2, 'hand' + n); claws(m, (q * 33, 29, 13), [(q * 6, -7, 5), (q * 2, -9, 7.4), (q * -2.2, -8.8, 7.4), (q * -6, -6, 4)], 1.7, blk, 'hand' + n, hexc('efe6d0'), fu2, 2.3, .55)
        m.group('leg' + n); m.limb((q * 9, 39, -3), (q * 14, 23, 8), 8.4, 5.8, jean, 'leg' + n); m.group('shin' + n); m.limb((q * 14, 23, 8), (q * 13, 12, -7), 5, 3.4, fur, 'shin' + n); [m.limb((q * 14 + np.cos(a) * 4.4, 25, 7 + np.sin(a) * 4.4), (q * 14 + np.cos(a) * 5.4, 17 - (i % 2) * 3, 4 + np.sin(a) * 5), 2, 1, jean * (.8 + .2 * (i % 2)), 'shin' + n) for i, a in enumerate(np.linspace(0, 6.283, 8, endpoint=False))]; coat(34, 1); m.group('foot' + n); m.limb((q * 13, 12, -7), (q * 14, 4, 4), 3.8, 4.4, fur, 'foot' + n); m.ball((q * 14, 3.2, 6), (5.6, 3.4, 6), fu2, 'foot' + n, k=1); [m.spike((q * 14 + i * 3.4, 2.4, 10), (q * 14 + i * 4, .8, 16), 1.6, blk, 'foot' + n, tip=hexc('efe6d0')) for i in (-1, 0, 1)]
    m.group('tail'); m.tube([(0, 39, -9), (5, 31, -20), (12, 27, -30), (22, 30, -38)], [4, 7, 7.4, 1.6], fur, ['tail0', 'tail1', 'tail2']); coat(35, 2); m.tint(lambda x, y, z, c: lerp(c, pale, np.clip((x - 12) / 12, 0, .8)[:, None]))
    H = v(0, 83, 13); m.group('head'); m.ball(H, (11, 10, 10), fur, 'head'); m.ball(H + (0, 5, -3), (8.6, 6, 8), fu2, 'head', k=3); m.limb(H + (0, -2, 6), H + (0, -4.4, 20), 6, 3.8, fur, 'head', k=3, flat=(1, .84)); coat(36, 1.1); m.ball(H + (0, -1.4, 21), (3, 2.4, 2.6), blk, 'head', kind=3)
    for q in (-1, 1):
        [m.spike(H + (q * 8, -2 - i * 3, -1 - i), H + (q * (17 - i), -5 - i * 5, -4 - i * 2), 3.6, fur if i % 2 else pale, 'head', flat=(2, .7)) for i in range(4)]
        m.limb(H + (q * 9, 5, 6), H + (q * 2.4, 2.8, 11.4), 2, 1.5, fu2, 'head'); eye(m, H + (q * 5, 1.6, 9.4), (2.4, 1.6, 1.8), hexc('ffc02e'), 'head', socket=blk); m.bone('ear' + 'LR'[q < 0], 'head', H + (q * 6, 8, -2)); m.spike(H + (q * 6, 6, -2), H + (q * 10.4, 23, -4), 4.4, fur, 'ear' + 'LR'[q < 0], tip=fu2, flat=(2, .6)); m.limb(H + (q * 6.6, 9, 0), H + (q * 9.4, 17, -1.6), 2.2, .8, hexc('8a5a5a'), 'ear' + 'LR'[q < 0], paint=True)
        teeth(m, H + (q * 5, -5.4, 8), H + (q * 2.8, -7.4, 19), 5, (0, -2.6, 0), .9, hexc('f6efdc'), 'head'); m.spike(H + (q * 3, -6.4, 18), H + (q * 3.2, -12, 18.6), 1.4, hexc('f6efdc'), 'head')
    m.group('jaw'); m.limb(H + (0, -8, 3), H + (0, -10.4, 17), 4.8, 2.8, fu2, 'jaw', flat=(1, .6)); m.limb(H + (0, -6.8, 5), H + (0, -9, 16.6), 3.4, 2, hexc('a83c44'), 'jaw', flat=(1, .6), kind=3); [(m.spike(H + (q * 2.6, -9.4, 16.4), H + (q * 2.8, -4.6, 17.4), 1.2, hexc('f6efdc'), 'jaw'), teeth(m, H + (q * 4, -8, 7), H + (q * 3, -9, 14), 3, (0, 2.6, 0), .85, hexc('f6efdc'), 'jaw')) for q in (-1, 1)]; [m.limb(H + (x, -9, 4), H + (x * 1.2, -17, 5), 2, .9, pale, 'jaw') for x in (-3, 0, 3)]
    m.meta = {'lamp': ['head', 0, 84, 38], 'motes': 'autumn', 'scale': .97}; return m

def corposeco():
    m = Rig('corposeco', (.7, .45, 1)); bark, ba2, bone, cloth, clo2, hair, glow = hexc('6b5a4a'), hexc('42362f'), hexc('b7a88c'), hexc('332a3c'), hexc('4b3d55'), hexc('7e7264'), hexc('d3a8ff')
    skeleton(m, hips=(0, 36, -4), chest=(0, 46, -6), neck=(0, 64, 4), head=(0, 67, 11), jaw=(0, 65, 14), sh=(16, 62, -2), el=(30, 44, 2), wr=(27, 27, 18), hj=(7, 35, -4), kn=(13, 20, 6), an=(11, 5, -2)); m.bone('hair', 'head', (0, 80, 8)); m.bone('cloak', 'chest', (0, 62, -8))
    def crackle(k=.62):
        n = noise((3, 11, 3), 41); q = lambda x, y, z: n[tuple(np.clip(((a - l) * RES).astype(int), 0, s - 1) for a, l, s in zip((x, y, z), LO, N))]; m.tint(lambda x, y, z, c: c * np.where(np.abs(q(x, y, z) - .5) < .055, k, 1)[:, None])
    m.group('body'); m.ball((0, 36, -4), (8, 6, 6.4), ba2, 'hips'); m.limb((0, 38, -4), (0, 50, -6), 4.6, 6, ba2, 'chest', k=2); m.ball((0, 55, -4), (12.6, 11, 9), bark, 'chest', k=3); m.ball((0, 51, 4), (8, 8, 5), hexc('140f16'), 'chest', paint=True)
    for i in range(5): [m.tube([(q * 1.4, 60 - i * 3.8, 5 - i * .4), (q * 8, 60.6 - i * 3.8, 3.6 - i * .4), (q * 12, 63 - i * 4, -3)], [1.2, 1.3, 1.1], bone * .85, ['chest', 'chest'], steps=4) for q in (-1, 1)]
    m.ball((0, 52, 0), 4.4, glow, 'chest', kind=2, extra=0); m.limb((0, 60, -1), (0, 68, 7), 3.6, 3.2, bark, 'neck'); crackle()
    m.group('cloak'); m.ball((0, 60, -8), (19, 9, 10), cloth, 'cloak'); [m.limb((np.sin(a) * 14, 60, -7 - np.cos(a) * 8), (np.sin(a) * 21, 20 + (i * 7 % 5) * 5, -10 - np.cos(a) * 15), 3.6, 1.3, cloth if i % 2 else clo2, 'cloak', k=1) for i, a in enumerate(np.linspace(-1.75, 1.75, 17))]; m.fur(1.2, (2.6, 12, 2.6), 42, .6)
    m.group('rags'); [m.limb((np.sin(a) * 7, 37, -4 + np.cos(a) * 6), (np.sin(a) * 10.4, 20 - (i % 3) * 4, -4 + np.cos(a) * 9), 2.8, 1, cloth if i % 2 else clo2, 'hips') for i, a in enumerate(np.linspace(0, 6.283, 14, endpoint=False))]
    for q, n in BOTH:
        m.group('arm' + n); m.limb((q * 16, 62, -2), (q * 30, 44, 2), 3.8, 2.7, bark, 'arm' + n); [m.limb((q * (17 + i * 3), 62 - i * 4, -2 + i), (q * (18 + i * 3.4), 50 - i * 4, -4 + i), 2.6, 1, cloth, 'arm' + n) for i in range(4)]; crackle(); m.group('fore' + n); m.ball((q * 30, 44, 2), 3.4, ba2, 'fore' + n); m.limb((q * 30, 44, 2), (q * 27, 27, 18), 2.9, 2.3, bark, 'fore' + n, k=1); m.spike((q * 31, 44, 0), (q * 36, 47, -7), 1.6, ba2, 'fore' + n); crackle()
        m.group('hand' + n); m.ball((q * 27, 25, 19), (3.7, 3.4, 3.2), bark, 'hand' + n); claws(m, (q * 27, 24, 20), [(q * 7, -6, 6), (q * 3, -9.4, 9), (q * -1.6, -10, 9.6), (q * -6, -8, 6), (q * -7, 0, 5)], 1.5, ba2, 'hand' + n, hexc('e7dcc0'), bark, 1.7, .58)
        m.group('leg' + n); m.limb((q * 7, 35, -4), (q * 13, 20, 6), 4.4, 3.2, bark, 'leg' + n); crackle(); m.group('shin' + n); m.ball((q * 13, 20, 6), 3.8, ba2, 'shin' + n); m.limb((q * 13, 20, 6), (q * 11, 5, -2), 3, 2.3, bark, 'shin' + n, k=1); crackle(); m.group('foot' + n); m.limb((q * 11, 3.4, -2), (q * 13, 2.4, 9), 2.8, 2.6, ba2, 'foot' + n); [m.spike((q * 13 + i * 2.6, 2, 9), (q * 13 + i * 4.4, 1, 17), 1.4, ba2, 'foot' + n, tip=bone) for i in (-1, 0, 1)]
    H = v(0, 74, 13); m.group('head'); m.ball(H, (9.4, 10.4, 9.4), bark, 'head'); m.ball(H + (0, -6.6, 4), (6, 4, 5.4), bark, 'head', k=2.4); m.box(H + (0, -1.6, 10), (1.5, 2.6, 2), hexc('140f16'), 'head', paint=True); crackle()
    for q in (-1, 1): m.ball(H + (q * 4, 2, 8.4), (3.4, 3, 3.4), hexc('140f16'), 'head', paint=True); m.ball(H + (q * 4.2, 1.6, 9.6), (3, 2.6, 3), hexc('140f16'), 'head', cut=True); eye(m, H + (q * 3.9, 1.4, 7.8), (1.9, 1.5, 1.7), glow, 'head'); m.limb(H + (q * 8, 5, 6), H + (q * 1.8, 5.2, 9.6), 1.5, 1.5, ba2, 'head', k=.6); m.ball(H + (q * 6.6, -2.4, 6.6), (2.4, 1.8, 2.4), bone * .8, 'head', k=.8)
    teeth(m, H + (-4.4, -7, 8), H + (4.4, -7, 8), 6, (0, -2.8, .2), .95, bone, 'head', (0, 0, 1.4))
    m.group('jaw'); m.ball(H + (0, -12.4, 4), (5.4, 2.6, 5.6), ba2, 'jaw'); teeth(m, H + (-3.8, -11.4, 7), H + (3.8, -11.4, 7), 5, (0, 2.8, .2), .9, bone, 'jaw', (0, 0, 1.6))
    m.group('hair'); m.ball(H + (0, 6, -4), (10.4, 6.6, 8.4), hair, 'hair'); R = np.random.default_rng(12)
    for i in range(28):
        a = lerp(-2.15, 2.15, i / 27); d = v(np.sin(a), 0, -np.cos(a)); p = H + (0, 9, -4) + d * 6; e = H + (0, -18 - R.random() * 18, -7) + d * (14 + R.random() * 5); m.tube([p, (p + e) / 2 + d * 4 + (0, 5, 0), e], [2.8, 2.3, .8], shade(hair, .75 + .5 * R.random()), ['hair', 'hair'], steps=4)
    for q, L in ((-1, 22), (1, 13)): m.tube([H + (q * 2, 11, 3), H + (q * 9, 6, 9), H + (q * 10, 4 - L, 9)], [2.4, 1.8, .7], hair, ['hair', 'hair'], steps=4)
    m.fur(1.2, (1.6, 12, 1.6), 43, .55)
    m.meta = {'lamp': ['head', 0, 72, 34], 'motes': 'ash', 'scale': 1.12}; return m

if __name__ == '__main__':
    every = ['nessie', 'boitata', 'curupira', 'kelpie', 'cuca', 'wendigo', 'saci', 'mula', 'mapinguari', 'fearliath', 'loupgarou', 'corposeco']
    for n in sys.argv[2:] or every: globals()[n]().finish(sys.argv[1])
