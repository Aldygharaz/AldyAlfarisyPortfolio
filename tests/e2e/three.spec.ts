import { expect, test, type Page } from '@playwright/test';

async function ready(page: Page, path = '/') {
  await page.goto(path);
  const ok = await page
    .waitForFunction(() => document.documentElement.classList.contains('has-3d'), null, { timeout: 20000 })
    .then(() => true)
    .catch(() => false);
  test.skip(!ok, 'WebGL tidak tersedia di browser tes ini');
}

test('3D layer never blocks clicks on content', async ({ page }) => {
  await ready(page);
  for (const sel of ['#hero a[href^="https://wa.me"]', '.show-wall a', '.demo-card .btn', '[data-tabs] a', '#contact a[data-mail]']) {
    const el = page.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    const hit = await el.evaluate((node) => {
      const r = node.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !!top && (node === top || node.contains(top));
    });
    expect(hit, sel).toBe(true);
  }
});

test('hero text always sits on a light background while it scrolls away', async ({ page }) => {
  await ready(page);
  await page.addStyleTag({ content: '.hero-copy * { visibility: hidden !important }' });
  const bottom = await page.locator('.hero-copy').evaluate((el) => el.getBoundingClientRect().bottom);
  for (const part of [0, 0.35, 0.7, 0.92]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), (bottom - 56) * part);
    await page.waitForTimeout(1200);
    const box = (await page.locator('.hero-copy > p').boundingBox())!;
    const y = Math.max(60, box.y);
    const height = box.y + box.height - y;
    if (height < 4) continue;
    const png = await page.screenshot({ clip: { x: box.x, y, width: box.width, height } });
    // piksel paling gelap di belakang teks harus tetap memberi kontras 4,5:1 terhadap warna teks (--ink)
    const worst = await page.evaluate(async (b64) => {
      const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      const c = new OffscreenCanvas(img.width, img.height);
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, img.width, img.height).data;
      const lin = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
      let min = 1;
      for (let i = 0; i < d.length; i += 4) min = Math.min(min, 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]));
      const ink = 0.2126 * lin(0x0b) + 0.7152 * lin(0x1f) + 0.0722 * lin(0x3a);
      return (min + 0.05) / (ink + 0.05);
    }, png.toString('base64'));
    expect(worst, `gulir ${part}`).toBeGreaterThanOrEqual(4.5);
  }
});

test('the shop opens into three rooms within one screen of scroll, and closes again', async ({ page }) => {
  await ready(page);
  const story = page.locator('.story');
  const shop = page.locator('.shop');
  await expect(shop).toHaveAttribute('data-ready', '');
  await expect(shop).not.toHaveAttribute('data-open');
  await expect(page.locator('#hero .hero-note')).toHaveCSS('opacity', '1');
  const far = await shop.evaluate((el) => el.getBoundingClientRect().top + scrollY);
  expect(far).toBeLessThan(page.viewportSize()!.height * 1.35);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), far);
  await expect(shop).toHaveAttribute('data-open', '', { timeout: 30_000 });
  // ajakan di hero tidak lewat di atas toko yang membuka
  await expect(story).toHaveAttribute('data-moved', '');
  // digulir balik saat masih di dalam ruangan: keluar dulu, lalu tokonya menutup
  await page.getByRole('button', { name: 'Back office' }).click();
  await expect(shop).toHaveAttribute('data-in', '');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(shop).not.toHaveAttribute('data-open', '', { timeout: 30_000 });
  await expect(shop).not.toHaveAttribute('data-in');
  await expect(story).not.toHaveAttribute('data-moved', '', { timeout: 30_000 });
});

test('scene stops drawing when nothing changes', async ({ page }) => {
  test.setTimeout(100_000);
  await page.addInitScript(() => {
    const w = window as unknown as { draws: number };
    w.draws = 0;
    const orig = WebGL2RenderingContext.prototype.drawElementsInstanced;
    WebGL2RenderingContext.prototype.drawElementsInstanced = function (...a) {
      w.draws++;
      return orig.apply(this, a);
    };
    const shop = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...a) {
      w.draws++;
      return shop.apply(this, a);
    };
  });
  await ready(page);
  // Kartu grafis perangkat lunak (CI) butuh puluhan detik untuk animasi pembuka, karena langkah per frame dibatasi.
  // Yang diperiksa: scene benar-benar berhenti, bukan seberapa cepat ia selesai.
  const draws = () => page.evaluate(() => (window as unknown as { draws: number }).draws);
  let last = -1;
  await expect
    .poll(
      async () => {
        const now = await draws();
        const still = now > 0 && now === last;
        last = now;
        return still;
      },
      { timeout: 60_000, intervals: [1500] },
    )
    .toBe(true);
  await page.waitForTimeout(2000);
  expect(await draws()).toBe(last);
});

