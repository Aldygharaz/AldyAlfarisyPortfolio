// Ukur FPS scene 3D di GPU asli, dari build produksi (out/): node scripts/fps.cjs
require('./low-priority.cjs');
const http = require('http');
const handler = require('serve-handler');
const { chromium } = require('playwright');
(async () => {
  const srv = http.createServer((q, r) => handler(q, r, { public: 'out', cleanUrls: true }));
  await new Promise((ok) => srv.listen(0, ok));
  const url = `http://localhost:${srv.address().port}/?3d`;
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  for (const [name, o] of [
    ['desktop 1440', { viewport: { width: 1440, height: 900 } }],
    ['desktop 1920 dpr2', { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }],
    ['viewport HP (GPU laptop)', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }],
  ]) {
    const p = await (await b.newContext(o)).newPage();
    p.on('pageerror', (e) => console.log('pageerror', e.message));
    await p.goto(url);
    await p.waitForFunction(() => document.documentElement.classList.contains('has-3d'));
    await p.waitForTimeout(2500);
    console.log(name, JSON.stringify(await p.evaluate(async () => {
      const g = document.createElement('canvas').getContext('webgl2');
      const e = g.getExtension('WEBGL_debug_renderer_info');
      const max = document.documentElement.scrollHeight - innerHeight;
      const d = []; let last = performance.now(); const t0 = last; const D = 12000;
      await new Promise((res) => { const f = () => { const n = performance.now(); d.push(n - last); last = n;
        scrollTo({ top: (max * (n - t0)) / D, behavior: 'instant' }); n - t0 < D ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
      const s = [...d].sort((a, b) => a - b);
      return { gpu: e && g.getParameter(e.UNMASKED_RENDERER_WEBGL), fps: Math.round((d.length / D) * 1000), p95ms: +s[Math.floor(s.length * 0.95)].toFixed(1), worstMs: +s.at(-1).toFixed(1) };
    })));
    await p.context().close();
  }
  await b.close(); srv.close();
})();
