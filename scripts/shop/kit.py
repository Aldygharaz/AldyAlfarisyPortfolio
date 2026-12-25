"""Bentuk dasar, bahan, dan gambar kecil untuk model ruangan (toko.py).
Koordinat ditulis seperti di three.js (y ke atas); T() mengubahnya ke Blender (z ke atas)."""
import bpy, bmesh, sys, json, struct, math, os, time
import numpy as np
from mathutils import Vector, Matrix
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'out'); PI = math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
T = lambda x, y, z: Vector((x, -z, y)); TM = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
lin = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
hexa = lambda h: tuple(lin(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))

# ---------- gambar kecil: urat daun, krema kopi, kayu ----------
rng = np.random.default_rng(4)
def halus(h, w, sy, sx):
    f = np.fft.fft2(rng.standard_normal((h, w))); ky = np.fft.fftfreq(h)[:, None]; kx = np.fft.fftfreq(w)[None]
    n = np.fft.ifft2(f * np.exp(-2 * PI ** 2 * ((ky * sy) ** 2 + (kx * sx) ** 2))).real; return (n - n.mean()) / n.std()
def gambar(nama, rgb):
    h, w = rgb.shape[:2]; im = bpy.data.images.new(nama, w, h); px = np.ones((h, w, 4), np.float32); px[..., :3] = np.clip(rgb, 0, 1); im.pixels.foreach_set(px[::1].ravel()); im.pack(); return im
srgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def daun(a, b, urat):
    v, u = np.mgrid[0:512, 0:256]; v = v / 511; u = u / 255 * 2 - 1; au = abs(u)
    t = np.clip(.35 + .5 * v + .1 * halus(512, 256, 22, 14) + .12 * au, 0, 1)[..., None]; c = srgb(a) * (1 - t) + srgb(b) * t
    sisi = np.sin((v - au * .22) * PI * 2 * 9.5); s = np.exp(-((sisi - 1) / .045) ** 2) * (1 - au) ** .5 * .5 * (au > .03); tengah = np.exp(-(au / .035) ** 2) * (1 - v * .6)
    k = np.clip(s + tengah * .85, 0, 1)[..., None]; return c * (1 - k) + srgb(urat) * k
def kopi():
    y, x = np.mgrid[-1:1:512j, -1:1:512j]; r = np.hypot(x, y); a = np.arctan2(y, x); n = halus(512, 512, 34, 34) * .6 + halus(512, 512, 14, 14) * .3
    t = np.clip((r - .62) * 2.6 + .16 * np.sin(a * 2 + r * 9 + n) + .13 * n, 0, 1) ** 1.3; t = t[..., None]; return srgb('#4a2a17') * (1 - t) + srgb('#c48f58') * t
def kayu(papan=0):
    """serat memanjang ke arah u; papan = jumlah papan lantai"""
    n = halus(512, 1024, 2.2, 150) * .045 + halus(512, 1024, 14, 260) * .06 + halus(512, 1024, .7, 40) * .02; w = np.zeros((512, 1024))
    if papan:
        for i in range(papan): w[i * 512 // papan:(i + 1) * 512 // papan] += rng.normal(0, .045)
        for i in range(papan): w[i * 512 // papan:i * 512 // papan + 3] -= .28; x = int(rng.integers(0, 1024)); w[i * 512 // papan:(i + 1) * 512 // papan, x:x + 3] -= .28
    t = np.clip(.5 + (n + w) * 2.2, 0, 1)[..., None]; return srgb('#c99b66') * (1 - t) + srgb('#e8c79a') * t
IM = dict(daun1=daun('#235a43', '#4b9070', '#b9d8ae'), daun2=daun('#2f6b4e', '#66a981', '#cfe6bd'), kopi=kopi(), kayu=kayu(), papan=kayu(6))
IM = {k: gambar(k, v) for k, v in IM.items()}

# ---------- bahan: warna untuk dipanggang, kasar dan logam dikirim per titik ----------
MAT = {}
def mat(warna, kasar, logam=0.0):
    k = (warna, kasar, logam)
    if k in MAT: return MAT[k]
    m = bpy.data.materials.new(str(k)); m.use_nodes = True; nt = m.node_tree; p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); p.inputs['Roughness'].default_value = kasar; p.inputs['Metallic'].default_value = logam
    if warna in IM:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = IM[warna]; u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = 'lf'; nt.links.new(u.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], p.inputs['Base Color'])
    else: p.inputs['Base Color'].default_value = (*hexa(warna), 1)
    MAT[k] = m; return m
PERAK, KUNING = mat('#d9dfe8', .3, 1), mat('#e0b36c', .26, 1); TINTA = mat('#0b1f3a', .3); PORSELEN = mat('#fbfaf7', .2); HITAM = mat('#0a1424', .12)

