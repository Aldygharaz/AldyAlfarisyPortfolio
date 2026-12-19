// Screenshot laporan: BASE=http://localhost:4173 node scripts/shot.cjs <prefix> [path...]
// FULL=0 untuk viewport saja, W=768,1024 untuk lebar tambahan.
require('./low-priority.cjs');
const { chromium } = require('playwright');
(async () => {
  const [, , prefix = 'shot', ...paths] = process.argv;
  const routes = paths.length ? paths : ['/'];
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  const sizes = [['desktop', { width: 1440, height: 900 }, false], ['mobile', { width: 390, height: 844 }, true]];
  for (const w of (process.env.W || '').split(',').filter(Boolean)) sizes.push([w, { width: Number(w), height: 900 }, false]);
  for (const [name, viewport, mobile] of sizes) {
    const p = await (await b.newContext({ viewport, isMobile: mobile, hasTouch: mobile })).newPage();
    for (const r of routes) {
      await p.goto((process.env.BASE || 'http://localhost:4173') + r, { waitUntil: 'load' });
      // gulir sampai bawah supaya gambar lazy termuat
      await p.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); }
        scrollTo({ top: 0, behavior: 'instant' });
      });
      await p.waitForTimeout(Number(process.env.WAIT || 900));
      const slug = r.replace(/\?.*/, '') === '/' ? 'home' : r.replace(/\?.*/, '').replace(/\//g, '_').replace(/^_/, '');
      await p.screenshot({ path: `docs/screens/${prefix}-${slug}-${name}.png`, fullPage: process.env.FULL !== '0' });
    }
  }
  await b.close();
})();
