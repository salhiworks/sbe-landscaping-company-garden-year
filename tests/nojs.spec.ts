import { expect, test } from '@playwright/test';
import { PAGES } from './site';

// Search engines and visitors without JavaScript get complete pages.
test.use({ javaScriptEnabled: false });

test.describe('without JavaScript', () => {
  for (const path of PAGES) {
    test(`${path} is readable and linked`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).not.toBeEmpty();
      await expect(page.locator('header nav').first().getByRole('link', { name: 'Services' })).toHaveCount(1);
      await expect(page.locator('footer')).toContainText('Privacy and your request');
      // Text, not an empty shell waiting for a script.
      expect((await page.locator('main').innerText()).length).toBeGreaterThan(200);
      // Every link inside the page leads somewhere real (no "#" placeholders).
      expect(await page.locator('main a[href="#"], main a:not([href])').count()).toBe(0);
    });
  }

  test('the request page offers the phone and email instead of a form that cannot work', async ({ page }) => {
    await page.goto('/quote/');
    await expect(page.getByText('The request form needs JavaScript')).toBeVisible();
    await expect(page.getByRole('link', { name: /phone \(0131 496 0275\)/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /email \(studio@ashlar-rowan\.example\)/ })).toBeVisible();
    await expect(page.getByText('Loading the form…')).toBeHidden();
  });

  test('a service page carries its description, its price, what is included and when it is done', async ({ page }) => {
    await page.goto('/services/garden-design/');
    await expect(page.getByRole('heading', { level: 1, name: 'Garden design' })).toBeVisible();
    await expect(page.getByText('From £950')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Included' })).toBeVisible();
    await expect(page.getByText('A measured survey of the garden')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'When it is done' })).toBeVisible();
    await expect(page.locator('.service-season')).toContainText('All year');
  });

  test('the Garden Year is complete without JavaScript (only today’s marker waits for it)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#year .cal-row')).toHaveCount(7);
    await expect(page.locator('#year .cal-bar').first()).toBeVisible();
    await expect(page.locator('#year .cal-today')).toHaveCount(0);
  });

  test('a garden page shows every photograph of the garden, described', async ({ page }) => {
    await page.goto('/projects/parterre-and-pond-garden/');
    const photos = page.locator('.project-cover img, .gallery img');
    await expect(photos.first()).toBeVisible();
    expect(await photos.count()).toBe(3);
    for (const alt of await photos.evaluateAll((els) => els.map((e) => e.getAttribute('alt')))) expect(alt, 'every photograph is described').toBeTruthy();
  });

  test('the menu opens without JavaScript on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await page.locator('.menu summary').click();
    await expect(page.locator('.menu-panel').getByRole('link', { name: 'Contact' })).toBeVisible();
  });
});
