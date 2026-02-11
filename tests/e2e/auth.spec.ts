import { test, expect } from '@playwright/test';

test.describe('Authentication Critical Path', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('password reset - request flow displays correctly', async ({ page }) => {
    await page.goto('/login');
    await page.click('text=Forgot Password');

    await expect(page).toHaveURL(/\/reset-password/);
    await expect(page.locator('h1')).toContainText('Reset Password');

    await page.fill('input[type="email"]', 'test@example.com');
    await page.click('text=Send Reset Link');

    await expect(page.locator('text=Check Your Email')).toBeVisible({ timeout: 5000 });
  });

  test('password reset - recovery flow shows update form', async ({ page }) => {
    await page.goto('/reset-password#access_token=mock-token&type=recovery');

    await expect(page.locator('text=Set New Password')).toBeVisible();

    await expect(page.locator('input[id="password"]')).toBeVisible();
    await expect(page.locator('input[id="confirmPassword"]')).toBeVisible();
  });

  test('login page loads correctly', async ({ page }) => {
    await page.goto('/login');

    await expect(page.locator('h1')).toContainText('Login');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('signup page loads correctly', async ({ page }) => {
    await page.goto('/signup');

    await expect(page.locator('h1')).toContainText('Sign Up');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('login with empty credentials shows validation errors', async ({ page }) => {
    await page.goto('/login');

    await page.click('button[type="submit"]');

    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toHaveAttribute('required');
  });

  test('forgot password link is accessible', async ({ page }) => {
    await page.goto('/login');

    const forgotPasswordLink = page.locator('text=Forgot Password');
    await expect(forgotPasswordLink).toBeVisible();

    await forgotPasswordLink.click();
    await expect(page).toHaveURL(/\/reset-password/);
  });

  test('back to login link works from reset password page', async ({ page }) => {
    await page.goto('/reset-password');

    await page.click('text=Back to Login');

    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('Authentication Form Validation', () => {

  test('email validation works correctly', async ({ page }) => {
    await page.goto('/signup');

    await page.fill('input[type="email"]', 'invalid-email');
    await page.fill('input[type="password"]', 'ValidPass123!');
    await page.click('button[type="submit"]');

    const emailInput = page.locator('input[type="email"]');
    const validationMessage = await emailInput.evaluate((el: HTMLInputElement) => el.validationMessage);
    expect(validationMessage).toBeTruthy();
  });

  test('password field is masked', async ({ page }) => {
    await page.goto('/login');

    const passwordInput = page.locator('input[type="password"]');
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });
});

test.describe('Authentication Navigation', () => {

  test('sign up link from login page works', async ({ page }) => {
    await page.goto('/login');

    await page.click('text=Sign Up');

    await expect(page).toHaveURL(/\/signup/);
  });

  test('login link from signup page works', async ({ page }) => {
    await page.goto('/signup');

    await page.click('text=Login');

    await expect(page).toHaveURL(/\/login/);
  });

  test('landing page Get Started button navigates to signup', async ({ page }) => {
    await page.goto('/');

    const getStartedButton = page.locator('button, a').filter({ hasText: /Get Started|Start Free/i }).first();
    if (await getStartedButton.isVisible()) {
      await getStartedButton.click();

      await expect(page).toHaveURL(/\/(signup|login)/);
    }
  });
});
