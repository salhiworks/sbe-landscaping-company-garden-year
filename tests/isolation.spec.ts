import { expect, test } from '@playwright/test';
import { signInToDemo } from './site';

// The demo runs in the browser only: no request ever leaves for Supabase, Resend or any other host.
test('the demo website and dashboard make no request to Supabase, Resend or any other host', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const outside: string[] = [];
  page.on('request', (r) => {
    const url = r.url();
    if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
  });
  for (const path of ['/', '/services/planting/', '/projects/', '/projects/parterre-and-pond-garden/', '/quote/']) await page.goto(path, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: /Garden care/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'A one-off tidy' }).check();
  await page.getByRole('radio', { name: 'Small — up to about 50 m²' }).check();
  await page.getByRole('radio', { name: 'Front garden' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Town or neighbourhood').fill('Musselburgh');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Iso Example');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0131 496 0123');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  await signInToDemo(page);
  for (const hash of ['#/leads', '#/website', '#/settings']) {
    await page.goto('/admin/' + hash);
    await page.waitForLoadState('networkidle');
  }
  expect(outside.filter((u) => /supabase\.co|resend\.com/.test(u))).toEqual([]);
  expect(outside).toEqual([]);
});
