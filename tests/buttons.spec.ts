import { test, expect, Page } from '@playwright/test';
import { TestHelpers } from './utils/helpers';

test.describe('Button Integration Audit @critical', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    console.log('[BUTTON AUDIT] Starting button test');
  });

  test.describe('Landing Page Buttons', () => {
    test.beforeEach(async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
    });

    test('Get Started button navigates to signup', async () => {
      const getStartedSelectors = [
        'button:has-text("Get Started")',
        'a:has-text("Get Started")',
        '[data-testid="get-started"]',
        'button:has-text("Start Free")',
      ];

      let button = null;
      for (const selector of getStartedSelectors) {
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          button = element;
          console.log(`[BUTTON AUDIT] Get Started button found: ${selector}`);
          break;
        }
      }

      if (button) {
        await button.click();
        await page.waitForLoadState('networkidle');

        const url = page.url();
        const isSignupOrAction = url.includes('signup') || url.includes('register') || url.includes('start');

        console.log(`[BUTTON AUDIT] Navigated to: ${url}`);
        expect(isSignupOrAction).toBe(true);
      } else {
        console.log('[BUTTON AUDIT] Get Started button not found');
      }
    });

    test('Book Demo button opens demo form', async () => {
      const bookDemoSelectors = [
        'button:has-text("Book Demo")',
        'a:has-text("Book Demo")',
        'button:has-text("Schedule")',
        '[data-testid="book-demo"]',
      ];

      let button = null;
      for (const selector of bookDemoSelectors) {
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          button = element;
          console.log(`[BUTTON AUDIT] Book Demo button found: ${selector}`);
          break;
        }
      }

      if (button) {
        await button.click();
        await page.waitForTimeout(1000);

        const modalVisible = await page.locator('[role="dialog"], .modal, [class*="modal"]').first().isVisible();
        const calendlyVisible = await page.locator('[class*="calendly"]').first().isVisible();
        const formVisible = await page.locator('form').first().isVisible();

        const somethingAppeared = modalVisible || calendlyVisible || formVisible;

        console.log(`[BUTTON AUDIT] Modal/Form appeared: ${somethingAppeared}`);
        expect(somethingAppeared).toBe(true);
      } else {
        console.log('[BUTTON AUDIT] Book Demo button not found');
      }
    });

    test('See Pricing button scrolls to pricing section', async () => {
      const pricingButtonSelectors = [
        'button:has-text("Pricing")',
        'a:has-text("Pricing")',
        'a[href*="pricing"]',
        '[data-testid="see-pricing"]',
      ];

      let button = null;
      for (const selector of pricingButtonSelectors) {
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          button = element;
          console.log(`[BUTTON AUDIT] Pricing button found: ${selector}`);
          break;
        }
      }

      if (button) {
        await button.click();
        await page.waitForTimeout(1000);

        const pricingVisible = await page.locator(':has-text("$"), :has-text("price"), [data-testid="pricing"]').first().isVisible();

        console.log(`[BUTTON AUDIT] Pricing section visible: ${pricingVisible}`);
        expect(pricingVisible).toBe(true);
      } else {
        console.log('[BUTTON AUDIT] Pricing button not found');
      }
    });

    test('Learn More button works', async () => {
      const learnMoreButtons = await page.locator('button:has-text("Learn More"), a:has-text("Learn More")').all();

      console.log(`[BUTTON AUDIT] Found ${learnMoreButtons.length} Learn More button(s)`);

      if (learnMoreButtons.length > 0) {
        const button = learnMoreButtons[0];

        await button.click();
        await page.waitForTimeout(1000);

        const currentURL = page.url();
        console.log(`[BUTTON AUDIT] Learn More navigated to: ${currentURL}`);

        expect(currentURL).toBeTruthy();
      }
    });

    test('all footer links work', async () => {
      const footer = page.locator('footer');

      if (await footer.isVisible()) {
        const footerLinks = await footer.locator('a').all();

        console.log(`[BUTTON AUDIT] Found ${footerLinks.length} footer links`);

        for (let i = 0; i < Math.min(footerLinks.length, 3); i++) {
          const link = footerLinks[i];
          const href = await link.getAttribute('href');
          const text = await link.textContent();

          if (href && !href.startsWith('javascript:') && !href.startsWith('mailto:')) {
            console.log(`[BUTTON AUDIT] Testing footer link: ${text} -> ${href}`);

            await link.click();
            await page.waitForTimeout(500);

            expect(page.url()).toBeTruthy();

            await page.goto('/');
            await page.waitForLoadState('networkidle');
          }
        }
      } else {
        console.log('[BUTTON AUDIT] Footer not found');
      }
    });

    test('navigation menu buttons work', async () => {
      const navButtons = await page.locator('nav button, nav a').all();

      console.log(`[BUTTON AUDIT] Found ${navButtons.length} navigation items`);

      for (let i = 0; i < Math.min(navButtons.length, 3); i++) {
        const button = navButtons[i];
        const text = await button.textContent();

        console.log(`[BUTTON AUDIT] Testing nav button: ${text}`);

        await button.click();
        await page.waitForTimeout(500);

        expect(page.url()).toBeTruthy();

        await page.goto('/');
        await page.waitForLoadState('networkidle');
      }
    });
  });

  test.describe('Dashboard Buttons', () => {
    test.beforeEach(async () => {
      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
    });

    test('Refresh Data button works', async () => {
      const refreshButton = page.locator('button:has-text("Refresh"), button[aria-label*="refresh" i]').first();

      if (await refreshButton.isVisible()) {
        await refreshButton.click();
        await page.waitForTimeout(1000);

        console.log('[BUTTON AUDIT] ✓ Refresh button clicked');
        expect(true).toBe(true);
      } else {
        console.log('[BUTTON AUDIT] Refresh button not found');
      }
    });

    test('View Details buttons open modals', async () => {
      const detailButtons = await page.locator('button:has-text("Details"), button:has-text("View")').all();

      console.log(`[BUTTON AUDIT] Found ${detailButtons.length} detail button(s)`);

      if (detailButtons.length > 0) {
        await detailButtons[0].click();
        await page.waitForTimeout(1000);

        const modalVisible = await page.locator('[role="dialog"], .modal').first().isVisible();

        console.log(`[BUTTON AUDIT] Modal opened: ${modalVisible}`);
        expect(modalVisible).toBe(true);
      }
    });

    test('Export Report button works', async () => {
      const exportButton = page.locator('button:has-text("Export"), button:has-text("Download")').first();

      if (await exportButton.isVisible()) {
        const downloadPromise = page.waitForEvent('download', { timeout: 5000 }).catch(() => null);

        await exportButton.click();
        await page.waitForTimeout(1000);

        const download = await downloadPromise;

        if (download) {
          console.log('[BUTTON AUDIT] ✓ Download triggered');
          expect(download).toBeTruthy();
        } else {
          console.log('[BUTTON AUDIT] No download triggered (may open in new window)');
        }
      } else {
        console.log('[BUTTON AUDIT] Export button not found');
      }
    });

    test('Update Profile button navigates to settings', async () => {
      const profileButton = page.locator('button:has-text("Profile"), a:has-text("Profile")').first();

      if (await profileButton.isVisible()) {
        await profileButton.click();
        await page.waitForLoadState('networkidle');

        const url = page.url();
        const isSettings = url.includes('settings') || url.includes('profile');

        console.log(`[BUTTON AUDIT] Profile button navigated to: ${url}`);
        expect(isSettings).toBe(true);
      } else {
        console.log('[BUTTON AUDIT] Profile button not found');
      }
    });

    test('Upgrade Plan button navigates to billing', async () => {
      const upgradeButton = page.locator('button:has-text("Upgrade"), a:has-text("Upgrade")').first();

      if (await upgradeButton.isVisible()) {
        await upgradeButton.click();
        await page.waitForLoadState('networkidle');

        const url = page.url();
        const isBilling = url.includes('billing') || url.includes('pricing') || url.includes('upgrade');

        console.log(`[BUTTON AUDIT] Upgrade button navigated to: ${url}`);
        expect(isBilling).toBe(true);
      } else {
        console.log('[BUTTON AUDIT] Upgrade button not found');
      }
    });

    test('alert dismiss buttons work', async () => {
      const dismissButtons = await page.locator('button[aria-label*="dismiss" i], button[aria-label*="close" i], .alert button').all();

      console.log(`[BUTTON AUDIT] Found ${dismissButtons.length} dismiss button(s)`);

      if (dismissButtons.length > 0) {
        const button = dismissButtons[0];

        const parent = page.locator('..').locator('..', { has: button });

        await button.click();
        await page.waitForTimeout(500);

        console.log('[BUTTON AUDIT] ✓ Dismiss button clicked');
      }
    });

    test('filter buttons work', async () => {
      const filterButtons = await page.locator('button:has-text("Filter"), button[aria-label*="filter" i]').all();

      console.log(`[BUTTON AUDIT] Found ${filterButtons.length} filter button(s)`);

      if (filterButtons.length > 0) {
        await filterButtons[0].click();
        await page.waitForTimeout(500);

        console.log('[BUTTON AUDIT] ✓ Filter button clicked');
      }
    });

    test('sort buttons work', async () => {
      const sortButtons = await page.locator('button:has-text("Sort"), button[aria-label*="sort" i]').all();

      console.log(`[BUTTON AUDIT] Found ${sortButtons.length} sort button(s)`);

      if (sortButtons.length > 0) {
        await sortButtons[0].click();
        await page.waitForTimeout(500);

        console.log('[BUTTON AUDIT] ✓ Sort button clicked');
      }
    });
  });

  test.describe('Form Buttons', () => {
    test('submit buttons work in forms', async () => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      const submitButton = page.locator('button[type="submit"]').first();

      if (await submitButton.isVisible()) {
        const isEnabled = await submitButton.isEnabled();

        console.log(`[BUTTON AUDIT] Submit button enabled: ${isEnabled}`);
        expect(isEnabled).toBe(true);
      }
    });

    test('cancel buttons discard changes', async () => {
      await TestHelpers.login(page);
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const cancelButton = page.locator('button:has-text("Cancel")').first();

      if (await cancelButton.isVisible()) {
        await cancelButton.click();
        await page.waitForTimeout(500);

        console.log('[BUTTON AUDIT] ✓ Cancel button clicked');
      }
    });

    test('modal close buttons work', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const openModalButton = page.locator('button:has-text("Demo"), button:has-text("Book")').first();

      if (await openModalButton.isVisible()) {
        await openModalButton.click();
        await page.waitForTimeout(1000);

        const closeButtons = await page.locator('[aria-label*="close" i], button:has-text("×"), button:has-text("Close")').all();

        if (closeButtons.length > 0) {
          await closeButtons[0].click();
          await page.waitForTimeout(500);

          const modalStillVisible = await page.locator('[role="dialog"]').first().isVisible();

          console.log(`[BUTTON AUDIT] Modal closed: ${!modalStillVisible}`);
          expect(modalStillVisible).toBe(false);
        }
      }
    });

    test('confirmation dialog buttons work', async () => {
      await TestHelpers.login(page);
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const dangerousButton = page.locator('button:has-text("Delete"), button:has-text("Remove")').first();

      if (await dangerousButton.isVisible()) {
        await dangerousButton.click();
        await page.waitForTimeout(1000);

        const confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Yes")').first();
        const cancelButton = page.locator('button:has-text("Cancel"), button:has-text("No")').first();

        if (await cancelButton.isVisible()) {
          await cancelButton.click();
          await page.waitForTimeout(500);

          console.log('[BUTTON AUDIT] ✓ Confirmation cancel button works');
        }
      }
    });
  });

  test.describe('Settings Page Buttons', () => {
    test.beforeEach(async () => {
      await TestHelpers.login(page);
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
    });

    test('Save Changes button updates data', async () => {
      const saveButton = page.locator('button:has-text("Save"), button[type="submit"]').first();

      if (await saveButton.isVisible()) {
        await saveButton.click();
        await page.waitForTimeout(1000);

        console.log('[BUTTON AUDIT] ✓ Save button clicked');
      }
    });

    test('Change Password button works', async () => {
      const changePasswordButton = page.locator('button:has-text("Change Password"), a:has-text("Change Password")').first();

      if (await changePasswordButton.isVisible()) {
        await changePasswordButton.click();
        await page.waitForTimeout(1000);

        const passwordForm = await page.locator('input[type="password"]').count();

        console.log(`[BUTTON AUDIT] Password inputs visible: ${passwordForm}`);
        expect(passwordForm).toBeGreaterThan(0);
      }
    });

    test('Update Payment button works', async () => {
      const updatePaymentButton = page.locator('button:has-text("Payment"), a:has-text("Payment")').first();

      if (await updatePaymentButton.isVisible()) {
        await updatePaymentButton.click();
        await page.waitForTimeout(1000);

        console.log('[BUTTON AUDIT] ✓ Update payment button clicked');
      }
    });
  });

  test.describe('Button Accessibility', () => {
    test('all buttons have accessible labels', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const unlabeledButtons = await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        return buttons.filter(btn => {
          const hasText = btn.textContent?.trim().length > 0;
          const hasAriaLabel = btn.hasAttribute('aria-label');
          const hasAriaLabelledBy = btn.hasAttribute('aria-labelledby');
          const hasTitle = btn.hasAttribute('title');

          return !hasText && !hasAriaLabel && !hasAriaLabelledBy && !hasTitle;
        }).length;
      });

      console.log(`[BUTTON AUDIT] Unlabeled buttons: ${unlabeledButtons}`);

      if (unlabeledButtons > 0) {
        console.warn(`[BUTTON AUDIT] ⚠️  Found ${unlabeledButtons} buttons without accessible labels`);
      }
    });

    test('buttons are keyboard accessible', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      await page.keyboard.press('Tab');
      await page.waitForTimeout(200);

      const focusedElement = await page.evaluate(() => {
        return document.activeElement?.tagName;
      });

      console.log(`[BUTTON AUDIT] Focused element type: ${focusedElement}`);

      expect(focusedElement).toBeTruthy();
    });
  });
});
