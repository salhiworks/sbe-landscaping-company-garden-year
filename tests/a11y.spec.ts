import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { PAGES } from './site';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const scan = async (page: Page) => (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);

for (const path of [...PAGES, '/no-such-page/']) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(await scan(page)).toEqual([]);
  });
}

test('axe: the phone menu, open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.locator('.menu summary').click();
  expect(await scan(page)).toEqual([]);
});

test('axe: the garden brief, step by step, with errors showing, and the receipt', async ({ page, browserName }) => {
  // Firefox 159 (Playwright's build) crashes the page when the form moves to its next step after axe-core
  // has run on it (Phase 07B, docs/TESTING.md). A test-tool crash, not a visitor-facing one: kept in
  // Chromium and WebKit; the same steps without axe run in Firefox (quote.spec.ts).
  test.skip(browserName === 'firefox', 'Firefox crashes after axe-core runs mid-form (test tooling, documented in TESTING.md)');
  await page.goto('/quote/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Continue' }).click(); // errors shown
  expect(await scan(page)).toEqual([]);
  await page.getByRole('radio', { name: /Lawns & meadows/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click(); // the garden: errors shown
  expect(await scan(page)).toEqual([]);
  await page.getByRole('radio', { name: 'A wildflower meadow' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Town or neighbourhood').fill('Haddington');
  await page.getByRole('button', { name: 'Continue' }).click();
  expect(await scan(page)).toEqual([]);
  await page.getByLabel('Your name').fill('Alex Example');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0131 496 0777');
  await page.getByRole('button', { name: 'Continue' }).click();
  expect(await scan(page)).toEqual([]);
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  expect(await scan(page)).toEqual([]);
});

test('keyboard: the skip link leads to the content and focus is always visible', async ({ page, browserName }) => {
  // Safari moves focus to links only with Option+Tab (its default setting).
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press(tab);
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press(tab);
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return 'none';
      const s = getComputedStyle(el);
      return s.outlineStyle === 'none' || s.outlineWidth === '0px' ? 'none' : s.outlineStyle;
    });
    expect(outline).not.toBe('none');
  }
});

test('reduced motion: no transition runs, and nothing scrolls smoothly', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  const duration = await page.locator('.link-quiet').first().evaluate((el) => getComputedStyle(el, '::after').transitionDuration);
  expect(duration).toBe('0s');
  expect(await page.locator('.garden-tile img').first().evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  await context.close();
});

test('touch targets: links and buttons in the header, form and footer are at least 44 px high', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/quote/', '/projects/parterre-and-pond-garden/', '/contact/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('header a, header summary, main button, main .choice, main .project-choice, main .link-quiet, main .cal-work a, main .garden-notes a, footer a, .crumbs a')]
        .filter((el) => el.offsetParent !== null)
        .filter((el) => el.getBoundingClientRect().height < 44)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}: ${Math.round(el.getBoundingClientRect().height)}px "${el.textContent?.trim().slice(0, 30)}"`),
    );
    expect(small, path).toEqual([]);
  }
});
