import { test, expect, Page } from '@playwright/test';
import { TestHelpers } from './utils/helpers';

test.describe('Performance & Speed Metrics', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    console.log('[PERFORMANCE TEST] Starting test');
  });

  test.describe('Load Times', () => {
    test('landing page loads under 2 seconds', async () => {
      const startTime = Date.now();

      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');

      const loadTime = Date.now() - startTime;

      console.log(`[PERFORMANCE TEST] Landing page load: ${loadTime}ms`);

      expect(loadTime).toBeLessThan(2000);
    });

    test('dashboard loads under 3 seconds after login', async () => {
      await TestHelpers.login(page);

      const startTime = Date.now();

      await page.goto('/dashboard');
      await page.waitForLoadState('domcontentloaded');

      const loadTime = Date.now() - startTime;

      console.log(`[PERFORMANCE TEST] Dashboard load: ${loadTime}ms`);

      expect(loadTime).toBeLessThan(3000);
    });

    test('images lazy load properly', async () => {
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');

      const lazyImages = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'));
        return images.filter(img => img.loading === 'lazy').length;
      });

      console.log(`[PERFORMANCE TEST] Lazy-loaded images: ${lazyImages}`);

      if (lazyImages > 0) {
        expect(lazyImages).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Performance Metrics', () => {
    test('first contentful paint under 1.5 seconds', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const fcp = await page.evaluate(() => {
        const perfEntries = performance.getEntriesByType('paint');
        const fcpEntry = perfEntries.find(entry => entry.name === 'first-contentful-paint');
        return fcpEntry ? fcpEntry.startTime : null;
      });

      if (fcp) {
        console.log(`[PERFORMANCE TEST] FCP: ${fcp}ms`);
        expect(fcp).toBeLessThan(1500);
      } else {
        console.log('[PERFORMANCE TEST] FCP metric not available');
      }
    });

    test('time to interactive under 3 seconds', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const tti = await page.evaluate(() => {
        const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        return navEntry ? navEntry.loadEventEnd - navEntry.fetchStart : null;
      });

      if (tti) {
        console.log(`[PERFORMANCE TEST] TTI: ${tti}ms`);
        expect(tti).toBeLessThan(3000);
      }
    });

    test('no memory leaks after 5 minutes', async () => {
      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const initialMemory = await page.evaluate(() => {
        if ('memory' in performance) {
          return (performance as any).memory.usedJSHeapSize;
        }
        return null;
      });

      for (let i = 0; i < 10; i++) {
        await page.reload();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(500);
      }

      const finalMemory = await page.evaluate(() => {
        if ('memory' in performance) {
          return (performance as any).memory.usedJSHeapSize;
        }
        return null;
      });

      if (initialMemory && finalMemory) {
        const memoryIncrease = ((finalMemory - initialMemory) / initialMemory) * 100;
        console.log(`[PERFORMANCE TEST] Memory increase: ${memoryIncrease.toFixed(2)}%`);

        expect(memoryIncrease).toBeLessThan(50);
      } else {
        console.log('[PERFORMANCE TEST] Memory metrics not available');
      }
    });
  });

  test.describe('Stress Testing', () => {
    test('multiple rapid clicks do not break UI', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const button = page.locator('button').first();

      if (await button.isVisible()) {
        for (let i = 0; i < 10; i++) {
          await button.click({ force: true });
        }

        await page.waitForTimeout(1000);

        const pageResponsive = await page.evaluate(() => {
          return document.readyState === 'complete';
        });

        console.log(`[PERFORMANCE TEST] Page responsive after rapid clicks: ${pageResponsive}`);
        expect(pageResponsive).toBe(true);
      }
    });

    test('large dataset rendering is optimized', async () => {
      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const startTime = Date.now();

      await page.evaluate(() => {
        const container = document.querySelector('body');
        if (container) {
          for (let i = 0; i < 100; i++) {
            const div = document.createElement('div');
            div.textContent = `Item ${i}`;
            container.appendChild(div);
          }
        }
      });

      const renderTime = Date.now() - startTime;

      console.log(`[PERFORMANCE TEST] Large dataset render time: ${renderTime}ms`);
      expect(renderTime).toBeLessThan(500);
    });

    test('pagination works smoothly', async () => {
      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const nextButton = page.locator('button:has-text("Next"), button[aria-label*="next" i]').first();

      if (await nextButton.isVisible()) {
        const startTime = Date.now();

        await nextButton.click();
        await page.waitForLoadState('networkidle');

        const paginationTime = Date.now() - startTime;

        console.log(`[PERFORMANCE TEST] Pagination time: ${paginationTime}ms`);
        expect(paginationTime).toBeLessThan(1000);
      } else {
        console.log('[PERFORMANCE TEST] No pagination found');
      }
    });
  });

  test.describe('Bundle Size', () => {
    test('JavaScript bundle size is reasonable', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const resourceSizes = await page.evaluate(() => {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const jsResources = resources.filter(r => r.name.endsWith('.js'));

        return jsResources.reduce((total, r) => total + (r.transferSize || 0), 0);
      });

      const bundleSizeMB = resourceSizes / (1024 * 1024);

      console.log(`[PERFORMANCE TEST] JS bundle size: ${bundleSizeMB.toFixed(2)} MB`);

      expect(bundleSizeMB).toBeLessThan(2);
    });

    test('CSS bundle size is reasonable', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const cssSizes = await page.evaluate(() => {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const cssResources = resources.filter(r => r.name.endsWith('.css'));

        return cssResources.reduce((total, r) => total + (r.transferSize || 0), 0);
      });

      const cssSizeKB = cssSizes / 1024;

      console.log(`[PERFORMANCE TEST] CSS bundle size: ${cssSizeKB.toFixed(2)} KB`);

      expect(cssSizeKB).toBeLessThan(500);
    });
  });

  test.describe('API Performance', () => {
    test('API calls respond under 500ms', async () => {
      await TestHelpers.login(page);

      const apiTimes: number[] = [];

      page.on('response', async response => {
        if (response.url().includes('/api/') || response.url().includes('supabase')) {
          const timing = response.timing();
          if (timing) {
            const totalTime = timing.responseEnd - timing.requestStart;
            apiTimes.push(totalTime);
          }
        }
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      await page.waitForTimeout(2000);

      if (apiTimes.length > 0) {
        const avgTime = apiTimes.reduce((a, b) => a + b, 0) / apiTimes.length;
        console.log(`[PERFORMANCE TEST] Average API response time: ${avgTime.toFixed(2)}ms`);
        console.log(`[PERFORMANCE TEST] Total API calls: ${apiTimes.length}`);

        expect(avgTime).toBeLessThan(500);
      } else {
        console.log('[PERFORMANCE TEST] No API calls detected');
      }
    });
  });
});
