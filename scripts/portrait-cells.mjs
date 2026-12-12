// Ubah foto Aldy tanpa latar (PNG/WebP transparan) jadi grid 48 x 40 sel untuk hero dan About.
//   node scripts/portrait-cells.mjs <foto>           garis luar saja (placeholder siluet)
//   node scripts/portrait-cells.mjs <foto> --photo   pakai terang gelap foto juga
//   --crop=x,y,w,h   area bust dalam pecahan 0..1 (rasio hasil harus mendekati 1.6)
// Keluaran: content/portrait-cells.json. h = tinggi sel 0..9, t = terang sel 0..9, "." = di luar sosok.
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const COLS = 48, ROWS = 40, S = 5;
const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const photo = args.includes('--photo');
const crop = (args.find((a) => a.startsWith('--crop='))?.slice(7) ?? '0.185,0.09,0.722,0.30').split(',').map(Number);

const meta = await sharp(file).metadata();
const box = { left: Math.round(crop[0] * meta.width), top: Math.round(crop[1] * meta.height), width: Math.round(crop[2] * meta.width), height: Math.round(crop[3] * meta.height) };
console.log('rasio area', (box.width / box.height).toFixed(3));
const W = COLS * S, H = ROWS * S;
const px = await sharp(file).ensureAlpha().extract(box).resize(W, H, { fit: 'fill' }).raw().toBuffer();
const inside = (x, y) => x >= 0 && x < W && y >= 0 && px[(Math.min(y, H - 1) * W + x) * 4 + 3] > 127; // ke bawah, badan dianggap berlanjut

const edge = [];
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++)
    if (inside(x, y) && !(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1))) edge.push([x, y]);

const ASPECT = 4 / 3; // sel lebih lebar daripada tingginya
const h = [], t = [];
for (let r = 0; r < ROWS; r++) {
  let hr = '', tr = '';
  for (let c = 0; c < COLS; c++) {
    let n = 0, lum = 0;
    for (let y = r * S; y < r * S + S; y++)
      for (let x = c * S; x < c * S + S; x++)
        if (inside(x, y)) {
          const i = (y * W + x) * 4;
          n++;
          lum += (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
        }
    if (n < (S * S) / 2) { hr += '.'; tr += '.'; continue; }
    const cx = c * S + S / 2, cy = r * S + S / 2;
    let d = Infinity;
    for (const [ex, ey] of edge) d = Math.min(d, Math.hypot((cx - ex) * ASPECT, cy - ey));
    const depth = Math.min(1, (d / S / 9) ** 0.6);
    hr += Math.round(1 + depth * 8);
    tr += photo ? Math.round((lum / n) * 9) : Math.round(2 + depth * 7);
  }
  h.push(hr);
  t.push(tr);
}
writeFileSync('content/portrait-cells.json', JSON.stringify({ cols: COLS, rows: ROWS, h, t }, null, 1));
console.log(h.join('\n'));