# ---------- bentuk dasar ----------
def obj(bm, m, sudut=35, bevel=0, seg=3, pos=(0, 0, 0), rot=(0, 0, 0), uv=None):
    """bm dalam koordinat three; rot = Euler XYZ three"""
    if 'lf' not in bm.loops.layers.uv: bm.loops.layers.uv.new('lf')
    me = bpy.data.meshes.new('m'); o = bpy.data.objects.new('m', me); S.collection.objects.link(o)
    R = Matrix.Translation(pos) @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X') @ Matrix.Rotation(rot[2], 4, 'Z'); bm.transform(TM @ R); bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(m); me.uv_layers['lf'].active = True
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(sudut))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40); b.harden_normals = True; b.miter_outer = 'MITER_ARC'
        w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=PI)
    o.select_set(False); return o
def rr(w, h, r, n=6):
    p = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, PI / 2), (-w / 2 + r, -h / 2 + r, PI), (w / 2 - r, -h / 2 + r, 1.5 * PI)): p += [(cx + r * math.cos(a0 + i / n * PI / 2), cy + r * math.sin(a0 + i / n * PI / 2)) for i in range(n + 1)]
    return p
def pelat(w, h, d, r, m, bevel=.012, n=6, seg=3, **k):
    """pelat menghadap +z (seperti slab di three)"""
    bm = bmesh.new(); q = rr(w, h, r, n); f = bm.faces.new([bm.verts.new((x, y, d / 2)) for x, y in q]); b = [bm.verts.new((x, y, -d / 2)) for x, y in q]; bm.faces.new(b[::-1]); v = list(f.verts)
    for i in range(len(q)): j = (i + 1) % len(q); bm.faces.new((v[i], b[i], b[j], v[j]))
    return obj(bm, m, bevel=min(bevel, d / 2.05), seg=seg, **k)
def muka(w, h, r, m, n=6, **k):
    bm = bmesh.new(); bm.faces.new([bm.verts.new((x, y, 0)) for x, y in rr(w, h, r, n)]); return obj(bm, m, **k)
def spline(p, n):
    p = [Vector(q) for q in p]; e = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]; o = []
    for i in range(n + 1):
        t = i / n * (len(p) - 1); k = min(int(t), len(p) - 2); t -= k; a, b, c, d = e[k:k + 4]; o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o
def putar(p, m, seg=48, sudut=50, bentuk=None, peta=False, **k):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('lf'); ring = []
    for r, y in p: ring.append([bm.verts.new((0, y, 0))] if r < 1e-5 else [bm.verts.new((math.sin(a) * r * (bentuk(a, y) if bentuk else 1), y, math.cos(a) * r * (bentuk(a, y) if bentuk else 1))) for a in (i / seg * 2 * PI for i in range(seg))])
    for a, b in zip(ring, ring[1:]):
        for i in range(seg):
            j = (i + 1) % seg; q = [a[i % len(a)], a[j % len(a)], b[j % len(b)], b[i % len(b)]]; q = list(dict.fromkeys(q))
            if len(q) > 2: bm.faces.new(q)
    if p[0][0] < 1e-5 and p[-1][0] < 1e-5: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)  # tertutup: muka ke luar
    elif max(q[1] for q in p) - min(q[1] for q in p) < .03:  # cakram terbuka: muka ke atas
        bm.normal_update(); bmesh.ops.reverse_faces(bm, faces=bm.faces) if sum(f.normal.y for f in bm.faces) < 0 else None
    if peta:
        R = max(r for r, _ in p)
        for f in bm.faces:
            for l in f.loops: l[uv].uv = (l.vert.co.x / R / 2 + .5, l.vert.co.z / R / 2 + .5)
    return obj(bm, m, sudut=sudut, **k)
