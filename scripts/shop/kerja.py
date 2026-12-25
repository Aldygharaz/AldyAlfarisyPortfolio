"""How I work: satu ruangan yang dibangun dalam empat langkah (dimainkan how-scene.ts).
sh jalan.sh kerja.py lihat            : foto cepat empat langkahnya
sh jalan.sh kerja.py [ukuran] [sampel]: panggang dan ekspor ke out/kerja*"""
import os, sys
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'toko.py'); exec(open(__file__, encoding='utf8').read().split("if A[:1] == ['lihat']")[0])
ISI = [x for _, x in RUANG[0].isi]; [bpy.data.objects.remove(x) for i in (1, 2) for _, x in RUANG[i].isi]; LAYAR = LAYAR[:1]; RUANG = []
mon = monitor(); nm = len(mon); [bpy.data.objects.remove(x) for x in mon]
def ambil(n): a = ISI[:n]; del ISI[:n]; return a
def salin(o): r = [x.copy() for x in o]; [(setattr(x, 'data', x.data.copy()), S.collection.objects.link(x)) for x in r]; return r
alas, din = ambil(2), ambil(4); meja_, layar_, bel_, cermin_, lampu_, rak_, pot_, karpet_ = ambil(5), ambil(nm), ambil(3), ambil(2), ambil(8), ambil(9), ISI[:-1], ISI[-1:]
class Bagian:
    def __init__(s, nama, suasana, padat, o, utuh=False): s.nama, s.suasana, s.isi, s.utuh = nama, suasana, [(padat, x) for x in o], utuh; RUANG.append(s)
