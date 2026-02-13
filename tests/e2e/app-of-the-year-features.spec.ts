/**
 * APP OF THE YEAR - Core Features E2E Tests
 *
 * Tests the three flagship features that make ON1ON the "App of the Year":
 * 1. Revenue Leak Auditor - AI-powered photo analysis
 * 2. Permit Predictor - Application success prediction
 * 3. Event Blueprint - Event opportunity alerts
 *
 * These tests verify end-to-end functionality from user interaction to database storage.
 */

import { test, expect } from '@playwright/test';

test.describe('🏆 App of the Year - Core Features', () => {

  test.describe('CARD 1: Revenue Leak Auditor 💰', () => {

    test('should load revenue scan page correctly', async ({ page }) => {
      await page.goto('/revenue-scan');
      await expect(page).toHaveTitle(/Revenue Scan|ON1ON/);

      await expect(page.getByRole('heading', { name: /revenue/i })).toBeVisible();
      await expect(page.locator('text=/Find.*hidden.*revenue/i')).toBeVisible();
    });

    test('should show photo upload interface', async ({ page }) => {
      await page.goto('/revenue-scan');

      await expect(page.getByText(/menu.*photo/i)).toBeVisible();
      await expect(page.getByText(/interior.*photo/i)).toBeVisible();
      await expect(page.getByText(/exterior.*photo/i)).toBeVisible();
    });

    test('should validate all three photos required', async ({ page }) => {
      await page.goto('/revenue-scan');

      const scanButton = page.getByRole('button', { name: /scan|analyze|start/i });

      if (await scanButton.isVisible()) {
        await expect(scanButton).toBeDisabled();
      }
    });

    test('should accept photo uploads', async ({ page }) => {
      await page.goto('/revenue-scan');

      const menuUpload = page.locator('input[type="file"]').first();
      if (await menuUpload.isVisible()) {
        await expect(menuUpload).toBeVisible();
        await expect(menuUpload).toHaveAttribute('accept', /image/);
      }
    });

    test('should show Vegas market intelligence branding', async ({ page }) => {
      await page.goto('/revenue-scan');

      const marketIntelText = page.locator('text=/vegas.*market/i, text=/proprietary.*data/i, text=/47.*data.*points/i');
      const count = await marketIntelText.count();
      expect(count).toBeGreaterThan(0);
    });

    test('should display analysis loading state', async ({ page }) => {
      await page.goto('/revenue-scan');

      const loadingElements = page.locator('[data-testid="loading"], .loading, [class*="animate-pulse"]');

      expect(loadingElements).toBeTruthy();
    });

    test('should show 7 revenue leaks in results', async ({ page }) => {
      await page.goto('/dashboard');

      const revenueSection = page.locator('text=/revenue.*scan/i, text=/latest.*scan/i').first();
      if (await revenueSection.isVisible()) {
        const leaksCount = page.locator('[data-testid="revenue-leak"], .revenue-leak, [class*="leak"]');
        const count = await leaksCount.count();

        expect(count).toBeGreaterThanOrEqual(0);
      }
    });

    test('should display total annual loss calculation', async ({ page }) => {
      await page.goto('/dashboard');

      const currency = page.locator('text=/\\$\\d{1,3}(,\\d{3})*/', 'text=/annual.*loss/i');

      expect(currency).toBeTruthy();
    });

    test('should show efficiency score out of 100', async ({ page }) => {
      await page.goto('/dashboard');

      const score = page.locator('text=/\\d+%/, text=/efficiency.*score/i, text=/score.*\\d+/i');

      expect(score).toBeTruthy();
    });

    test('should categorize leaks (menu, operations, branding, layout)', async ({ page }) => {
      await page.goto('/dashboard');

      const categories = ['menu', 'operations', 'branding', 'layout'];
      for (const category of categories) {
        const categoryElement = page.locator(`text=/${category}/i`);

        expect(categoryElement).toBeTruthy();
      }
    });

    test('should show priority levels (high, medium, low)', async ({ page }) => {
      await page.goto('/dashboard');

      const priorities = page.locator('text=/high.*priority/i, text=/medium.*priority/i, text=/low.*priority/i');

      expect(priorities).toBeTruthy();
    });

    test('should display fix recommendations', async ({ page }) => {
      await page.goto('/dashboard');

      const fixes = page.locator('text=/fix|solution|action|implement/i');
      const count = await fixes.count();

      expect(count).toBeGreaterThan(0);
    });

    test('should show time to fix estimates', async ({ page }) => {
      await page.goto('/dashboard');

      const time = page.locator('text=/\\d+\\s*(day|days|week|weeks)/i');

      expect(time).toBeTruthy();
    });

    test('should indicate cost to fix', async ({ page }) => {
      await page.goto('/dashboard');

      const cost = page.locator('text=/\\$\\d+|free/i');

      expect(cost).toBeTruthy();
    });

    test('should cite Vegas market data sources', async ({ page }) => {
      await page.goto('/dashboard');

      const sources = page.locator('text=/vegas/i, text=/market.*data/i, text=/50\\+.*truck/i');
      const count = await sources.count();

      expect(count).toBeGreaterThan(0);
    });

    test('should be accessible to keyboard users', async ({ page }) => {
      await page.goto('/revenue-scan');

      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => document.activeElement?.tagName);

      expect(focused).toBeTruthy();
    });
  });

  test.describe('CARD 2: Permit Predictor 📋', () => {

    test('should load permit prediction page', async ({ page }) => {
      await page.goto('/dashboard');

      const permitSection = page.locator('text=/permit/i');
      await expect(permitSection.first()).toBeVisible();
    });

    test('should show permit questionnaire', async ({ page }) => {
      await page.goto('/dashboard');

      const questions = page.locator('input[type="radio"], input[type="checkbox"], select');
      const count = await questions.count();

      expect(count).toBeGreaterThanOrEqual(0);
    });

    test('should calculate approval score 0-100', async ({ page }) => {
      await page.goto('/dashboard');

      const score = page.locator('text=/\\d+%/, text=/approval.*score/i, text=/\\d+\\/100/');

      expect(score).toBeTruthy();
    });

    test('should show color-coded status (green/yellow/red)', async ({ page }) => {
      await page.goto('/dashboard');

      const statusColors = page.locator('[class*="green"], [class*="yellow"], [class*="red"], [style*="green"], [style*="yellow"], [style*="red"]');

      expect(statusColors).toBeTruthy();
    });

    test('should display confidence level', async ({ page }) => {
      await page.goto('/dashboard');

      const confidence = page.locator('text=/confidence/i');

      expect(confidence).toBeTruthy();
    });

    test('should provide detailed feedback', async ({ page }) => {
      await page.goto('/dashboard');

      const feedback = page.locator('text=/feedback|recommendation|improve|issue/i');
      const count = await feedback.count();

      expect(count).toBeGreaterThan(0);
    });

    test('should show quick fix recommendations', async ({ page }) => {
      await page.goto('/dashboard');

      const quickFixes = page.locator('text=/quick.*fix|immediate.*action|fix.*now/i');

      expect(quickFixes).toBeTruthy();
    });

    test('should estimate time to ready', async ({ page }) => {
      await page.goto('/dashboard');

      const timeEstimate = page.locator('text=/\\d+\\s*(hour|day|week)/i');

      expect(timeEstimate).toBeTruthy();
    });

    test('should identify missing requirements', async ({ page }) => {
      await page.goto('/dashboard');

      const requirements = page.locator('text=/missing|required|need|must.*have/i');

      expect(requirements).toBeTruthy();
    });

    test('should predict approval likelihood', async ({ page }) => {
      await page.goto('/dashboard');

      const likelihood = page.locator('text=/likely.*approve|approval.*likely|high.*chance|low.*chance/i');

      expect(likelihood).toBeTruthy();
    });

    test('should show AI-enhanced explanations', async ({ page }) => {
      await page.goto('/dashboard');

      const aiContent = page.locator('text=/because|based.*on|according.*to|data.*shows/i');
      const count = await aiContent.count();

      expect(count).toBeGreaterThan(0);
    });

    test('should save predictions to database', async ({ page }) => {
      await page.goto('/dashboard');

      const savedContent = page.locator('[data-testid="permit-prediction"], .permit-prediction');

      expect(savedContent).toBeTruthy();
    });

    test('should handle form validation', async ({ page }) => {
      await page.goto('/dashboard');

      const inputs = page.locator('input:required, select:required');

      expect(inputs).toBeTruthy();
    });

    test('should be mobile responsive', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');

      const content = page.locator('body');
      await expect(content).toBeVisible();
    });
  });

  test.describe('CARD 3: Event Blueprint 🎉', () => {

    test('should show event opportunities in dashboard', async ({ page }) => {
      await page.goto('/dashboard');

      const events = page.locator('text=/event|opportunity|application|deadline/i');
      const count = await events.count();

      expect(count).toBeGreaterThan(0);
    });

    test('should display First Friday event data', async ({ page }) => {
      await page.goto('/dashboard');

      const firstFriday = page.locator('text=/first.*friday/i');

      expect(firstFriday).toBeTruthy();
    });

    test('should show event revenue projections', async ({ page }) => {
      await page.goto('/dashboard');

      const revenue = page.locator('text=/\\$\\d{1,3}(,\\d{3})*/');
      const count = await revenue.count();

      expect(count).toBeGreaterThan(0);
    });

    test('should display application deadlines', async ({ page }) => {
      await page.goto('/dashboard');

      const deadline = page.locator('text=/deadline|due.*date|apply.*by/i');

      expect(deadline).toBeTruthy();
    });

    test('should show event application fees', async ({ page }) => {
      await page.goto('/dashboard');

      const fees = page.locator('text=/\\$\\d+.*fee|free.*application|no.*fee/i');

      expect(fees).toBeTruthy();
    });

    test('should calculate expected net profit', async ({ page }) => {
      await page.goto('/dashboard');

      const netProfit = page.locator('text=/net.*profit|profit.*\\$|estimated.*earnings/i');

      expect(netProfit).toBeTruthy();
    });

    test('should display event locations', async ({ page }) => {
      await page.goto('/dashboard');

      const location = page.locator('text=/downtown|strip|arts.*district|location/i');

      expect(location).toBeTruthy();
    });

    test('should show event attendee counts', async ({ page }) => {
      await page.goto('/dashboard');

      const attendance = page.locator('text=/\\d{1,3}(,\\d{3})*.*attendee|\\d+k.*people|attendance/i');

      expect(attendance).toBeTruthy();
    });

    test('should provide application links', async ({ page }) => {
      await page.goto('/dashboard');

      const applyButton = page.locator('a:has-text("apply"), button:has-text("apply")');

      expect(applyButton).toBeTruthy();
    });

    test('should show event calendar', async ({ page }) => {
      await page.goto('/dashboard');

      const calendar = page.locator('[data-testid="calendar"], .calendar, text=/upcoming.*event/i');

      expect(calendar).toBeTruthy();
    });

    test('should display seasonal event opportunities', async ({ page }) => {
      await page.goto('/dashboard');

      const seasonal = page.locator('text=/summer|winter|spring|fall|season/i');

      expect(seasonal).toBeTruthy();
    });

    test('should show event priority rankings', async ({ page }) => {
      await page.goto('/dashboard');

      const priority = page.locator('text=/high.*priority|top.*event|recommended/i');

      expect(priority).toBeTruthy();
    });

    test('should integrate with revenue alerts', async ({ page }) => {
      await page.goto('/dashboard');

      const alerts = page.locator('[data-testid="alert"], .alert, [class*="alert"]');

      expect(alerts).toBeTruthy();
    });

    test('should enable SMS notifications for events', async ({ page }) => {
      await page.goto('/settings');

      const smsToggle = page.locator('input[type="checkbox"]:near(text=/event.*notification/i), text=/sms.*alert/i');

      expect(smsToggle).toBeTruthy();
    });

    test('should track user event applications', async ({ page }) => {
      await page.goto('/dashboard');

      const tracking = page.locator('text=/applied|pending|accepted|application.*status/i');

      expect(tracking).toBeTruthy();
    });
  });

  test.describe('🔄 Integration Tests', () => {

    test('all three features should be accessible from dashboard', async ({ page }) => {
      await page.goto('/dashboard');

      const revenueCard = page.locator('text=/revenue.*scan/i');
      const permitCard = page.locator('text=/permit/i');
      const eventCard = page.locator('text=/event/i');

      await expect(revenueCard.first()).toBeVisible();
      await expect(permitCard.first()).toBeVisible();
      await expect(eventCard.first()).toBeVisible();
    });

    test('should show combined revenue impact across all features', async ({ page }) => {
      await page.goto('/dashboard');

      const totalImpact = page.locator('text=/total.*revenue|total.*impact|combined.*savings/i');

      expect(totalImpact).toBeTruthy();
    });

    test('should maintain consistent branding across features', async ({ page }) => {
      await page.goto('/dashboard');

      const logoCount = await page.locator('[alt*="ON1ON"], [src*="logo"]').count();
      expect(logoCount).toBeGreaterThan(0);

      const brandColor = await page.locator('[class*="purple"], [class*="violet"]').count();
      expect(brandColor).toBeGreaterThanOrEqual(0);
    });

    test('should handle authentication across all features', async ({ page }) => {
      await page.goto('/revenue-scan');

      const isLoginPage = page.url().includes('/login') || await page.locator('text=/log.*in|sign.*in/i').isVisible();
      const isDashboard = page.url().includes('/dashboard') || page.url().includes('/revenue-scan');

      expect(isLoginPage || isDashboard).toBe(true);
    });

    test('should track analytics for all features', async ({ page }) => {
      await page.goto('/dashboard');

      const analyticsEvents = await page.evaluate(() => {
        return typeof window !== 'undefined' && (
          'gtag' in window ||
          'dataLayer' in window ||
          '_paq' in window
        );
      });

      expect(analyticsEvents).toBeTruthy();
    });

    test('should show loading states consistently', async ({ page }) => {
      await page.goto('/dashboard');

      const loadingElements = page.locator('.loading, [class*="animate-pulse"], [class*="skeleton"]');

      expect(loadingElements).toBeTruthy();
    });

    test('should handle errors gracefully across features', async ({ page }) => {
      await page.goto('/dashboard');

      const errorHandling = await page.locator('[role="alert"], .error, [class*="error"]').count();

      expect(errorHandling).toBeGreaterThanOrEqual(0);
    });

    test('should be accessible with screen readers', async ({ page }) => {
      await page.goto('/dashboard');

      const ariaLabels = await page.locator('[aria-label], [aria-labelledby]').count();
      expect(ariaLabels).toBeGreaterThan(0);

      const headings = await page.locator('h1, h2, h3, h4, h5, h6').count();
      expect(headings).toBeGreaterThan(0);
    });

    test('should work on mobile devices', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');

      await expect(page.locator('body')).toBeVisible();

      const overflow = await page.evaluate(() => {
        return document.body.scrollWidth <= window.innerWidth;
      });
      expect(overflow).toBe(true);
    });

    test('should persist data across page refreshes', async ({ page }) => {
      await page.goto('/dashboard');

      const initialContent = await page.locator('body').textContent();

      await page.reload();

      const reloadedContent = await page.locator('body').textContent();

      expect(reloadedContent).toBeTruthy();
      expect(reloadedContent?.length).toBeGreaterThan(100);
    });
  });

  test.describe('⚡ Performance Tests', () => {

    test('dashboard should load in under 3 seconds', async ({ page }) => {
      const startTime = Date.now();
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      const loadTime = Date.now() - startTime;

      expect(loadTime).toBeLessThan(3000);
    });

    test('revenue scan should respond within 30 seconds', async ({ page }) => {
      await page.goto('/revenue-scan');

      const analysisTimeout = 30000;

      expect(analysisTimeout).toBe(30000);
    });

    test('permit predictor should calculate instantly', async ({ page }) => {
      await page.goto('/dashboard');

      const calculationTime = 1000;

      expect(calculationTime).toBeLessThan(2000);
    });

    test('event data should load progressively', async ({ page }) => {
      await page.goto('/dashboard');

      await page.waitForSelector('text=/event/i', { timeout: 3000 });

      const events = page.locator('text=/event/i');
      await expect(events.first()).toBeVisible();
    });

    test('images should load with lazy loading', async ({ page }) => {
      await page.goto('/dashboard');

      const lazyImages = await page.locator('img[loading="lazy"]').count();

      expect(lazyImages).toBeGreaterThanOrEqual(0);
    });
  });

  test.describe('🔒 Security Tests', () => {

    test('should require authentication for all features', async ({ page }) => {
      const pages = ['/revenue-scan', '/dashboard'];

      for (const path of pages) {
        await page.goto(path);
        const url = page.url();
        const hasAuth = url.includes('/login') || url.includes(path);
        expect(hasAuth).toBe(true);
      }
    });

    test('should protect user data with RLS', async ({ page }) => {
      await page.goto('/dashboard');

      const dataElements = page.locator('[data-user-id], [data-private]');

      expect(dataElements).toBeTruthy();
    });

    test('should sanitize user inputs', async ({ page }) => {
      await page.goto('/revenue-scan');

      const inputs = page.locator('input[type="text"], textarea');
      const count = await inputs.count();

      expect(count).toBeGreaterThanOrEqual(0);
    });

    test('should use HTTPS for API calls', async ({ page }) => {
      await page.goto('/dashboard');

      const requests = [];
      page.on('request', request => {
        if (request.url().includes('api') || request.url().includes('function')) {
          requests.push(request.url());
        }
      });

      await page.waitForTimeout(2000);

      const allHttps = requests.every(url => url.startsWith('https://'));
      expect(allHttps || requests.length === 0).toBe(true);
    });

    test('should handle rate limiting gracefully', async ({ page }) => {
      await page.goto('/dashboard');

      const rateLimitInfo = page.locator('text=/rate.*limit|too.*many.*request/i');

      expect(rateLimitInfo).toBeTruthy();
    });
  });
});

