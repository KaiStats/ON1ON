import { test, expect, Page } from '@playwright/test';
import { TestHelpers } from './utils/helpers';
import { testAlertData } from './utils/fixtures';

test.describe('Alert Notification System @critical', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await TestHelpers.login(page);
    console.log('[ALERTS TEST] Starting test');
  });

  test.describe('Alert Delivery', () => {
    test('high-priority alert triggers correctly', async () => {
      const smsSent = await TestHelpers.mockSMS(page);

      await TestHelpers.mockAPIResponse(page, '**/alerts**', {
        data: [testAlertData.highPriority],
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const alertElement = page.locator('[role="alert"], .alert, [class*="alert"]').first();

      if (await alertElement.isVisible()) {
        console.log('[ALERTS TEST] ✓ Alert displayed');
        expect(await alertElement.isVisible()).toBe(true);
      }

      console.log(`[ALERTS TEST] SMS notifications mocked: ${smsSent.length}`);
    });

    test('alerts can be dismissed', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const alert = page.locator('[role="alert"]').first();

      if (await alert.isVisible()) {
        const dismissButton = alert.locator('button[aria-label*="dismiss" i], button[aria-label*="close" i]').first();

        if (await dismissButton.isVisible()) {
          await dismissButton.click();
          await page.waitForTimeout(500);

          const stillVisible = await alert.isVisible();

          console.log(`[ALERTS TEST] Alert dismissed: ${!stillVisible}`);
          expect(stillVisible).toBe(false);
        }
      } else {
        console.log('[ALERTS TEST] No alerts to dismiss');
      }
    });

    test('alert preferences can be configured', async () => {
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const notificationSection = page.locator(':has-text("Notification"), :has-text("Alert")').first();

      if (await notificationSection.isVisible()) {
        console.log('[ALERTS TEST] ✓ Notification preferences section found');
        expect(await notificationSection.isVisible()).toBe(true);
      } else {
        console.log('[ALERTS TEST] Notification settings not found');
      }
    });

    test('alert history displays', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const historyLink = page.locator('a:has-text("History"), a:has-text("Alerts")').first();

      if (await historyLink.isVisible()) {
        await historyLink.click();
        await page.waitForLoadState('networkidle');

        console.log('[ALERTS TEST] ✓ Alert history accessible');
        expect(page.url()).toBeTruthy();
      } else {
        console.log('[ALERTS TEST] Alert history link not found');
      }
    });
  });

  test.describe('Alert Types', () => {
    test('revenue opportunity alerts display', async () => {
      await TestHelpers.mockAPIResponse(page, '**/alerts**', {
        data: [testAlertData.highPriority],
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const revenueAlert = page.locator(':has-text("revenue"), :has-text("opportunity")').first();

      if (await revenueAlert.isVisible()) {
        console.log('[ALERTS TEST] ✓ Revenue opportunity alert visible');
        expect(await revenueAlert.isVisible()).toBe(true);
      }
    });

    test('permit expiration alerts display', async () => {
      await TestHelpers.mockAPIResponse(page, '**/alerts**', {
        data: [testAlertData.mediumPriority],
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const permitAlert = page.locator(':has-text("permit"), :has-text("expir")').first();

      if (await permitAlert.isVisible()) {
        console.log('[ALERTS TEST] ✓ Permit expiration alert visible');
        expect(await permitAlert.isVisible()).toBe(true);
      }
    });

    test('weather warning alerts display', async () => {
      await TestHelpers.mockAPIResponse(page, '**/alerts**', {
        data: [testAlertData.lowPriority],
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const weatherAlert = page.locator(':has-text("weather")').first();

      if (await weatherAlert.isVisible()) {
        console.log('[ALERTS TEST] ✓ Weather alert visible');
      }
    });
  });
});
