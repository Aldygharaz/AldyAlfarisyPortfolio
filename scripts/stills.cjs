// Gambar diam untuk versi tanpa 3D (public/story) dan gambar bagikan (public/og), dipotret dari situs itu sendiri.
// Jalankan setelah build, lalu build sekali lagi: node scripts/stills.cjs
const http = require('http');
const handler = require('serve-handler');
const sharp = require('sharp');
const { mkdirSync, readdirSync } = require('fs');
const { chromium } = require('playwright');

const HIDE = 'header.fixed,.hero-copy,.step-cell{visibility:hidden!important}';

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

  // sosok di hero: persegi setinggi tempat gambarnya
  let p = await open3d({ viewport: { width: 2000, height: 956 }, deviceScaleFactor: 1.2 });
  const clip = await p.evaluate(() => {
    const r = document.querySelector('[data-figure]').getBoundingClientRect();
    return { x: r.left + r.width * 0.52 - r.height / 2, y: r.top, width: r.height, height: r.height };
  });
  await p.addStyleTag({ content: HIDE });
  const hero = await p.screenshot({ clip });
  await save(await sharp(hero).resize(1080, 1080, { fit: 'fill' }).toBuffer(), 'public/story/hero.webp', 80);

  for (const [suffix, opts] of [
    ['', { viewport: { width: 1600, height: 1000 } }],
    ['-m', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
  ]) {
    p = await open3d(opts);
    await p.addStyleTag({ content: HIDE });
    for (const i of [1, 2, 3]) {
      await p.evaluate((i) => {
        const c = document.querySelectorAll('.step-cell')[i - 1].getBoundingClientRect();
        scrollTo({ top: c.top + scrollY + c.height / 2 - innerHeight * (innerWidth >= 900 ? 0.5 : 0.8), behavior: 'instant' });
      }, i);
      await p.waitForTimeout(1800);
      await save(await p.screenshot(), `public/story/step-${i}${suffix}.webp`, 80);
    }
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
  await og('/', 'public/og/home.jpg', 'header.fixed,.hero .btn,.hero .link{display:none!important}:root{--header-h:0rem!important}', '?3d');
  for (const slug of readdirSync('public/demos')) {
    await og(`/work/${slug}`, `public/og/${slug}.jpg`, 'header.fixed,article>header a{display:none!important}:root{--header-h:0rem!important}');
  }
  await b.close();
  srv.close();
})();
