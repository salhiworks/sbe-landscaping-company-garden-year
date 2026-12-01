import { expect, test } from '@playwright/test';
import { signInToDemo } from './site';

// The owner's side, in the demo: the engine's own dashboard at /admin/, never a second one.
test('the owner signs in to the demo dashboard, changes the website and publishes it', async ({ page }) => {
  await signInToDemo(page);
  await expect(page.getByText('Demo dashboard with sample data.')).toBeVisible();
  await page.goto('/admin/#/website');
  // Brand: an approved accent and a new descriptor.
  await page.getByRole('radio', { name: 'Loch' }).check();
  await page.getByLabel('What you do, in a few words').fill('Gardens & landscapes');
  // The Garden Year: a new title.
  await page.getByRole('button', { name: 'The Garden Year' }).or(page.getByRole('link', { name: 'The Garden Year' })).first().click();
  const title = page.getByRole('textbox', { name: /^Title/ });
  await title.fill('The landscape year');
  await expect(page.getByText('Unsaved')).toBeVisible();
  await page.getByRole('button', { name: 'Publish' }).click();
  // The dashboard asks once more ("Publish your changes?").
  await page.getByRole('button', { name: 'Publish' }).last().click();
  await expect(page.getByText('everything is live')).toBeVisible();
  await expect(page.getByText('Unsaved')).toHaveCount(0);

  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.brand-descriptor')).toHaveText('Gardens & landscapes');
  await expect(page.getByRole('heading', { level: 2, name: 'The landscape year' })).toBeVisible();
  const accent = await page.locator('.site').evaluate((el) => getComputedStyle(el).getPropertyValue('--accent').trim());
  expect(accent).toBe('#2f5866');
});

test('a request sent on the website arrives in the dashboard’s leads with its answers', async ({ page }) => {
  await page.goto('/quote/?service=outdoor-living', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('checkbox', { name: 'Garden lighting' }).check();
  await page.getByRole('radio', { name: 'Roof terrace or balcony' }).check();
  await page.getByRole('radio', { name: 'One feature — a path, a border, a terrace' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Town or neighbourhood').fill('Cramond');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Lead Test Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('lead@garden-visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Send request' }).click();
  const reference = (await page.locator('.receipt-reference').textContent())!.trim();
  expect(reference).toMatch(/^DEMO/);

  await signInToDemo(page);
  await page.goto('/admin/#/leads');
  const row = page.getByText('Lead Test Example').first();
  await expect(row).toBeVisible();
  await row.click();
  await expect(page.getByText(reference).first()).toBeVisible();
  await expect(page.getByText('Garden lighting').first()).toBeVisible();
  await expect(page.getByText('Roof terrace or balcony').first()).toBeVisible();
});
