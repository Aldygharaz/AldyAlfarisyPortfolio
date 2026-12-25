import { expect, test } from '@playwright/test';
import { DEMOS } from '../../content/demos';
import { PROTOS, ROUTES, SLUGS } from '../routes';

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

test('home shows three working demos and seven design prototypes, each labeled', async ({ page }) => {
  await page.goto('/');
  const demos = page.locator('#demo-pos-evo, article.demo-card'); // POS punya ceritanya sendiri
  await expect(demos).toHaveCount(3);
  for (let i = 0; i < 3; i++) await expect(demos.nth(i)).toContainText('Working demo');
  const protos = page.locator('.proto');
  await expect(protos).toHaveCount(7);
  await expect(page.locator('#demo-more')).toContainText(/design prototypes/); // sekali untuk semuanya, tidak diulang di tiap karya
});

test('the wall after the rooms shows all ten works, each labeled and opening', async ({ page, request }) => {
  for (const [route, work] of [['/?no3d', '/work/'], ['/id?no3d', '/id/karya/']]) {
    await page.goto(route);
    const tiles = page.locator('.story + #showcase .show-wall a');
    await expect(tiles).toHaveCount(10);
    await expect(tiles.filter({ hasText: 'Working demo' })).toHaveCount(3);
    await expect(tiles.filter({ hasText: 'Design prototype' })).toHaveCount(7);
    const hrefs = await tiles.evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
    expect(hrefs.sort()).toEqual([...SLUGS.map((s) => work + s), ...PROTOS.map((s) => `/prototypes/${s}/`)].sort());
    for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
    await expect(tiles.locator('img')).toHaveCount(10); // dimuat setelah judul tercatat
    for (const img of await tiles.locator('img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((n: HTMLImageElement) => n.naturalWidth)).toBeGreaterThan(0);
    }
    // nama dan label tidak terpotong tepi layar, walaupun dindingnya miring
    const cut = await tiles.locator('b, i').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().left < 0 || e.getBoundingClientRect().right > innerWidth).map((e) => e.textContent));
    expect(cut).toEqual([]);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('Indonesian pages are marked as Indonesian', async ({ page }) => {
    for (const route of ['/id', '/id/karya/hrms']) {
      await page.goto(route);
      await expect(page.locator('html')).toHaveAttribute('lang', 'id');
    }
  });
  test('icon-only links still show their icon', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('footer .social use')).toHaveCount(3);
    await expect(page.locator('a.wa use')).toHaveCount(1);
  });
  test('the wall still has its pictures and links', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.show-wall a')).toHaveCount(10);
    await expect(page.locator('.show-wall img')).toHaveCount(10);
  });
});

test('each prototype opens with the bar back to the portfolio', async ({ page }) => {
  for (const slug of PROTOS) {
    const errors: string[] = [];
    page.removeAllListeners('pageerror');
    page.on('pageerror', (e) => errors.push(`${slug}: ${e.message}`));
    const res = await page.goto(`/prototypes/${slug}/`);
    expect(res?.status()).toBe(200);
    const back = page.locator('#lvl-proto a');
    await expect(back).toHaveText('Back to portfolio');
    await expect(back).toHaveAttribute('href', '/#work');
    await expect(page.locator('#lvl-proto')).toContainText('Design prototype');
    expect(errors).toEqual([]);
  }
});

test('hero promises, and how I work never counts in weeks', async ({ page }) => {
  for (const [route, promises] of [
    ['/?no3d', ['First version in 3 days', 'Price and features in writing first', 'Free bug fixes for 30 days']],
    ['/id?no3d', ['Versi pertama dalam 3 hari', 'Harga dan isinya tertulis di awal', 'Error diperbaiki gratis 30 hari']],
  ] as const) {
    await page.goto(route);
    const items = page.locator('#hero .hero-promises li');
    await expect(items).toHaveText([...promises]);
    await expect(page.locator('#hero .hero-note a')).toHaveAttribute('href', '#levelup');
    await expect(page.locator('#how')).not.toContainText(/week|minggu/i);
    await expect(page.locator('#about .trust li')).toHaveCount(4);
  }
});

