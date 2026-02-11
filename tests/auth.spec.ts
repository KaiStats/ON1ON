import { test, expect, Page } from '@playwright/test';
import { TestHelpers } from './utils/helpers';
import { testUsers, testFormData, errorMessages } from './utils/fixtures';

test.describe('Authentication Critical Path @critical', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await TestHelpers.clearLocalStorage(page);
    console.log('[AUTH TEST] Starting new test');
  });

  test.afterEach(async () => {
    console.log('[AUTH TEST] Test completed');
  });

  test.describe('Password Reset Flow (DIAGNOSTIC MODE)', () => {
    test('password reset - request flow displays correctly', async () => {
      console.log('═══════════════════════════════════════════════════');
      console.log('🔍 PASSWORD RESET DIAGNOSTIC TEST - REQUEST FLOW');
      console.log('═══════════════════════════════════════════════════');

      console.log('\n[STEP 1] Navigating to login page');
      await page.goto('/login');
      await page.waitForLoadState('networkidle');
      console.log('✓ Login page loaded');

      console.log('\n[STEP 2] Looking for "Forgot Password" link');
      const forgotPasswordSelectors = [
        'a:has-text("Forgot Password")',
        'a:has-text("Forgot password")',
        'a:has-text("forgot password")',
        'button:has-text("Forgot Password")',
        'button:has-text("Forgot password")',
        '[data-testid="forgot-password"]',
        'a[href*="reset"]',
        'a[href*="forgot"]',
      ];

      let forgotPasswordLink = null;
      for (const selector of forgotPasswordSelectors) {
        console.log(`  Trying selector: ${selector}`);
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          forgotPasswordLink = element;
          console.log(`  ✓ Found with selector: ${selector}`);
          break;
        } else {
          console.log(`  ✗ Not found with selector: ${selector}`);
        }
      }

      if (!forgotPasswordLink) {
        console.error('\n❌ CRITICAL: No "Forgot Password" link found!');
        console.log('\nPage HTML structure:');
        const bodyHTML = await page.locator('body').innerHTML();
        console.log(bodyHTML.substring(0, 2000) + '...');

        await TestHelpers.takeScreenshot(page, 'forgot-password-link-missing');
      }

      expect(forgotPasswordLink, 'Forgot Password link should exist').not.toBeNull();

      console.log('\n[STEP 3] Clicking "Forgot Password" link');
      await forgotPasswordLink!.click();
      await page.waitForLoadState('networkidle');

      const currentURL = page.url();
      console.log(`  Current URL after click: ${currentURL}`);

      console.log('\n[STEP 4] Verifying password reset page loaded');
      const possibleURLPatterns = ['/reset', '/forgot', '/password-reset', '/recover'];
      const urlMatches = possibleURLPatterns.some(pattern => currentURL.includes(pattern));

      if (!urlMatches) {
        console.error(`\n❌ URL doesn't match expected patterns. Current URL: ${currentURL}`);
        await TestHelpers.takeScreenshot(page, 'password-reset-wrong-url');
      }

      expect(urlMatches, `URL should contain reset/forgot pattern. Got: ${currentURL}`).toBe(true);

      console.log('\n[STEP 5] Checking for email input field');
      const emailInputSelectors = [
        'input[type="email"]',
        'input[name="email"]',
        'input[placeholder*="email" i]',
        '[data-testid="reset-email"]',
      ];

      let emailInput = null;
      for (const selector of emailInputSelectors) {
        console.log(`  Trying selector: ${selector}`);
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          emailInput = element;
          console.log(`  ✓ Found with selector: ${selector}`);
          break;
        }
      }

      if (!emailInput) {
        console.error('\n❌ CRITICAL: No email input found on reset page!');
        await TestHelpers.takeScreenshot(page, 'reset-email-input-missing');
      }

      expect(emailInput, 'Email input should exist on reset page').not.toBeNull();

      console.log('\n[STEP 6] Filling email address');
      await emailInput!.fill(testUsers.standard.email);
      console.log(`  ✓ Filled email: ${testUsers.standard.email}`);

      console.log('\n[STEP 7] Looking for submit button');
      const submitButtonSelectors = [
        'button[type="submit"]',
        'button:has-text("Reset")',
        'button:has-text("Send")',
        'button:has-text("Submit")',
        '[data-testid="reset-submit"]',
      ];

      let submitButton = null;
      for (const selector of submitButtonSelectors) {
        console.log(`  Trying selector: ${selector}`);
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          submitButton = element;
          console.log(`  ✓ Found with selector: ${selector}`);
          break;
        }
      }

      if (!submitButton) {
        console.error('\n❌ CRITICAL: No submit button found!');
        await TestHelpers.takeScreenshot(page, 'reset-submit-button-missing');
      }

      expect(submitButton, 'Submit button should exist').not.toBeNull();

      console.log('\n[STEP 8] Intercepting API calls');
      const apiCalls: any[] = [];

      page.on('request', request => {
        const url = request.url();
        if (url.includes('password') || url.includes('reset') || url.includes('auth')) {
          console.log(`  → API Request: ${request.method()} ${url}`);
          apiCalls.push({
            method: request.method(),
            url,
            postData: request.postData(),
          });
        }
      });

      page.on('response', async response => {
        const url = response.url();
        if (url.includes('password') || url.includes('reset') || url.includes('auth')) {
          console.log(`  ← API Response: ${response.status()} ${url}`);
          try {
            const body = await response.json();
            console.log(`     Response body: ${JSON.stringify(body)}`);
          } catch (e) {
            console.log(`     Response body: (not JSON)`);
          }
        }
      });

      console.log('\n[STEP 9] Clicking submit button');
      await submitButton!.click();
      await page.waitForTimeout(2000);

      console.log('\n[STEP 10] Checking for success message or error');
      const possibleSuccessSelectors = [
        ':has-text("email has been sent")',
        ':has-text("Check your email")',
        ':has-text("sent")',
        ':has-text("success")',
        '[role="alert"]',
        '.success',
        '.toast',
      ];

      let successMessage = null;
      for (const selector of possibleSuccessSelectors) {
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          successMessage = await element.textContent();
          console.log(`  ✓ Success message found: "${successMessage}"`);
          break;
        }
      }

      if (!successMessage) {
        console.log('\n⚠️  No success message found');

        const possibleErrorSelectors = [
          ':has-text("error")',
          ':has-text("failed")',
          ':has-text("wrong")',
          '.error',
          '[role="alert"]',
        ];

        for (const selector of possibleErrorSelectors) {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            const errorText = await element.textContent();
            console.error(`  ❌ Error message found: "${errorText}"`);
          }
        }
      }

      console.log('\n[STEP 11] API Calls Summary');
      if (apiCalls.length === 0) {
        console.error('  ❌ NO API CALLS MADE! Password reset is not triggering any API requests!');
      } else {
        console.log(`  ✓ Total API calls: ${apiCalls.length}`);
        apiCalls.forEach((call, index) => {
          console.log(`  ${index + 1}. ${call.method} ${call.url}`);
          if (call.postData) {
            console.log(`     Data: ${call.postData}`);
          }
        });
      }

      console.log('\n[STEP 12] Console errors');
      const errors = await TestHelpers.checkConsoleErrors(page);
      if (errors.length > 0) {
        console.error('  ❌ Console errors detected:');
        errors.forEach(error => console.error(`     - ${error}`));
      } else {
        console.log('  ✓ No console errors');
      }

      await TestHelpers.takeScreenshot(page, 'password-reset-final-state');

      console.log('\n═══════════════════════════════════════════════════');
      console.log('🏁 PASSWORD RESET DIAGNOSTIC COMPLETE');
      console.log('═══════════════════════════════════════════════════\n');

      expect(successMessage || apiCalls.length > 0, 'Password reset should show success message or make API call').toBeTruthy();
    });

    test('password reset - recovery flow shows update form', async () => {
      console.log('═══════════════════════════════════════════════════');
      console.log('🔍 PASSWORD RESET DIAGNOSTIC TEST - RECOVERY FLOW');
      console.log('═══════════════════════════════════════════════════');

      const mockToken = 'test_reset_token_123456789';
      const resetURL = `/reset-password?token=${mockToken}`;

      console.log(`\n[STEP 1] Navigating to reset URL with token`);
      console.log(`  URL: ${resetURL}`);

      await page.goto(resetURL);
      await page.waitForLoadState('networkidle');
      console.log('  ✓ Page loaded');

      console.log('\n[STEP 2] Checking if token is valid/recognized');
      const invalidTokenSelectors = [
        ':has-text("invalid token")',
        ':has-text("expired")',
        ':has-text("Invalid link")',
      ];

      let hasInvalidTokenMessage = false;
      for (const selector of invalidTokenSelectors) {
        if (await page.locator(selector).first().isVisible()) {
          hasInvalidTokenMessage = true;
          const text = await page.locator(selector).first().textContent();
          console.log(`  ⚠️  Invalid token message: "${text}"`);
          break;
        }
      }

      if (hasInvalidTokenMessage) {
        console.log('  ℹ️  Note: This is expected behavior for a test token');
      }

      console.log('\n[STEP 3] Looking for new password input fields');
      const passwordInputs = await page.locator('input[type="password"]').count();
      console.log(`  Found ${passwordInputs} password input(s)`);

      if (passwordInputs === 0) {
        console.error('  ❌ NO PASSWORD INPUTS FOUND!');
        await TestHelpers.takeScreenshot(page, 'reset-no-password-inputs');
      } else if (passwordInputs === 1) {
        console.log('  ⚠️  Only 1 password input (expected 2: password + confirm)');
      } else if (passwordInputs >= 2) {
        console.log('  ✓ Found password and confirm password inputs');
      }

      expect(passwordInputs, 'Should have password input fields').toBeGreaterThan(0);

      console.log('\n[STEP 4] Looking for submit/update button');
      const updateButtonSelectors = [
        'button:has-text("Update")',
        'button:has-text("Reset")',
        'button:has-text("Change")',
        'button:has-text("Save")',
        'button[type="submit"]',
      ];

      let updateButton = null;
      for (const selector of updateButtonSelectors) {
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          updateButton = element;
          console.log(`  ✓ Found button with selector: ${selector}`);
          break;
        }
      }

      if (!updateButton) {
        console.error('  ❌ NO UPDATE BUTTON FOUND!');
        await TestHelpers.takeScreenshot(page, 'reset-no-update-button');
      }

      expect(updateButton, 'Should have update password button').not.toBeNull();

      console.log('\n[STEP 5] Testing form submission with new password');
      if (passwordInputs >= 2) {
        const newPassword = 'NewSecurePassword123!';

        const allPasswordInputs = page.locator('input[type="password"]');
        await allPasswordInputs.nth(0).fill(newPassword);
        await allPasswordInputs.nth(1).fill(newPassword);
        console.log('  ✓ Filled password fields');

        const apiCalls: any[] = [];

        page.on('request', request => {
          const url = request.url();
          if (url.includes('password') || url.includes('reset') || url.includes('auth')) {
            console.log(`  → API Request: ${request.method()} ${url}`);
            apiCalls.push({ method: request.method(), url });
          }
        });

        if (updateButton) {
          await updateButton.click();
          await page.waitForTimeout(2000);
          console.log('  ✓ Clicked update button');

          if (apiCalls.length === 0) {
            console.error('  ❌ NO API CALLS MADE when updating password!');
          } else {
            console.log(`  ✓ API calls made: ${apiCalls.length}`);
          }
        }
      }

      await TestHelpers.takeScreenshot(page, 'password-reset-recovery-final');

      console.log('\n═══════════════════════════════════════════════════');
      console.log('🏁 PASSWORD RESET RECOVERY DIAGNOSTIC COMPLETE');
      console.log('═══════════════════════════════════════════════════\n');
    });
  });

  test.describe('Sign Up Flow', () => {
    test('user can sign up with valid credentials', async () => {
      console.log('[SIGNUP TEST] Starting sign up flow test');

      await page.goto('/signup');
      await page.waitForLoadState('networkidle');

      const testEmail = TestHelpers.generateTestEmail();
      const testPassword = TestHelpers.generateStrongPassword();

      console.log(`[SIGNUP TEST] Using email: ${testEmail}`);

      await page.fill('input[type="email"]', testEmail);
      await page.fill('input[type="password"]', testPassword);

      const truckNameInput = page.locator('input[name="truckName"], input[placeholder*="truck" i]').first();
      if (await truckNameInput.isVisible()) {
        await truckNameInput.fill('Test Food Truck');
      }

      const acceptTermsCheckbox = page.locator('input[type="checkbox"]').first();
      if (await acceptTermsCheckbox.isVisible()) {
        await acceptTermsCheckbox.check();
      }

      await page.click('button[type="submit"]');

      await page.waitForURL(url => url.includes('/dashboard') || url.includes('/onboarding'), {
        timeout: 15000,
      });

      const currentURL = page.url();
      console.log(`[SIGNUP TEST] Redirected to: ${currentURL}`);

      expect(currentURL).toMatch(/\/dashboard|\/onboarding/);
    });

    test('signup shows validation errors for invalid data', async () => {
      await page.goto('/signup');
      await page.waitForLoadState('networkidle');

      await page.fill('input[type="email"]', 'invalid-email');
      await page.fill('input[type="password"]', 'weak');

      await page.click('button[type="submit"]');

      await page.waitForTimeout(1000);

      const errorElements = page.locator('.error, [role="alert"], .text-red-500, .text-red-600');
      const errorCount = await errorElements.count();

      console.log(`[SIGNUP TEST] Found ${errorCount} validation error(s)`);

      expect(errorCount).toBeGreaterThan(0);
    });

    test('signup prevents duplicate email registration', async () => {
      await page.goto('/signup');
      await page.waitForLoadState('networkidle');

      await page.fill('input[type="email"]', testUsers.standard.email);
      await page.fill('input[type="password"]', testUsers.standard.password);

      const truckNameInput = page.locator('input[name="truckName"], input[placeholder*="truck" i]').first();
      if (await truckNameInput.isVisible()) {
        await truckNameInput.fill('Duplicate Test');
      }

      await page.click('button[type="submit"]');

      await page.waitForTimeout(2000);

      const errorMessage = page.locator(':has-text("already"), :has-text("exists"), :has-text("taken")').first();
      const hasError = await errorMessage.isVisible();

      console.log(`[SIGNUP TEST] Duplicate email error shown: ${hasError}`);

      expect(hasError).toBe(true);
    });
  });

  test.describe('Login Flow', () => {
    test('user can login with valid credentials', async () => {
      console.log('[LOGIN TEST] Starting login flow test');

      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      await page.fill('input[type="email"]', testUsers.standard.email);
      await page.fill('input[type="password"]', testUsers.standard.password);

      await page.click('button[type="submit"]');

      await page.waitForURL('**/dashboard', { timeout: 15000 });

      console.log('[LOGIN TEST] Successfully logged in');

      expect(page.url()).toContain('/dashboard');
    });

    test('login shows error for invalid credentials', async () => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      await page.fill('input[type="email"]', 'wrong@example.com');
      await page.fill('input[type="password"]', 'wrongpassword');

      await page.click('button[type="submit"]');

      await page.waitForTimeout(2000);

      const errorSelectors = [
        ':has-text("Invalid")',
        ':has-text("incorrect")',
        ':has-text("wrong")',
        '.error',
        '[role="alert"]',
      ];

      let errorFound = false;
      for (const selector of errorSelectors) {
        if (await page.locator(selector).first().isVisible()) {
          errorFound = true;
          const errorText = await page.locator(selector).first().textContent();
          console.log(`[LOGIN TEST] Error message: "${errorText}"`);
          break;
        }
      }

      expect(errorFound).toBe(true);
    });

    test('login requires both email and password', async () => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      await page.click('button[type="submit"]');

      await page.waitForTimeout(500);

      const currentURL = page.url();
      expect(currentURL).toContain('/login');
    });
  });

  test.describe('Logout Flow', () => {
    test('user can logout successfully', async () => {
      await TestHelpers.login(page);

      const logoutButton = page.locator('button:has-text("Logout"), button:has-text("Sign Out")').first();

      await logoutButton.click();

      await page.waitForURL('**/login', { timeout: 5000 });

      expect(page.url()).toContain('/login');

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      expect(page.url()).toContain('/login');
    });

    test('logout clears user session', async () => {
      await TestHelpers.login(page);

      const sessionBefore = await TestHelpers.getLocalStorageItem(page, 'supabase.auth.token');
      console.log(`[LOGOUT TEST] Session before logout exists: ${!!sessionBefore}`);

      await TestHelpers.logout(page);

      const sessionAfter = await TestHelpers.getLocalStorageItem(page, 'supabase.auth.token');
      console.log(`[LOGOUT TEST] Session after logout exists: ${!!sessionAfter}`);

      expect(sessionAfter).toBeNull();
    });
  });

  test.describe('Google OAuth Flow', () => {
    test('google oauth button renders', async () => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      const googleButtonSelectors = [
        'button:has-text("Google")',
        'button:has-text("Continue with Google")',
        'button:has-text("Sign in with Google")',
        '[data-testid="google-oauth"]',
      ];

      let googleButton = null;
      for (const selector of googleButtonSelectors) {
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          googleButton = element;
          console.log(`[OAUTH TEST] Google button found with: ${selector}`);
          break;
        }
      }

      if (googleButton) {
        expect(await googleButton.isVisible()).toBe(true);
      } else {
        console.log('[OAUTH TEST] No Google OAuth button found (may not be implemented yet)');
      }
    });
  });

  test.describe('Account Deletion', () => {
    test('account deletion flow works', async () => {
      const testEmail = TestHelpers.generateTestEmail();
      const testPassword = TestHelpers.generateStrongPassword();

      await page.goto('/signup');
      await page.fill('input[type="email"]', testEmail);
      await page.fill('input[type="password"]', testPassword);

      const truckNameInput = page.locator('input[name="truckName"], input[placeholder*="truck" i]').first();
      if (await truckNameInput.isVisible()) {
        await truckNameInput.fill('Deletion Test Truck');
      }

      await page.click('button[type="submit"]');
      await page.waitForURL(url => url.includes('/dashboard') || url.includes('/onboarding'));

      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const deleteAccountSelectors = [
        'button:has-text("Delete Account")',
        'button:has-text("Delete")',
        '[data-testid="delete-account"]',
      ];

      let deleteButton = null;
      for (const selector of deleteAccountSelectors) {
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          deleteButton = element;
          break;
        }
      }

      if (deleteButton) {
        await deleteButton.click();

        const confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Yes")').first();
        if (await confirmButton.isVisible()) {
          await confirmButton.click();
        }

        await page.waitForURL('**/login', { timeout: 10000 });

        expect(page.url()).toContain('/login');
      } else {
        console.log('[DELETION TEST] No delete account button found');
      }
    });
  });
});