def pipa(p, r, m, seg=8, rata=1.0, **k):
    """tabung sepanjang titik; r boleh fungsi t"""
    bm = bmesh.new(); p = [Vector(q) for q in p]; ring = []; n0 = None
    for i, c in enumerate(p):
        t = (p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]).normalized(); n0 = (n0 - t * n0.dot(t)).normalized() if n0 else t.orthogonal().normalized(); b = t.cross(n0); q = r(i / (len(p) - 1)) if callable(r) else r
        ring.append([bm.verts.new(c + (n0 * math.cos(a) + b * math.sin(a) * rata) * q) for a in (j / seg * 2 * PI for j in range(seg))])
    for a, b in zip(ring, ring[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    bm.faces.new(ring[0][::-1]); bm.faces.new(ring[-1]); return obj(bm, m, sudut=60, **k)
def tekuk(p, w, t, m, bevel=.012, **k):
    """pelat ditekuk: jalur (z, y) dengan tebal t dan lebar w"""
    p = [Vector(q) for q in p]; bm = bmesh.new(); at, bw = [], []
    for i, c in enumerate(p):
        d1 = (p[i] - p[i - 1]).normalized() if i else (p[1] - p[0]).normalized(); d2 = (p[i + 1] - p[i]).normalized() if i < len(p) - 1 else d1; n1 = Vector((-d1.y, d1.x)); n = (n1 + Vector((-d2.y, d2.x))).normalized(); n /= max(.3, n.dot(n1)); at.append(c + n * t / 2); bw.append(c - n * t / 2)
    q = at + bw[::-1]; a = [bm.verts.new((-w / 2, v.y, v.x)) for v in q]; b = [bm.verts.new((w / 2, v.y, v.x)) for v in q]; N, M = len(p), len(q)
    for i in range(N - 1): j = M - 1 - i; bm.faces.new((a[i], a[i + 1], a[j - 1], a[j])); bm.faces.new((b[j], b[j - 1], b[i + 1], b[i]))
    for i in range(M): j = (i + 1) % M; bm.faces.new((a[j], a[i], b[i], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj(bm, m, bevel=bevel, seg=2, **k)
busur = lambda cx, cy, r, a0, a1, n=8: [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]

def nyala(warna, kuat):
    m = bpy.data.materials.new('nyala'); m.use_nodes = True; p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value = (*hexa(warna), 1); p.inputs['Emission Strength'].default_value = kuat; MAT[warna, kuat] = m; return m
def kotak(w, h, d, m, bevel=.012, pos=(0, 0, 0), rot=(0, 0, 0), serat=None, k=.33, geser=0, seg=2):
    """serat = sumbu arah serat kayu (0 x, 1 y, 2 z)"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts); bm.normal_update()
    if serat is not None:
        uv = bm.loops.layers.uv.new('lf')
        for f in bm.faces:
            a = max(range(3), key=lambda i: abs(f.normal[i])); lain = [i for i in range(3) if i != a]; u = serat if serat != a else lain[0]; v = next(i for i in lain if i != u)
            for l in f.loops: l[uv].uv = (l.vert.co[u] * k + geser, l.vert.co[v] * k * 2 + geser * 1.7)
    return obj(bm, m, bevel=bevel, seg=seg, pos=pos, rot=rot)
def alur(w, h, n, dalam, m, pos=(0, 0, 0), rot=(0, 0, 0), seg=7):
    """muka bergelombang setengah bulat menghadap +z"""
    bm = bmesh.new(); p = []; s = w / n
    for i in range(n): p += [(-w / 2 + s * i + s / 2 - math.cos(a) * s * .47, math.sin(a) * dalam) for a in (j / seg * PI for j in range(seg + 1))]
    a = [bm.verts.new((x, -h / 2, z)) for x, z in p]; b = [bm.verts.new((x, h / 2, z)) for x, z in p]
    for i in range(len(p) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    return obj(bm, m, sudut=50, pos=pos, rot=rot)
def pindah(o, k=1.0, pos=(0, 0, 0), ry=0.0):
    R = TM @ Matrix.Translation(pos) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Scale(k, 4) @ TM.inverted()
    for x in o:
        x.data.transform(R)
        for m in x.modifiers:
            if m.type == 'BEVEL': m.width *= k
    return o

# ---------- benda yang dipakai lebih dari satu ruangan ----------
def cangkir():
    badan = [(0, .052), (.13, .052), (.135, .034), (.165, .034), (.17, .055)] + [tuple(v) for v in spline([(.17, .055), (.232, .115), (.277, .22), (.301, .35), (.312, .5)], 9)][1:] + [(.311, .509), (.305, .512), (.299, .508)] + [tuple(v) for v in spline([(.297, .5), (.285, .35), (.262, .23), (.21, .13), (0, .105)], 7)]
    badan[-1] = (0, .105)
    pegangan = spline([(.285, .435, 0), (.36, .462, 0), (.445, .435, 0), (.468, .345, 0), (.42, .25, 0), (.33, .195, 0), (.245, .165, 0)], 16)
    return [putar(badan, PORSELEN, 44), pipa(pegangan, lambda t: .026 + .008 * abs(2 * t - 1) ** 3, PORSELEN, 10, rata=1.25),
         putar([(0, .432), (.1, .432), (.2, .4325), (.27, .434), (.2875, .439)], mat('kopi', .1), 36, peta=True),
         putar([(0, .03), (.19, .03), (.2, .024), (.22, .028)] + [tuple(v) for v in spline([(.22, .028), (.32, .038), (.42, .062), (.475, .088)], 6)][1:] + [(.48, .09), (.481, .084)] + [tuple(v) for v in spline([(.47, .072), (.38, .032), (.27, .008), (.25, 0)], 5)] + [(0, 0)], PORSELEN, 48),
         pipa(spline([(-.2, .092, .37), (0, .088, .385), (.24, .1, .36), (.46, .118, .3)], 14), lambda t: .011 + .012 * t ** 3 + .006 * (1 - t) ** 6, KUNING, 8, rata=.55),
         putar([(tuple(v)[0], tuple(v)[1]) for v in [(math.sin(a) * .058, .022 * -math.cos(a)) for a in np.linspace(0, PI / 2, 6)]] + [(.054, .002)] + [(math.sin(a) * .053, -.017 * math.cos(a)) for a in np.linspace(PI / 2, 0, 6)], KUNING, 20, pos=(-.265, .098, .362))]
H = 4.5 / 1.6
def monitor():
    return [pelat(4.66, H + .16, .066, .15, PERAK, .02, 8, pos=(0, 0, .008)), muka(4.615, H + .115, .13, HITAM, 8, pos=(0, 0, .0465)),
         tekuk([(.46, -2.086), (-.2, -2.086)] + busur(-.2, -1.946, .14, -PI / 2, -PI + .16, 8)[1:] + [(-.13, -.75)], 1.25, .05, PERAK, .014), putar([(0, 0), (.012, 0)], mat('#22406e', .1), 12, pos=(0, H / 2 + .029, .0472), rot=(PI / 2, 0, 0))]
def tanaman():
    gerigi = lambda a, y: 1 - (.022 * (.5 + .5 * math.cos(a * 28)) ** 2 if .05 < y < .5 else 0)
    pot = [(0, 0), (.225, 0), (.24, .012), (.25, .04)] + [(.25 + .075 * (i / 8) ** .8, .055 + .43 * i / 8) for i in (0, .5, 3, 5.5, 7.5, 8)] + [(.332, .5), (.334, .53), (.326, .54), (.31, .54), (.302, .53), (.296, .45), (0, .45)]
    L = [putar(pot, mat('#f7f5f0', .5), 84, bentuk=gerigi), putar([(.298, .455), (.2, .468), (.1, .474), (0, .476)], mat('#4a372b', .95), 24)]
    def helai(pos, arah, tegak, sk, m):
        NU, NV = 4, 8; bm = bmesh.new(); uv = bm.loops.layers.uv.new('lf'); g = {}
        for j in range(NV + 1):
            v = j / NV; w = .205 * max(0, math.sin(PI * v ** .82)) ** .72 + (.004 if 0 < j < NV else .001)
            for i in range(NU + 1):
                u = i / NU * 2 - 1; lp = abs(u); x = u * w; f = .07 + v * .64; y = .2 * v - .4 * v * v + .42 * lp * w * (1 - .5 * v) + .016 * math.sin(v * 15 + (1 if u > 0 else 2.2)) * lp ** 2
                g[i, j] = (bm.verts.new((x, y, f)), (i / NU, v))
        for j in range(NV):
            for i in range(NU):
                q = [g[i, j], g[i, j + 1], g[i + 1, j + 1], g[i + 1, j]]; fc = bm.faces.new([a for a, _ in q])
                for l, (_, t) in zip(fc.loops, q): l[uv].uv = t
        R = Matrix.Translation(pos) @ Matrix.Rotation(arah, 4, 'Y') @ Matrix.Rotation(-tegak, 4, 'X') @ Matrix.Scale(sk, 4); bm.transform(R); L.append(obj(bm, m, sudut=180)); L.append(pipa([R @ Vector((0, 0, -.004)), R @ Vector((0, .004, .04)), R @ Vector((0, .02, .1))], .009 * sk, mat('#7da36f', .6), 5))
    for b, (mir, ar, tg) in enumerate(((.05, .4, 1.12), (.3, 2.3, .72), (.27, 4.5, .86))):
        ux, uz = math.sin(ar) * mir, math.cos(ar) * mir; c = spline([(ux * .25, .44, uz * .25), (ux * .4, .5 + tg * .3, uz * .4), (ux * .7, .5 + tg * .65, uz * .7), (ux, .47 + tg, uz)], 24); L.append(pipa(c[::2], lambda t: .02 - .009 * t, mat('#6d5540', .8), 7)); n = 9 if b == 0 else 7
        for i in range(n):
            t = .3 + .7 * i / (n - 1); pt = c[min(24, round(t * 24))]; helai(pt, i * 2.399 + b * 1.4, 1.25 if i == n - 1 else .05 + .75 * t ** 2, 1.0 - .34 * t, mat('daun2' if i > n - 4 else 'daun1', .33))
    return L
