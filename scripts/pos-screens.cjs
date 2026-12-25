// Layar kasir POS EVO untuk ruangan kasir (pos-scene.ts): node scripts/pos-screens.cjs
// Dari demo live: tiga barang di keranjang, lalu internet dimatikan. Tidak ada penjualan yang dibuat.
// Di layar ruangannya tulisan ini hanya beberapa piksel, jadi satu gambar untuk dua bahasa.
require('./low-priority.cjs');
const path = require('node:path');
const sharp = require('sharp');
const { chromium } = require('@playwright/test');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 })).newPage();
  p.setDefaultTimeout(20000);
  await p.goto('https://pos.aldyalfarisy.my.id/', { waitUntil: 'domcontentloaded' });
  await p.getByRole('button', { name: /Masuk sebagai Demo/ }).click();
  await p.getByText(/Kasir \(POS\)/).first().click();
  await p.waitForTimeout(1500);
  const start = p.getByRole('button', { name: 'Mulai Berjualan' });
  if (await start.count()) await start.click();
  await p.waitForTimeout(600);
  for (let i = 0; i < 3; i++) await p.locator('main').getByText(/^Rp ?[\d.]+$/).nth(i).click();
  await p.waitForTimeout(6000);
  const shoot = async (name) => sharp(await p.screenshot()).resize(800, 500).webp({ quality: 76 }).toFile(path.join(__dirname, '..', 'public', 'demos', 'pos-evo', name));
  await shoot('sale.webp');
  await p.context().setOffline(true);
  await p.waitForTimeout(2500);
  await shoot('sale-off.webp');
  await b.close();
})();
