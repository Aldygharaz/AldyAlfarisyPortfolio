// Potret How I work di situs yang sudah dibangun: node scripts/how-shots.cjs <folder> [/id]
// w0 = saat bagiannya baru masuk, lalu tiap langkah (w1, w3, w5, w7) dan di antaranya (w2, w4, w6), w8 = saat bagiannya pergi. r = batas ruangan dan dinding hasil
require('./low-priority.cjs');
const http = require('http');
const handler = require('serve-handler');
const { chromium } = require('playwright');
(async () => {
  const [, , out, path = '/'] = process.argv;
const id = 'how';
  const srv = http.createServer((q, r) => handler(q, r, { public: 'out', cleanUrls: true }));
  await new Promise((ok) => srv.listen(0, ok));
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  await Promise.all([[1440, 900], [390, 844]].map(async ([w, h]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 900 ? 2 : 1, isMobile: w < 900, hasTouch: w < 900 })).newPage();
    p.on('pageerror', (e) => console.log(w, 'pageerror', e.message));
    p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/404/.test(m.text()) && console.log(w, m.text().slice(0, 300)));
    await p.goto(`http://localhost:${srv.address().port}${path}?3d`);
    await p.waitForFunction(() => document.documentElement.classList.contains('has-3d'));
    const to = async (y, name) => {
      await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
      await p.waitForTimeout(1500);
      await p.screenshot({ path: `${out}/${name}${w}.png` });
    };
    await to(await p.evaluate(() => document.getElementById('showcase').getBoundingClientRect().top + scrollY - innerHeight * 0.5), 'r-');
    await p.evaluate((id) => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id);
    if (!(await p.waitForSelector(`#${id}[data-ready]`, { timeout: 20000 }).catch(() => console.log(w, 'HOW TIDAK SIAP')))) return;
    const y = await p.evaluate((id) => [...document.querySelectorAll(`#${id} [data-text]`)].map((el) => { const r = el.getBoundingClientRect(); return r.top + scrollY + (innerWidth >= 900 ? r.height / 2 - innerHeight * 0.52 : r.height + 84 - innerHeight); }), id);
    const list = [y[0] - h * 0.4, y[0], y[0] + (y[1] - y[0]) * 0.6, y[1], y[1] + (y[2] - y[1]) * 0.6, y[2], y[2] + (y[3] - y[2]) * 0.6, y[3], y[3] + h * 0.6];
    for (const [i, v] of list.entries()) await to(v, `w${i}-`);
  }));
  await b.close();
  srv.close();
})();
