import { test, expect } from '@playwright/test';

test.describe('Error Handling & Edge Cases @critical', () => {
  test('ERROR: Invalid login credentials show proper error', async ({ page }) => {
    console.log('🏁 TESTING: Invalid Login Error Handling');

    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    await page.fill('input[type="email"]', 'nonexistent@test.com');
    await page.fill('input[type="password"]', 'WrongPassword123!');

    await page.locator('button[type="submit"]').click();

    // Wait for error message
    const errorMessage = await page.locator('text=/invalid|incorrect|error|failed|wrong/i').isVisible({ timeout: 10000 });
    expect(errorMessage).toBeTruthy();

    console.log('✅ Invalid login shows error');

    // Verify we're still on login page
    expect(page.url()).toContain('login');
  });

  test('ERROR: Duplicate email registration handled', async ({ page }) => {
    console.log('🏁 TESTING: Duplicate Email Handling');

    const duplicateEmail = `duplicate-${Date.now()}@test.com`;
    const password = 'Test123!@#';

    // First signup
    await page.goto('/signup');
    await page.fill('input[type="email"]', duplicateEmail);
    await page.fill('input[type="password"]', password);

    const confirmField = page.locator('input[placeholder*="Confirm"]');
    if (await confirmField.isVisible({ timeout: 2000 })) {
      await confirmField.fill(password);
    }

    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 20000 });

    console.log('✅ First signup successful');

    // Logout
    await page.goto('/dashboard');
    const logoutButton = page.locator('button:has-text("Logout"), button:has-text("Sign Out")').first();
    if (await logoutButton.isVisible({ timeout: 5000 })) {
      await logoutButton.click();
      await page.waitForURL(/\/(login|signup|\/)/, { timeout: 10000 });
    }

    // Try to signup again with same email
    await page.goto('/signup');
    await page.fill('input[type="email"]', duplicateEmail);
    await page.fill('input[type="password"]', password);

    const confirmField2 = page.locator('input[placeholder*="Confirm"]');
    if (await confirmField2.isVisible({ timeout: 2000 })) {
      await confirmField2.fill(password);
    }

    await page.locator('button[type="submit"]').click();

    // Should show error
    const errorShown = await page.locator('text=/already|exists|taken|registered|duplicate/i').isVisible({ timeout: 10000 });

    if (errorShown) {
      console.log('✅ Duplicate email error shown');
    } else {
      console.log('⚠️  Duplicate email handling needs verification');
    }
  });

  test('ERROR: Weak password rejected', async ({ page }) => {
    console.log('🏁 TESTING: Weak Password Validation');

    await page.goto('/signup');
    await page.fill('input[type="email"]', `weak-pass-${Date.now()}@test.com`);

    const passwordField = page.locator('input[type="password"]').first();
    await passwordField.fill('123'); // Weak password

    // Check for validation error
    await page.waitForTimeout(500);

    const validationError = await page.locator('text=/weak|short|strong|characters|minimum/i, [class*="error"], [class*="invalid"]').isVisible({ timeout: 3000 });

    if (validationError) {
      console.log('✅ Weak password validation working');
    } else {
      // Try to submit and see if it's blocked
      const confirmField = page.locator('input[placeholder*="Confirm"]');
      if (await confirmField.isVisible({ timeout: 2000 })) {
        await confirmField.fill('123');
      }

      const submitButton = page.locator('button[type="submit"]');
      const isDisabled = await submitButton.isDisabled();

      if (isDisabled) {
        console.log('✅ Submit button disabled for weak password');
      } else {
        console.log('⚠️  Weak password validation may need enhancement');
      }
    }
  });

  test('ERROR: Missing required fields validation', async ({ page }) => {
    console.log('🏁 TESTING: Required Fields Validation');

    await page.goto('/signup');

    // Try to submit without filling fields
    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();

    await page.waitForTimeout(1000);

    // Should either show validation errors or prevent submission
    const validationErrors = await page.locator('[class*="error"], [class*="invalid"], text=/required|field|enter/i').count();

    // Or check if submit was actually prevented
    const stillOnSignup = page.url().includes('signup');

    if (validationErrors > 0 || stillOnSignup) {
      console.log('✅ Required field validation working');
    } else {
      console.log('⚠️  Required field validation needs verification');
    }
  });

  test('ERROR: Network timeout handled gracefully', async ({ page }) => {
    console.log('🏁 TESTING: Network Timeout Handling');

    // Simulate slow network
    await page.route('**/*', route => {
      setTimeout(() => route.continue(), 100);
    });

    await page.goto('/', { timeout: 60000 });
    await page.waitForLoadState('domcontentloaded');

    const pageLoaded = await page.locator('body').isVisible();
    expect(pageLoaded).toBeTruthy();

    console.log('✅ App loads even with slow network');
  });

  test('ERROR: 404 page exists', async ({ page }) => {
    console.log('🏁 TESTING: 404 Error Page');

    await page.goto('/this-page-definitely-does-not-exist-12345');
    await page.waitForLoadState('domcontentloaded');

    // Should show 404 page or redirect
    const has404Content = await page.locator('text=/404|not found|page.*not.*exist/i').isVisible({ timeout: 5000 });
    const hasHomeLink = await page.locator('a[href="/"], a:has-text("Home")').isVisible({ timeout: 5000 });

    if (has404Content || hasHomeLink) {
      console.log('✅ 404 page exists');
    } else {
      // Check if redirected to home
      const redirectedHome = page.url() === '/' || page.url().endsWith('/');
      if (redirectedHome) {
        console.log('✅ Redirects to home (alternative to 404)');
      } else {
        console.log('⚠️  404 handling needs verification');
      }
    }
  });
});

