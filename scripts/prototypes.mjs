// Menyalin 7 design prototype dari folder DesignFigcraft ke public/prototypes/<slug>/.
// File asli tidak disentuh. Tiap salinan mendapat bilah "Design prototype" di atasnya.
// Pakai: node scripts/prototypes.mjs [folder DesignFigcraft]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const SRC = process.argv[2] ?? process.env.PROTO_SRC ?? 'C:/Users/RDZ/Documents/DesignFigcraft';
const LIST = {
  tabwell: '02-tabwell',
  tillkeep: '01-tillkeep',
  chatcart: '06-chatcart',
  roomkeep: '09-roomkeep',
  doneyet: '10-doneyet',
  paytally: '04-paytally',
  fundable: '05-fundable',
};

// Bilah ikut mengalir dengan halaman. Navigasi tetap milik prototype digeser turun selama bilah masih terlihat.
const BAR = `<div id="lvl-proto" lang="en"><span>Design prototype by Aldy Alfarisy. Not a working app.</span><a href="/#work">Back to portfolio</a></div>
<style>#lvl-proto{position:relative;z-index:2147483000;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.25rem 1rem;min-height:44px;padding:.35rem 1rem;background:#0d1b33;color:#fff;font:500 14px/1.3 system-ui,sans-serif}#lvl-proto a{display:inline-flex;align-items:center;min-height:44px;color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:3px}#lvl-proto a:focus-visible{outline:2px solid #fff;outline-offset:2px}</style>
<script>(()=>{const b=document.getElementById('lvl-proto');if(/^\\/id(\\/|$)/.test(new URL(document.referrer||location.href).pathname))b.querySelector('a').href='/id#work';let f=[];const find=()=>{f=[...document.body.querySelectorAll('*')].filter(e=>e!==b&&!b.contains(e)&&getComputedStyle(e).position==='fixed'&&parseFloat(getComputedStyle(e).top)===0&&e.getBoundingClientRect().height<200)};const move=()=>{const h=Math.max(0,b.offsetHeight-scrollY);for(const e of f)e.style.top=h+'px'};addEventListener('load',()=>{find();move()});addEventListener('scroll',move,{passive:true});addEventListener('resize',move)})();</script>`;

for (const [slug, dir] of Object.entries(LIST)) {
  const out = join('public/prototypes', slug);
  mkdirSync(out, { recursive: true });
  const html = readFileSync(join(SRC, 'designs', dir, 'index.html'), 'utf8');
  const body = html.match(/<body[^>]*>/i);
  if (!body) throw new Error(`${dir}: tidak ada <body>`);
  // Aset bersama (grain.svg) ditanam langsung, karena folder _shared tidak ikut disalin
  const own = html.replace(/\.\.\/\.\.\/_shared\/([\w.-]+\.svg)/g, (_, f) => `data:image/svg+xml;base64,${readFileSync(join(SRC, '_shared', f)).toString('base64')}`);
  writeFileSync(join(out, 'index.html'), own.replace(body[0], `${body[0]}\n${BAR}`));
  const jpg = join(SRC, 'gallery', `${dir}.jpg`);
  await sharp(jpg).resize(960).webp({ quality: 74 }).toFile(join(out, 'poster.webp'));
  await sharp(jpg).resize(480).webp({ quality: 72 }).toFile(join(out, 'poster-480.webp'));
  console.log(`✓ ${slug}`);
}
