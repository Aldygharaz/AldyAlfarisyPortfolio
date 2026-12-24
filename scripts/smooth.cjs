// Kelancaran gulir seluruh beranda dengan prosesor diperlambat 4x, dan total unduhannya: node scripts/smooth.cjs <port> ...
require('./low-priority.cjs');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  for (const port of process.argv.slice(2)) for (const [name, o] of [['HP', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }], ['desktop', { viewport: { width: 1440, height: 900 } }]]) {
    const p = await (await b.newContext(o)).newPage();
    const c = await p.context().newCDPSession(p);
    await c.send('Network.enable');
    let bytes = 0; let shop = 0; const url = {};
    c.on('Network.responseReceived', (e) => (url[e.requestId] = e.response.url));
    c.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; if (/\/shop\//.test(url[e.requestId])) shop += e.encodedDataLength; });
    await p.goto(`http://localhost:${port}/?3d`);
    await p.waitForFunction(() => document.documentElement.classList.contains('has-3d'));
    await p.waitForTimeout(2500);
    const first = bytes;
    await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const r = await p.evaluate(() => new Promise((ok) => {
      const d = []; const max = document.documentElement.scrollHeight - innerHeight; const T = 11000; const t0 = performance.now(); let last = t0;
      const f = () => { const n = performance.now(); d.push([n - last, scrollY / max]); last = n; scrollTo({ top: (max * (n - t0)) / T, behavior: 'instant' }); if (n - t0 < T) requestAnimationFrame(f); else { const s = d.map((x) => x[0]).sort((a, b) => a - b); ok({ fps: Math.round((d.length / T) * 1000), p95: +s[Math.floor(s.length * 0.95)].toFixed(1), terlama: +s.at(-1).toFixed(0), di: d.filter((x) => x[0] > 50).map((x) => `${Math.round(x[0])}ms@${Math.round(x[1] * 100)}%`).join(' ') }); } };
      requestAnimationFrame(f);
    }));
    console.log(port, name.padEnd(8), JSON.stringify(r), `| hero ${Math.round(first / 1024)} KB, seluruh halaman ${Math.round(bytes / 1024)} KB, ruangan ${Math.round(shop / 1024)} KB`);
    await p.context().close();
  }
  await b.close();
})();
