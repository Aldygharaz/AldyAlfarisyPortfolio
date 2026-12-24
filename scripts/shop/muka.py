"""Kulit toko: dinding depan, sisi kanan, dan atap yang menutup ruangan kasir di hero lalu membuka (engselnya di shop-scene.ts).
sh jalan.sh muka.py lihat            : foto cepat, tertutup dan setengah terbuka
sh jalan.sh muka.py [ukuran] [sampel]: panggang dan ekspor ke out/muka*"""
import os, sys
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'toko.py'); exec(open(__file__, encoding='utf8').read().split("if A[:1] == ['lihat']")[0])
KASIR = [x for _, x in RUANG[1].isi]; [bpy.data.objects.remove(x) for i in (0, 2) for _, x in RUANG[i].isi]; RUANG, LAYAR = [], []
class Potong:
    def __init__(s, nama): s.nama, s.isi = nama, []; RUANG.append(s)
    def tambah(s, padat, *o): s.isi += [(padat, x) for x in o]
X0, X1, Y0, Y1, ZF, TB = -2.3, 2.45, -.2, 2.965, 1.925, .14  # berdiri di depan alas dan dinding kiri, tidak menembusnya
blok = lambda x0, x1, y0, y1, t=TB, m=DINDING, z=ZF, b=0: kotak(x1 - x0, y1 - y0, t, m, b, pos=((x0 + x1) / 2, (y0 + y1) / 2, z))
def huruf(t, w, m, pos, tebal=.035):
    c = bpy.data.curves.new('h', 'FONT'); c.body = t; c.size = 1; c.resolution_u = 4; c.align_x = c.align_y = 'CENTER'; c.font = bpy.data.fonts.load(os.path.join(OUT, 'merek.ttf')); o = bpy.data.objects.new('h', c); S.collection.objects.link(o); bpy.context.view_layer.update(); c.extrude = tebal / 2 / (w / o.dimensions.x); bpy.context.view_layer.update(); k = w / o.dimensions.x
    d = bpy.data.objects.new('h2', bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))); bpy.data.objects.remove(o); S.collection.objects.link(d); d.data.materials.clear(); d.data.materials.append(m); d.data.uv_layers.new(name='lf')
    d.data.transform(Matrix.Translation(T(*pos)) @ Matrix.Rotation(PI / 2, 4, 'X') @ Matrix.Scale(k, 4)); return d

# ---------- dinding depan: jendela besar, pintu, tenda, papan nama ----------
r = Potong('depan'); J, P = (-1.95, .5), (.86, 1.9)
r.tambah(1, blok(X0, J[0], Y0, Y1), blok(J[0], J[1], Y0, .72), blok(J[1], P[0], Y0, Y1), blok(J[0], J[1], 2.1, Y1), blok(P[0], P[1], 2.2, Y1), blok(P[0], P[1], Y0, -.02), blok(P[1], X1, Y0, Y1))
r.tambah(.8, blok(J[0] - .03, J[1] + .03, .68, .73, .24, KUNING, b=.006), blok(J[0], J[1], 2.07, 2.1, .18, KUNING, b=.006), blok(J[0], J[0] + .035, .73, 2.07, .18, KUNING, b=.006), blok(J[1] - .035, J[1], .73, 2.07, .18, KUNING, b=.006), blok(-.742, -.708, .73, 2.07, .1, KUNING))
r.tambah(.8, blok(P[0], P[0] + .11, -.02, 2.2, .1, BIRU, b=.008), blok(P[1] - .11, P[1], -.02, 2.2, .1, BIRU, b=.008), blok(P[0] + .11, P[1] - .11, -.02, .5, .1, BIRU, b=.008), blok(P[0] + .11, P[1] - .11, 2.08, 2.2, .1, BIRU, b=.008), blok(P[0] + .2, P[1] - .2, .1, .38, .13, BIRU), kotak(.035, .62, .05, KUNING, .012, pos=(P[0] + .19, 1.12, ZF + .09)))
r.tambah(.7, blok(P[0] - .06, P[1] + .06, -.2, -.1, .42, PUTIH, ZF + .2))
n = 19; b = (X1 - X0 + .1) / n; TX = X0 - .05 + b / 2
for i in range(n): m = BIRU if i % 2 else PUTIH; r.tambah(.75, kotak(b, .03, .82, m, .006, pos=(TX + i * b, 2.28, ZF + .44), rot=(.42, 0, 0), seg=1), kotak(b, .15, .026, m, .006, pos=(TX + i * b, 2.055, ZF + .815), seg=1))
r.tambah(1.4, huruf('LVL1000AI', 1.75, TINTA, ((X0 + X1) / 2, 2.71, ZF + TB / 2 + .016)))
# ---------- sisi kanan dan atap ----------
r = Potong('kanan'); r.tambah(.6, kotak(TB, Y1 - Y0, 3.7, DINDING, .01, pos=(2.375, (Y0 + Y1) / 2, 0)))
r = Potong('atap'); r.tambah(.55, kotak(X1 - X0 + .24, .13, 4.2, PUTIH, .03, pos=((X0 + X1) / 2, 3.065, .1)), kotak(X1 - X0 + .27, .028, 4.23, KUNING, .006, pos=((X0 + X1) / 2, 3.0, .1), seg=1), kotak(X1 - X0 + .2, .016, 4.16, DINDING, 0, pos=((X0 + X1) / 2, 2.98, .1)))
# sisi dalam ikut terlihat saat membuka, jadi diterangi dari belakang, kiri, dan bawah (sisi luar membelakangi cahaya ini)
for p, uk, e in (((-1, 1.5, -8), 5, 620), ((-8, 1.5, 0), 5, 620), ((0, -7, 0), 5, 560)):
    a = bpy.data.objects.new('d', bpy.data.lights.new('d', 'AREA')); S.collection.objects.link(a); a.data.size = uk; a.data.energy = e; a.data.color = (1, .95, .88); arah(a, p, (0, 1.4, 0))

if A[:1] == ['lihat']:
    S.cycles.samples = 64; S.cycles.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 900, 720; arah(cam, (6.6, 5.2, 14), (0, 1.3, 0))
    S.render.filepath = os.path.join(OUT, 'muka-0.png'); bpy.ops.render.render(write_still=True)
    for q, p, s, a in zip(RUANG, ((X0, 0, 1.85), (2.3, 0, -1.85), (0, 3, -1.95)), 'ZZX', (-70, 60, -75)):
        R = Matrix.Translation(T(*p)) @ Matrix.Rotation(math.radians(a), 4, s) @ Matrix.Translation(-T(*p))
        for _, x in q.isi: x.matrix_world = R @ x.matrix_world
    S.render.filepath = os.path.join(OUT, 'muka-1.png'); bpy.ops.render.render(write_still=True); sys.exit(0)
[bpy.data.objects.remove(x) for x in KASIR]
NAMA, UTUH = 'muka', True
exec(open(os.path.join(D, 'panggang.py'), encoding='utf8').read())
