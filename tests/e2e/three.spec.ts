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
  for (const sel of ['#hero a[href^="mailto:"]', '.demo-card .btn', '[data-tabs] a', '#contact a[href^="mailto:"]']) {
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

test('hero text always sits on blue while it scrolls away', async ({ page }) => {
  await ready(page);
  await page.addStyleTag({ content: '.hero-copy *, .step-cell { visibility: hidden !important }' });
  const bottom = await page.locator('.hero-copy').evaluate((el) => el.getBoundingClientRect().bottom);
  for (const part of [0, 0.35, 0.7, 0.92]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), (bottom - 56) * part);
    await page.waitForTimeout(1200);
    const box = (await page.locator('.hero-copy > p').boundingBox())!;
    const y = Math.max(60, box.y);
    const height = box.y + box.height - y;
    if (height < 4) continue;
    const png = await page.screenshot({ clip: { x: box.x, y, width: box.width, height } });
    // piksel paling terang di belakang teks harus tetap memberi kontras 4,5:1 terhadap putih
    const worst = await page.evaluate(async (b64) => {
      const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      const c = new OffscreenCanvas(img.width, img.height);
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, img.width, img.height).data;
      const lin = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
      let max = 0;
      for (let i = 0; i < d.length; i += 4) max = Math.max(max, 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]));
      return 1.05 / (max + 0.05);
    }, png.toString('base64'));
    expect(worst, `gulir ${part}`).toBeGreaterThanOrEqual(4.5);
  }
});

test('scene stops drawing when nothing changes', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { draws: number };
    w.draws = 0;
    const orig = WebGL2RenderingContext.prototype.drawElementsInstanced;
    WebGL2RenderingContext.prototype.drawElementsInstanced = function (...a) {
      w.draws++;
      return orig.apply(this, a);
    };
  });
  await ready(page);
  await page.waitForTimeout(6000);
  const a = await page.evaluate(() => (window as unknown as { draws: number }).draws);
  await page.waitForTimeout(1500);
  const b = await page.evaluate(() => (window as unknown as { draws: number }).draws);
  expect(a).toBeGreaterThan(0);
  expect(b).toBe(a);
});

test('without 3D all content and pictures stay', async ({ page }) => {
  await page.goto('/?no3d');
  await page.waitForTimeout(1500);
  await expect(page.locator('html')).not.toHaveClass(/want-3d|has-3d/);
  await expect(page.locator('.dom-portrait:visible')).toHaveCount(1);
  await expect(page.locator('.step-still img')).toHaveCount(3);
  for (const img of await page.locator('.step-still img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((n: HTMLImageElement) => n.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator('article.demo-card')).toHaveCount(7);
  await expect(page.getByRole('link', { name: 'Send me your spreadsheet' }).first()).toBeVisible();
});

test('falls back to still pictures when the 3D chunk fails', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (fn, self, args) => (String(args[0]).startsWith('webgl') ? null : Reflect.apply(fn, self, args)),
    });
  });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/want-3d/, { timeout: 15000 });
  await expect(page.locator('.step-still').first()).toBeVisible();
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

test('sheet tabs jump to their demo and mark it', async ({ page }) => {
  await ready(page);
  for (const [name, id] of [['CRM', 'crm'], ['POS EVO', 'pos-evo'], ['KAVANA', 'kavana']]) {
    const tab = page.getByRole('navigation', { name: 'Demos' }).getByRole('link', { name });
    if (id === 'crm') await page.locator('#work').scrollIntoViewIfNeeded();
    await tab.focus();
    await page.keyboard.press('Enter');
    await expect(tab).toHaveAttribute('aria-current', 'true', { timeout: 8000 });
    await expect(page.locator(`#demo-${id} .btn`)).toBeInViewport({ ratio: 1 });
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