test('the rooms open by tab, by tap and close again, then rest', async ({ page }) => {
  test.setTimeout(100_000);
  await ready(page);
  // yang hanya membaca hero tidak mengunduh layar demo yang tajam
  expect(await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => /\/demos\/.*\/poster\.webp/.test(e.name)).map((e) => e.name))).toEqual([]);
  const shop = page.locator('.shop');
  await page.evaluate(() => document.querySelector('.shop')!.scrollIntoView({ behavior: 'instant' }));
  await expect(shop).toHaveAttribute('data-open', '', { timeout: 60_000 });
  // tiap ruangan punya papan ajakan yang terlihat utuh, tidak bertumpuk, dan duduk di ruangannya
  await expect(shop).toHaveAttribute('data-at', '-1', { timeout: 60_000 });
  const doors = shop.locator('[data-door]');
  const spots = [];
  for (const door of await doors.all()) {
    await expect(door).toBeInViewport({ ratio: 0.99 });
    spots.push((await door.boundingBox())!);
  }
  for (const [a, b] of [[0, 1], [1, 2]]) expect(spots[a].x + spots[a].width <= spots[b].x || spots[a].y + spots[a].height <= spots[b].y).toBe(true);
  expect(Math.min(...spots.map((s) => s.height))).toBeGreaterThanOrEqual(44);
  for (const [i, name] of ['Front desk', 'Shop counter', 'Back office'].entries()) {
    await page.getByRole('button', { name }).click();
    await expect(shop).toHaveAttribute('data-at', String(i), { timeout: 30_000 });
    await expect(page.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
    await expect(shop.locator('li[data-on]')).toHaveCount(1);
    await expect(shop.locator('li').nth(i).getByRole('link')).toBeInViewport({ ratio: 0.99 });
  }
  await expect.poll(() => shop.evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(3);
  await page.keyboard.press('Escape');
  await expect(shop).toHaveAttribute('data-at', '-1', { timeout: 30_000 });
  await expect(page.getByRole('button', { name: 'Back office Step inside' })).toBeFocused();
  await expect(shop.locator('h2')).toBeVisible();
  // ruangan tengah diketuk langsung
  const box = (await page.locator('.walk canvas').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.62);
  await expect(shop).toHaveAttribute('data-at', '1', { timeout: 30_000 });
});

test('a room stays open when its button is pressed while the page is still moving away', async ({ page }) => {
  test.setTimeout(100_000);
  await ready(page);
  const shop = page.locator('.shop');
  await page.evaluate(() => document.querySelector('.shop')!.scrollIntoView({ behavior: 'instant' }));
  await expect(shop).toHaveAttribute('data-at', '-1', { timeout: 60_000 });
  await page.evaluate(() => {
    window.scrollBy({ top: -innerHeight * 0.7, behavior: 'instant' });
    document.querySelector<HTMLElement>('[data-door="1"]')!.click();
  });
  await expect(shop).toHaveAttribute('data-at', '1', { timeout: 30_000 });
  // kembali ke hero tetap menutup ruangannya, tanpa menunggu
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(shop).not.toHaveAttribute('data-in', '');
});

test('the rooms fall back to pictures when they cannot load', async ({ page }) => {
  await page.route('**/shop/rooms.bin', (r) => r.abort());
  await ready(page);
  await page.locator('.shop').scrollIntoViewIfNeeded();
  await expect(page.locator('.shop')).toHaveClass(/flat/, { timeout: 30_000 });
  await expect(page.locator('.shop li img').first()).toBeVisible();
  await expect(page.locator('.shop li a')).toHaveCount(3);
  await expect(page.locator('.hero-figure img')).toBeVisible();
});

