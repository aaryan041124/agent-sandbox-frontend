import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/** Fails with a readable list if axe finds any WCAG 2.0–2.2 A/AA or best-practice violation. */
export async function expectNoAxeViolations(page: Page) {
  await page.waitForLoadState('networkidle');
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
  ).toEqual([]);
}

export async function resetApi(page: Page) {
  await page.request.post('/api/__reset');
}

/** Blur the current field first, like a person pausing before clicking (see README: validate-on-blur). */
export async function submit(page: Page) {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.waitForTimeout(100);
  await page.locator('button[type=submit]').click();
}

/** After a navigation the app moves focus to the new page's h1 (after 50 ms); wait for it like a user would. */
export async function arrived(page: Page, path: RegExp) {
  await expect(page).toHaveURL(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
}

export async function signIn(page: Page, email = 'demo@example.com', password = 'Password123!') {
  await page.goto('/signin');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill(password);
  await submit(page);
  await arrived(page, /\/personal-info$/);
}

export async function completePersonalInfo(page: Page) {
  await page.getByLabel('First name').fill('Ada');
  await page.getByLabel('Last name').fill('Lovelace');
  await page.getByLabel('Date of birth').fill('1988-05-20');
  await page.getByLabel('Phone number').fill('555-010-0199');
  await page.getByLabel('Street address').fill('1 Main St');
  await page.getByLabel('City').fill('Austin');
  await page.getByLabel('State').fill('tx');
  await page.getByLabel('ZIP code').fill('78701');
  await submit(page);
  await arrived(page, /\/coverage$/);
}

export async function completeCoverage(page: Page) {
  await page.getByRole('radio', { name: /Plus/ }).check();
  await page.getByRole('radio', { name: 'No' }).check();
  await submit(page);
  await arrived(page, /\/beneficiary$/);
}

export async function completeBeneficiaries(page: Page) {
  await page.locator('#name-0').fill('Bob Lovelace');
  await page.locator('#rel-0').selectOption('Spouse');
  await submit(page);
  await arrived(page, /\/review$/);
}