belakang, kiri = [din[0], din[2]] + cermin_, [din[1], din[3]]
KERTAS, GARIS, TULIS = mat('#fbfaf6', .8), mat('#ffffff', .8), mat('#9db8de', .8)
def bangku(x, z, m): return [putar([(0, .42), (.25, .42), (.27, .45), (.25, .5), (0, .51)], m, 36, pos=(x, 0, z))] + [pipa([(x + math.cos(a) * .16, .43, z + math.sin(a) * .16), (x + math.cos(a) * .23, .01, z + math.sin(a) * .23)], .018, OAK, 8) for a in (.5, 2.07, 3.64, 5.21)]
rapat = [putar([(0, 0), (.3, 0), (.3, .02), (.04, .04), (.035, .7), (0, .7)], TINTA, 36, pos=(.1, .01, .1)), putar([(0, 0), (.62, 0), (.63, .015), (.62, .04), (0, .04)], OAK, 64, pos=(.1, .7, .1))]
lembar = [kotak(.42, .006, .56, KERTAS, .001, pos=(0, .003, 0), seg=1)] + [kotak(.052, .002, .04, KUNINGK if (i, k) in ((2, 5), (4, 2)) else TULIS, 0, pos=(-.145 + i * .0725, .007, -.21 + k * .06), seg=1) for i in range(5) for k in range(8)]  # selembar sheet, dua sel ditandai
rapat += pindah(lembar, 1, (.13, .741, .12), .25) + pindah(cangkir(), .24, (-.28, .742, .25), .4) + pindah(cangkir(), .24, (.46, .742, -.15), 2.4)
biru = [kotak(W - .16, .02, DD - .16, mat('#1f5fd0', .7), .002, pos=(.07, .008, .07))]
G = lambda x0, z0, x1, z1, t=.03: kotak(abs(x1 - x0) + t, .006, abs(z1 - z0) + t, GARIS, 0, pos=((x0 + x1) / 2 + .07, .021, (z0 + z1) / 2 + .07), seg=1); K = lambda a, b, c, e, t=.03: [G(a, b, c, b, t), G(c, b, c, e, t), G(a, e, c, e, t), G(a, b, a, e, t)]
# denahnya sama dengan letak perabot di langkah berikutnya
biru += K(-2.02, -1.58, 2.02, 1.58, .06) + K(-.97, -.12, 1.53, .58) + K(-.38, -.02, .84, .2, .02) + K(-1.89, -1.63, -.89, -1.07) + [pipa([(1.82 + math.cos(a) * .36, .024, -1.15 + math.sin(a) * .36) for a in (i / 48 * 2 * PI for i in range(49))], .014, GARIS, 6)] + [pipa([(.35 + s, .024, 1.2) for s in (-1.4, 1.4)], .008, GARIS, 6)] + [G(-1.05 + i * .28 - .07, 1.1 - .07, -1.05 + i * .28 - .07, 1.3 - .07 + (.06 if i % 5 == 0 else 0), .014) for i in range(11)]
pensil = [putar([(0, 0), (.012, .02), (.045, .13), (.045, 1.15), (0, 1.15)], KUNINGK, 6, sudut=20, pos=(1.2, .07, 1.05), rot=(0, .5, PI / 2 - .02)), putar([(0, 1.15), (.046, 1.15), (.046, 1.24), (0, 1.25)], PUTIH, 16, pos=(1.2, .07, 1.05), rot=(0, .5, PI / 2 - .02))]
kunci = pindah([pipa([(math.cos(a) * .17, 0, math.sin(a) * .17) for a in (i / 40 * 2 * PI for i in range(41))], .042, KUNING, 12), kotak(.62, .07, .08, KUNING, .02, pos=(.5, 0, 0)), kotak(.07, .07, .2, KUNING, .015, pos=(.74, 0, .1)), kotak(.07, .07, .15, KUNING, .015, pos=(.6, 0, .08))], 1.35, (-.1, .08, 1.22), .35)
Bagian('lantai1', 'rapat', .5, salin(alas)); Bagian('lantai3', 'siang', .5, salin(alas)); Bagian('lantai4', 'malam', .5, salin(alas) + salin(karpet_))
Bagian('belakang3', 'siang', .42, salin(belakang), True); Bagian('belakang4', 'malam', .42, belakang, True); Bagian('kiri3', 'siang', .34, salin(kiri), True); Bagian('kiri4', 'malam', .34, kiri, True); [bpy.data.objects.remove(x) for x in alas]
Bagian('denah', 'denah', .55, biru); Bagian('pensil', 'denah', .7, pensil); Bagian('rapat', 'rapat', .9, rapat); Bagian('bangku1', 'rapat', .8, bangku(-.95, .35, BIRU)); Bagian('bangku2', 'rapat', .8, bangku(1.1, .3, PUTIH))
Bagian('meja', 'siang', .85, meja_); Bagian('layar', 'siang', .5, layar_); Bagian('bel', 'siang', 1.2, bel_); Bagian('lampu', 'siang', .9, lampu_); Bagian('rak', 'siang', .7, rak_); Bagian('pot', 'siang', .7, pot_); Bagian('karpet', 'siang', .4, karpet_); Bagian('kunci', 'malam', 1.1, kunci, True)
TETAP = ['meja', 'layar', 'bel', 'lampu', 'rak', 'pot']
ADEGAN = dict(rapat=['lantai1', 'rapat', 'bangku1', 'bangku2'], denah=['lantai1', 'denah', 'pensil'], siang=['lantai3', 'belakang3', 'kiri3', *TETAP], malam=['lantai4', 'belakang4', 'kiri4', 'kunci', *TETAP])
TITIK = []
for x in (-.5, 1.22):
    q = bpy.data.objects.new('t', bpy.data.lights.new('t', 'POINT')); S.collection.objects.link(q); q.location = T(x, 2.0, .3); q.data.shadow_soft_size = .16; q.data.color = (1, .78, .46); TITIK.append(q)
def suasana(s):
    m = s == 'malam'; sun.data.energy = .75 if m else 2.1; bg.inputs[1].default_value = .5 if m else .62; LAMPU.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 9 if m else 5
    for q in TITIK: q.data.energy = 48 if m else 0

if A[:1] == ['lihat']:
    S.cycles.samples = 48; S.cycles.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 760, 640; arah(cam, (6.4, 5.2, 13.5), (0, 1.25, 0))
    for n, (s, ada) in enumerate(ADEGAN.items()):
        suasana(s); [x.__setattr__('hide_render', q.nama not in ada + (['karpet'] if s == 'siang' else [])) for q in RUANG for _, x in q.isi]; S.render.filepath = os.path.join(OUT, f'kerja-{n}.png'); bpy.ops.render.render(write_still=True)
    sys.exit(0)
def SIAP(i, O, SISA):
    q = RUANG[i]; ada = ADEGAN[q.suasana] + ([q.nama] if q.nama == 'karpet' else []); suasana(q.suasana)
    for j, r in enumerate(RUANG): [x.__setattr__('hide_render', r.nama not in ada) for x in [O[j]] + SISA[j]]
NAMA = 'kerja'; MATA = [T(x, y, z) for x in (3, 7, 11) for y in (3, 6, 9) for z in (18,)]
exec(open(os.path.join(D, 'panggang.py'), encoding='utf8').read())
