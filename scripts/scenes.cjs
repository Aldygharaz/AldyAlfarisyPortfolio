// Screenshot cerita 3D per keadaan, plus satu lembar kontak.
// node scripts/scenes.cjs <prefix> [lebar,lebar] [s,s,...] ; BASE=http://localhost:3000 dan R=/id?3d bila perlu
require('./low-priority.cjs');
const { chromium } = require('playwright');
const sharp = require('sharp');
const SIZES = { 390: 844, 768: 1024, 1024: 768, 1440: 900, 1920: 1080 };
(async () => {
  const [, , prefix = 'scene', widths = '1440,390', list] = process.argv;
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  for (const w of widths.split(',').map(Number)) {
    const h = SIZES[w] || 900;
    const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 })).newPage();
    p.on('pageerror', (e) => console.log('pageerror', e.message));
    p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('console', m.text()));
    await p.goto((process.env.BASE || 'http://localhost:4173') + (process.env.R || '/?3d'));
    await p.waitForFunction(() => document.documentElement.classList.contains('has-3d'), null, { timeout: 30000 });
    await p.waitForTimeout(2000);
    const n = await p.evaluate(() => document.querySelector('[data-journey]').dataset.stops.split(' ').length);
    const stops = list ? list.split(',').map(Number) : Array.from({ length: n }, (_, i) => i);
    const tiles = [];
    for (const s of stops) {
      await p.evaluate((s) => {
        const ys = document.querySelector('[data-journey]').dataset.stops.split(' ').map(Number);
        const i = Math.min(ys.length - 2, Math.floor(s));
        scrollTo({ top: ys[i] + (ys[i + 1] - ys[i]) * (s - i), behavior: 'instant' });
      }, s);
      await p.waitForTimeout(1500);
      tiles.push(await p.screenshot());
    }
    const tw = w < 900 ? 270 : 620;
    const th = Math.round((tw * h) / w);
    const cols = w < 900 ? 6 : 3;
    const rows = Math.ceil(tiles.length / cols);
    const layers = await Promise.all(tiles.map(async (t, i) => ({ input: await sharp(t).resize(tw, th).toBuffer(), left: (i % cols) * (tw + 8), top: Math.floor(i / cols) * (th + 8) })));
    const file = `docs/screens/${prefix}-${w}.png`;
    await sharp({ create: { width: cols * (tw + 8), height: rows * (th + 8), channels: 3, background: '#f0f' } }).composite(layers).png().toFile(file);
    console.log(file);
    await p.context().close();
  }
  await b.close();
})();