test('the questions before contact are answered in the open, in both languages', async ({ page }) => {
  for (const [route, deposit, hosting] of [['/?no3d', /deposit/, /first year of hosting is included/], ['/id?no3d', /DP dulu/, /hosting tahun pertama sudah termasuk/]] as const) {
    await page.goto(route);
    const ask = page.locator('#ask');
    await expect(page.locator('#ask + #contact')).toHaveCount(1);
    await expect(ask.locator('dt')).toHaveCount(5);
    for (const dd of await ask.locator('dd').all()) await expect(dd).toBeVisible();
    await expect(ask).toContainText(deposit);
    await expect(ask).toContainText(hosting);
  }
});

test('language switch keeps the same case study', async ({ page }) => {
  await page.goto('/work/hrms');
  await expect(page.locator('header .lang > *')).toHaveText(['EN', 'ID']);
  await expect(page.locator('header .lang [aria-current]')).toHaveText('EN');
  await page.locator('header a[hreflang="id"]').click();
  await expect(page).toHaveURL(/\/id\/karya\/hrms$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await page.locator('header a[hreflang="en"]').click();
  await expect(page).toHaveURL(/\/work\/hrms$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('every icon exists, is hidden from screen readers, and each work has its own', async ({ page, request }) => {
  const sprite = await (await request.get('/icons.svg')).text();
  for (const route of ['/?no3d', '/id?no3d', '/work/hrms']) {
    await page.goto(route);
    await expect(page.locator('svg.ico:not(:has(use))')).toHaveCount(0); // gambarnya diminta setelah judul tercatat
    const icons = await page.locator('svg.ico').evaluateAll((all) => all.map((s) => ({ href: s.querySelector('use')!.getAttribute('href')!, hidden: s.getAttribute('aria-hidden') })));
    expect(icons.length).toBeGreaterThanOrEqual(5); // studi kasus: tombol WhatsApp, melayang, tiga sosmed
    for (const { href, hidden } of icons) {
      expect(sprite).toContain(`<symbol id="${href.replace('/icons.svg#', '')}"`);
      expect(hidden).toBe('true');
    }
  }
  await page.goto('/?no3d');
  await expect(page.locator('.show-wall b use')).toHaveCount(10);
  const works = await page.locator('.show-wall b use').evaluateAll((all) => all.map((u) => u.getAttribute('href')));
  expect(new Set(works).size).toBe(10);
  for (const name of ['LinkedIn', 'YouTube', 'GitHub']) await expect(page.locator('footer').getByRole('link', { name, exact: true })).toBeVisible();
});

test('the WhatsApp button is on every page and never covers the footer links or the sheet tabs', async ({ page }) => {
  for (const route of ROUTES) {
    await page.goto(route);
    const wa = page.locator('a.wa');
    await expect(wa).toHaveAttribute('href', /^https:\/\/wa\.me\/6281410538887\?text=/);
    await expect(wa).toHaveAccessibleName(/WhatsApp/);
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      await expect(wa).toBeInViewport({ ratio: 0.99 });
      const covered = await page.evaluate(() => {
        const w = document.querySelector('a.wa')!.getBoundingClientRect();
        return [...document.querySelectorAll('footer a:not(.wa), footer p')].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.right > w.left && r.left < w.right && r.bottom > w.top && r.top < w.bottom;
        }).map((e) => e.textContent);
      });
      expect(covered, `${route} ${width}`).toEqual([]);
    }
  }
  await page.goto('/?no3d');
  await page.setViewportSize({ width: 1440, height: 900 });
  // terbuka di awal halaman, melipat jadi lingkaran saat digulir, terbuka lagi saat difokus
  const width = () => page.locator('a.wa').evaluate((e) => e.getBoundingClientRect().width);
  await expect.poll(width).toBeGreaterThan(200);
  await page.evaluate(() => scrollTo({ top: 1200, behavior: 'instant' }));
  await expect.poll(width).toBeLessThan(80);
  await page.keyboard.press('Shift+Tab');
  await page.locator('a.wa').focus();
  await expect.poll(width).toBeGreaterThan(200);
  await page.locator('a.wa').blur();
  await page.locator('#demo-hrms').scrollIntoViewIfNeeded();
  const [w, tabs] = await Promise.all([page.locator('a.wa').boundingBox(), page.locator('[data-tabs]').boundingBox()]);
  expect(w!.y + w!.height).toBeLessThanOrEqual(tabs!.y);
});

test('primary CTA opens WhatsApp with a message', async ({ page }) => {
  await page.goto('/');
  const href = await page.getByRole('link', { name: 'Chat on WhatsApp' }).first().getAttribute('href');
  expect(href).toMatch(/^https:\/\/wa\.me\/6281410538887\?text=/);
});

test('every case study gives three steps and the demo, unless the demo is down', async ({ page }) => {
  for (const slug of SLUGS) {
    await page.goto(`/work/${slug}`);
    const open = page.locator('#try').getByRole('link', { name: /Open the demo/ });
    if (DEMOS.find((d) => d.slug === slug)!.down) {
      await expect(open).toHaveCount(0);
      await expect(page.locator('#try')).toContainText('being fixed');
      continue;
    }
    await expect(page.locator('#try ol li')).toHaveCount(3);
    const href = await open.getAttribute('href');
    expect(href).toMatch(/^https:\/\/[a-z]+\.aldyalfarisy\.my\.id\//);
  }
});

test('unknown route renders level not found', async ({ page }) => {
  const res = await page.goto('/does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
});

test('no horizontal overflow at any width', async ({ page }) => {
  for (const route of ['/?no3d', '/id?no3d', '/work/hrms', '/id/karya/sanctuary']) {
    await page.goto(route);
    for (const width of [320, 360, 480, 640, 768, 900, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const wide = await page.evaluate(() =>
        // gambar di dinding hasil memang keluar dari tepi layar, tapi nama dan labelnya tidak boleh
        [...document.querySelectorAll('h1, h2, h3, p, a, li, .show-wall b, .show-wall i')]
          .filter((el) => !el.closest('.sr-only, .skip-link, [hidden], [data-tabs]') && !el.matches('.show-wall a, .show-wall li') && el.getBoundingClientRect().right > innerWidth + 1)
          .map((el) => el.textContent?.slice(0, 40)),
      );
      expect(wide, `${route} ${width}`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${route} ${width}`).toBeLessThanOrEqual(0);
    }
  }
});

test('mobile menu opens, closes with Escape, and reaches every section', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'menu hanya ada di layar kecil');
  await page.goto('/?no3d');
  const button = page.getByRole('button', { name: 'Menu' });
  await button.click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mobile-menu')).toBeHidden();
  await expect(button).toBeFocused();
  for (const id of ['work', 'how', 'about', 'contact']) {
    await button.click();
    await page.locator(`#mobile-menu a[href$="#${id}"]`).click();
    await expect(page.locator('#mobile-menu')).toBeHidden();
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
});

test('tap targets in header, footer and cards are at least 44px', async ({ page }) => {
  await page.goto('/?no3d');
  const small = await page.evaluate(() =>
    [...document.querySelectorAll('header a, header button, footer a, .demo-card a, .show-wall a, .proto a.more-link, [data-tabs] a, #hero a, #contact a, #about a')]
      .filter((el) => (el as HTMLElement).offsetParent !== null || getComputedStyle(el).position === 'fixed')
      .map((el) => ({ t: el.textContent, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && (r.height < 44 || r.width < 44))
      .map(({ t, r }) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`),
  );
  expect(small).toEqual([]);
});

test('share images exist', async ({ page, request }) => {
  for (const route of ['/', '/id', ...SLUGS.map((s) => `/work/${s}`)]) {
    await page.goto(route);
    const url = await page.locator('meta[property="og:image"]').getAttribute('content');
    const res = await request.get(new URL(url!).pathname);
    expect(res.status(), url!).toBe(200);
  }
});
