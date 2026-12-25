// Lighthouse ringkas: node scripts/lh.cjs "/" "/id?no3d" (server di port 4173). PRESET=desktop untuk desktop.
require('./low-priority.cjs');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');
const out = path.join(os.tmpdir(), `lh-${process.pid}.json`);
for (const route of process.argv.slice(2)) {
  const args = ['-y', 'lighthouse@12', `http://localhost:${process.env.PORT || 4173}${route}`, '--quiet', '--output=json', `--output-path=${out}`,
    '"--chrome-flags=--headless=new --use-gl=angle --use-angle=d3d11 --ignore-gpu-blocklist --enable-gpu"'];
  // REAL=1: jaringan dan CPU benar-benar diperlambat, bukan dihitung dari simulasi
  if (process.env.REAL) args.push('--throttling-method=devtools');
  // BLOCK='*/shop/*': 3D tidak pernah datang, seperti di jaringan yang sangat lambat
  if (process.env.BLOCK) args.push(`"--blocked-url-patterns=${process.env.BLOCK}"`);
  if (process.env.PRESET) args.push(`--preset=${process.env.PRESET}`);
  execFileSync('npx', args, { shell: true, stdio: 'ignore', env: { ...process.env, CHROME_PATH: chromium.executablePath() } });
  const r = JSON.parse(fs.readFileSync(out, 'utf8'));
  const a = r.audits;
  console.log(route, process.env.PRESET || 'mobile', Object.values(r.categories).map((c) => `${c.id} ${Math.round(c.score * 100)}`).join(', '),
    '| FCP', a['first-contentful-paint'].displayValue, 'LCP', a['largest-contentful-paint'].displayValue, `(${Math.round(a['largest-contentful-paint'].numericValue)} ms)`, 'CLS', a['cumulative-layout-shift'].displayValue, 'TBT', a['total-blocking-time'].displayValue,
    '|', a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.selector);
  if (process.env.NET) for (const i of a['network-requests'].details.items) console.log('  ', Math.round(i.transferSize / 1024) + 'KB', i.priority, Math.round(i.networkRequestTime), Math.round(i.networkEndTime), i.url.replace('http://localhost:4173', ''));
  if (process.env.TASKS) console.log('  tugas panjang', (a['long-tasks'].details?.items || []).map((i) => `${Math.round(i.startTime)}+${Math.round(i.duration)} ${i.url.split('/').pop()}`).join(' | '));
  fs.rmSync(out, { force: true });
}
