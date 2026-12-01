import { expect, test } from '@playwright/test';
import { collectErrors, PAGES, PROJECTS, sideways, signInToDemo, solidPng, WIDTHS } from './site';

test.describe('every page', () => {
  for (const path of PAGES) {
    test(`${path} — one h1, no errors, every image described, nothing sideways`, async ({ page }) => {
      const errors = collectErrors(page);
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main')).toBeVisible();
      // Every image has an alternative text attribute (empty only when a link, a heading or a caption already names it).
      expect(await page.locator('img:not([alt])').count()).toBe(0);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        expect(await sideways(page), `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
      expect(errors).toEqual([]);
    });
  }
});

test('every page has its own title and description', async ({ page }) => {
  const titles = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    const title = await page.title();
    expect(title, path).toMatch(/Ashlar & Rowan/);
    titles.add(title);
    await expect(page.locator('meta[name="description"]'), path).toHaveAttribute('content', /.{30,}/);
  }
  expect(titles.size).toBe(PAGES.length);
});

test('a built page is drawn once: when nothing changed since the build, its live refresh changes nothing', async ({ page }) => {
  for (const path of ['/', `/projects/${PROJECTS[0]}/`, '/services/planting/', '/quote/']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-live-data', 'unchanged');
  }
});

test('an unknown address answers 404 with a "Page not found" page and the way back', async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.goto('/no-such-page/', { waitUntil: 'networkidle' });
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Home' }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('the menu works on a phone, marks the current page and closes again', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/about/');
  const menu = page.locator('.menu summary');
  await expect(menu).toBeVisible();
  await expect(page.locator('.nav-split').first()).toBeHidden();
  await menu.click();
  const about = page.locator('.menu-panel').getByRole('link', { name: 'About' });
  await expect(about).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.menu-panel').getByRole('link', { name: 'Request a quote' })).toBeVisible();
  await menu.click();
  await expect(about).toBeHidden();
  await menu.click();
  await page.locator('.menu-panel').getByRole('link', { name: 'Services' }).click();
  await expect(page).toHaveURL(/\/services\/$/);
});

test('the wide header splits the menu around the name', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('.menu')).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Services' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'More' }).getByRole('link', { name: 'Contact' })).toBeVisible();
  await expect(page.locator('header .masthead-cta')).toHaveText('Request a quote');
});

test('the Garden Year: seasons, a row per kind of work linked to its service, months in words', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const year = page.locator('#year');
  await expect(year.getByRole('heading', { level: 2, name: 'The garden year' })).toBeVisible();
  await expect(year.getByRole('heading', { level: 3 })).toHaveText(['Winter', 'Spring', 'Summer', 'Autumn']);
  const rows = year.locator('.cal-row');
  await expect(rows).toHaveCount(7);
  const terraces = rows.filter({ hasText: 'Terraces, paths & walls' });
  await expect(terraces).toContainText('Best months: Mar–Oct');
  // Mar–Oct: one bar of eight months.
  await expect(terraces.locator('.cal-bar')).toHaveCount(1);
  expect(await terraces.locator('.cal-bar').getAttribute('style')).toMatch(/--len: ?8\b/);
  // Nov–Mar runs over the new year: two bars.
  await expect(rows.filter({ hasText: 'Trees & bare-root hedges' }).locator('.cal-bar')).toHaveCount(2);
  // Today's month is marked once the page is interactive.
  const month = new Date().toLocaleString('en-GB', { month: 'long' });
  await expect(year.locator('.cal-today')).toContainText(month);
  await terraces.getByRole('link', { name: 'Terraces, paths & walls' }).click();
  await expect(page).toHaveURL(/\/services\/hard-landscaping\/$/);
  // The service page shows its own row.
  await expect(page.locator('.service-season .cal-row')).toHaveCount(1);
  await expect(page.locator('.service-season')).toContainText('Mar–Oct');
});

test('gardens: filtering by service, and the demonstration label on every garden', async ({ page }) => {
  await page.goto('/projects/', { waitUntil: 'networkidle' });
  await expect(page.locator('.garden-tile')).toHaveCount(PROJECTS.length);
  await expect(page.locator('.garden-tile .tag', { hasText: 'Demonstration' })).toHaveCount(PROJECTS.length);
  await page.getByRole('button', { name: 'Lawns & meadows' }).click();
  await expect(page.locator('.garden-tile')).toHaveCount(2);
  await expect(page.getByRole('status')).toHaveText('2 gardens shown');
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('.garden-tile')).toHaveCount(PROJECTS.length);
  await page.goto('/projects/pergola-deck-and-lawn/');
  await expect(page.getByText("Demonstration garden — stock photographs, not this business's own work.")).toBeVisible();
  await expect(page.locator('.garden-notes')).toContainText('Outdoor living');
});

test('the hero says its photograph is a demonstration until the owner uploads their own', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Demonstration photograph', { exact: true })).toBeVisible();
  await expect(page.locator('.hero-picture img')).toHaveAttribute('alt', /clipped hedges/);
});

test('before and after: an owner pairs two photos, and visitors get a slider that works with the keyboard', async ({ page }) => {
  // The bundled demo has no before/after (no genuine matching stock pair exists), so the owner adds
  // one in the demo dashboard — with two plain synthetic images, never unrelated photographs.
  await signInToDemo(page);
  await page.goto('/admin/#/projects');
  await page.getByRole('link', { name: /A wildflower meadow/ }).first().click();
  await page.locator('#sbe-photos input[type=file]').setInputFiles([
    { name: 'before.png', mimeType: 'image/png', buffer: await solidPng(640, 427, [168, 150, 132]) },
    { name: 'after.png', mimeType: 'image/png', buffer: await solidPng(640, 427, [61, 90, 58]) },
  ]);
  for (const [n, role] of [[2, 'Before'], [3, 'After']] as const) {
    await page.getByLabel(`Describe photo ${n}`).fill(`Test image ${role.toLowerCase()}`);
    await page.locator('#sbe-photos .sbe-image-card').nth(n - 1).getByLabel('Shows').selectOption({ label: role });
  }
  await page.getByRole('button', { name: 'Save photos' }).click();
  await expect(page.getByText('Photos saved')).toBeVisible();
  await page.goto('/projects/wildflower-meadow/', { waitUntil: 'networkidle' });
  const slider = page.getByRole('slider', { name: /Compare before and after/ });
  await expect(slider).toHaveValue('50');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('52');
  await expect(slider).toHaveAttribute('aria-valuetext', '52% before, 48% after');
  const clip = await page.locator('.before-after-before').evaluate((el) => getComputedStyle(el).clipPath);
  expect(clip).toContain('48%');
});

test('the demo is never indexed and says it is a demo on every page', async ({ page, request }) => {
  for (const path of ['/', '/services/planting/', '/quote/']) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
    await expect(page.getByRole('note').first()).toContainText('Demo website');
  }
  expect((await request.get('/sitemap.xml')).status()).toBe(404);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});
