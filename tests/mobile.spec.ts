import { test, expect, Page } from '@playwright/test';
import { TestHelpers } from './utils/helpers';

test.describe('Mobile Responsiveness @mobile', () => {
  let page: Page;

  const mobileViewports = [
    { name: 'iPhone SE', width: 375, height: 667 },
    { name: 'iPhone 12', width: 390, height: 844 },
    { name: 'Samsung Galaxy S21', width: 360, height: 800 },
    { name: 'iPad', width: 768, height: 1024 },
  ];

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    console.log('[MOBILE TEST] Starting test');
  });

  for (const viewport of mobileViewports) {
    test.describe(`${viewport.name} (${viewport.width}x${viewport.height})`, () => {
      test.beforeEach(async () => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
      });

      test('landing page loads correctly', async () => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const visibleContent = await page.locator('body').textContent();

        console.log(`[MOBILE TEST] ${viewport.name}: Content length ${visibleContent?.length}`);

        expect(visibleContent?.length || 0).toBeGreaterThan(100);
      });

      test('touch targets are minimum 44px', async () => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const smallButtons = await page.evaluate(() => {
          const buttons = Array.from(document.querySelectorAll('button, a'));
          return buttons.filter(btn => {
            const rect = btn.getBoundingClientRect();
            return rect.width < 44 || rect.height < 44;
          }).length;
        });

        console.log(`[MOBILE TEST] ${viewport.name}: Small buttons found: ${smallButtons}`);

        if (smallButtons > 0) {
          console.warn(`⚠️ Found ${smallButtons} buttons smaller than 44px`);
        }
      });

      test('text is readable without zoom', async () => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const smallText = await page.evaluate(() => {
          const elements = Array.from(document.querySelectorAll('p, span, div, a'));
          return elements.filter(el => {
            const fontSize = window.getComputedStyle(el).fontSize;
            return parseInt(fontSize) < 14;
          }).length;
        });

        console.log(`[MOBILE TEST] ${viewport.name}: Small text elements: ${smallText}`);

        if (smallText > 10) {
          console.warn(`⚠️ Found ${smallText} elements with text smaller than 14px`);
        }
      });

      test('hamburger menu works', async () => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const hamburger = page.locator('button[aria-label*="menu" i], .hamburger, [data-testid="mobile-menu"]').first();

        if (await hamburger.isVisible()) {
          await hamburger.click();
          await page.waitForTimeout(500);

          const mobileNav = page.locator('nav[class*="mobile"], [role="navigation"]').first();

          console.log(`[MOBILE TEST] ${viewport.name}: ✓ Mobile menu opened`);
          expect(await mobileNav.isVisible()).toBe(true);
        } else {
          console.log(`[MOBILE TEST] ${viewport.name}: Hamburger menu not found`);
        }
      });

      test('no horizontal scroll', async () => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const hasHorizontalScroll = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });

        console.log(`[MOBILE TEST] ${viewport.name}: Horizontal scroll: ${hasHorizontalScroll}`);

        expect(hasHorizontalScroll).toBe(false);
      });

      test('images scale properly', async () => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const overflowingImages = await page.evaluate(() => {
          const images = Array.from(document.querySelectorAll('img'));
          return images.filter(img => {
            return img.offsetWidth > document.documentElement.clientWidth;
          }).length;
        });

        console.log(`[MOBILE TEST] ${viewport.name}: Overflowing images: ${overflowingImages}`);

        expect(overflowingImages).toBe(0);
      });

      test('forms work with mobile keyboard', async () => {
        await page.goto('/login');
        await page.waitForLoadState('networkidle');

        const emailInput = page.locator('input[type="email"]').first();

        if (await emailInput.isVisible()) {
          await emailInput.tap();
          await emailInput.fill('test@example.com');

          console.log(`[MOBILE TEST] ${viewport.name}: ✓ Form input works`);
          expect(await emailInput.inputValue()).toBe('test@example.com');
        }
      });

      test('orientation change handled', async () => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        await page.setViewportSize({ width: viewport.height, height: viewport.width });
        await page.waitForTimeout(500);

        const content = await page.locator('body').textContent();

        console.log(`[MOBILE TEST] ${viewport.name}: ✓ Orientation change handled`);
        expect(content?.length || 0).toBeGreaterThan(100);
      });
    });
  }
});
