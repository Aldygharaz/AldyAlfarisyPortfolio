import { expect, test } from '@playwright/test';

test('3D layer never blocks clicks on content', async ({ page }) => {
  await page.goto('/');
  const has3d = await page
    .waitForFunction(() => document.documentElement.classList.contains('has-3d'), null, { timeout: 15000 })
    .then(() => true)
    .catch(() => false);
  test.skip(!has3d, 'WebGL tidak tersedia di browser tes ini');
  for (const sel of ['#hero a[href^="mailto:"]', 'article.demo-card h3 a', '#contact a[href^="mailto:"]']) {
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

test('without 3D all content and buttons stay', async ({ page }) => {
  await page.goto('/?no3d');
  await page.waitForTimeout(1500);
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('.dom-portrait')).toBeVisible();
  await expect(page.locator('article.demo-card')).toHaveCount(7);
  await expect(page.getByRole('link', { name: 'Send me your spreadsheet' }).first()).toBeVisible();
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('does not load 3D', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(2000);
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.locator('h1')).toBeVisible();
  });
  test('loads 3D only when asked with ?3d', async ({ page }) => {
    await page.goto('/?3d');
    await expect(page.locator('canvas')).toHaveCount(1, { timeout: 15000 });
  });
});

test('case study pages do not load 3D', async ({ page }) => {
  await page.goto('/work/crm');
  await page.waitForTimeout(1500);
  await expect(page.locator('canvas')).toHaveCount(0);
});
