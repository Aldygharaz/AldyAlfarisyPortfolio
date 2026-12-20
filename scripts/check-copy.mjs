// Pemeriksa aturan teks (PLAN 2): tanpa em/en dash, tanpa frasa generik AI, tanpa proyek terlarang, tanpa harga.
// Memeriksa teks yang tampil di HTML hasil build (out/) dan sumber konten.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOTS = ['out', 'content'];
const RULES = [
  [/[—–]/, 'em/en dash'],
  [/\b(seamless(ly)?|unlock|empower|revolutioni[sz]e|game[- ]changer|leverage)\b/i, 'frasa generik AI'],
  [/not just .{1,40} but /i, '"not just X but Y"'],
  [/bukan sekadar/i, '"bukan sekadar"'],
  [/sokara forge|scriptskin|mlbb|tiktok live studio|eplus|googleai|ytplayer|emulator optimi[sz]er|optimizer emulator/i, 'proyek terlarang'],
  [/(US\$|\$\s?\d|Rp\s?\d|\bIDR\b|\/hour|per jam|per bulan|per month)/i, 'harga'],
  [/\[N\]/, 'placeholder [N]'],
];

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(html|ts|tsx|txt|xml)$/.test(f)) out.push(p);
  }
  return out;
}

const visible = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ');

let fails = 0;
for (const root of ROOTS) {
  let files;
  try { files = walk(root); } catch { continue; }
  // payload RSC (.txt) bukan teks tampil. out/prototypes berisi design prototype apa adanya, termasuk harga
  // dan kutipan contohnya (keputusan Bos, 21 Des 2026); aturan situs berlaku untuk halaman lainnya.
  if (root === 'out') files = files.filter((f) => f.endsWith('.html') && !/[\\/]prototypes[\\/]/.test(f));
  for (const f of files) {
    let text = readFileSync(f, 'utf8');
    if (f.endsWith('.html')) text = visible(text);
    else text = text.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n'); // abaikan komentar
    for (const [re, name] of RULES) {
      const m = text.match(re);
      if (m) {
        fails++;
        const i = m.index ?? 0;
        console.log(`✗ ${f}: ${name}: "...${text.slice(Math.max(0, i - 40), i + 40).replace(/\s+/g, ' ')}..."`);
      }
    }
  }
}
// Cara kerja tidak boleh menjanjikan hitungan minggu: versi pertama paling lama 3 hari (keputusan Bos, 19 Des 2026).
for (const f of ['content/en.ts', 'content/id.ts']) {
  const how = readFileSync(f, 'utf8').match(/\n  how: \{[\s\S]*?\n  \},/)?.[0] ?? '';
  if (/week|minggu/i.test(how)) {
    fails++;
    console.log(`✗ ${f}: cara kerja menyebut minggu`);
  }
}
if (fails) {
  console.log(`\n${fails} pelanggaran aturan teks.`);
  process.exit(1);
}
console.log('✓ Aturan teks lulus (dash, frasa AI, proyek terlarang, harga).');
