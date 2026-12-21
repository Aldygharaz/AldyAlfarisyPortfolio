// Next 16.5 static export menulis payload prefetch segmen bertingkat, misalnya
//   work/crm/__next.!KGVuKQ/work/$d$slug/__PAGE__.txt
// sedangkan router klien memintanya dalam bentuk datar:
//   work/crm/__next.!KGVuKQ.work.$d$slug.__PAGE__.txt
// Skrip ini membuat salinan datarnya. Tanpa ini, setiap prefetch Link berakhir 404.
import { copyFileSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

let n = 0;

function flatten(base, dir, parts) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) flatten(base, p, [...parts, f]);
    else if (f.endsWith('.txt')) {
      copyFileSync(p, join(base, [...parts, f].join('.')));
      n++;
    }
  }
}

function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (!statSync(p).isDirectory()) continue;
    if (f.startsWith('__next.')) flatten(dir, p, [f]);
    else walk(p);
  }
}

walk('out');
console.log(`postbuild: ${n} payload prefetch disalin ke nama datar`);

// Root layout hanya satu dan berbahasa Inggris, jadi halaman Indonesia diberi <html lang="id"> di sini.
const idPages = ['out/id.html', ...readdirSync('out/id', { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => join('out/id', f))];
for (const p of idPages) {
  const html = readFileSync(p, 'utf8');
  const fixed = html.replace('<html lang="en"', '<html lang="id"');
  if (fixed === html) throw new Error(`postbuild: <html lang="en"> tidak ditemukan di ${p}`);
  writeFileSync(p, fixed);
}
console.log(`postbuild: ${idPages.length} halaman diberi lang="id"`);
