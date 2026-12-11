// Screenshot scene 3D di beberapa posisi scroll: node scripts/scenes.cjs <prefix> [desktop|mobile]
const { chromium } = require('playwright');
const STOPS = [
  ['1-hero', 'hero', 0],
  ['2-reach', 'hero', 0.55],
  ['3-tiles', 'levelup', 0.25],
  ['4-lock', 'levelup', 0.7],
  ['5-city', 'work', 0.05],
  ['6-work', 'work', 0.5],
  ['7-about', 'about', 0],
  ['8-contact', 'contact', 0.3],
];
(async () => {
  const [, , prefix = 'scene', only] = process.argv;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [name, vp, mobile] of [['desktop', { width: 1440, height: 900 }, false], ['mobile', { width: 390, height: 844 }, true]]) {
    if (only && only !== name) continue;
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('pageerror', e.message));
    await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
    await p.waitForFunction(() => document.documentElement.classList.contains('has-3d'), null, { timeout: 20000 });
    await p.waitForTimeout(1500);
    for (const [label, id, frac] of STOPS) {
      await p.evaluate(([id, frac]) => {
        const el = document.getElementById(id);
        const y = el.getBoundingClientRect().top + scrollY + el.offsetHeight * frac;
        window.scrollTo(0, y);
      }, [id, frac]);
      await p.waitForTimeout(Number(process.env.WAIT || 2600));
      await p.screenshot({ path: `docs/screens/${prefix}-${name}-${label}.png` });
    }
    await ctx.close();
  }
  await b.close();
})();
