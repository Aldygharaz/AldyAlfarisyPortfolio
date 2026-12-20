// Tiga tangkapan layar demo utama berjajar dalam satu gambar, untuk tekstur folder di hero 3D.
//   node scripts/folder-demos.mjs   (jalankan lagi setelah poster demo berubah)
// Keluaran: public/story/folder-demos.webp. Urutan mengikuti SCREENS di components/story/folder.ts.
import sharp from 'sharp';

const SLUGS = ['sanctuary', 'hrms', 'pos-evo'];
// rasio sama dengan satu tangkapan layar di folder: 11 sel x 4/3 lebar, 13 sel tinggi
const W = 440, H = 360;
const tiles = await Promise.all(SLUGS.map((s) => sharp(`public/demos/${s}/poster.webp`).resize(W, H, { fit: 'cover', position: 'top' }).toBuffer()));
const info = await sharp({ create: { width: W * SLUGS.length, height: H, channels: 3, background: '#ffffff' } })
  .composite(tiles.map((input, i) => ({ input, left: i * W, top: 0 })))
  .webp({ quality: 74, effort: 6 })
  .toFile('public/story/folder-demos.webp');
console.log('public/story/folder-demos.webp', `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
