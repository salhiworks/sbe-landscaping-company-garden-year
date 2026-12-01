import { expect, test, type Page } from '@playwright/test';
import { collectErrors } from './site';

async function openForm(page: Page, query = '') {
  await page.goto('/quote/' + query, { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 2, name: /The project/ })).toBeVisible();
}
const next = (page: Page) => page.getByRole('button', { name: 'Continue' }).click();

test('from a project to a receipt: five steps, a brief that fills in, a review, and a receipt that says it is a demo', async ({ page }) => {
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openForm(page);
  await expect(page.getByRole('listitem').filter({ hasText: 'The project' }).first()).toHaveAttribute('aria-current', 'step');
  const brief = page.locator('.brief-card .brief-full');
  await expect(brief).toContainText('Your answers appear here as you go.');
  await page.getByRole('radio', { name: /Terraces, paths & walls/ }).check();
  await expect(brief).toContainText('Terraces, paths & walls');
  await next(page);

  await expect(page.getByRole('heading', { level: 2, name: /The garden/ })).toBeFocused();
  await page.getByRole('group', { name: 'What would you like built?' }).getByRole('checkbox', { name: 'A terrace or patio' }).check();
  await page.getByRole('group', { name: 'What would you like built?' }).getByRole('checkbox', { name: 'Steps' }).check();
  await page.getByRole('radio', { name: 'Part of the garden' }).check();
  await page.getByRole('radio', { name: 'Natural stone' }).check();
  await page.getByLabel('Roughly how large is the area?').fill('40');
  await page.getByRole('checkbox', { name: 'A slope or changes of level' }).check();
  await page.getByRole('radio', { name: 'In three to twelve months' }).check();
  await expect(brief).toContainText('A terrace or patio, Steps');
  await expect(brief).toContainText('40 m²');
  await next(page);

  await expect(page.getByRole('heading', { level: 2, name: /Where/ })).toBeFocused();
  await page.getByLabel('Town or neighbourhood').fill('Portobello');
  await page.getByLabel(/Postcode/).fill('EH15 1AA');
  await page.getByLabel(/Anything else we should know/).fill('The garden slopes down to the back wall.');
  await next(page);

  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@garden-visitor.example');
  await page.getByRole('radio', { name: 'Email' }).check();
  await expect(brief).toContainText('Rowan Example');
  await next(page);

  await expect(page.getByRole('heading', { level: 2, name: /Review and send/ })).toBeVisible();
  const review = page.locator('.review');
  await expect(review).toContainText('Terraces, paths & walls');
  await expect(review).toContainText('Natural stone');
  await expect(review).toContainText('Portobello, EH15 1AA');
  await expect(review).toContainText('The garden slopes down to the back wall.');
  await expect(page.getByText('This asks for a quotation — it is not a booking.')).toBeVisible();
  await page.getByRole('button', { name: 'Send request' }).click();

  const receipt = page.locator('.receipt');
  await expect(receipt).toBeFocused();
  await expect(receipt).toContainText('Demo request recorded');
  await expect(receipt).toContainText('Demo request — it was not sent to anyone.');
  await expect(receipt.locator('.receipt-reference')).toHaveText(/^DEMO/);
  await expect(receipt).toContainText('Nothing is booked unless you accept the quotation.');
  // A new, separate request: every answer is cleared.
  await page.getByRole('button', { name: 'Start another request' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The project/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test('a step cannot be skipped: the problems are listed, linked and the first one focused', async ({ page }) => {
  await openForm(page);
  await next(page);
  const summary = page.getByRole('alert');
  await expect(summary).toContainText('Choose a service.');
  await expect(page.getByRole('radio', { name: /Garden design/ })).toBeFocused();
  await page.getByRole('radio', { name: /Garden design/ }).check();
  await next(page);
  await next(page);
  await expect(page.getByRole('alert')).toContainText('Choose an option.');
  const group = page.getByRole('group', { name: 'What kind of outdoor space is it?' });
  await expect(group).toHaveAttribute('aria-describedby', /error/);
  await expect(group.getByRole('radio').first()).toBeFocused();
  // Fixing them clears the summary.
  await group.getByRole('radio', { name: 'Back garden' }).check();
  await page.getByRole('radio', { name: 'The whole garden' }).check();
  await page.getByRole('radio', { name: 'Design and build' }).check();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('a link from a service page opens the form with that service chosen', async ({ page }) => {
  await page.goto('/services/garden-care/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Request a quote for garden care' }).click();
  await expect(page).toHaveURL(/\/quote\/\?service=garden-care$/);
  await expect(page.getByRole('radio', { name: /Garden care/ })).toBeChecked();
  await next(page);
  await expect(page.getByText('A preference for the quotation — nothing is scheduled or billed online.')).toBeVisible();
});

test('contact details: an email or a phone is needed, and a chosen reply method needs its detail', async ({ page }) => {
  await openForm(page, '?service=planting');
  await expect(page.getByRole('radio', { name: /Planting/ })).toBeChecked();
  await next(page);
  await page.getByRole('checkbox', { name: 'Hedges' }).check();
  await page.getByRole('radio', { name: 'Courtyard or walled garden' }).check();
  await next(page);
  await page.getByLabel('Town or neighbourhood').fill('Stockbridge');
  await next(page);
  await page.getByLabel('Your name').fill('Sam Example');
  await next(page);
  await expect(page.getByRole('alert')).toContainText('Enter an email address or a phone number.');
  await page.getByRole('radio', { name: 'Phone call' }).check();
  await page.getByRole('textbox', { name: /^Email/ }).fill('sam@garden-visitor.example');
  await next(page);
  await expect(page.getByRole('alert')).toContainText('Add your phone number, or choose another way to contact you.');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0131 496 0999');
  await next(page);
  await expect(page.getByRole('heading', { level: 2, name: /Review and send/ })).toBeVisible();
  await page.getByRole('button', { name: /Change\s*the garden/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The garden/ })).toBeFocused();
  await expect(page.getByRole('checkbox', { name: 'Hedges' })).toBeChecked();
});

test('the form works by keyboard alone', async ({ page, browserName }) => {
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  const tabTo = async (name: string) => {
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press(tab);
      if (await page.getByRole('button', { name }).evaluate((el) => el === document.activeElement)) return;
    }
    throw new Error(`${name} never received focus`);
  };
  await openForm(page, '?service=lawns-meadows');
  await page.getByRole('radio', { name: /Lawns & meadows/ }).focus();
  await tabTo('Continue');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: /The garden/ })).toBeFocused();
  await page.keyboard.press(tab);
  await page.keyboard.press('Space'); // the first option of the first question
  await expect(page.getByRole('radio', { name: 'A new lawn from turf' })).toBeChecked();
  await tabTo('Continue');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: /Where/ })).toBeFocused();
});

test('while the business pauses requests, the form gives way to the phone and email', async ({ page }) => {
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.goto('/admin/#/settings/inquiries');
  const toggle = page.getByRole('switch', { name: 'Take requests online' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.locator('form').filter({ has: toggle }).getByRole('button', { name: /^Save/ }).click();
  await expect(page.getByRole('status').or(page.getByRole('alert')).filter({ hasText: /saved/i }).first()).toBeVisible();
  await page.goto('/quote/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Online requests are paused' })).toBeVisible();
  // The built page said "taking requests": the live refresh found the change and drew it.
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.quote-section').getByRole('link', { name: '0131 496 0275' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
});