test('the room in How I work is built one step at a time', async ({ page }) => {
  test.setTimeout(100_000);
  await ready(page);
  const how = page.locator('#how');
  await page.evaluate(() => document.getElementById('how')!.scrollIntoView({ behavior: 'instant' }));
  await expect(how).toHaveAttribute('data-ready', '', { timeout: 60_000 });
  for (const i of [0, 1, 2, 3, 0]) {
    await page.evaluate((i) => {
      const r = document.querySelectorAll('#how [data-text]')[i].getBoundingClientRect();
      window.scrollTo({ top: r.top + scrollY + (innerWidth >= 900 ? r.height / 2 - innerHeight * 0.52 : r.height + 84 - innerHeight), behavior: 'instant' });
    }, i);
    await expect(how).toHaveAttribute('data-at', `${i}.00`, { timeout: 30_000 });
    await expect(how.locator('h3').nth(i)).toBeInViewport({ ratio: 0.99 });
  }
});

test('POS EVO comes first, fits one screen, and its internet switch plays the story', async ({ page, isMobile }) => {
  test.setTimeout(100_000);
  await ready(page);
  const pos = page.locator('#demo-pos-evo');
  await page.getByRole('navigation', { name: 'Demos by problem' }).getByRole('link').first().evaluate((a) => (a as HTMLElement).click());
  await expect(pos).toHaveAttribute('data-ready', '', { timeout: 60_000 });
  await expect(pos.getByRole('heading', { name: 'Keep selling when the internet drops' })).toBeInViewport();
  await expect(pos.getByRole('button')).toBeInViewport({ ratio: 0.99 });
  await expect(pos.getByRole('link', { name: /Try it in 3 steps/ })).toHaveAttribute('href', '/work/pos-evo#try');
  if (!isMobile) await expect(pos.getByRole('link', { name: /Try it in 3 steps/ })).toBeInViewport({ ratio: 0.99 });
  expect(await pos.evaluate((el) => el.getBoundingClientRect().height / innerHeight)).toBeLessThanOrEqual(1);
  for (const [name, at, says] of [['Turn it off', '2.00', 'receipt still comes out'], ['Turn it on', '3.00', 'Google Sheet'], ['Turn it off', '2.00', 'receipt still comes out']]) {
    await pos.getByRole('button', { name }).click();
    await expect(pos).toContainText(says);
    await expect(pos).toHaveAttribute('data-at', at, { timeout: 30_000 });
  }
});

test('the internet switch still works with pictures when the room cannot load', async ({ page }) => {
  await page.route('**/shop/pos.bin', (r) => r.abort());
  await ready(page);
  const pos = page.locator('#demo-pos-evo');
  await pos.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(pos).toHaveClass(/flat/, { timeout: 30_000 });
  await expect(pos.locator('img')).toBeVisible();
  await pos.getByRole('button', { name: 'Turn it off' }).click();
  await expect(pos.locator('img')).toHaveAttribute('src', '/story/pos-3.webp');
  await expect.poll(() => pos.locator('img').evaluate((n: HTMLImageElement) => n.naturalWidth)).toBeGreaterThan(0);
});

test('How I work falls back to pictures when the room cannot load', async ({ page }) => {
  await page.route('**/shop/work.bin', (r) => r.abort());
  await ready(page);
  await page.evaluate(() => document.getElementById('how')!.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('#how')).toHaveClass(/flat/, { timeout: 30_000 });
  await expect(page.locator('#how li img').first()).toBeVisible();
});

test('the rooms scroll away with their section, never cut by the wall', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.scrollTo({ top: document.getElementById('showcase')!.getBoundingClientRect().top + scrollY - innerHeight / 2, behavior: 'instant' }));
  const gap = await page.evaluate(() => document.querySelector('.walk canvas')!.getBoundingClientRect().bottom - document.getElementById('showcase')!.getBoundingClientRect().top);
  expect(Math.abs(gap)).toBeLessThanOrEqual(1);
});

test('without 3D all content and pictures stay', async ({ page }) => {
  await page.goto('/?no3d');
  await page.waitForTimeout(1500);
  await expect(page.locator('html')).not.toHaveClass(/want-3d|has-3d/);
  // toko di hero tampil sebagai gambar diam, foto About tetap ada
  await expect.poll(() => page.locator('.hero-figure img').evaluate((n: HTMLImageElement) => n.naturalWidth)).toBeGreaterThan(0);
  for (const img of await page.locator('.about-photo').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate((n: HTMLImageElement) => n.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator('.shop li img')).toHaveCount(3);
  for (const img of await page.locator('.shop li img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((n: HTMLImageElement) => n.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator('.how li img, .pos img')).toHaveCount(5); // How I work dan POS
  for (const img of await page.locator('.how li img, .pos img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((n: HTMLImageElement) => n.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator('article.demo-card')).toHaveCount(2);
  for (const img of await page.locator('[data-screen] img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate((n: HTMLImageElement) => n.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.getByRole('link', { name: 'Chat on WhatsApp' }).first()).toBeVisible();
});

test('falls back to still pictures when the 3D chunk fails', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (fn, self, args) => (String(args[0]).startsWith('webgl') ? null : Reflect.apply(fn, self, args)),
    });
  });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/want-3d/, { timeout: 15000 });
  await expect(page.locator('.shop li img').first()).toBeVisible();
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('does not load 3D', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(2000);
    await expect(page.locator('html')).not.toHaveClass(/want-3d|has-3d/);
    await expect(page.locator('h1')).toBeVisible();
  });
  test('loads 3D only when asked with ?3d', async ({ page }) => {
    await ready(page, '/?3d');
    await expect(page.locator('.stage canvas')).toBeVisible();
  });
});

