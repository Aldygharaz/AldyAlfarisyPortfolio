import { expect, test, type Page } from '@playwright/test';

/*
 * Kontras yang benar-benar terlihat saat digulir. Axe hanya membaca CSS, jadi teks di atas kanvas 3D luput darinya.
 * 1. Semua teks yang tampil: latar sebenarnya dipotret tanpa teks, lalu dihitung (4,5:1, atau 3:1 untuk teks besar).
 * 2. Blok kalimat: tepinya harus terpisah minimal 3:1 dari piksel di sekelilingnya.
 */
async function audit(page: Page) {
  const boxes = await page.evaluate(() => {
    const out: { t: string; x: number; y: number; w: number; h: number; c: string; big: boolean }[] = [];
    const walk = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
    const bars = [...document.querySelectorAll('header.fixed, [data-tabs]')].map((e) => e.getBoundingClientRect());
    while (walk.nextNode()) {
      const node = walk.currentNode;
      const el = node.parentElement!;
      if (!node.textContent!.trim() || el.closest('script, .sr-only, [aria-hidden="true"], [data-tabs]') || !el.checkVisibility()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const s = getComputedStyle(el);
      for (const r of range.getClientRects()) {
        const y0 = Math.max(r.top, 58);
        const y1 = Math.min(r.bottom, innerHeight, ...bars.filter((b) => b.top > 100).map((b) => b.top - 1));
        if (y1 - y0 < 6 || r.width < 6 || r.right > innerWidth || r.left < 0) continue;
        if (bars.some((b) => b.top > 100 && b.bottom < innerHeight && r.bottom > b.top && r.top < b.bottom)) continue;
        const size = parseFloat(s.fontSize);
        out.push({ t: node.textContent!.trim().slice(0, 30), x: r.left, y: y0, w: r.width, h: y1 - y0, c: s.color, big: size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) });
      }
    }
    return out;
  });
  const rings = await page.evaluate(() =>
    [...document.querySelectorAll('.step-cell')].map((e) => e.getBoundingClientRect()).filter((r) => r.top > 70 && r.bottom < innerHeight - 14 && r.left > 12).map((r) => ({ x: r.left, y: r.top, w: r.width, h: r.height })),
  );
  // tombol WhatsApp melayang menutupi teks hanya sesaat selama digulir, jadi disembunyikan dari hitungan
  const hide = await page.addStyleTag({ content: '.wa { visibility: hidden !important } main * { color: transparent !important; text-decoration-color: transparent !important; transition: none !important }' });
  const png = (await page.screenshot()).toString('base64');
  await hide.evaluate((e) => (e as Element).remove());
  return page.evaluate(
    async ({ png, boxes, rings }) => {
      const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
      const k = img.width / innerWidth;
      const cv = new OffscreenCanvas(img.width, img.height);
      const g = cv.getContext('2d', { willReadFrequently: true })!;
      g.drawImage(img, 0, 0);
      const lin = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
      const lum = (r: number, gr: number, b: number) => 0.2126 * lin(r) + 0.7152 * lin(gr) + 0.0722 * lin(b);
      const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const read = (x: number, y: number, w: number, h: number) => {
        // dibatasi di dalam gambar: piksel di luar gambar terbaca hitam, dan teks di tepi layar jadi gagal palsu
        const x0 = Math.min(img.width - 1, Math.max(0, Math.round(x * k)));
        const y0 = Math.min(img.height - 1, Math.max(0, Math.round(y * k)));
        const x1 = Math.min(img.width, Math.max(x0 + 1, Math.round((x + w) * k)));
        const y1 = Math.min(img.height, Math.max(y0 + 1, Math.round((y + h) * k)));
        const d = g.getImageData(x0, y0, x1 - x0, y1 - y0).data;
        const out: number[] = [];
        for (let i = 0; i < d.length; i += 4) out.push(lum(d[i], d[i + 1], d[i + 2]));
        return out;
      };
      const bad: string[] = [];
      for (const b of boxes) {
        const [r, gr, bl] = b.c.match(/[\d.]+/g)!.map(Number);
        const fg = lum(r, gr, bl);
        const all = read(b.x, b.y, b.w, b.h).map((l) => ratio(fg, l)).sort((a, c) => a - c);
        const low = all[Math.floor(all.length * 0.01)];
        if (low < (b.big ? 3 : 4.5)) bad.push(`"${b.t}" ${low.toFixed(2)}:1`);
      }
      for (const r of rings) {
        // garis putih 4px di luar kotak, lalu sekelilingnya. Salah satu dari garis atau isi harus kontras dengan sekeliling.
        const fill = read(r.x + 4, r.y + 4, 4, 4)[0];
        const edge = read(r.x - 2.5, r.y + r.h / 2, 1, 1)[0];
        const around = [...read(r.x, r.y - 11, r.w, 3), ...read(r.x - 11, r.y, 3, r.h), ...read(r.x, r.y + r.h + 12, r.w - 20, 1)];
        const ok = around.filter((l) => Math.max(ratio(l, fill), Math.min(ratio(l, edge), ratio(edge, fill))) >= 3).length / around.length;
        if (ok < 0.98) bad.push(`tepi kalimat menyatu dengan latar (${Math.round(ok * 100)}%)`);
      }
      return bad;
    },
    { png, boxes, rings },
  );
}

for (const path of ['/?3d', '/id?3d']) {
  test(`teks terbaca di seluruh guliran ${path}`, async ({ page }, info) => {
    // 61 potret. Tanpa kartu grafis (CI) satu potret bisa makan beberapa detik.
    test.setTimeout(480_000);
    await page.goto(path);
    const ok = await page
      .waitForFunction(() => document.documentElement.classList.contains('has-3d'), null, { timeout: 20_000 })
      .then(() => true, () => false);
    test.skip(!ok, 'WebGL tidak tersedia di browser tes ini');
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const bad: string[] = [];
    const N = 60;
    for (let i = 0; i <= N; i++) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), (end * i) / N);
      await page.waitForTimeout(850);
      const found = await audit(page);
      for (const b of found) bad.push(`${Math.round((i / N) * 100)}%: ${b}`);
      // potret bukti, supaya kegagalan di CI bisa dilihat (diunggah sebagai artefak)
      if (found.length) await page.screenshot({ path: info.outputPath(`gulir-${Math.round((i / N) * 100)}.png`) });
    }
    expect(bad).toEqual([]);
  });
}

// Tes di atas bergantung pada waktu animasi. Ini versi pastinya: huruf tidak boleh menonjol keluar dari bidang di belakangnya.
for (const path of ['/?no3d', '/id?no3d']) {
  test(`teks demo muat di dalam bidangnya ${path}`, async ({ page }) => {
    await page.goto(path);
    const out = await page.evaluate(() => {
      const bad: string[] = [];
      for (const box of document.querySelectorAll('.demo-top, .demo-end, .tour .moment figcaption')) {
        const b = box.getBoundingClientRect();
        const r = document.createRange();
        r.selectNodeContents(box);
        for (const q of r.getClientRects()) if (q.top < b.top - 0.5 || q.bottom > b.bottom + 0.5) bad.push(box.textContent!.slice(0, 30));
      }
      return bad;
    });
    expect(out).toEqual([]);
  });
}
