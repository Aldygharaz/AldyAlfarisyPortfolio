// Menjalankan langkah "Try it" di tiap demo live. Pakai sebelum mengirim tautan ke calon klien.
// node scripts/check-demos.cjs [slug ...]
require('./low-priority.cjs');
const { chromium } = require('@playwright/test');
const { FLOWS } = require('./demo-flows.cjs');

(async () => {
  const want = process.argv.slice(2);
  const b = await chromium.launch();
  let broken = 0;
  await Promise.all(
    Object.entries(FLOWS)
      .filter(([slug]) => !want.length || want.includes(slug))
      .map(async ([slug, f]) => {
        const p = await (await b.newContext({ viewport: { width: 1280, height: 850 } })).newPage();
        p.setDefaultTimeout(12000);
        try {
          await p.goto(f.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
          await p.waitForTimeout(3000);
          await f.run(p);
          await f.finish?.(p);
          console.log(`OK     ${slug}`);
        } catch (e) {
          broken++;
          console.log(`RUSAK  ${slug}: ${e.message.split('\n')[0]}`);
        }
      }),
  );
  await b.close();
  process.exitCode = broken ? 1 : 0;
})();
