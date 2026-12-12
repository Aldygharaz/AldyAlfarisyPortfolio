// Screenshot cerita 3D per keadaan: BASE=http://localhost:3000 node scripts/scenes.cjs <prefix> [desktop|mobile] [s,s,...]
const { chromium } = require('playwright');
(async () => {
  const [, , prefix = 'scene', only, list] = process.argv;
  const stops = (list ? list.split(',').map(Number) : [0, 0.5, 1, 1.5, 2, 2.5, 3]);
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  for (const [name, o] of [
    ['desktop', { viewport: { width: 1440, height: 900 } }],
    ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
  ]) {
    if (only && only !== 'all' && only !== name) continue;
    const p = await (await b.newContext(o)).newPage();
    p.on('pageerror', (e) => console.log('pageerror', e.message));
    p.on('console', (m) => m.type() === 'error' && console.log('console', m.text()));
    await p.goto((process.env.BASE || 'http://localhost:4173') + '/?3d');
    await p.waitForFunction(() => document.documentElement.classList.contains('has-3d'), null, { timeout: 30000 });
    await p.waitForTimeout(2200);
    for (const s of stops) {
      await p.evaluate((s) => {
        const top = (el) => el.getBoundingClientRect().top + scrollY;
        const at = innerWidth >= 900 ? 0.5 : 0.8;
        const ys = [0, ...[...document.querySelectorAll('.step-cell')].map((c) => top(c) + c.offsetHeight / 2 - innerHeight * at)];
        const i = Math.min(ys.length - 2, Math.floor(s));
        scrollTo({ top: ys[i] + (ys[i + 1] - ys[i]) * (s - i), behavior: 'instant' });
      }, s);
      await p.waitForTimeout(1300);
      await p.screenshot({ path: `docs/screens/${prefix}-${name}-s${s}.png` });
    }
  }
  await b.close();
})();
