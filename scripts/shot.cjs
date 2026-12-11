// Screenshot untuk laporan: node scripts/shot.cjs <prefix> [path...]
const { chromium } = require('playwright');
(async () => {
  const [, , prefix = 'shot', ...paths] = process.argv;
  const routes = paths.length ? paths : ['/'];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] });
  for (const [name, vp, mobile] of [['desktop', { width: 1440, height: 900 }, false], ['mobile', { width: 390, height: 844 }, true]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
    const p = await ctx.newPage();
    for (const r of routes) {
      await p.goto('http://localhost:4173' + r, { waitUntil: 'networkidle' });
      await p.waitForTimeout(Number(process.env.WAIT || 600));
      const slug = r === '/' ? 'home' : r.replace(/\//g, '_').replace(/^_/, '');
      await p.screenshot({ path: `docs/screens/${prefix}-${slug}-${name}.png`, fullPage: process.env.FULL !== '0' });
    }
    await ctx.close();
  }
  await b.close();
})();
