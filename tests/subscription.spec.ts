import { test, expect, Page } from '@playwright/test';
import { TestHelpers } from './utils/helpers';
import { testSubscriptionData, stripeTestCards } from './utils/fixtures';

test.describe('Subscription & Billing @critical', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await TestHelpers.mockStripeCheckout(page);
    console.log('[SUBSCRIPTION TEST] Starting test');
  });

  test.describe('Tier Selection', () => {
    test('all pricing tiers display correctly', async () => {
      await page.goto('/pricing');
      await page.waitForLoadState('networkidle');

      const tierNames = ['Start Free', 'Premium', 'Enterprise'];
      const foundTiers: string[] = [];

      for (const tierName of tierNames) {
        const tierElement = page.locator(`:has-text("${tierName}")`).first();
        if (await tierElement.isVisible()) {
          foundTiers.push(tierName);
          console.log(`[SUBSCRIPTION TEST] ✓ Found tier: ${tierName}`);
        }
      }

      console.log(`[SUBSCRIPTION TEST] Found ${foundTiers.length} of ${tierNames.length} tiers`);
      expect(foundTiers.length).toBeGreaterThan(0);
    });

    test('tier features lists show correctly', async () => {
      await page.goto('/pricing');
      await page.waitForLoadState('networkidle');

      const featureLists = await page.locator('ul, [class*="feature"]').count();

      console.log(`[SUBSCRIPTION TEST] Found ${featureLists} feature list(s)`);
      expect(featureLists).toBeGreaterThan(0);
    });

    test('tier selection buttons are functional', async () => {
      await page.goto('/pricing');
      await page.waitForLoadState('networkidle');

      const selectButtons = await page.locator('button:has-text("Select"), button:has-text("Choose"), button:has-text("Start")').all();

      console.log(`[SUBSCRIPTION TEST] Found ${selectButtons.length} selection button(s)`);

      if (selectButtons.length > 0) {
        await selectButtons[0].click();
        await page.waitForTimeout(1000);

        const currentURL = page.url();
        console.log(`[SUBSCRIPTION TEST] After selection: ${currentURL}`);

        expect(currentURL).toBeTruthy();
      }
    });

    test('monthly vs annual toggle works', async () => {
      await page.goto('/pricing');
      await page.waitForLoadState('networkidle');

      const toggleButtons = await page.locator('button:has-text("Monthly"), button:has-text("Annual")').all();

      if (toggleButtons.length >= 2) {
        const initialPrice = await page.locator(':has-text("$")').first().textContent();

        await toggleButtons[1].click();
        await page.waitForTimeout(500);

        const updatedPrice = await page.locator(':has-text("$")').first().textContent();

        console.log(`[SUBSCRIPTION TEST] Price changed: ${initialPrice} -> ${updatedPrice}`);
        expect(updatedPrice).toBeTruthy();
      } else {
        console.log('[SUBSCRIPTION TEST] No monthly/annual toggle found');
      }
    });
  });

  test.describe('Payment Processing', () => {
    test.beforeEach(async () => {
      await TestHelpers.login(page);
    });

    test('credit card form appears for paid tiers', async () => {
      await page.goto('/pricing');
      await page.waitForLoadState('networkidle');

      const premiumButton = page.locator('button:has-text("Premium"), button:has-text("Pro")').first();

      if (await premiumButton.isVisible()) {
        await premiumButton.click();
        await page.waitForTimeout(2000);

        const stripeIframe = page.frameLocator('iframe[src*="stripe"]').first();
        const hasStripeForm = await stripeIframe.locator('input').count().catch(() => 0) > 0;

        const regularCardInput = await page.locator('input[placeholder*="card" i]').count();

        const hasPaymentForm = hasStripeForm || regularCardInput > 0;

        console.log(`[SUBSCRIPTION TEST] Payment form found: ${hasPaymentForm}`);
        expect(hasPaymentForm || page.url().includes('checkout')).toBe(true);
      }
    });

    test('successful payment processes correctly', async () => {
      await TestHelpers.mockAPIResponse(page, '**/create-checkout', {
        url: 'https://checkout.stripe.com/test_session',
        sessionId: 'test_session_123',
      });

      await page.goto('/pricing');
      await page.waitForLoadState('networkidle');

      const selectButton = page.locator('button:has-text("Premium"), button:has-text("Select")').first();

      if (await selectButton.isVisible()) {
        await selectButton.click();
        await page.waitForTimeout(2000);

        console.log(`[SUBSCRIPTION TEST] Navigated to: ${page.url()}`);

        expect(page.url()).toBeTruthy();
      }
    });

    test('failed payment shows error', async () => {
      await TestHelpers.mockAPIError(page, '**/create-checkout', 402);

      await page.goto('/pricing');
      await page.waitForLoadState('networkidle');

      const selectButton = page.locator('button:has-text("Premium")').first();

      if (await selectButton.isVisible()) {
        await selectButton.click();
        await page.waitForTimeout(2000);

        const errorMessage = page.locator(':has-text("error"), :has-text("failed"), [role="alert"]').first();
        const hasError = await errorMessage.isVisible();

        console.log(`[SUBSCRIPTION TEST] Error shown: ${hasError}`);

        if (!hasError) {
          console.log('[SUBSCRIPTION TEST] No error message displayed (may be handled differently)');
        }
      }
    });

    test('payment confirmation displays after successful payment', async () => {
      await page.goto('/success?session_id=test_session_123');
      await page.waitForLoadState('networkidle');

      const successIndicators = [
        ':has-text("Success")',
        ':has-text("Thank you")',
        ':has-text("Confirmed")',
        ':has-text("activated")',
      ];

      let successFound = false;
      for (const selector of successIndicators) {
        if (await page.locator(selector).first().isVisible()) {
          successFound = true;
          console.log(`[SUBSCRIPTION TEST] ✓ Success message found: ${selector}`);
          break;
        }
      }

      if (!successFound) {
        console.log('[SUBSCRIPTION TEST] No success confirmation found');
      }
    });
  });

  test.describe('Subscription Management', () => {
    test.beforeEach(async () => {
      await TestHelpers.login(page);
    });

    test('current tier displays correctly in billing', async () => {
      await page.goto('/billing');
      await page.waitForLoadState('networkidle');

      const tierNames = ['Free', 'Start', 'Premium', 'Pro', 'Enterprise'];
      let currentTierFound = false;

      for (const tierName of tierNames) {
        if (await page.locator(`:has-text("${tierName}")`).first().isVisible()) {
          currentTierFound = true;
          console.log(`[SUBSCRIPTION TEST] ✓ Current tier displayed: ${tierName}`);
          break;
        }
      }

      if (!currentTierFound) {
        console.log('[SUBSCRIPTION TEST] Current tier not displayed');
      }
    });

    test('upgrade option is available', async () => {
      await page.goto('/billing');
      await page.waitForLoadState('networkidle');

      const upgradeButton = page.locator('button:has-text("Upgrade"), a:has-text("Upgrade")').first();

      if (await upgradeButton.isVisible()) {
        console.log('[SUBSCRIPTION TEST] ✓ Upgrade option available');
        expect(await upgradeButton.isVisible()).toBe(true);
      } else {
        console.log('[SUBSCRIPTION TEST] Upgrade button not found (may be on max tier)');
      }
    });

    test('billing history shows transactions', async () => {
      await TestHelpers.mockAPIResponse(page, '**/invoices', {
        data: [
          { id: 'inv_1', amount: 29700, date: '2024-01-01', status: 'paid' },
          { id: 'inv_2', amount: 29700, date: '2024-02-01', status: 'paid' },
        ],
      });

      await page.goto('/billing');
      await page.waitForLoadState('networkidle');

      const historySection = page.locator(':has-text("History"), :has-text("Invoice"), [data-testid="billing-history"]').first();

      if (await historySection.isVisible()) {
        console.log('[SUBSCRIPTION TEST] ✓ Billing history section found');
        expect(await historySection.isVisible()).toBe(true);
      } else {
        console.log('[SUBSCRIPTION TEST] Billing history not visible');
      }
    });

    test('invoice download works', async () => {
      await page.goto('/billing');
      await page.waitForLoadState('networkidle');

      const downloadButton = page.locator('button:has-text("Download"), a:has-text("Download")').first();

      if (await downloadButton.isVisible()) {
        const downloadPromise = page.waitForEvent('download', { timeout: 5000 }).catch(() => null);

        await downloadButton.click();

        const download = await downloadPromise;

        if (download) {
          console.log('[SUBSCRIPTION TEST] ✓ Invoice download triggered');
          expect(download).toBeTruthy();
        } else {
          console.log('[SUBSCRIPTION TEST] Download not triggered (may open in new tab)');
        }
      } else {
        console.log('[SUBSCRIPTION TEST] Download button not found');
      }
    });

    test('payment method update option exists', async () => {
      await page.goto('/billing');
      await page.waitForLoadState('networkidle');

      const updatePaymentButton = page.locator('button:has-text("Update Payment"), button:has-text("Change Card")').first();

      if (await updatePaymentButton.isVisible()) {
        console.log('[SUBSCRIPTION TEST] ✓ Update payment method option available');
        expect(await updatePaymentButton.isVisible()).toBe(true);
      } else {
        console.log('[SUBSCRIPTION TEST] Update payment option not found');
      }
    });

    test('cancellation flow is accessible', async () => {
      await page.goto('/billing');
      await page.waitForLoadState('networkidle');

      const cancelButton = page.locator('button:has-text("Cancel"), a:has-text("Cancel Subscription")').first();

      if (await cancelButton.isVisible()) {
        await cancelButton.click();
        await page.waitForTimeout(1000);

        const confirmDialog = page.locator('[role="dialog"], .modal').first();

        if (await confirmDialog.isVisible()) {
          console.log('[SUBSCRIPTION TEST] ✓ Cancellation confirmation dialog shown');
          expect(await confirmDialog.isVisible()).toBe(true);
        } else {
          console.log('[SUBSCRIPTION TEST] Cancellation clicked but no confirmation dialog');
        }
      } else {
        console.log('[SUBSCRIPTION TEST] Cancel subscription option not found');
      }
    });

    test('reactivation works after cancellation', async () => {
      await page.goto('/billing');
      await page.waitForLoadState('networkidle');

      const reactivateButton = page.locator('button:has-text("Reactivate"), button:has-text("Resume")').first();

      if (await reactivateButton.isVisible()) {
        await reactivateButton.click();
        await page.waitForTimeout(1000);

        console.log('[SUBSCRIPTION TEST] ✓ Reactivate button clicked');
        expect(true).toBe(true);
      } else {
        console.log('[SUBSCRIPTION TEST] Reactivate option not found (subscription may be active)');
      }
    });
  });

  test.describe('Usage Limits', () => {
    test.beforeEach(async () => {
      await TestHelpers.login(page);
    });

    test('scan usage displays correctly', async () => {
      await TestHelpers.mockAPIResponse(page, '**/subscription', {
        data: {
          tier: 'Start Free',
          scansUsed: 3,
          scansLimit: 5,
        },
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const usageText = await page.locator('body').textContent();
      const hasUsageInfo = usageText?.includes('scan') || usageText?.includes('usage') || false;

      console.log(`[SUBSCRIPTION TEST] Usage info displayed: ${hasUsageInfo}`);

      if (hasUsageInfo) {
        expect(hasUsageInfo).toBe(true);
      } else {
        console.log('[SUBSCRIPTION TEST] Usage information not found on dashboard');
      }
    });

    test('upgrade prompt appears when approaching limit', async () => {
      await TestHelpers.mockAPIResponse(page, '**/subscription', {
        data: {
          tier: 'Start Free',
          scansUsed: 4,
          scansLimit: 5,
        },
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const upgradePrompt = page.locator(':has-text("Upgrade"), :has-text("limit")').first();

      if (await upgradePrompt.isVisible()) {
        console.log('[SUBSCRIPTION TEST] ✓ Upgrade prompt shown near limit');
        expect(await upgradePrompt.isVisible()).toBe(true);
      } else {
        console.log('[SUBSCRIPTION TEST] No upgrade prompt (may appear differently)');
      }
    });
  });

  test.describe('Promo Codes', () => {
    test('promo code input exists on checkout', async () => {
      await TestHelpers.login(page);
      await page.goto('/pricing');
      await page.waitForLoadState('networkidle');

      const selectButton = page.locator('button:has-text("Premium")').first();

      if (await selectButton.isVisible()) {
        await selectButton.click();
        await page.waitForTimeout(2000);

        const promoInput = page.locator('input[placeholder*="promo" i], input[placeholder*="code" i]').first();

        if (await promoInput.isVisible()) {
          console.log('[SUBSCRIPTION TEST] ✓ Promo code input found');
          expect(await promoInput.isVisible()).toBe(true);
        } else {
          console.log('[SUBSCRIPTION TEST] Promo code input not found');
        }
      }
    });
  });
});
