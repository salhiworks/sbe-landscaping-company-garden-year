import { expect, test } from '@playwright/test';

// The pages search engines read, in a LIVE build (canonical addresses,
// structured data, sitemap). The demo build carries none of them (it is never
// indexed), so this runs only against a live build:
//   SITE_TEST_URL=http://127.0.0.1:<port> npx playwright test tests/live-seo.spec.ts
const live = process.env.SITE_TEST_URL && process.env.SITE_TEST_LIVE === '1';

test.describe('a live build, for search engines', () => {
  test.skip(!live, 'needs a live build: SITE_TEST_URL=<server> SITE_TEST_LIVE=1');

  test('every page has a canonical address, Open Graph and no noindex', async ({ page, baseURL }) => {
    for (const path of ['/', '/services/', '/services/planting/', '/about/', '/areas/', '/contact/', '/quote/', '/privacy/']) {
      await page.goto(path);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical, path).toMatch(new RegExp(`${path.replace(/\//g, '\\/')}$`));
      await expect(page.locator('meta[property="og:title"]'), path).toHaveCount(1);
      await expect(page.locator('meta[name="robots"][content*="noindex"]'), path).toHaveCount(0);
      expect(baseURL).toBeTruthy();
    }
  });

  test('structured data names the business from the owner’s facts only', async ({ page }) => {
    await page.goto('/');
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks.length).toBeGreaterThan(0);
    const text = blocks.join('\n');
    expect(text).toContain('LocalBusiness');
    expect(text).not.toMatch(/aggregateRating|review/i);
    await page.goto('/services/planting/');
    expect((await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n')).toContain('Service');
  });

  test('the sitemap lists the pages and robots.txt points to it', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    for (const path of ['/services/planting/', '/about/', '/areas/', '/contact/', '/quote/', '/privacy/']) expect(sitemap).toContain(path);
    expect(sitemap).not.toContain('/admin/');
    expect(await (await request.get('/robots.txt')).text()).toMatch(/Sitemap: /);
  });
});
