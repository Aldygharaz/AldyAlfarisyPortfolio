// Langkah "Try it" di tiap demo asli, persis seperti yang ditulis di content/demos.ts.
// Dipakai check-demos.cjs (apakah langkahnya masih jalan) dan demo-shots.cjs (memotret momen pentingnya).
// Langkah berubah di sini? Ubah juga teksnya di content/demos.ts.
const wait = (p, ms) => p.waitForTimeout(ms);
const must = (ok, why) => {
  if (!ok) throw new Error(why);
};

const FLOWS = {
  sanctuary: {
    url: 'https://spa.aldyalfarisy.my.id/',
    async run(p) {
      await wait(p, 3000);
      await p.getByText(/RESERVE YOUR SANCTUARY/i).first().click();
      await p.getByRole('button', { name: 'Select', exact: true }).first().click();
      await wait(p, 1200);
      await p.getByText('Select Therapist').last().click();
      await p.getByRole('button', { name: /15:00\s*Booked/i }).click();
      await p.getByText('Slot Unavailable').waitFor();
      must((await p.getByText(/Available Alternative/i).count()) >= 2, 'tidak ada jam pengganti');
      await wait(p, 900);
    },
  },
  hrms: {
    url: 'https://hrms.aldyalfarisy.my.id/',
    async run(p) {
      await p.getByText('Kalender Shift').first().click();
      const cell = (row, day) => p.locator('tbody tr').nth(row).locator('td').nth(day);
      await cell(0, 1).click();
      await wait(p, 700);
      await p.getByRole('button', { name: /Closing/ }).last().click();
      await cell(0, 2).getByText(/Rest < 7j/).waitFor();
      await wait(p, 900);
    },
    async finish(p) {
      const clash = () => p.locator('tbody').getByText('Bentrok').count();
      must((await clash()) === 1, 'tanda Bentrok tidak ada');
      await p.getByRole('button', { name: /Auto-Fix/ }).click();
      await wait(p, 1200);
      must((await clash()) === 0, 'Auto-Fix tidak menghapus tanda Bentrok');
    },
  },
  'pos-evo': {
    url: 'https://pos.aldyalfarisy.my.id/',
    async run(p) {
      await p.getByRole('button', { name: /Masuk sebagai Demo/ }).click();
      await p.getByText(/Kasir \(POS\)/).first().click();
      await wait(p, 1500);
      const start = p.getByRole('button', { name: 'Mulai Berjualan' });
      if (await start.count()) await start.click();
      await wait(p, 600);
      await p.context().setOffline(true);
      for (let i = 0; i < 3; i++) await p.locator('main').getByText(/^Rp ?[\d.]+$/).nth(i).click();
      await p.getByRole('button', { name: /Bayar/ }).last().click();
      await p.getByRole('button', { name: /Uang Pas/ }).click();
      await p.getByRole('button', { name: /Konfirmasi Pembayaran/ }).click();
      await p.getByText(/Cetak Struk/).waitFor();
      must(await p.getByText(/Mode Offline Aktif/).isVisible(), 'tanda offline tidak ada');
      await wait(p, 900);
    },
  },
  crm: {
    url: 'https://crm.aldyalfarisy.my.id/',
    async run(p) {
      await p.setViewportSize({ width: 1800, height: 800 });
      await p.getByText('Alex Mercer').first().click();
      await p.getByText('Deals', { exact: true }).first().click();
      await wait(p, 1500);
      const total = () => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').match(/Negotiation \d+ Rp [\d.]+/i)?.[0]);
      const before = await total();
      const a = await p.getByText('Cloud Infrastructure Upgrade').first().boundingBox();
      const b = await p.getByText('Enterprise ERP Implementation').first().boundingBox();
      await p.mouse.move(a.x + 20, a.y + 8);
      await p.mouse.down();
      await p.mouse.move(a.x + 40, a.y + 20, { steps: 6 });
      await p.mouse.move(b.x + 10, b.y + 60, { steps: 15 });
      await wait(p, 400);
      await p.mouse.up();
      await wait(p, 1200);
      must(before && (await total()) !== before, 'total kolom tidak berubah');
    },
  },
  accounting: {
    url: 'https://sokaraaccountingdemo.netlify.app/',
    async run(p) {
      await p.getByText(/Faktur & Jurnal Umum/).first().click();
      await p.getByRole('button', { name: /\+ Faktur Penjualan/ }).click();
      await p.getByRole('button', { name: /Terbitkan & Jurnal/ }).click();
      await wait(p, 1000);
      await p.getByRole('button', { name: /Buku Jurnal Umum \(47\)/ }).click();
      await p.getByText(/Total Debit = Total Kredit/).waitFor();
    },
  },
  // Berhenti sebelum pesanan dibuat, supaya pengecekan tidak mengisi data demo.
  kavana: {
    url: 'https://kavana.aldyalfarisy.my.id/products',
    async run(p) {
      const links = await p.evaluate(() => [...new Set([...document.querySelectorAll('a')].map((a) => a.getAttribute('href')))].filter((h) => /\/products\/[a-z]/.test(h || '')));
      let added = false;
      for (const h of links.slice(0, 6)) {
        await p.goto(`https://kavana.aldyalfarisy.my.id${h}`, { waitUntil: 'domcontentloaded' });
        await wait(p, 2500);
        const add = p.getByRole('button', { name: /Tambah ke Keranjang/ }).first();
        if ((await add.count()) && (await add.isEnabled())) {
          await add.click();
          added = true;
          break;
        }
      }
      must(added, 'tidak ada produk yang bisa dibeli');
      await wait(p, 1200);
      await p.goto('https://kavana.aldyalfarisy.my.id/checkout', { waitUntil: 'domcontentloaded' });
      await p.getByText('Isi otomatis').last().click();
      await p.getByRole('button', { name: /^Masuk$/ }).last().click();
      await p.getByText(/Punya kode voucher/).click();
      await p.getByPlaceholder('Ketik kode voucher').fill('KAVANA10');
      await p.keyboard.press('Enter');
      await p.getByText('Diskon 10%').first().waitFor();
    },
  },
  lms: {
    url: 'https://lms.aldyalfarisy.my.id/',
    async run(p) {
      await p.getByText(/Buka Dashboard Andi/).click();
      await p.waitForURL('**/siswa');
      await p.getByRole('link', { name: /Ujian & Kuis/ }).first().click();
      await p.getByRole('button', { name: 'Mulai Kerjakan' }).first().click();
      await p.getByRole('button', { name: /^B\s/ }).click();
      await p.getByRole('button', { name: 'Selanjutnya' }).click();
      await p.getByRole('button', { name: /^B\s/ }).click();
      await p.getByText('2 dari 5 terjawab').waitFor();
      // service worker harus selesai menyimpan halamannya sebelum internet diputus
      await p.evaluate(() => navigator.serviceWorker.ready);
      await wait(p, 4000);
      await p.context().setOffline(true);
      await p.reload();
      await p.getByText('2 dari 5 terjawab').waitFor();
    },
  },
};

module.exports = { FLOWS };
