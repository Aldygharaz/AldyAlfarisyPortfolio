"""Cerita POS: internet mati, kasir tetap jualan (dimainkan pos-scene.ts). Ruangan kasir yang diam, dan benda yang bergerak satu per satu.
sh jalan.sh internet.py lihat            : foto cepat dua keadaan
sh jalan.sh internet.py [ukuran] [sampel]: panggang dan ekspor ke out/internet*"""
import os, sys
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'toko.py'); s_ = open(__file__, encoding='utf8').read().split("if A[:1] == ['lihat']")[0]
# meja sedikit lebih panjang supaya printer dan barang muat
for a_, b_ in (("meja(2.35, 1.0, .72, BIRU, .5, .45, 24)", "meja(3.0, 1.0, .72, BIRU, .4, .45, 30)"), ("(1.34, 1.06, .55), -.5)", "(1.08, 1.06, .62), -.5)")): assert a_ in s_; s_ = s_.replace(a_, b_)
exec(s_)
[bpy.data.objects.remove(x) for i in (0, 2) for _, x in RUANG[i].isi]; ISI = RUANG[1].isi; LAYAR = LAYAR[1:2]; RUANG = []
class Bagian:
    def __init__(s, nama, o, padat=1.2, dengan=()): s.nama, s.isi, s.dengan = nama, [(p, x) for p, x in o] if o and isinstance(o[0], tuple) else [(padat, x) for x in o], dengan; RUANG.append(s)
KERTAS, TULIS = mat('#fdfcf8', .8), mat('#33415c', .8); Y = 1.062
PX, PZ = -.76, .5  # printer struk
printer = [pelat(.42, .4, .2, .05, PORSELEN, .025, 6, pos=(PX, Y + .1, PZ), rot=(-PI / 2, 0, 0)), pelat(.36, .2, .03, .03, TINTA, .008, 6, pos=(PX, Y + .205, PZ - .02), rot=(-PI / 2, 0, 0)), kotak(.05, .014, .012, nyala('#5b9bff', 2), .003, pos=(PX + .13, Y + .12, PZ + .2), seg=1)]
Bagian('ruang', ISI + [(1.4, x) for x in printer])
rng2 = np.random.default_rng(5)
for i, (j, x, z, c) in enumerate(((1, 1.42, .62, '#2f78f0'), (2, 1.66, .5, '#f6f4ee'), (0, 1.68, .78, '#e8c79a'))): Bagian(f'barang{i + 1}', pindah(barang(j, 0, 0, 0, c), .92, (x, Y, z), -.2 + i * .25))
def struk(w, h, n, tebal=.008):
    o = [kotak(w, h, tebal, KERTAS, .001, pos=(0, h / 2, 0), seg=1)]; q = np.random.default_rng(2); s = h / (n + 2)
    for i in range(n):
        y = h - s * (i + 1.4); a = float(q.uniform(.3, .5)) * w; akhir = i == n - 1
        o += [kotak(w * .8, s * .55, .003, BIRU, 0, pos=(0, y, tebal / 2 + .001), seg=1)] if akhir else [kotak(a, s * .3, .003, TULIS, 0, pos=(-w * .4 + a / 2, y, tebal / 2 + .001), seg=1), kotak(w * .17, s * .3, .003, TULIS, 0, pos=(w * .315, y, tebal / 2 + .001), seg=1)]
    return o
Bagian('struk', pindah(struk(.3, .86, 9), 1, (PX, Y + .19, PZ - .02)), 1.6)
def lembar_uang(x, z, ry, y): return pindah([kotak(.42, .008, .2, mat('#8fb6ee', .7), .001, pos=(0, .004, 0), seg=1), kotak(.36, .002, .14, mat('#dbe8f7', .7), 0, pos=(0, .009, 0), seg=1), putar([(0, 0), (.045, 0), (.045, .002), (0, .002)], BIRU, 24, pos=(0, .01, 0))], 1, (x, y, z), ry)
uang = lembar_uang(.02, .86, .18, Y) + lembar_uang(.1, .84, -.1, Y + .012) + [putar([(0, 0), (.055, 0), (.058, .004), (.058, .014), (.055, .018), (0, .018)], KUNING, 28, pos=(x, y, z)) for x, y, z in ((.44, Y, .86), (.445, Y + .018, .862), (.44, Y + .036, .858), (.58, Y, .84))]
Bagian('uang', uang, 1.5)
def tanda(m):
    o = [putar([(math.sin(a) * .1, -math.cos(a) * .1) for a in np.linspace(0, PI, 14)], m, 28, pos=(0, .1, 0))]
    for r in (.3, .53, .76): o.append(pipa([(math.cos(a) * r, .1 + math.sin(a) * r, 0) for a in np.linspace(PI * .25, PI * .75, 22)], .062, m, 12)); o += [putar([(math.sin(a) * .062, -math.cos(a) * .062) for a in np.linspace(0, PI, 8)], m, 14, pos=(math.cos(q) * r, .1 + math.sin(q) * r, 0)) for q in (PI * .25, PI * .75)]
    return o