test('case study pages do not load 3D', async ({ page }) => {
  await page.goto('/work/crm');
  await page.waitForTimeout(1500);
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('sheet tabs jump to their demo, with the result readable', async ({ page }) => {
  test.setTimeout(60_000);
  await ready(page);
  await page.locator('#work').scrollIntoViewIfNeeded();
  for (const [name, id] of [['Bad shifts', 'hrms'], ['Double booking', 'sanctuary']]) {
    const tab = page.getByRole('navigation', { name: 'Demos by problem' }).getByRole('link', { name });
    await tab.focus();
    await page.keyboard.press('Enter');
    await expect(tab).toHaveAttribute('aria-current', 'true', { timeout: 8000 });
    const demo = page.locator(`#demo-${id}`);
    await expect(demo.locator('.demo-title')).toBeInViewport({ ratio: 0.99 });
    // tanpa kartu grafis, lompatan pertama menunggu meja selesai disiapkan
    await expect(demo.locator('[data-screen][data-landed] img')).toBeInViewport({ ratio: 0.9, timeout: 15_000 });
    await expect.poll(() => demo.locator('img').evaluate((n) => getComputedStyle(n).opacity)).toBe('1');
  }
});

test('demo section stays short and each demo explains itself', async ({ page, isMobile }) => {
  await page.goto('/?no3d');
  // tur tiga working demo saja; galeri design prototype punya anggarannya sendiri
  const [tall, gallery] = await page.evaluate(() => {
    const more = document.getElementById('demo-more')!.getBoundingClientRect().height;
    return [(document.getElementById('work')!.getBoundingClientRect().height - more) / innerHeight, more / innerHeight];
  });
  expect(tall).toBeLessThanOrEqual(isMobile ? 6 : 5.5);
  expect(gallery).toBeLessThanOrEqual(isMobile ? 6.5 : 3.5);
  for (const card of await page.locator('article.demo-card').all()) {
    await card.scrollIntoViewIfNeeded();
    // satu tujuan saja, yaitu langkah mencobanya
    await expect(card.getByRole('link')).toHaveCount(1);
    await expect(card.getByRole('link')).toHaveAttribute('href', /\/work\/[a-z-]+#try$/);
    const pic = (await card.locator('[data-screen]').boundingBox())!;
    const mark = (await card.locator('.mark:visible').boundingBox())!;
    expect(mark.x).toBeGreaterThanOrEqual(pic.x);
    expect(mark.y).toBeGreaterThanOrEqual(pic.y);
    expect(mark.x + mark.width).toBeLessThanOrEqual(pic.x + pic.width + 1);
    expect(mark.y + mark.height).toBeLessThanOrEqual(pic.y + pic.height + 1);
  }
});

test('menu links land on a finished scene with its heading visible', async ({ page }) => {
  await ready(page);
  for (const id of ['work', 'how', 'about', 'contact']) {
    await page.evaluate((h) => (location.hash = h), id);
    await page.waitForTimeout(2500);
    await expect(page.locator(`#${id}-title`), id).toBeInViewport({ ratio: 0.9 });
  }
});

test('the menu marks the section being read', async ({ page, isMobile }) => {
  test.skip(isMobile, 'menu HP tersembunyi di balik tombol Menu');
  await page.goto('/?no3d');
  for (const id of ['work', 'how', 'about', 'contact']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ block: 'start', behavior: 'instant' }), id);
    await expect(page.locator(`header a[data-spy="${id}"]`)).toHaveAttribute('data-on', '');
    await expect(page.locator('header a[data-on]')).toHaveCount(1);
  }
});
