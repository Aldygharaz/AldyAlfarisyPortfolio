# python scripts/shop/pack.py: hasil panggang (scripts/shop/out) menjadi berkas kecil di public/shop
import gzip, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); O = D + '/out/'; T = D + '/../../public/shop/'; os.makedirs(T, exist_ok=True)
s = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, 1e-6, None) ** (1 / 2.4) - .055)
# daerah kosong diisi warna terdekat: berkasnya lebih kecil dan tepinya tidak menghitam saat dikecilkan
def isikan(c, m):
    if len(m) == 1: return c
    w = m[..., None].astype(np.float32); h = len(m) // 2; f = lambda a: a.reshape(h, 2, h, 2, -1).sum((1, 3)); s2 = f(w); k = isikan(f(c * w) / np.maximum(s2, 1), s2[..., 0] > 0)
    return np.where(m[..., None], c, k.repeat(2, 0).repeat(2, 1))
def kemas(dari, ke, mutu, lebar=2048):
    x = np.load(O + dari + '.npy').astype(np.float32); isi = np.load(O + dari + '-isi.npy'); print(ke, 'terang p50, p95, p99', np.percentile(x[isi].max(1), [50, 95, 99]).round(2))
    x = np.where(x > .8, .8 + .2 * np.tanh((x - .8) / .2 * .8), x)  # cahaya terkuat dilembutkan, bukan terpotong
    im = Image.fromarray((np.clip(s(isikan(x, isi)), 0, 1) * 255 + .5).astype('u1'))
    im = im.resize((lebar,) * 2, Image.LANCZOS); im.save(T + ke + '.webp', quality=mutu, method=6); im.resize((lebar // 2,) * 2, Image.LANCZOS).save(T + ke + '-m.webp', quality=min(mutu + 4, 78), method=6)
    open(T + ke + '.bin', 'wb').write(gzip.compress(open(O + dari + '.bin', 'rb').read(), 9, mtime=0))
kemas('internet', 'pos', 72, 1536); kemas('toko', 'rooms', int(sys.argv[1]) if len(sys.argv) > 1 else 78); kemas('kerja', 'work', 72, 1536); kemas('muka', 'front', 72, 1536)  # hampir semuanya bidang polos, dan papan namanya bentuk, bukan gambar
a = np.load(O + 'alas.npy').mean(2); a = a / np.median(np.concatenate([a[:6].ravel(), a[-6:].ravel(), a[:, :6].ravel(), a[:, -6:].ravel()])); y, z = np.mgrid[-1:1:256j, -1:1:256j]; k = np.clip((1 - np.maximum(abs(y), abs(z))) / .22, 0, 1); k = k * k * (3 - 2 * k); a = 1 - (1 - np.clip(a, 0, 1)) * k * .8
Image.fromarray((s(a) * 255 + .5).astype('u1')).save(T + 'ground.webp', quality=70, method=6)
print({f: round(os.path.getsize(T + f) / 1024) for f in sorted(os.listdir(T))}, 'KB')
