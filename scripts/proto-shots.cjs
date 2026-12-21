// Memotret 7 design prototype (desktop dan HP) dari public/prototypes, untuk dinding hasil dan galeri di beranda.
//   node scripts/proto-shots.cjs [slug]   (jalankan setelah scripts/prototypes.mjs)
// Keluaran: public/prototypes/<slug>/poster.webp, poster-480.webp, phone.webp, dan public/demos/<slug>/poster-480.webp.
require('./low-priority.cjs');
const http = require('http');
const { readdirSync, statSync } = require('fs');
const handler = require('serve-handler');
const sharp = require('sharp');
const { chromium } = require('playwright');

// Momen yang paling menjelaskan tiap desain, dalam tinggi layar dari atas
const MOMENT = { tabwell: 2, chatcart: 1, roomkeep: 2.6, paytally: 2, fundable: 3.2 };

const only = process.argv[2];
const dirs = (d) => readdirSync(d).filter((s) => statSync(`${d}/${s}`).isDirectory() && (!only || s === only));

(async () => {
  const srv = http.createServer((q, r) => handler(q, r, { public: 'public' }));
  await new Promise((ok) => srv.listen(0, ok));
  const b = await chromium.launch({ channel: 'chromium' });
  const shot = async (slug, opts) => {
    const c = await b.newContext(opts);
    const p = await c.newPage();
    await p.goto(`http://localhost:${srv.address().port}/prototypes/${slug}/`);
    await p.addStyleTag({ content: '#lvl-proto{display:none!important}' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => dispatchEvent(new Event('resize'))); // menu prototype kembali ke atas setelah bilahnya hilang
    await p.waitForTimeout(2500); // animasi pembuka selesai
    const end = (MOMENT[slug] ?? 0) * opts.viewport.height;
    for (let y = 0; y < end; ) {
      y = Math.min(end, y + 90);
      await p.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
      await p.waitForTimeout(40);
    }
    await p.waitForTimeout(1300);
    const png = await p.screenshot();
    await c.close();
    return png;
  };
  const save = (png, width, quality, file) => sharp(png).resize(width).webp({ quality, effort: 6 }).toFile(file);
  for (const slug of dirs('public/prototypes')) {
    const out = `public/prototypes/${slug}`;
    const [wide, phone] = await Promise.all([
      shot(slug, { viewport: { width: 1440, height: 900 } }),
      shot(slug, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }),
    ]);
    const done = await Promise.all([save(wide, 960, 74, `${out}/poster.webp`), save(wide, 480, 72, `${out}/poster-480.webp`), save(phone, 320, 72, `${out}/phone.webp`)]);
    console.log(slug, done.map((i) => `${Math.round(i.size / 1024)} KB`).join(', '));
  }
  for (const slug of dirs('public/demos')) await save(`public/demos/${slug}/poster.webp`, 480, 72, `public/demos/${slug}/poster-480.webp`);
  await b.close();
  srv.close();
})();
