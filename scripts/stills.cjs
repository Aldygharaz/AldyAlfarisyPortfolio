// Gambar diam untuk versi tanpa 3D (public/story) dan gambar bagikan (public/og), dipotret dari situs itu sendiri.
// Jalankan setelah build, lalu build sekali lagi: node scripts/stills.cjs
require('./low-priority.cjs');
const http = require('http');
const handler = require('serve-handler');
const sharp = require('sharp');
const { mkdirSync, readdirSync } = require('fs');
const { chromium } = require('playwright');

const HIDE = '.wa,header.fixed,.hero-copy,.shop-head,.shop-tabs,.shop-doors,.shop ul{visibility:hidden!important}';

(async () => {
  for (const d of ['public/story', 'public/og']) mkdirSync(d, { recursive: true });
  const srv = http.createServer((q, r) => handler(q, r, { public: 'out', cleanUrls: true }));
  await new Promise((ok) => srv.listen(0, ok));
  const base = `http://localhost:${srv.address().port}`;
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });

  const open3d = async (opts) => {
    const p = await (await b.newContext(opts)).newPage();
    await p.goto(`${base}/?3d`);
    await p.waitForFunction(() => document.documentElement.classList.contains('has-3d'));
    await p.waitForTimeout(2500);
    return p;
  };
  const save = async (buf, file, quality = 88) => {
    const info = await sharp(buf).webp({ quality, smartSubsample: true, effort: 6 }).toFile(file);
    console.log(file, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
  };

  let p;
  // toko tertutup di hero: dipotret di kotak seukuran gambarnya, supaya letaknya sama dengan versi 3D
  p = await open3d({ viewport: { width: 1600, height: 1400 } });
  await p.addStyleTag({ content: `${HIDE}.hero-note{visibility:hidden}.hero-figure{width:1050px;height:800px;margin-inline:auto!important}` });
  await p.waitForTimeout(1500);
  await save(await p.locator('.hero-figure').screenshot(), 'public/story/shop.webp', 72);
  // Toko Mini: dari dalam tiap ruangan, untuk pengunjung tanpa 3D
  p = await open3d({ viewport: { width: 1600, height: 1000 } });
  await p.evaluate(() => document.querySelector('.shop').scrollIntoView({ behavior: 'instant' }));
  await p.waitForSelector('.shop[data-open]');
  for (const i of [0, 1, 2]) {
    await p.evaluate((i) => document.querySelector(`[data-room="${i}"]`).click(), i);
    await p.waitForSelector(`.shop[data-at="${i}"]`);
    await p.waitForTimeout(800);
    const hide = await p.addStyleTag({ content: HIDE });
    await save(await p.screenshot({ clip: { x: 576, y: 180, width: 960, height: 720 } }), `public/story/room-${i + 1}.webp`, 78);
    await hide.evaluate((n) => n.remove());
  }

  // How I work: ruangan di tiap langkah
  p = await open3d({ viewport: { width: 1600, height: 1000 } });
  await p.evaluate(() => document.getElementById('how').scrollIntoView({ behavior: 'instant' }));
  await p.waitForSelector('.how[data-ready]');
  await p.addStyleTag({ content: '.wa,header.fixed,[data-tabs],.how ol,.how-title{visibility:hidden!important}' });
  for (const i of [0, 1, 2, 3]) {
    await p.evaluate((i) => { const r = document.querySelectorAll('#how [data-text]')[i].getBoundingClientRect(); scrollTo({ top: r.top + scrollY + r.height / 2 - innerHeight * 0.52, behavior: 'instant' }); }, i);
    await p.waitForTimeout(2500);
    await save(await p.screenshot({ clip: { x: 24, y: 200, width: 800, height: 667 } }), `public/story/work-${i + 1}.webp`, 74);
  }

  // gambar bagikan 1200 x 630
  const og = async (path, file, css, query = '?no3d') => {
    const q = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage();
    await q.goto(base + path + query);
    if (query === '?3d') await q.waitForFunction(() => document.documentElement.classList.contains('has-3d'));
    await q.addStyleTag({ content: css });
    await q.waitForTimeout(2500);
    await sharp(await q.screenshot()).jpeg({ quality: 88 }).toFile(file);
    console.log(file);
    await q.context().close();
  };
  await og('/', 'public/og/home.jpg', '.wa,header.fixed,.hero-sub,.hero-ctas,.hero-promises,.hero-note{display:none!important}:root{--header-h:0rem!important}', '?3d');
  for (const slug of readdirSync('public/demos')) {
    await og(`/work/${slug}`, `public/og/${slug}.jpg`, '.wa,header.fixed,article>header a{display:none!important}:root{--header-h:0rem!important}');
  }
  await b.close();
  srv.close();
})();