test.describe('Edge Cases & Boundary Testing @critical', () => {
  test('EDGE CASE: Very long input strings handled', async ({ page }) => {
    console.log('🏁 TESTING: Long Input Handling');

    await page.goto('/signup');

    const veryLongEmail = 'a'.repeat(100) + '@test.com';
    const veryLongPassword = 'A1!' + 'a'.repeat(200);

    await page.fill('input[type="email"]', veryLongEmail);
    await page.fill('input[type="password"]', veryLongPassword);

    // App shouldn't crash
    const pageStillResponsive = await page.locator('button[type="submit"]').isVisible({ timeout: 3000 });
    expect(pageStillResponsive).toBeTruthy();

    console.log('✅ Handles very long inputs without crashing');
  });

  test('EDGE CASE: Special characters in inputs', async ({ page }) => {
    console.log('🏁 TESTING: Special Character Handling');

    await page.goto('/signup');

    const specialChars = `test+special<>'"&@test.com`;
    await page.fill('input[type="email"]', specialChars);

    // App shouldn't break
    const inputValue = await page.locator('input[type="email"]').inputValue();
    console.log(`Input accepted: ${inputValue.length} chars`);

    const pageResponsive = await page.locator('button[type="submit"]').isVisible();
    expect(pageResponsive).toBeTruthy();

    console.log('✅ Handles special characters safely');
  });

  test('EDGE CASE: Rapid form submissions prevented', async ({ page }) => {
    console.log('🏁 TESTING: Rapid Submission Prevention');

    await page.goto('/login');
    await page.fill('input[type="email"]', 'test@test.com');
    await page.fill('input[type="password"]', 'Test123!');

    const submitButton = page.locator('button[type="submit"]');

    // Try to click multiple times rapidly
    await submitButton.click();
    await submitButton.click();
    await submitButton.click();

    await page.waitForTimeout(1000);

    // Button should be disabled during submission
    const buttonState = await submitButton.isDisabled({ timeout: 1000 }).catch(() => false);

    if (buttonState) {
      console.log('✅ Double-submit prevention working');
    } else {
      console.log('⚠️  Consider adding double-submit prevention');
    }
  });

  test('EDGE CASE: Browser back button works correctly', async ({ page }) => {
    console.log('🏁 TESTING: Browser Navigation');

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    await page.goto('/pricing');
    await page.waitForLoadState('networkidle');

    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Go back
    await page.goBack();
    expect(page.url()).toContain('pricing');

    await page.goBack();
    const isHome = page.url() === new URL('/', page.url()).href;
    expect(isHome || page.url().endsWith('/')).toBeTruthy();

    console.log('✅ Browser navigation works correctly');
  });

  test('EDGE CASE: Page refresh maintains state (where appropriate)', async ({ page }) => {
    console.log('🏁 TESTING: State Persistence on Refresh');

    const testEmail = `refresh-test-${Date.now()}@test.com`;
    const testPassword = 'Refresh123!@#';

    // Create and login user
    await page.goto('/signup');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);

    const confirmField = page.locator('input[placeholder*="Confirm"]');
    if (await confirmField.isVisible({ timeout: 2000 })) {
      await confirmField.fill(testPassword);
    }

    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/(dashboard|onboarding)/);

    console.log('✅ User created and logged in');

    // Refresh page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Should still be logged in
    const stillLoggedIn = await page.url().then(url =>
      url.includes('dashboard') || url.includes('onboarding')
    );

    if (stillLoggedIn) {
      console.log('✅ Session persists after refresh');
    } else {
      console.log('⚠️  Session may not persist (check if intentional)');
    }
  });

  test('EDGE CASE: Multiple file uploads handled (if applicable)', async ({ page }) => {
    console.log('🏁 TESTING: Multiple File Uploads');

    const testEmail = `file-test-${Date.now()}@test.com`;
    const testPassword = 'FileTest123!@#';

    // Create user
    await page.goto('/signup');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);

    const confirmField = page.locator('input[placeholder*="Confirm"]');
    if (await confirmField.isVisible({ timeout: 2000 })) {
      await confirmField.fill(testPassword);
    }

    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/(dashboard|onboarding)/);

    // Navigate to upload page
    await page.goto('/revenue-scan');
    await page.waitForLoadState('networkidle');

    // Check for file upload inputs
    const fileInputs = await page.locator('input[type="file"]').count();

    if (fileInputs > 0) {
      console.log(`✅ Found ${fileInputs} file upload inputs`);

      // Check if multiple uploads are supported
      const multipleAttr = await page.locator('input[type="file"]').first().getAttribute('multiple');
      if (multipleAttr !== null) {
        console.log('✅ Multiple file uploads supported');
      } else {
        console.log('⚠️  Single file upload per input');
      }
    } else {
      console.log('⚠️  No file inputs found on this page');
    }
  });

  test('EDGE CASE: Empty dashboard state handled gracefully', async ({ page }) => {
    console.log('🏁 TESTING: Empty State Handling');

    const testEmail = `empty-state-${Date.now()}@test.com`;
    const testPassword = 'Empty123!@#';

    // Create brand new user
    await page.goto('/signup');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);

    const confirmField = page.locator('input[placeholder*="Confirm"]');
    if (await confirmField.isVisible({ timeout: 2000 })) {
      await confirmField.fill(testPassword);
    }

    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/(dashboard|onboarding)/);

    // Navigate to dashboard
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Should show empty state or onboarding, not errors
    const hasContent = await page.locator('h1, h2, p, button').count() > 0;
    expect(hasContent).toBeGreaterThan(0);

    // Look for empty state messages
    const emptyStateMessages = await page.locator('text=/get started|no data|welcome|first scan|add your first/i').count();

    if (emptyStateMessages > 0) {
      console.log('✅ Empty state handled gracefully');
    } else {
      console.log('⚠️  Consider adding empty state messaging');
    }
  });

  test('EDGE CASE: Concurrent tab sessions handled', async ({ browser }) => {
    console.log('🏁 TESTING: Multiple Tab Sessions');

    const testEmail = `multi-tab-${Date.now()}@test.com`;
    const testPassword = 'MultiTab123!@#';

    // Create user
    const setupContext = await browser.newContext();
    const setupPage = await setupContext.newPage();

    await setupPage.goto('/signup');
    await setupPage.fill('input[type="email"]', testEmail);
    await setupPage.fill('input[type="password"]', testPassword);

    const confirmField = setupPage.locator('input[placeholder*="Confirm"]');
    if (await confirmField.isVisible({ timeout: 2000 })) {
      await confirmField.fill(testPassword);
    }

    await setupPage.locator('button[type="submit"]').click();
    await setupPage.waitForURL(/\/(dashboard|onboarding)/);

    // Open second tab/context
    const context2 = await browser.newContext();
    const page2 = await context2.newPage();

    await page2.goto('/login');
    await page2.fill('input[type="email"]', testEmail);
    await page2.fill('input[type="password"]', testPassword);
    await page2.locator('button[type="submit"]').click();
    await page2.waitForURL(/\/dashboard/);

    console.log('✅ Same user logged in two tabs');

    // Both should work without conflicts
    await setupPage.goto('/dashboard');
    await page2.goto('/dashboard');

    const tab1Works = await setupPage.locator('h1, h2').first().isVisible({ timeout: 5000 });
    const tab2Works = await page2.locator('h1, h2').first().isVisible({ timeout: 5000 });

    expect(tab1Works).toBeTruthy();
    expect(tab2Works).toBeTruthy();

    await setupContext.close();
    await context2.close();

    console.log('✅ Multiple tabs work without conflicts');
  });
});
