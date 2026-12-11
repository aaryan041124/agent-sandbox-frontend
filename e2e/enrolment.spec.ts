import { expect, test } from '@playwright/test';
import {
  completeBeneficiaries,
  completeCoverage,
  completePersonalInfo,
  resetApi,
  signIn,
  submit,
} from './helpers';

test.beforeEach(async ({ page }) => resetApi(page));

test('full enrolment: sign in → confirmation → sign out', async ({ page }) => {
  await signIn(page);
  await completePersonalInfo(page);
  await completeCoverage(page);
  await completeBeneficiaries(page);

  await expect(page.getByText('Ada Lovelace')).toBeVisible();
  await expect(page.getByText('May 20, 1988')).toBeVisible();
  await expect(page.locator('.premium strong')).toHaveText('$36.00');
  await page.getByLabel(/I confirm/).check();
  await submit(page);

  await expect(page).toHaveURL(/\/confirmation$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Application submitted');
  await expect(page.locator('.confirmation-number strong')).toHaveText('POL-K7M2QX9A');

  // locked after submission
  await page.goto('/coverage');
  await expect(page).toHaveURL(/\/confirmation$/);

  await page.locator('header').getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/signout$/);
  await page.goto('/review');
  await expect(page).toHaveURL(/\/signin$/);
});

test('cannot skip ahead to a later step', async ({ page }) => {
  await signIn(page);
  await page.goto('/review');
  await expect(page).toHaveURL(/\/personal-info$/);
  await completePersonalInfo(page);
  await page.goto('/review');
  await expect(page).toHaveURL(/\/coverage$/);
});

test('saved answers are restored when going back', async ({ page }) => {
  await signIn(page);
  await completePersonalInfo(page);
  await page.getByRole('link', { name: 'Back' }).click();
  await expect(page.getByLabel('First name')).toHaveValue('Ada');
  await expect(page.getByLabel('State')).toHaveValue('TX');
});

test('register a new account', async ({ page }) => {
  await page.goto('/signin');
  await page.getByRole('button', { name: 'Create an account' }).click();
  await page.getByLabel('Full name').fill('New Person');
  await page.getByLabel('Email address').fill('new@example.com');
  await page.getByLabel('Password').fill('short');
  await submit(page);
  await expect(page.getByRole('alert')).toContainText('Password must be at least 8 characters');
  await page.getByLabel('Password').fill('longenough');
  await submit(page);
  await expect(page).toHaveURL(/\/personal-info$/);
  await expect(page.locator('.user-name')).toHaveText('New Person');
});

test('beneficiary shares must total 100%', async ({ page }) => {
  await signIn(page);
  await completePersonalInfo(page);
  await completeCoverage(page);
  await page.locator('#name-0').fill('Bob');
  await page.locator('#rel-0').selectOption('Spouse');
  await page.locator('#pct-0').fill('90');
  await submit(page);
  await expect(page.getByRole('alert')).toContainText('Shares must add up to 100% (currently 90%)');
  await expect(page.locator('.total')).toContainText('10% left to allocate');
});

test('an expired session returns to sign in with a notice', async ({ page }) => {
  await page.goto('/signin');
  await page.evaluate(() =>
    sessionStorage.setItem(
      'insurance.session',
      JSON.stringify({ token: 'mock-ghost@example.com', email: 'g@x.com', fullName: 'G' }),
    ),
  );
  await page.goto('/coverage');
  await expect(page).toHaveURL(/\/signin\?expired=1$/);
  await expect(
    page.getByRole('status').filter({ hasText: 'Your session has expired' }),
  ).toBeVisible();
});
