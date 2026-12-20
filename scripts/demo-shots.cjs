// Memotret momen penting tiap demo utama: node scripts/demo-shots.cjs [slug ...]
// Hasil: public/demos/<slug>/moment-<lang>[-m].webp dan content/shots.json (tempat sorotan, dalam pecahan gambar).
// Versi EN untuk demo berbahasa Indonesia: hanya label yang terlihat di potongan yang diterjemahkan, isinya tidak diubah.
require('./low-priority.cjs');
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const { chromium } = require('@playwright/test');
const { FLOWS } = require('./demo-flows.cjs');

const ROOT = path.join(__dirname, '..');
const RATIO = 1.6; // sama dengan dinding sel (64 x 40)
const box = (l) => l.boundingBox();
const union = (...b) => {
  const x = Math.min(...b.map((r) => r.x));
  const y = Math.min(...b.map((r) => r.y));
  return { x, y, width: Math.max(...b.map((r) => r.x + r.width)) - x, height: Math.max(...b.map((r) => r.y + r.height)) - y };
};
/** potongan 1.6 : 1 dari titik kiri atas */
const cut = (x, y, width) => ({ x, y, width, height: width / RATIO });

const SHOTS = {
  sanctuary: {
    langs: ['en'], // demonya sudah berbahasa Inggris, dipakai juga di /id
    async frame(p, phone) {
      const title = await box(p.getByText('Slot Unavailable'));
      const rows = p.getByRole('button', { name: /Available Alternative/i });
      const first = await box(rows.nth(0));
      const last = await box(rows.nth(phone ? 0 : 2));
      const top = title.y - (10);
      const height = last.y + last.height + (phone ? 14 : 24) - top;
      const width = height * RATIO;
      return { clip: cut(first.x + first.width / 2 - width / 2, top, width), mark: union(first, last) };
    },
  },
  hrms: {
    langs: ['en', 'id'],
    viewport: { width: 1030, height: 1100 },
    words: { SENIN: 'MONDAY', SELASA: 'TUESDAY', RABU: 'WEDNESDAY', 'KARYAWAN & KOMPETENSI': 'STAFF', Pagi: 'Morning', Sore: 'Evening', 'Rest < 7j': 'Rest < 7h', 'Kasir Senior': 'Senior Cashier', 'Barista Junior': 'Junior Barista', '48 Jam / Mgg': '48 h / week', 'OT Risk (+8j)': 'OT Risk (+8h)', 'TGL 20': '20th', 'TGL 21': '21st', 'TGL 22': '22nd' },
    async frame(p, phone) {
      const head = await box(p.locator('thead th').nth(0));
      const mon = await box(p.locator('thead th').nth(1));
      const wed = await box(p.locator('thead th').nth(3));
      const mark = await box(p.locator('tbody tr').nth(0).locator('td').nth(2));
      const clip = phone ? cut(mon.x - 12, head.y + 14, 226) : cut(head.x, head.y, wed.x + wed.width - head.x);
      return { clip, mark };
    },
  },
  'pos-evo': {
    langs: ['en', 'id'],
    viewport: { width: 760, height: 640 },
    phone: { width: 390, height: 640 },
    words: { 'Koneksi Terputus - Mode Offline Aktif': 'No connection - offline mode on', 'No. Invoice': 'Invoice no.', Tanggal: 'Date', Kasir: 'Cashier', 'Demo Account': 'Demo Account', Diskon: 'Discount', Pajak: 'Tax', 'Bayar (CASH)': 'Paid (CASH)', Kembalian: 'Change', 'Cetak Struk': 'Print receipt', 'Transaksi Baru': 'New sale' },
    async frame(p) {
      const v = p.viewportSize();
      const width = Math.min(v.width, 600);
      return { clip: cut(0, v.height - width / RATIO, width), mark: await box(p.locator('.offline-badge')) };
    },
  },
};

const translate = (p, words) =>
  p.evaluate((words) => {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const norm = (s) => s.trim().replace(/\s+/g, ' ').toUpperCase();
    words = Object.fromEntries(Object.entries(words).map(([k, v]) => [k.toUpperCase(), v]));
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (words[norm(n.data)]) n.data = words[norm(n.data)];
    // teks yang dipecah jadi beberapa simpul oleh React
    for (const el of document.querySelectorAll('span, p, div, th, td')) {
      const t = norm(el.textContent);
      if (words[t] && ![...el.children].length) el.textContent = words[t];
    }
  }, words);

(async () => {
  const file = path.join(ROOT, 'content', 'shots.json');
  const out = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const want = process.argv.slice(2);
  const b = await chromium.launch();
  for (const [slug, shot] of Object.entries(SHOTS)) {
    if (want.length && !want.includes(slug)) continue;
    out[slug] = {};
    for (const phone of [false, true]) {
      const viewport = phone && slug !== 'hrms' ? (shot.phone ?? { width: 390, height: 844 }) : (shot.viewport ?? { width: 1100, height: 760 });
      const c = await b.newContext({ viewport: { width: Math.max(viewport.width, slug === 'sanctuary' ? 0 : 1280), height: 900 }, deviceScaleFactor: 3 });
      const p = await c.newPage();
      p.setDefaultTimeout(15000);
      if (slug === 'sanctuary') await p.setViewportSize(viewport);
      await p.goto(FLOWS[slug].url, { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(3000);
      await FLOWS[slug].run(p);
      await p.setViewportSize(viewport);
      await p.waitForTimeout(6000); // pesan sambutan dan toast selesai dulu
      await p.mouse.move(0, 0);
      for (const lang of [...shot.langs].reverse()) {
        if (lang === 'en' && shot.words) await translate(p, shot.words);
        await p.waitForTimeout(300);
        const { clip, mark } = await shot.frame(p, phone);
        const name = `moment-${lang}${phone ? '-m' : ''}.webp`;
        const png = await p.screenshot({ clip });
        const w = phone ? 900 : 1600;
        await sharp(png).resize(w, Math.round(w / (clip.width / clip.height))).webp({ quality: 84 }).toFile(path.join(ROOT, 'public', 'demos', slug, name));
        const r = (v) => Math.round(v * 1000) / 1000;
        out[slug][`${lang}${phone ? '-m' : ''}`] = { css: Math.round(clip.width), mark: [r((mark.x - clip.x) / clip.width), r((mark.y - clip.y) / clip.height), r(mark.width / clip.width), r(mark.height / clip.height)] };
        console.log(slug, name, JSON.stringify(out[slug][`${lang}${phone ? '-m' : ''}`]));
      }
      await c.close();
    }
  }
  await b.close();
  fs.writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
})();