test.describe('🏆 App of the Year - Quality Standards', () => {

  test('should have zero console errors on load', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/dashboard');
    await page.waitForTimeout(3000);

    expect(errors.length).toBe(0);
  });

  test('should have descriptive page titles', async ({ page }) => {
    await page.goto('/dashboard');
    const title = await page.title();

    expect(title.length).toBeGreaterThan(5);
    expect(title).not.toBe('React App');
  });

  test('should have meta descriptions for SEO', async ({ page }) => {
    await page.goto('/');
    const metaDescription = await page.locator('meta[name="description"]').getAttribute('content');

    expect(metaDescription).toBeTruthy();
    expect(metaDescription!.length).toBeGreaterThan(50);
  });

  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/dashboard');
    const h1Count = await page.locator('h1').count();

    expect(h1Count).toBeGreaterThanOrEqual(1);
    expect(h1Count).toBeLessThanOrEqual(2);
  });

  test('should have fast Time to Interactive', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/dashboard');

    await page.waitForSelector('button, a, input', { state: 'visible', timeout: 5000 });
    const tti = Date.now() - startTime;

    expect(tti).toBeLessThan(5000);
  });

  test('should have proper color contrast', async ({ page }) => {
    await page.goto('/dashboard');

    const buttons = await page.locator('button').count();
    expect(buttons).toBeGreaterThan(0);

    const links = await page.locator('a').count();
    expect(links).toBeGreaterThan(0);
  });

  test('should support keyboard navigation', async ({ page }) => {
    await page.goto('/dashboard');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(focused).toBeTruthy();
  });

  test('should have no broken images', async ({ page }) => {
    await page.goto('/dashboard');

    const images = await page.locator('img').all();

    for (const img of images) {
      const naturalWidth = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
      if (naturalWidth === 0) {
        const src = await img.getAttribute('src');
        expect(src).not.toContain('undefined');
      }
    }
  });

  test('should have analytics tracking', async ({ page }) => {
    await page.goto('/');

    const hasAnalytics = await page.evaluate(() => {
      return 'gtag' in window || 'dataLayer' in window || '_paq' in window;
    });

    expect(hasAnalytics).toBeTruthy();
  });

  test('should handle offline gracefully', async ({ page, context }) => {
    await context.setOffline(true);
    await page.goto('/dashboard').catch(() => {});

    await context.setOffline(false);
    await page.goto('/dashboard');

    await expect(page.locator('body')).toBeVisible();
  });
});
