// Foto Aldy berlatar green screen jadi gambar untuk situs.
//   node scripts/photo.mjs [photo/foto_formal_4x5.jpg]
// Keluaran: public/photo/aldy-{800,520}.webp (tanpa latar, untuk hero yang sudah biru)
//           public/photo/aldy-face.webp (wajah, berlatar biru, untuk About)
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const file = process.argv[2] ?? 'photo/foto_formal_4x5.jpg';
const BLUE = [0x11, 0x41, 0xe4];
const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const out = Buffer.alloc(W * H * 4);

// Seberapa hijau satu piksel dibanding merah dan birunya. Latar sekitar 75 sampai 100, kulit dan jas di bawah 10.
const LO = 18, HI = 46;
for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const k = g - Math.max(r, b);
  const a = k <= LO ? 1 : k >= HI ? 0 : 1 - (k - LO) / (HI - LO);
  // sisa hijau di tepi rambut dan kacamata dinetralkan
  out[j] = r;
  out[j + 1] = Math.min(g, Math.max(r, b) + 4);
  out[j + 2] = b;
  out[j + 3] = Math.round(a * 255);
}

// Bintik latar yang lolos (misalnya di sela jari) dibuang: alfa dihaluskan sedikit, lalu dipertegas lagi.
const alpha = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).extractChannel(3).blur(0.8).raw().toBuffer();
for (let p = 0; p < W * H; p++) {
  const a = alpha[p] / 255;
  out[p * 4 + 3] = Math.round(Math.min(1, Math.max(0, (a - 0.15) / 0.7)) * 255);
}

mkdirSync('public/photo', { recursive: true });
const cut = () => sharp(out, { raw: { width: W, height: H, channels: 4 } });
// latar di atas rambut tidak perlu ikut
const TOP = Math.round(H * 0.15);
const body = { left: 0, top: TOP, width: W, height: H - TOP };
for (const w of [800, 520]) {
  const buf = await sharp(await cut().png().toBuffer()).extract(body).png().toBuffer();
  await sharp(buf).resize({ width: w }).webp({ quality: 80, alphaQuality: 90, effort: 6 }).toFile(`public/photo/aldy-${w}.webp`);
}

// About: kepala dan bahu, persegi, di atas biru merek
const face = { left: Math.round(W * 0.24), top: Math.round(H * 0.12), width: Math.round(W * 0.64), height: Math.round(W * 0.64) };
const head = await sharp(await cut().png().toBuffer()).extract(face).png().toBuffer();
// sharp mengubah ukuran sebelum menempel, jadi tempel dulu lalu kecilkan
const flat = await sharp({ create: { width: face.width, height: face.height, channels: 3, background: { r: BLUE[0], g: BLUE[1], b: BLUE[2] } } })
  .composite([{ input: head }])
  .png()
  .toBuffer();
await sharp(flat)
  .resize(720)
  .webp({ quality: 80, effort: 6 })
  .toFile('public/photo/aldy-face.webp');

const m = await sharp('public/photo/aldy-800.webp').metadata();
console.log('hero', m.width, 'x', m.height, '· face 720 x 720');
