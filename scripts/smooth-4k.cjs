// Kelancaran gulir di layar 4K (2560x1440, skala 1,5) dengan kartu grafis asli, per bagian: node scripts/smooth-4k.cjs <port> ...
require('./low-priority.cjs');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  for (const port of process.argv.slice(2)) {
    const p = await (await b.newContext({ viewport: { width: 2560, height: 1330 }, deviceScaleFactor: 1.5 })).newPage();
    await p.goto(`http://localhost:${port}/?3d`);
    await p.waitForFunction(() => document.documentElement.classList.contains('has-3d'));
    await p.waitForTimeout(1500);
    const r = await p.evaluate(async () => {
      const top = (q) => document.querySelector(q).getBoundingClientRect().top + scrollY;
      const run = (a, z, T) => new Promise((ok) => {
        const d = []; const t0 = performance.now(); let last = t0;
        const f = () => { const n = performance.now(); d.push(n - last); last = n; scrollTo({ top: a + ((z - a) * (n - t0)) / T, behavior: 'instant' }); if (n - t0 < T) requestAnimationFrame(f); else { d.sort((x, y) => x - y); ok(`${Math.round((d.length / T) * 1000)} fps, p95 ${d[Math.floor(d.length * 0.95)].toFixed(0)}, terlama ${d.at(-1).toFixed(0)} ms`); } };
        requestAnimationFrame(f);
      });
      const L = top('#levelup'); const W = top('#work'); const E = document.documentElement.scrollHeight - innerHeight;
      const out = {};
      out['hero ke dinding'] = await run(0, L - innerHeight, 4000);
      out['toko lewat'] = await run(L - innerHeight, L, 2500);
      for (const i of [0, 1, 2, -1]) { const k = document.querySelector(`[data-room="${i}"]`); if (k) { k.click(); out[`masuk ${i}`] = await run(L, L, 1300); } }
      out['toko ke demo'] = await run(L, W, 3000);
      out['sesudahnya'] = await run(W, E, 7000);
      out.kanvas = [...document.querySelectorAll('canvas')].map((c) => `${c.width}x${c.height}`).join(', ');
      return out;
    });
    console.log(port, r);
    await p.context().close();
  }
  await b.close();
})();