WX, WY = -1.35, 3.12
Bagian('internet', pindah(tanda(BIRUK), 1.12, (WX, WY, -1.6)), 1.0); Bagian('silang', [pelat(1.36, .15, .1, .07, KUNINGK, .03, 6, pos=(WX, WY + .5, -1.42), rot=(0, 0, -PI / 4))], 1.0)
SX, SY, SZ, SW, SH, B = .72, 3.86, -1.72, 2.7, 1.5, 6  # sheet pemilik, berdiri di atas dinding
kolom = [-.5 + .1, -.18, .12, .36]; kx = lambda k: SX + (-.5 + (k + .5) / 4) * (SW - .12); by = lambda b: SY + SH / 2 - .06 - (b + .5) * (SH - .12) / B; cw, ch = (SW - .12) / 4 - .035, (SH - .12) / B - .035
papan = [pelat(SW, SH, .09, .05, PUTIH, .02, 6, pos=(SX, SY, SZ))] + [kotak(cw, ch, .014, BIRU if b == 0 else mat('#e6effb', .7), .002, pos=(kx(k), by(b), SZ + .05), seg=1) for b in range(B) for k in range(4)]
papan += [kotak(cw * w, ch * .26, .006, PUTIH if b == 0 else mat('#6d7f9e', .8), 0, pos=(kx(k) - cw * (.42 - w / 2), by(b), SZ + .06), seg=1) for b in range(3) for k, w in enumerate((.6, .45, .7, .5))] + [kotak(.08, .26, .08, PUTIH, .01, pos=(SX + x, 3.02, SZ), seg=1) for x in (-.9, .9)]
Bagian('papan', papan, .8)
for i in range(3): Bagian(f'baris{i + 1}', [kotak(cw, ch, .02, KUNINGK, .002, pos=(kx(k), by(3 + i), SZ + .056), seg=1) for k in range(4)] + [kotak(cw * w, ch * .26, .006, TINTA, 0, pos=(kx(k) - cw * (.42 - w / 2), by(3 + i), SZ + .069), seg=1) for k, w in enumerate((.6, .45, .7, .5))], .9, ('papan',))
Bagian('nota', pindah(struk(.26, .36, 4), 1, (0, -.18, 0)), 1.6)
[x.__setattr__('location', x.location + T(0, 3.6, 1.2)) for _, x in RUANG[-1].isi]  # dipanggang di udara bebas; pos-scene.ts yang menaruhnya
for q in RUANG: q.turun = 2 if q.nama in ('internet', 'silang', 'papan', 'baris1', 'baris2', 'baris3') else 0  # formatnya hanya muat 4 m; pos-scene.ts menaikkannya lagi (HIGH)
if A[:1] == ['lihat']:
    S.cycles.samples = 48; S.cycles.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 760, 760; arah(cam, (6.4, 6, 13.5), (0, 2.1, 0))
    for n, sembunyi in enumerate((('silang', 'papan', 'baris1', 'baris2', 'baris3', 'nota', 'struk', 'uang'), ('barang1',))): [x.__setattr__('hide_render', q.nama in sembunyi) for q in RUANG for _, x in q.isi]; S.render.filepath = os.path.join(OUT, f'internet-{n}.png'); bpy.ops.render.render(write_still=True)
    sys.exit(0)
def SIAP(i, O, SISA):
    for j, r in enumerate(RUANG): [x.__setattr__('hide_render', not (j == i or r.nama in RUANG[i].dengan or (r.nama == 'ruang' and RUANG[i].nama not in ('internet', 'silang', 'nota')))) for x in [O[j]] + SISA[j]]
NAMA = 'internet'; MATA = [T(x, y, z) for x in (3, 7, 11) for y in (3, 6, 9) for z in (18,)]
exec(open(os.path.join(D, 'panggang.py'), encoding='utf8').read())
