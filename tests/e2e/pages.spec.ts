import { expect, test } from '@playwright/test';
import { ROUTES, SLUGS } from '../routes';

for (const route of ROUTES) {
  test(`loads ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      // /_vercel/* hanya ada di Vercel, bukan di server lokal
      if (r.status() >= 400 && !r.url().includes('/_vercel/') && !r.url().endsWith(route)) errors.push(`${r.status()} ${r.url()}`);
    });
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    const lang = route.startsWith('/id') ? 'id' : 'en';
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toMatch(/^https:\/\/www\.aldyalfarisy\.xyz/);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
    const body = await page.locator('body').innerText();
    expect(body).not.toContain('[N]');
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });
}

test('home shows seven demo cards, each labeled demo', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('article.demo-card');
  await expect(cards).toHaveCount(7);
  for (let i = 0; i < 7; i++) await expect(cards.nth(i)).toContainText('Demo');
});

test('language switch keeps the same case study', async ({ page }) => {
  await page.goto('/work/hrms');
  await page.locator('header a[hreflang="id"]').click();
  await expect(page).toHaveURL(/\/id\/karya\/hrms$/);
  await page.locator('header a[hreflang="en"]').click();
  await expect(page).toHaveURL(/\/work\/hrms$/);
});

test('primary CTA opens email with a subject', async ({ page }) => {
  await page.goto('/');
  const href = await page.getByRole('link', { name: 'Send me your spreadsheet' }).first().getAttribute('href');
  expect(href).toMatch(/^mailto:aldyalfarisy24@gmail\.com\?subject=/);
});

test('every case study links to its live demo', async ({ page }) => {
  for (const slug of SLUGS) {
    await page.goto(`/work/${slug}`);
    const href = await page.getByRole('link', { name: /Open the live demo/ }).getAttribute('href');
    expect(href).toMatch(/^https:\/\/([a-z]+\.aldyalfarisy\.my\.id|sokaraaccountingdemo\.netlify\.app)\//);
  }
});

test('unknown route renders level not found', async ({ page }) => {
  const res = await page.goto('/does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Level not found');
});

test('no horizontal overflow', async ({ page }) => {
  for (const route of ['/', '/id', '/work/accounting']) {
    await page.goto(route);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
});
