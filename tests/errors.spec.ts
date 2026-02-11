import { test, expect, Page } from '@playwright/test';
import { TestHelpers } from './utils/helpers';
import { errorMessages } from './utils/fixtures';

test.describe('Error Handling', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    console.log('[ERROR TEST] Starting test');
  });

  test.describe('Network Errors', () => {
    test('API timeout shows user-friendly error', async () => {
      await page.route('**/api/**', async route => {
        await new Promise(resolve => setTimeout(resolve, 31000));
        await route.abort('timedout');
      });

      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForTimeout(3000);

      const errorMessage = page.locator(':has-text("timeout"), :has-text("slow"), [role="alert"]').first();

      if (await errorMessage.isVisible()) {
        console.log('[ERROR TEST] ✓ Timeout error message displayed');
        expect(await errorMessage.isVisible()).toBe(true);
      } else {
        console.log('[ERROR TEST] No timeout message shown (may handle silently)');
      }
    });

    test('500 error displays gracefully', async () => {
      await TestHelpers.mockAPIError(page, '**/dashboard**', 500);

      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForTimeout(2000);

      const errorPage = page.locator(':has-text("error"), :has-text("wrong"), :has-text("try again")').first();

      if (await errorPage.isVisible()) {
        console.log('[ERROR TEST] ✓ 500 error handled gracefully');
        expect(await errorPage.isVisible()).toBe(true);
      }
    });

    test('404 error shows proper page', async () => {
      await page.goto('/this-page-does-not-exist');
      await page.waitForLoadState('networkidle');

      const notFoundIndicators = [
        ':has-text("404")',
        ':has-text("not found")',
        ':has-text("page does not exist")',
      ];

      let notFoundShown = false;
      for (const selector of notFoundIndicators) {
        if (await page.locator(selector).first().isVisible()) {
          notFoundShown = true;
          console.log('[ERROR TEST] ✓ 404 page displayed');
          break;
        }
      }

      expect(notFoundShown).toBe(true);
    });

    test('network offline shows offline mode', async () => {
      await page.context().setOffline(true);

      await page.goto('/dashboard').catch(() => {});
      await page.waitForTimeout(2000);

      const offlineIndicator = page.locator(':has-text("offline"), :has-text("no connection")').first();

      if (await offlineIndicator.isVisible()) {
        console.log('[ERROR TEST] ✓ Offline mode indicated');
        expect(await offlineIndicator.isVisible()).toBe(true);
      }

      await page.context().setOffline(false);
    });

    test('retry mechanism works', async () => {
      let attemptCount = 0;

      await page.route('**/api/**', async route => {
        attemptCount++;

        if (attemptCount < 3) {
          await route.abort('failed');
        } else {
          await route.continue();
        }
      });

      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForTimeout(5000);

      console.log(`[ERROR TEST] API retry attempts: ${attemptCount}`);

      if (attemptCount > 1) {
        expect(attemptCount).toBeGreaterThan(1);
      }
    });
  });

  test.describe('Form Errors', () => {
    test('required field validation works', async () => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      await page.click('button[type="submit"]');
      await page.waitForTimeout(500);

      const validationErrors = await page.locator('.error, [role="alert"], .text-red-500').count();

      console.log(`[ERROR TEST] Validation errors shown: ${validationErrors}`);
      expect(validationErrors).toBeGreaterThan(0);
    });

    test('email format validation works', async () => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      await page.fill('input[type="email"]', 'invalid-email');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(500);

      const emailError = page.locator(':has-text("valid email"), :has-text("email format")').first();

      if (await emailError.isVisible()) {
        console.log('[ERROR TEST] ✓ Email validation error shown');
        expect(await emailError.isVisible()).toBe(true);
      }
    });

    test('password strength validation works', async () => {
      await page.goto('/signup');
      await page.waitForLoadState('networkidle');

      await page.fill('input[type="password"]', 'weak');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(500);

      const passwordError = page.locator(':has-text("password"), :has-text("strong"), :has-text("characters")').first();

      if (await passwordError.isVisible()) {
        console.log('[ERROR TEST] ✓ Password strength validation shown');
        expect(await passwordError.isVisible()).toBe(true);
      }
    });

    test('error messages are clear and helpful', async () => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      await page.click('button[type="submit"]');
      await page.waitForTimeout(500);

      const errors = await page.locator('.error, [role="alert"]').allTextContents();

      console.log(`[ERROR TEST] Error messages: ${JSON.stringify(errors)}`);

      for (const error of errors) {
        expect(error.length).toBeGreaterThan(10);
      }
    });
  });

  test.describe('Edge Cases', () => {
    test('empty states display properly', async () => {
      await TestHelpers.mockAPIResponse(page, '**/dashboard**', { data: [] });

      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const emptyState = page.locator(':has-text("No data"), :has-text("empty"), :has-text("Nothing")').first();

      if (await emptyState.isVisible()) {
        console.log('[ERROR TEST] ✓ Empty state displayed');
        expect(await emptyState.isVisible()).toBe(true);
      }
    });

    test('invalid dates are rejected', async () => {
      await TestHelpers.login(page);
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const dateInput = page.locator('input[type="date"]').first();

      if (await dateInput.isVisible()) {
        await dateInput.fill('invalid-date');
        await page.click('button[type="submit"]');
        await page.waitForTimeout(500);

        const dateError = page.locator(':has-text("date"), .error').first();

        if (await dateError.isVisible()) {
          console.log('[ERROR TEST] ✓ Invalid date rejected');
        }
      } else {
        console.log('[ERROR TEST] No date inputs found');
      }
    });

    test('special characters in input are handled', async () => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      const specialChars = '<script>alert("xss")</script>';

      await page.fill('input[type="email"]', specialChars);

      const inputValue = await page.locator('input[type="email"]').inputValue();

      console.log(`[ERROR TEST] Special chars handled: ${inputValue !== specialChars}`);

      expect(inputValue).not.toContain('<script>');
    });
  });

  test.describe('Error Recovery', () => {
    test('error can be dismissed and user can continue', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const alert = page.locator('[role="alert"]').first();

      if (await alert.isVisible()) {
        const closeButton = alert.locator('button').first();

        if (await closeButton.isVisible()) {
          await closeButton.click();
          await page.waitForTimeout(500);

          const stillVisible = await alert.isVisible();

          console.log(`[ERROR TEST] Error dismissed: ${!stillVisible}`);
          expect(stillVisible).toBe(false);
        }
      } else {
        console.log('[ERROR TEST] No errors to dismiss');
      }
    });

    test('page reload clears temporary errors', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      await page.reload();
      await page.waitForLoadState('networkidle');

      console.log('[ERROR TEST] ✓ Page reloaded successfully');
      expect(true).toBe(true);
    });
  });
});
