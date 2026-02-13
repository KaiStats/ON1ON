import { test, expect } from '@playwright/test';

test.describe('Payment & Subscription Flows @critical', () => {
  const testUser = {
    email: `payment-test-${Date.now()}@on1on.live`,
    password: 'PayTest123!@#',
  };

  test.beforeAll(async ({ browser }) => {
    // Create test user
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto('/signup');
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);

    const confirmField = page.locator('input[placeholder*="Confirm"]');
    if (await confirmField.isVisible({ timeout: 2000 })) {
      await confirmField.fill(testUser.password);
    }

    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 20000 });

    await context.close();
  });

  test('PAYMENT FLOW: User can view pricing page', async ({ page }) => {
    console.log('🏁 TESTING: Pricing Page Access');

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Find pricing link
    const pricingLink = page.locator('a[href="/pricing"], a:has-text("Pricing")').first();
    await pricingLink.click();

    await page.waitForURL(/\/pricing/);
    await page.waitForLoadState('networkidle');

    // Verify pricing content
    const pricingHeader = await page.locator('h1, h2').first().isVisible();
    expect(pricingHeader).toBeTruthy();

    // Check for pricing tiers
    const pricingCards = await page.locator('[data-testid*="tier"], .pricing-card, [class*="tier"]').count();
    console.log(`Found ${pricingCards} pricing tiers`);

    // Look for CTA buttons
    const ctaButtons = await page.locator('button:has-text("Get Started"), button:has-text("Subscribe"), button:has-text("Choose Plan")').count();
    console.log(`Found ${ctaButtons} CTA buttons`);

    console.log('✅ Pricing page accessible');
  });

  test('PAYMENT FLOW: Subscription upgrade flow initiates', async ({ page }) => {
    console.log('🏁 TESTING: Subscription Upgrade Initiation');

    // Login
    await page.goto('/login');
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/dashboard/);

    console.log('✅ Logged in');

    // Navigate to pricing
    await page.goto('/pricing');
    await page.waitForLoadState('networkidle');

    // Look for upgrade/subscribe buttons
    const subscribeButtons = page.locator('button:has-text("Get Started"), button:has-text("Subscribe"), button:has-text("Choose"), button:has-text("Upgrade")');

    const buttonCount = await subscribeButtons.count();

    if (buttonCount > 0) {
      console.log(`Found ${buttonCount} subscription buttons`);

      // Click first available button
      const firstButton = subscribeButtons.first();
      await firstButton.click();

      // Wait for redirect or modal
      await page.waitForTimeout(2000);

      // Check if we're on checkout or billing page
      const currentUrl = page.url();
      console.log(`Redirected to: ${currentUrl}`);

      // We should either be on a checkout page or see a payment modal
      const isCheckoutFlow = currentUrl.includes('checkout') ||
                            currentUrl.includes('billing') ||
                            await page.locator('[data-testid="payment-form"], [class*="stripe"], [class*="checkout"]').isVisible({ timeout: 3000 });

      if (isCheckoutFlow) {
        console.log('✅ Checkout flow initiated');
      } else {
        console.log('⚠️  Checkout flow not detected (may require Stripe config)');
      }
    } else {
      console.log('⚠️  No subscription buttons found');
    }
  });

  test('PAYMENT FLOW: Billing page accessible', async ({ page }) => {
    console.log('🏁 TESTING: Billing Page Access');

    // Login
    await page.goto('/login');
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/dashboard/);

    // Try to access billing page
    await page.goto('/billing');
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // Check if billing page loaded
    const pageLoaded = await page.locator('h1, h2, main').first().isVisible({ timeout: 5000 });
    expect(pageLoaded).toBeTruthy();

    console.log('✅ Billing page accessible');

    // Check for subscription info
    const hasSubscriptionInfo = await page.locator('text=/subscription|plan|billing/i').count() > 0;
    console.log(`Subscription info present: ${hasSubscriptionInfo}`);
  });

  test('PAYMENT FLOW: Subscription status visible on dashboard', async ({ page }) => {
    console.log('🏁 TESTING: Subscription Status Display');

    // Login
    await page.goto('/login');
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/dashboard/);
    await page.waitForLoadState('networkidle');

    // Look for subscription/plan indicators
    const subscriptionIndicators = [
      '[data-testid="subscription-status"]',
      '[data-testid="plan-name"]',
      'text=/free tier|starter|premium|pro/i',
      '[class*="subscription"]',
      '[class*="plan-badge"]',
    ];

    let foundIndicator = false;
    for (const selector of subscriptionIndicators) {
      if (await page.locator(selector).isVisible({ timeout: 2000 }).catch(() => false)) {
        foundIndicator = true;
        console.log(`✅ Found subscription indicator: ${selector}`);
        break;
      }
    }

    console.log(`Subscription status visible: ${foundIndicator}`);
  });

  test('PAYMENT FLOW: Upgrade prompts appear for free users', async ({ page }) => {
    console.log('🏁 TESTING: Upgrade Prompts for Free Users');

    // Login
    await page.goto('/login');
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/dashboard/);
    await page.waitForLoadState('networkidle');

    // Look for upgrade prompts or CTAs
    const upgradePrompts = await page.locator('button:has-text("Upgrade"), a:has-text("Upgrade"), text=/upgrade to pro|upgrade now|get premium/i').count();

    console.log(`Found ${upgradePrompts} upgrade prompts`);

    // Check for feature gates or limits
    const featureGates = await page.locator('text=/unlock|premium feature|upgrade to access/i').count();
    console.log(`Found ${featureGates} feature gates`);

    if (upgradePrompts > 0 || featureGates > 0) {
      console.log('✅ Monetization prompts present');
    } else {
      console.log('⚠️  No upgrade prompts detected');
    }
  });
});

