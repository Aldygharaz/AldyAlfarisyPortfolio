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
};

module.exports = { FLOWS };
