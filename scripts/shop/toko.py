"""Toko Mini: tiga ruangan. Semua cahaya, bayangan, dan pantulan dipanggang ke satu gambar, jadi di situs tidak ada lampu sama sekali.
sh jalan.sh toko.py lihat            : foto cepat ke out/lihat-*.png
sh jalan.sh toko.py [ukuran] [sampel]: panggang dan ekspor ke out/"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
W, DD, HH = 4.6, 3.7, 3.0; ZB = -DD / 2 + .14
PUTIH, BATU, BIRU, MUDA = mat('#f3f1ec', .55), mat('#f6f5f1', .16), mat('#2166dd', .42), mat('#cfe0f6', .5); DINDING, OAK, PAPAN = mat('#f1f0ec', .9), mat('kayu', .42), mat('papan', .45); BIRUK = mat('#1c5fd6', .16); KUNINGK = mat('#ffd84a', .55); LAMPU = nyala('#ffe2ac', 5)
RUANG = []; LAYAR = []
class Ruang:
    def __init__(s, nama, lantai): s.nama, s.isi = nama, []; s.dasar(lantai); RUANG.append(s)
    def tambah(s, padat, *o): s.isi += [(padat, x) for x in o]
    def dasar(s, lantai):
        s.tambah(.42, pelat(W, DD, .2, .1, PUTIH, .025, 6, pos=(0, -.105, 0), rot=(-PI / 2, 0, 0)))
        s.tambah(.62, kotak(W - .16, .012, DD - .16, lantai, .002, pos=(.07, 0, .07), serat=0, k=.24))
        s.tambah(.34, kotak(W, HH, .14, DINDING, .03, pos=(0, HH / 2 - .02, -DD / 2 + .07)), kotak(.14, HH, DD, DINDING, .03, pos=(-W / 2 + .07, HH / 2 - .02, 0)))
        s.tambah(.4, kotak(W - .16, .1, .022, PUTIH, .006, pos=(.07, .056, ZB + .011)), kotak(.022, .1, DD - .16, PUTIH, .006, pos=(-W / 2 + .151, .056, .07)))
    def layar(s, w, x, y, z):
        k = w / 4.66; s.tambah(.5, *pindah(monitor(), k, (x, y + 2.112 * k, z))); LAYAR.append([x, round(y + 2.112 * k, 4), round(z + .0475 * k, 4), round(4.5 * k, 4), round(H * k, 4)])
def meja(w, h, d, m, x, z, n):
    """meja depan: badan beralur, atasan batu, kaki masuk"""
    return [kotak(w - .1, .08, d - .1, TINTA, .004, pos=(x, .045, z)), kotak(w, h - .08, d, m, .02, pos=(x, .08 + (h - .08) / 2, z)), alur(w - .06, h - .12, n, .028, m, pos=(x, .08 + (h - .08) / 2, z + d / 2 - .002)),
            pelat(w + .16, d + .22, .06, .07, BATU, .014, 6, pos=(x, h + .03, z + .03), rot=(-PI / 2, 0, 0)), kotak(w + .01, .02, d + .03, KUNING, .004, pos=(x, h - .012, z))]
def gantung(x, y, z, m):
    luar = [(.27, 0), (.262, .05), (.225, .115), (.15, .165), (.06, .19), (.035, .2)]; dalam = [(.03, .185), (.055, .175), (.14, .152), (.212, .105), (.25, .046), (.262, 0)]
    return [putar(dalam + [(.266, -.004)] + luar, m, 40, pos=(x, y, z)), putar([(.036, .19), (.036, .25), (.02, .262), (0, .262)], KUNING, 20, pos=(x, y, z)), pipa([(x, y + .25, z), (x, min(y + .9, 2.95), z)], .007, TINTA, 6), putar([(0, .02), (.05, .03), (.072, .075), (.05, .12), (0, .135)], LAMPU, 18, pos=(x, y - .005, z))]
def karpet(w, d, r, m, x, z): return [pelat(w, d, .016, r, m, .006, 14, 2, pos=(x, .014, z), rot=(-PI / 2, 0, 0))]

# ---------- 1. Meja depan: spa, salon, klinik ----------
r = Ruang('depan', PAPAN)
r.tambah(.95, *meja(2.5, 1.0, .7, MUDA, .35, .3, 26)); r.layar(1.25, .3, 1.06, .3)
r.tambah(1.6, putar([(0, 0), (.13, 0), (.135, .008), (.13, .022), (0, .022)], TINTA, 32, pos=(1.28, 1.06, .42)), putar([(.118, .024), (.12, .03), (.112, .05), (.104, .075), (.08, .108), (.045, .126), (0, .131)], KUNING, 32, pos=(1.28, 1.06, .42)), putar([(.009, .128), (.009, .146), (.02, .152), (.022, .162), (.014, .172), (0, .175)], KUNING, 18, pos=(1.28, 1.06, .42)))
r.tambah(.7, putar([(0, .02), (.6, .02), (.6, 0), (0, 0)], mat('#dbe8f7', .06, .85), 56, pos=(.35, 1.98, ZB + .002), rot=(PI / 2, 0, 0)), pipa([(.35 + math.cos(a) * .615, 1.98 + math.sin(a) * .615, ZB + .025) for a in (i / 64 * 2 * PI for i in range(65))], .022, KUNING, 8))
r.tambah(1.0, *gantung(-.5, 2.12, .3, BIRUK), *gantung(1.22, 2.12, .3, BIRUK))
r.tambah(.8, *[kotak(1.0, .05, .56, OAK, .012, pos=(-1.32, .44, -1.28), serat=0)], *[kotak(.05, .42, .5, OAK, .01, pos=(-1.32 + s * .42, .21, -1.28), serat=1) for s in (-1, 1)])
def handuk(x, y, z, m): return [putar([(0, -.21), (.085, -.21), (.1, -.2), (.1, .2), (.085, .21), (0, .21)], m, 24, pos=(x, y, z), rot=(PI / 2, 0, 0)), putar([(.1015, -.03), (.1015, .03)], KUNING if m is PUTIH else PUTIH, 24, pos=(x, y, z), rot=(PI / 2, 0, 0))]
r.tambah(.9, *handuk(-1.5, .567, -1.27, PUTIH), *handuk(-1.29, .567, -1.27, MUDA), *handuk(-1.395, .74, -1.27, PUTIH))
r.tambah(.8, *pindah(tanaman(), 1.0, (1.82, .006, -1.15), .5))
r.tambah(.55, *karpet(2.9, 1.0, .5, mat('#e4ecf6', .95), .35, 1.2))

# ---------- 2. Kasir: toko dan kafe ----------
r = Ruang('kasir', PAPAN)
r.tambah(.95, *meja(2.35, 1.0, .72, BIRU, .5, .45, 24)); r.layar(1.25, .3, 1.06, .42)
rng2 = np.random.default_rng(8); warna = ['#f6f4ee', '#2f78f0', '#cfe0f6', '#12305c', '#f6f4ee', '#e8c79a']
def barang(j, x, y, z, c):
    m = mat(c, .4); lab = mat('#2f78f0' if c in ('#f6f4ee', '#e8c79a') else '#f6f4ee', .6)
    if j == 0: h = float(rng2.uniform(.27, .4)); return [kotak(.25, h, .2, m, .008, pos=(x, y + h / 2, z)), kotak(.17, h * .4, .006, lab, .001, pos=(x, y + h * .5, z + .102), seg=1)]
    if j == 1: return [putar([(0, 0), (.108, 0), (.113, .008), (.113, .272), (.108, .28), (0, .28)], m, 28, pos=(x, y, z)), putar([(.1142, .08), (.1142, .2)], lab, 28, pos=(x, y, z)), putar([(.116, .27), (.118, .275), (.118, .3), (.112, .306), (0, .306)], PERAK, 28, pos=(x, y, z))]
    if j == 2: return [putar([(0, 0), (.088, 0), (.095, .01), (.095, .24), (.082, .3), (.036, .355), (.033, .43), (0, .43)], mat(c, .14), 26, pos=(x, y, z)), putar([(.0962, .07), (.0962, .19)], lab, 26, pos=(x, y, z)), putar([(.038, .415), (.038, .465), (.03, .472), (0, .472)], KUNING, 18, pos=(x, y, z))]
    return [kotak(.3, .12, .2, m, .01, pos=(x, y + .06, z)), kotak(.27, .11, .19, mat(warna[(warna.index(c) + 1) % 6], .4), .01, pos=(x + .01, y + .176, z)), kotak(.1, .06, .006, lab, .001, pos=(x, y + .06, z + .102), seg=1)]
urut = [[1, 1, 0, 2, 2, 0, 3, 1, 1, 0], [0, 2, 2, 3, 0, 1, 1, 0, 2, 2], [3, 0, 1, 1, 0, 2, 2, 2, 0, 1]]
for i, y in enumerate((.92, 1.56, 2.2)):
    r.tambah(.75, kotak(3.9, .05, .34, OAK, .008, pos=(.1, y - .025, ZB + .17), serat=0, geser=i * .37), *[kotak(.03, .14, .22, KUNING, .004, pos=(x, y - .12, ZB + .11)) for x in (-1.5, 1.7)])
    for k, j in enumerate(urut[i]): r.tambah(.8, *barang(j, -1.62 + k * .385, y, ZB + .18, warna[(k * 2 + i * 3 + j) % 6]))
def pindai():
    b, w, h = BIRUK, PORSELEN, TINTA
    return [pelat(.72, .44, 1.2, .19, b, .05, 6, pos=(0, 1.46, .1), rot=(.12, 0, 0)), pelat(.6, .32, .03, .1, h, .01, 6, pos=(0, 1.386, .7), rot=(.12, 0, 0)), kotak(.46, .02, .012, nyala('#ff5a4f', 2), .002, pos=(0, 1.386, .72), rot=(.12, 0, 0), seg=1), pelat(.4, .46, 1.2, .16, w, .04, 6, pos=(0, .8, -.2), rot=(-PI / 2 + .24, 0, 0)), kotak(.13, .3, .12, KUNINGK, .03, pos=(0, 1.08, .1), rot=(.2, 0, 0)), putar([(0, 0), (.56, 0), (.58, .03), (.55, .1), (.34, .17), (.26, .3), (0, .3)], h, 40, pos=(0, 0, -.32))]
r.tambah(1.5, *pindah(pindai(), .27, (1.34, 1.06, .55), -.5))
def kantong(x, z, ry): return pindah([kotak(.34, .42, .2, mat('#e3c79c', .85), .008, pos=(0, .21, 0)), kotak(.16, .16, .006, BIRU, .001, pos=(0, .22, .101), seg=1), pipa(spline([(-.07, .42, 0), (-.06, .52, 0), (.06, .52, 0), (.07, .42, 0)], 12), .008, PUTIH, 6)], 1, (x, .006, z), ry)
r.tambah(.9, *kantong(-1.35, .9, .35), *kantong(-1.0, 1.15, -.15)); r.tambah(1.0, *gantung(-.4, 2.45, .55, PORSELEN), *gantung(1.35, 2.45, .55, PORSELEN))

# ---------- 3. Kantor belakang: jadwal kerja ----------
r = Ruang('kantor', PAPAN)
r.tambah(.8, pelat(2.7, 1.1, .06, .07, OAK, .014, 6, pos=(.3, .99, -.15), rot=(-PI / 2, 0, 0)), *[pipa([(.3 + x * 1.0, .97, -.15 + z * .36), (.3 + x * 1.2, .01, -.15 + z * .44)], lambda t: .036 - .012 * t, TINTA, 12) for x in (-1, 1) for z in (-1, 1)], kotak(2.1, .07, .03, OAK, .006, pos=(.3, .925, -.5), serat=0), kotak(.62, .2, .5, PUTIH, .012, pos=(1.05, .86, -.15)), kotak(.16, .016, .016, KUNING, .004, pos=(1.05, .86, .108)))
for l in r.isi[-12:][:1]:
    me = l[1].data
    for q in me.loops: co = me.vertices[q.vertex_index].co; me.uv_layers['lf'].data[q.index].uv = (co.x * .33, co.y * .66)
r.layar(1.3, .2, 1.02, -.25); r.tambah(1.5, *pindah(cangkir(), .24, (1.18, 1.02, .08), -.6))
r.tambah(1.1, *[kotak(.44, .035, .3, m, .006, pos=(-.72 + dx, 1.038 + i * .036, -.1), rot=(0, ry, 0)) for i, (m, dx, ry) in enumerate(((BIRU, 0, .1), (PUTIH, .01, -.06), (TINTA, -.01, .16)))])
r.tambah(.8, *pindah(tanaman(), 1.0, (1.82, .006, -1.15), 2.1))
r.tambah(.6, kotak(2.1, 1.16, .04, OAK, .01, pos=(.3, 2.22, ZB + .02), serat=0), kotak(2.02, 1.08, .02, mat('#fcfbf8', .3), .003, pos=(.3, 2.22, ZB + .04)))
gr = np.random.default_rng(3); wn = [mat('#2f78f0', .6), mat('#cfe0f6', .6), mat('#8fb6ee', .6), mat('#12305c', .6)]
for b in range(4):
    for k in range(7):
        if gr.random() > .16 or (b, k) == (2, 4): r.tambah(.8, kotak(.215, .165, .012, KUNINGK if (b, k) == (2, 4) else wn[int(gr.choice(4, p=[.3, .38, .22, .1]))], .002, pos=(-.52 + k * .273, 2.55 - b * .225, ZB + .056), seg=1))
def kursi():
    o = [pelat(.66, .62, .1, .13, BIRU, .035, 8, 4, pos=(0, .56, 0), rot=(-PI / 2, 0, 0)), pelat(.6, .56, .075, .14, BIRU, .03, 8, 4, pos=(0, 1.0, .33), rot=(.14, 0, 0)), tekuk([(.0, .5), (.24, .5)] + busur(.24, .62, .12, -PI / 2, .1, 6) + [(.385, .92)], .08, .022, PERAK, .005), putar([(0, .1), (.03, .1), (.03, .5), (0, .5)], PERAK, 18), putar([(0, .07), (.05, .07), (.055, .14), (.03, .16), (0, .16)], PERAK, 20)]
    for i in range(5): a = i / 5 * 2 * PI + .3; c, s = math.cos(a), math.sin(a); o += [pipa([(c * .03, .11, s * .03), (c * .33, .075, s * .33)], lambda t: .024 - .008 * t, PERAK, 8), putar([(0, -.02), (.032, -.02), (.036, 0), (.032, .02), (0, .02)], TINTA, 14, pos=(c * .33, .04, s * .33), rot=(0, 0, PI / 2))]
    return o
r.tambah(.9, *pindah(kursi(), 1.0, (-.25, .02, .85), -.45)); r.tambah(.55, *karpet(2.6, 1.5, .75, mat('#d5e3f5', .95), .1, .95)); r.tambah(1.0, *gantung(-1.35, 2.3, -.1, KUNING))

# ---------- cahaya ----------
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.86, .93, 1, 1); bg.inputs[1].default_value = .62
def arah(o, p, q): o.location = T(*p); o.rotation_euler = (T(*q) - T(*p)).to_track_quat('-Z', 'Y').to_euler()
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); S.collection.objects.link(sun); sun.data.energy = 2.1; sun.data.angle = .16; sun.data.color = (1, .93, .83); arah(sun, (5.5, 9, 8.5), (0, 0, 0))
for p, uk, e in (((-7, 6, 9), 6, 260), ((6, 3, 12), 4, 110)):
    a = bpy.data.objects.new('a', bpy.data.lights.new('a', 'AREA')); S.collection.objects.link(a); a.data.size = uk; a.data.energy = e; a.data.color = (.93, .96, 1); arah(a, p, (0, 1, 0))
S.render.engine = 'CYCLES'; S.cycles.max_bounces = 6; S.cycles.diffuse_bounces = 4; S.render.threads_mode = 'FIXED'; S.render.threads = 8; S.cycles.sample_clamp_indirect = 4; S.cycles.caustics_reflective = S.cycles.caustics_refractive = False
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'HIP'; pr.get_devices(); [setattr(d, 'use', d.type == 'HIP') for d in pr.devices]; S.cycles.device = 'GPU' if any(d.type == 'HIP' for d in pr.devices) else 'CPU'
except Exception as e: print('CPU saja', e)
S.view_settings.view_transform = 'Standard'; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.angle = math.radians(24)
def tampil(i): [x.__setattr__('hide_render', j != i) for j, q in enumerate(RUANG) for _, x in q.isi]

if A[:1] == ['lihat']:
    S.cycles.samples = 48; S.cycles.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 900, 700; S.render.film_transparent = False
    for i, q in enumerate(RUANG): tampil(i); arah(cam, (5, 6.2, 13.2), (.05, 1.15, 0)); S.render.filepath = os.path.join(OUT, f'lihat-{i}.png'); bpy.ops.render.render(write_still=True); l = LAYAR[i]; arah(cam, (l[0] + .3, l[1] + .5, l[2] + 6.6), (l[0] - .25, l[1] - .1, l[2])); S.render.filepath = os.path.join(OUT, f'dekat-{i}.png'); bpy.ops.render.render(write_still=True)
    sys.exit(0)
exec(open(os.path.join(D, 'panggang.py'), encoding='utf8').read())
