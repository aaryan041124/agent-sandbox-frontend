import { expect, test } from '@playwright/test';
import {
  completeBeneficiaries,
  completeCoverage,
  completePersonalInfo,
  expectNoAxeViolations,
  resetApi,
  signIn,
  submit,
} from './helpers';

test.beforeEach(async ({ page }) => resetApi(page));

test.describe('axe WCAG 2.2 AA scan of every page and error state', () => {
  test('sign in, register, errors, expired session, signed out', async ({ page }) => {
    await page.goto('/signin');
    await expectNoAxeViolations(page);
    await submit(page);
    await expectNoAxeViolations(page);
    await page.getByLabel('Email address').fill('demo@example.com');
    await page.getByLabel('Password').fill('wrong');
    await submit(page);
    await expect(page.getByRole('alert')).toContainText('Incorrect email or password');
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Create an account' }).click();
    await submit(page);
    await expectNoAxeViolations(page);
    await page.goto('/signin?expired=1');
    await expectNoAxeViolations(page);
    await page.goto('/signout');
    await expectNoAxeViolations(page);
  });

  test('enrolment steps, with and without errors', async ({ page }) => {
    await signIn(page);
    await expectNoAxeViolations(page);
    await submit(page);
    await expectNoAxeViolations(page);
    await page.getByLabel('Date of birth').fill('2015-01-01');
    await page.getByLabel('ZIP code').fill('123');
    await submit(page);
    await expectNoAxeViolations(page);
    await completePersonalInfo(page);

    await expectNoAxeViolations(page);
    await submit(page);
    await expectNoAxeViolations(page);
    await completeCoverage(page);

    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Add another beneficiary' }).click();
    await submit(page);
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Remove beneficiary 2' }).click();
    await completeBeneficiaries(page);

    await expectNoAxeViolations(page);
    await submit(page);
    await expectNoAxeViolations(page);
    await page.getByLabel(/I confirm/).check();
    await submit(page);
    await expect(page).toHaveURL(/\/confirmation$/);
    await expectNoAxeViolations(page);
  });
});

test.describe('keyboard and screen-reader behaviour', () => {
  test('skip link is the first tab stop and moves focus to main', async ({ page }) => {
    await page.goto('/signin');
    // on load focus is moved to the h1 (as in the Angular app); start from the top of the document instead
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await page.evaluate(() => {
      document.body.tabIndex = -1;
      document.body.focus();
      document.body.removeAttribute('tabindex');
    });
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test('each navigation sets the title, focuses the h1 and announces the page', async ({
    page,
  }) => {
    await signIn(page);
    await expect(page).toHaveTitle('Personal information – Insurance enrolment');
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await expect(page.locator('.visually-hidden[aria-live=polite][aria-atomic=true]')).toHaveText(
      'Personal information – Insurance enrolment',
    );
  });

  // Strict parity with the Angular app: the first failed submit announces the summary (role=alert)
  // but leaves focus on the button; from the second failed submit on, the summary receives focus.
  test('error summary: announced on the first failed submit, focused from the second', async ({
    page,
  }) => {
    await page.goto('/signin');
    await submit(page);
    const summary = page.getByRole('alert');
    await expect(summary).toContainText('There is a problem');
    await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeFocused();
    await submit(page);
    await expect(summary).toBeFocused();
    await summary.getByRole('link', { name: 'Enter password' }).click();
    await expect(page.getByLabel('Password')).toBeFocused();
    await expect(page.getByLabel('Password')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByLabel('Password')).toHaveAccessibleDescription('Error: Enter password');
  });

  // Strict parity with the Angular app: the toggle button is replaced, so focus returns to <body>.
  test('switching between sign in and registration replaces the toggle button', async ({
    page,
  }) => {
    await page.goto('/signin');
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused(); // initial focus has settled
    await page.getByRole('button', { name: 'Create an account' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Create your account');
    await expect
      .poll(() => page.evaluate(() => document.activeElement === document.body))
      .toBe(true);
    await page.getByRole('button', { name: 'Sign in', exact: true }).last().click();
    await expect
      .poll(() => page.evaluate(() => document.activeElement === document.body))
      .toBe(true);
  });

  test('hints and errors are announced as the field description', async ({ page }) => {
    await signIn(page);
    const dob = page.getByLabel('Date of birth');
    await expect(dob).toHaveAccessibleDescription('You must be 18 to 70 years old');
    await dob.fill('2015-01-01');
    await dob.blur();
    await expect(dob).toHaveAccessibleDescription(
      'You must be 18 to 70 years old Error: Applicants must be between 18 and 70 years old',
    );
  });

  test('adding and removing beneficiaries moves focus and is announced', async ({ page }) => {
    await signIn(page);
    await completePersonalInfo(page);
    await completeCoverage(page);
    await page.getByRole('button', { name: 'Add another beneficiary' }).click();
    await expect(page.locator('#name-1')).toBeFocused();
    await expect(
      page.getByRole('status').filter({ hasText: 'Beneficiary 2 added.' }),
    ).toBeAttached();
    await page.locator('#name-1').fill('Cy');
    await page.getByRole('button', { name: 'Remove beneficiary 2' }).click();
    await expect(page.getByRole('button', { name: 'Add another beneficiary' })).toBeFocused();
    await expect(
      page.getByRole('status').filter({ hasText: 'Beneficiary 2 removed. 1 remaining.' }),
    ).toBeAttached();
  });

  test('stepper exposes the current step', async ({ page }) => {
    await signIn(page);
    await completePersonalInfo(page);
    await expect(page.getByRole('navigation', { name: 'Enrolment progress' })).toBeVisible();
    await expect(page.locator('[aria-current=step]')).toContainText('Coverage');
  });

  test('touch targets are at least 44px and content reflows at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/signin');
    const noHorizontalScroll = await page.evaluate(
      () => document.documentElement.scrollWidth <= 320,
    );
    expect(noHorizontalScroll).toBe(true);
    for (const el of await page.locator('main button, main input').all()) {
      const box = (await el.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  });
});