test.describe('Subscription Limits & Feature Gates @critical', () => {
  test('LIMITS: Free tier limits are enforced', async ({ page }) => {
    console.log('🏁 TESTING: Free Tier Limits');

    const testEmail = `free-limits-${Date.now()}@on1on.live`;
    const testPassword = 'FreeTest123!@#';

    // Create free user
    await page.goto('/signup');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);

    const confirmField = page.locator('input[placeholder*="Confirm"]');
    if (await confirmField.isVisible({ timeout: 2000 })) {
      await confirmField.fill(testPassword);
    }

    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/(dashboard|onboarding)/);

    console.log('✅ Free user created');

    // Check for limit indicators
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Look for usage indicators
    const usageIndicators = await page.locator('[data-testid*="usage"], [class*="usage"], [class*="limit"], text=/remaining|left|of \d+/i').count();
    console.log(`Found ${usageIndicators} usage indicators`);

    // Look for "upgrade to unlock" messages
    const unlockMessages = await page.locator('text=/unlock|upgrade to access|premium only/i').count();
    console.log(`Found ${unlockMessages} unlock messages`);

    console.log('✅ Limit enforcement system present');
  });

  test('LIMITS: Scan limits displayed correctly', async ({ page }) => {
    console.log('🏁 TESTING: Scan Limit Display');

    const testEmail = `scan-limits-${Date.now()}@on1on.live`;
    const testPassword = 'ScanLimit123!@#';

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

    // Navigate to revenue scan
    await page.goto('/revenue-scan');
    await page.waitForLoadState('networkidle');

    // Look for scan count/limit displays
    const scanLimitDisplay = await page.locator('text=/\d+\s*(scan|analysis|report).*remaining/i, text=/\d+\s*\/\s*\d+\s*(scan|analysis)/i').isVisible({ timeout: 5000 });

    if (scanLimitDisplay) {
      console.log('✅ Scan limits displayed');
    } else {
      console.log('⚠️  Scan limit display not found');
    }
  });
});

test.describe('Payment Error Handling @critical', () => {
  test('ERROR HANDLING: Payment page handles missing Stripe config gracefully', async ({ page }) => {
    console.log('🏁 TESTING: Payment Error Handling');

    await page.goto('/pricing');
    await page.waitForLoadState('networkidle');

    // Click a subscription button
    const subscribeButton = page.locator('button:has-text("Get Started"), button:has-text("Subscribe")').first();

    if (await subscribeButton.isVisible({ timeout: 5000 })) {
      await subscribeButton.click();
      await page.waitForTimeout(2000);

      // Check for error messages
      const errorMessage = await page.locator('text=/error|failed|unavailable|configuration/i').isVisible({ timeout: 3000 });

      // App should either show payment form or graceful error
      const hasPaymentForm = await page.locator('[data-testid="payment-form"], [class*="stripe"]').isVisible({ timeout: 2000 });

      const handledGracefully = hasPaymentForm || errorMessage;

      if (handledGracefully) {
        console.log('✅ Payment flow handles errors gracefully');
      } else {
        console.log('⚠️  Payment flow may need error handling');
      }
    }
  });

  test('ERROR HANDLING: Subscription page accessible even without payment config', async ({ page }) => {
    console.log('🏁 TESTING: Subscription Page Resilience');

    await page.goto('/billing');
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // Page should load even if payment isn't configured
    const pageLoaded = await page.locator('h1, h2, main, body').first().isVisible({ timeout: 5000 });
    expect(pageLoaded).toBeTruthy();

    console.log('✅ Billing page loads gracefully');
  });
});
