// Menulis public/icons.svg (satu <symbol> per ikon) dan public/icons-license.txt dari paket resminya.
// Menambah ikon: tambah namanya di sini, jalankan `node scripts/icons.mjs`, pakai lewat components/ui/Icon.tsx.
import { readFileSync, writeFileSync } from 'node:fs';

const LUCIDE = [
  'scan-barcode', 'calendar-days', 'id-card', 'notebook-pen', 'receipt-text', 'shopping-cart', 'key-round', 'shirt', 'banknote', 'landmark',
  'play', 'pencil-ruler', 'calendar-check', 'file-check', 'wrench', 'map-pin', 'languages', 'clock',
];
const LOGOS = ['whatsapp', 'linkedin', 'youtube', 'github'];
const FLAGS = ['us', 'id'];

const read = (path) => readFileSync(`node_modules/${path}`, 'utf8');
/** isi <svg> tanpa pembungkusnya, dirapatkan */
const inner = (svg) => svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>')).replace(/\s+/g, ' ').replace(/> </g, '><').trim();

// Titik kecil (lubang kunci) digambar sebagai isi: garis setebal ini di lingkaran sekecil itu tampak bolong.
const dot = (s) => s.replace('r=".5" fill="currentColor"', 'r="1.6" fill="currentColor" stroke="none"');

// Garis Lucide ditebalkan sedikit dan ujungnya siku, mengikuti sudut siku di DESIGN.md. Bentuknya tidak diubah.
const line = 'fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="square" stroke-linejoin="miter"';
const symbols = [
  ...LUCIDE.map((n) => `<symbol id="${n}" viewBox="0 0 24 24" ${line}>${dot(inner(read(`lucide-static/icons/${n}.svg`)))}</symbol>`),
  ...LOGOS.map((n) => `<symbol id="${n}" viewBox="0 0 16 16" fill="currentColor">${inner(read(`bootstrap-icons/icons/${n}.svg`))}</symbol>`),
  ...FLAGS.map((n) => `<symbol id="flag-${n}" viewBox="0 0 640 480">${inner(read(`flag-icons/flags/4x3/${n}.svg`))}</symbol>`),
];
writeFileSync('public/icons.svg', `<svg xmlns="http://www.w3.org/2000/svg"><!-- Lucide, Bootstrap Icons, Flag Icons: /icons-license.txt -->${symbols.join('')}</svg>\n`);
writeFileSync('public/icons-license.txt', ['lucide-static', 'bootstrap-icons', 'flag-icons'].map((p) => `${p}\n\n${read(`${p}/LICENSE`).trim()}\n`).join('\n\n'));
console.log(`${symbols.length} ikon ditulis ke public/icons.svg`);
