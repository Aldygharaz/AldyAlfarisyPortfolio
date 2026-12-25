// Potret Toko Mini di situs yang sudah dibangun: node scripts/shop-shots.cjs <folder> [/id]
// h0 sampai h4 = toko di hero membuka selama satu layar gulir, 0 = semua ruangan, 1 sampai 3 = di dalam ruangan, 4 = perjalanan ke demo pertama
require('./low-priority.cjs');
const http = require('http');
const handler = require('serve-handler');
const { chromium } = require('playwright');
(async () => {
  const [, , out, path = '/'] = process.argv;
  const srv = http.createServer((q, r) => handler(q, r, { public: 'out', cleanUrls: true }));
  await new Promise((ok) => srv.listen(0, ok));
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  await Promise.all([[1440, 900], [390, 844]].map(async ([w, h]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 900 ? 2 : 1, isMobile: w < 900, hasTouch: w < 900 })).newPage();
    p.on('pageerror', (e) => console.log(w, 'pageerror', e.message));
    p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/404/.test(m.text()) && console.log(w, m.text().slice(0, 300)));
    await p.goto(`http://localhost:${srv.address().port}${path}?3d`);
    await p.waitForFunction(() => document.documentElement.classList.contains('has-3d'));
    const go = (at) => p.evaluate((at) => scrollTo({ top: document.querySelector('.shop').getBoundingClientRect().top + scrollY + at * innerHeight, behavior: 'instant' }), at);
    await p.waitForTimeout(700);
    for (const [i, at] of [0, 0.2, 0.4, 0.6, 0.8].entries()) {
      await p.evaluate((at) => scrollTo({ top: at * document.querySelector('.shop').offsetTop, behavior: 'instant' }), at);
      await p.waitForTimeout(1100);
      await p.screenshot({ path: `${out}/h${w}-${i}.png` });
    }
    await go(0);
    if (!(await p.waitForSelector('.shop[data-open]', { timeout: 20000 }).catch(() => console.log(w, 'TOKO TIDAK SIAP')))) return;
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${out}/t${w}-0.png` });
    for (const i of [0, 1, 2]) {
      await p.click(`.shop ${i ? `[data-room="${i}"]` : '[data-door="0"]'}`);
      await p.waitForSelector(`.shop[data-at="${i}"]`);
      await p.waitForTimeout(500);
      await p.screenshot({ path: `${out}/t${w}-${i + 1}.png` });
    }
    await go(0.5);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/t${w}-4.png` });
  }));
  await b.close();
  srv.close();
})();
