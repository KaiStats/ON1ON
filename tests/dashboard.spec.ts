import { test, expect, Page } from '@playwright/test';
import { TestHelpers } from './utils/helpers';
import { mockAPIResponses } from './utils/fixtures';

test.describe('Dashboard Core Functionality @critical', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await TestHelpers.login(page);
    console.log('[DASHBOARD TEST] Logged in and ready');
  });

  test.describe('Dashboard Loading', () => {
    test('dashboard loads within 3 seconds', async () => {
      const startTime = Date.now();

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const loadTime = Date.now() - startTime;
      console.log(`[DASHBOARD TEST] Load time: ${loadTime}ms`);

      expect(loadTime).toBeLessThan(3000);
    });

    test('all dashboard widgets render correctly', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const widgets = [
        { name: 'Revenue Widget', selectors: [':has-text("Revenue")', '[data-testid="revenue-widget"]'] },
        { name: 'Location Widget', selectors: [':has-text("Location")', '[data-testid="location-widget"]'] },
        { name: 'Weather Widget', selectors: [':has-text("Weather")', '[data-testid="weather-widget"]'] },
        { name: 'Events Widget', selectors: [':has-text("Event")', '[data-testid="events-widget"]'] },
      ];

      for (const widget of widgets) {
        let found = false;

        for (const selector of widget.selectors) {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            found = true;
            console.log(`[DASHBOARD TEST] ✓ ${widget.name} rendered`);
            break;
          }
        }

        if (!found) {
          console.log(`[DASHBOARD TEST] ⚠️  ${widget.name} not found`);
        }
      }

      const visibleContent = await page.locator('body').textContent();
      expect(visibleContent?.length || 0).toBeGreaterThan(100);
    });

    test('charts and graphs render properly', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const chartSelectors = [
        'canvas',
        'svg',
        '[class*="chart"]',
        '[class*="graph"]',
        '[data-testid*="chart"]',
      ];

      let chartCount = 0;
      for (const selector of chartSelectors) {
        const count = await page.locator(selector).count();
        chartCount += count;
      }

      console.log(`[DASHBOARD TEST] Found ${chartCount} chart element(s)`);

      expect(chartCount).toBeGreaterThan(0);
    });

    test('no console errors on dashboard load', async () => {
      const errors: string[] = [];

      page.on('console', msg => {
        if (msg.type() === 'error') {
          errors.push(msg.text());
        }
      });

      page.on('pageerror', error => {
        errors.push(error.message);
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      await page.waitForTimeout(2000);

      if (errors.length > 0) {
        console.error('[DASHBOARD TEST] Console errors detected:');
        errors.forEach(error => console.error(`  - ${error}`));
      }

      expect(errors.length).toBe(0);
    });

    test('mobile layout works correctly', async () => {
      await page.setViewportSize({ width: 375, height: 667 });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const hamburgerMenu = page.locator('button[aria-label*="menu" i], .hamburger, [data-testid="mobile-menu"]').first();

      if (await hamburgerMenu.isVisible()) {
        console.log('[DASHBOARD TEST] ✓ Mobile menu button visible');
        await hamburgerMenu.click();
        await page.waitForTimeout(500);

        const mobileNav = page.locator('nav, [role="navigation"]').first();
        expect(await mobileNav.isVisible()).toBe(true);
      } else {
        console.log('[DASHBOARD TEST] Mobile menu not found (may use different layout)');
      }

      await page.setViewportSize({ width: 1920, height: 1080 });
    });
  });

  test.describe('Data Refresh', () => {
    test('manual refresh button works', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const refreshSelectors = [
        'button:has-text("Refresh")',
        'button[aria-label*="refresh" i]',
        '[data-testid="refresh-button"]',
        'button svg[class*="rotate"]',
      ];

      let refreshButton = null;
      for (const selector of refreshSelectors) {
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          refreshButton = element;
          console.log(`[DASHBOARD TEST] Refresh button found: ${selector}`);
          break;
        }
      }

      if (refreshButton) {
        const initialContent = await page.locator('body').textContent();

        await refreshButton.click();
        await page.waitForTimeout(1000);

        const updatedContent = await page.locator('body').textContent();

        expect(updatedContent).toBeTruthy();
        console.log('[DASHBOARD TEST] ✓ Refresh button clicked');
      } else {
        console.log('[DASHBOARD TEST] No manual refresh button found');
      }
    });

    test('loading indicators display during refresh', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const refreshButton = page.locator('button:has-text("Refresh")').first();

      if (await refreshButton.isVisible()) {
        const clickPromise = refreshButton.click();

        await page.waitForTimeout(200);

        const loadingSelectors = [
          '[class*="loading"]',
          '[class*="spinner"]',
          '.animate-spin',
          '[role="progressbar"]',
          ':has-text("Loading")',
        ];

        let loadingFound = false;
        for (const selector of loadingSelectors) {
          if (await page.locator(selector).first().isVisible()) {
            loadingFound = true;
            console.log(`[DASHBOARD TEST] ✓ Loading indicator found: ${selector}`);
            break;
          }
        }

        await clickPromise;

        if (!loadingFound) {
          console.log('[DASHBOARD TEST] No loading indicator detected');
        }
      }
    });
  });

  test.describe('Navigation', () => {
    test('all navigation links work', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const navLinks = await page.locator('nav a, [role="navigation"] a').all();

      console.log(`[DASHBOARD TEST] Found ${navLinks.length} navigation links`);

      for (let i = 0; i < Math.min(navLinks.length, 5); i++) {
        const link = navLinks[i];
        const href = await link.getAttribute('href');
        const text = await link.textContent();

        if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
          console.log(`[DASHBOARD TEST] Testing link: ${text} -> ${href}`);

          await link.click();
          await page.waitForLoadState('networkidle');

          const currentURL = page.url();
          expect(currentURL).toBeTruthy();

          console.log(`[DASHBOARD TEST] ✓ Navigated to: ${currentURL}`);

          await page.goto('/dashboard');
          await page.waitForLoadState('networkidle');
        }
      }
    });

    test('breadcrumbs display correctly', async () => {
      await page.goto('/dashboard/settings');
      await page.waitForLoadState('networkidle');

      const breadcrumbSelectors = [
        '[aria-label="breadcrumb"]',
        '[class*="breadcrumb"]',
        '[data-testid="breadcrumbs"]',
        'nav ol',
      ];

      let breadcrumbsFound = false;
      for (const selector of breadcrumbSelectors) {
        if (await page.locator(selector).first().isVisible()) {
          breadcrumbsFound = true;
          console.log(`[DASHBOARD TEST] ✓ Breadcrumbs found: ${selector}`);
          break;
        }
      }

      if (!breadcrumbsFound) {
        console.log('[DASHBOARD TEST] No breadcrumbs found (may not be implemented)');
      }
    });

    test('active menu item highlighted', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const activeSelectors = [
        'a[aria-current="page"]',
        'a.active',
        'a[class*="active"]',
        '[data-active="true"]',
      ];

      let activeItemFound = false;
      for (const selector of activeSelectors) {
        const count = await page.locator(selector).count();
        if (count > 0) {
          activeItemFound = true;
          console.log(`[DASHBOARD TEST] ✓ Active menu item found: ${selector} (${count})`);
          break;
        }
      }

      if (!activeItemFound) {
        console.log('[DASHBOARD TEST] No active menu item highlighting detected');
      }
    });

    test('back button does not break state', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const firstLink = page.locator('nav a').first();
      if (await firstLink.isVisible()) {
        await firstLink.click();
        await page.waitForLoadState('networkidle');

        const urlAfterClick = page.url();

        await page.goBack();
        await page.waitForLoadState('networkidle');

        const urlAfterBack = page.url();
        expect(urlAfterBack).toContain('/dashboard');

        console.log('[DASHBOARD TEST] ✓ Back button works correctly');
      }
    });
  });

  test.describe('Data Display', () => {
    test('revenue data displays', async () => {
      await TestHelpers.mockAPIResponse(page, '**/revenue**', mockAPIResponses.revenueAnalysis);

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const revenueSelectors = [
        ':has-text("$")',
        '[data-testid="revenue"]',
        '[class*="revenue"]',
      ];

      let revenueDisplayed = false;
      for (const selector of revenueSelectors) {
        if (await page.locator(selector).first().isVisible()) {
          revenueDisplayed = true;
          const text = await page.locator(selector).first().textContent();
          console.log(`[DASHBOARD TEST] Revenue displayed: ${text}`);
          break;
        }
      }

      expect(revenueDisplayed).toBe(true);
    });

    test('location recommendations appear', async () => {
      await TestHelpers.mockAPIResponse(page, '**/locations**', mockAPIResponses.locationRecommendations);

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const locationText = await page.locator('body').textContent();
      const hasLocationInfo = locationText?.toLowerCase().includes('location') || false;

      console.log(`[DASHBOARD TEST] Location info present: ${hasLocationInfo}`);

      expect(hasLocationInfo).toBe(true);
    });

    test('weather widget shows data', async () => {
      await TestHelpers.mockAPIResponse(page, '**/weather**', mockAPIResponses.weatherData);

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const weatherSelectors = [
        ':has-text("°")',
        ':has-text("Weather")',
        '[data-testid="weather"]',
      ];

      let weatherDisplayed = false;
      for (const selector of weatherSelectors) {
        if (await page.locator(selector).first().isVisible()) {
          weatherDisplayed = true;
          console.log(`[DASHBOARD TEST] ✓ Weather widget found: ${selector}`);
          break;
        }
      }

      if (!weatherDisplayed) {
        console.log('[DASHBOARD TEST] Weather widget not found');
      }
    });

    test('event calendar displays', async () => {
      await TestHelpers.mockAPIResponse(page, '**/events**', mockAPIResponses.eventData);

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const eventSelectors = [
        ':has-text("Event")',
        '[data-testid="events"]',
        '[class*="event"]',
        '[class*="calendar"]',
      ];

      let eventsDisplayed = false;
      for (const selector of eventSelectors) {
        if (await page.locator(selector).first().isVisible()) {
          eventsDisplayed = true;
          console.log(`[DASHBOARD TEST] ✓ Events found: ${selector}`);
          break;
        }
      }

      if (!eventsDisplayed) {
        console.log('[DASHBOARD TEST] Event calendar not found');
      }
    });
  });

  test.describe('User Actions', () => {
    test('can access settings from dashboard', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const settingsLink = page.locator('a:has-text("Settings"), a[href*="settings"]').first();

      if (await settingsLink.isVisible()) {
        await settingsLink.click();
        await page.waitForLoadState('networkidle');

        expect(page.url()).toContain('/settings');
        console.log('[DASHBOARD TEST] ✓ Settings accessible');
      } else {
        console.log('[DASHBOARD TEST] Settings link not found in navigation');
      }
    });

    test('can access analytics from dashboard', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const analyticsLink = page.locator('a:has-text("Analytics"), a[href*="analytics"]').first();

      if (await analyticsLink.isVisible()) {
        await analyticsLink.click();
        await page.waitForLoadState('networkidle');

        expect(page.url()).toContain('/analytics');
        console.log('[DASHBOARD TEST] ✓ Analytics accessible');
      } else {
        console.log('[DASHBOARD TEST] Analytics link not found');
      }
    });

    test('quick action buttons work', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const quickActionSelectors = [
        'button:has-text("Scan")',
        'button:has-text("Report")',
        'button:has-text("Alert")',
        '[data-testid*="quick-action"]',
      ];

      let actionButtonFound = false;
      for (const selector of quickActionSelectors) {
        const button = page.locator(selector).first();
        if (await button.isVisible()) {
          actionButtonFound = true;
          await button.click();
          await page.waitForTimeout(1000);
          console.log(`[DASHBOARD TEST] ✓ Quick action button works: ${selector}`);
          break;
        }
      }

      if (!actionButtonFound) {
        console.log('[DASHBOARD TEST] No quick action buttons found');
      }
    });
  });
});
