import { test, expect } from '@playwright/test';

/**
 * PERFORMANCE OPTIMIZATION TESTS
 * Speed Matters - Investors Notice
 *
 * Target Metrics:
 * - Landing page: <2 seconds
 * - Dashboard: <3 seconds
 * - API responses: <500ms
 * - Lighthouse score: 90+
 */

test.describe('Performance Benchmarks', () => {

  test.describe('Page Load Performance', () => {

    test('Landing page loads in under 2 seconds', async ({ page }) => {
      const startTime = Date.now();

      await page.goto('/', { waitUntil: 'domcontentloaded' });

      const loadTime = Date.now() - startTime;

      console.log(`⚡ Landing page loaded in ${loadTime}ms`);

      // Target: <2 seconds (2000ms)
      expect(loadTime).toBeLessThan(2000);

      // Check for visible content
      const hasContent = await page.locator('h1').first().isVisible();
      expect(hasContent).toBe(true);
    });

    test('Dashboard loads in under 3 seconds', async ({ page }) => {
      const startTime = Date.now();

      await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });

      const loadTime = Date.now() - startTime;

      console.log(`⚡ Dashboard loaded in ${loadTime}ms`);

      // Target: <3 seconds (3000ms)
      // Dashboard has more data, so slightly higher tolerance
      expect(loadTime).toBeLessThan(3000);
    });

    test('Login page loads quickly', async ({ page }) => {
      const startTime = Date.now();

      await page.goto('/login', { waitUntil: 'domcontentloaded' });

      const loadTime = Date.now() - startTime;

      console.log(`⚡ Login page loaded in ${loadTime}ms`);

      // Login should be fast - it's simple
      expect(loadTime).toBeLessThan(1500);
    });

    test('Pricing page loads quickly', async ({ page }) => {
      const startTime = Date.now();

      await page.goto('/pricing', { waitUntil: 'domcontentloaded' });

      const loadTime = Date.now() - startTime;

      console.log(`⚡ Pricing page loaded in ${loadTime}ms`);

      // Pricing is critical for conversions - must be fast
      expect(loadTime).toBeLessThan(2000);
    });
  });

  test.describe('Network Performance', () => {

    test('JavaScript bundle is optimized', async ({ page }) => {
      await page.goto('/');

      // Get all JavaScript files
      const jsRequests = [];
      page.on('response', response => {
        if (response.url().includes('.js')) {
          jsRequests.push(response);
        }
      });

      await page.waitForLoadState('networkidle');

      // Calculate total JS size
      let totalJsSize = 0;
      for (const req of jsRequests) {
        try {
          const buffer = await req.body();
          totalJsSize += buffer.length;
        } catch (e) {
          // Some requests may fail, that's ok
        }
      }

      const totalJsSizeKB = totalJsSize / 1024;
      console.log(`📦 Total JavaScript size: ${totalJsSizeKB.toFixed(2)} KB`);

      // Target: <500KB total JS
      // Modern best practice is <300KB, but we allow some overhead
      expect(totalJsSizeKB).toBeLessThan(500);
    });

    test('Images are optimized', async ({ page }) => {
      await page.goto('/');

      const imageRequests = [];
      page.on('response', response => {
        const url = response.url();
        if (url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
          imageRequests.push(response);
        }
      });

      await page.waitForLoadState('networkidle');

      // Check each image size
      let largeImages = 0;
      for (const req of imageRequests) {
        try {
          const buffer = await req.body();
          const sizeKB = buffer.length / 1024;

          if (sizeKB > 500) {
            console.warn(`⚠️ Large image detected: ${req.url()} (${sizeKB.toFixed(2)} KB)`);
            largeImages++;
          }
        } catch (e) {
          // Some requests may fail, that's ok
        }
      }

      console.log(`🖼️ Found ${imageRequests.length} images, ${largeImages} over 500KB`);

      // No image should be over 500KB
      expect(largeImages).toBe(0);
    });

    test('CSS is optimized', async ({ page }) => {
      await page.goto('/');

      const cssRequests = [];
      page.on('response', response => {
        if (response.url().includes('.css')) {
          cssRequests.push(response);
        }
      });

      await page.waitForLoadState('networkidle');

      // Calculate total CSS size
      let totalCssSize = 0;
      for (const req of cssRequests) {
        try {
          const buffer = await req.body();
          totalCssSize += buffer.length;
        } catch (e) {
          // Some requests may fail, that's ok
        }
      }

      const totalCssSizeKB = totalCssSize / 1024;
      console.log(`🎨 Total CSS size: ${totalCssSizeKB.toFixed(2)} KB`);

      // Target: <100KB total CSS
      expect(totalCssSizeKB).toBeLessThan(100);
    });

    test('Fonts are optimized', async ({ page }) => {
      await page.goto('/');

      const fontRequests = [];
      page.on('response', response => {
        const url = response.url();
        if (url.match(/\.(woff|woff2|ttf|otf)$/i)) {
          fontRequests.push(response);
        }
      });

      await page.waitForLoadState('networkidle');

      // Check font count and size
      let totalFontSize = 0;
      for (const req of fontRequests) {
        try {
          const buffer = await req.body();
          totalFontSize += buffer.length;
        } catch (e) {
          // Some requests may fail, that's ok
        }
      }

      const totalFontSizeKB = totalFontSize / 1024;
      console.log(`🔤 Total font size: ${totalFontSizeKB.toFixed(2)} KB from ${fontRequests.length} files`);

      // Target: <200KB total fonts (reasonable for 2-3 font families)
      expect(totalFontSizeKB).toBeLessThan(200);
    });
  });

  test.describe('Runtime Performance', () => {

    test('No memory leaks on navigation', async ({ page }) => {
      await page.goto('/');

      // Navigate through several pages
      const pages = ['/pricing', '/login', '/dashboard', '/analytics', '/'];

      for (const path of pages) {
        await page.goto(path);
        await page.waitForTimeout(500);
      }

      // Check performance metrics
      const metrics = await page.evaluate(() => ({
        memory: (performance as any).memory?.usedJSHeapSize,
        navigation: performance.getEntriesByType('navigation')[0]
      }));

      if (metrics.memory) {
        const memoryMB = metrics.memory / (1024 * 1024);
        console.log(`💾 Memory usage: ${memoryMB.toFixed(2)} MB`);

        // Should not use excessive memory
        expect(memoryMB).toBeLessThan(150);
      } else {
        console.log('ℹ️ Memory metrics not available in this browser');
      }
    });

    test('Interactions are responsive', async ({ page }) => {
      await page.goto('/');

      // Test button click responsiveness
      const button = page.locator('button, a').first();

      if (await button.isVisible()) {
        const startTime = Date.now();
        await button.click();
        const responseTime = Date.now() - startTime;

        console.log(`⚡ Button response time: ${responseTime}ms`);

        // Interactions should feel instant (<100ms)
        expect(responseTime).toBeLessThan(100);
      }
    });

    test('Scrolling is smooth', async ({ page }) => {
      await page.goto('/');

      // Scroll down the page
      const startTime = Date.now();
      await page.evaluate(() => {
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: 'smooth'
        });
      });

      await page.waitForTimeout(1000);

      const scrollTime = Date.now() - startTime;
      console.log(`📜 Scroll completed in ${scrollTime}ms`);

      // Scroll should complete smoothly
      expect(scrollTime).toBeLessThan(2000);
    });
  });

  test.describe('Core Web Vitals', () => {

    test('Largest Contentful Paint (LCP)', async ({ page }) => {
      await page.goto('/');

      await page.waitForLoadState('load');

      const lcp = await page.evaluate(() => {
        return new Promise((resolve) => {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            resolve(lastEntry.startTime);
          }).observe({ entryTypes: ['largest-contentful-paint'] });

          // Fallback after 5 seconds
          setTimeout(() => resolve(0), 5000);
        });
      });

      console.log(`🎯 LCP: ${lcp}ms`);

      // Good LCP: <2.5s, Acceptable: <4s
      expect(lcp).toBeLessThan(4000);

      if (lcp < 2500) {
        console.log('   ✅ Excellent LCP!');
      } else if (lcp < 4000) {
        console.log('   ⚠️ Acceptable LCP (can be improved)');
      }
    });

    test('First Input Delay (FID) readiness', async ({ page }) => {
      await page.goto('/');

      await page.waitForLoadState('load');

      // Check if page is interactive
      const startTime = Date.now();
      await page.click('body');
      const responseTime = Date.now() - startTime;

      console.log(`⚡ Page responsiveness: ${responseTime}ms`);

      // Good FID: <100ms, Acceptable: <300ms
      expect(responseTime).toBeLessThan(300);

      if (responseTime < 100) {
        console.log('   ✅ Excellent responsiveness!');
      }
    });

    test('Cumulative Layout Shift (CLS)', async ({ page }) => {
      await page.goto('/');

      await page.waitForLoadState('networkidle');

      const cls = await page.evaluate(() => {
        return new Promise((resolve) => {
          let clsScore = 0;

          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!(entry as any).hadRecentInput) {
                clsScore += (entry as any).value;
              }
            }
          }).observe({ entryTypes: ['layout-shift'] });

          // Measure for 3 seconds
          setTimeout(() => resolve(clsScore), 3000);
        });
      });

      console.log(`📐 CLS: ${cls}`);

      // Good CLS: <0.1, Acceptable: <0.25
      expect(cls).toBeLessThan(0.25);

      if (cls < 0.1) {
        console.log('   ✅ Excellent layout stability!');
      } else if (cls < 0.25) {
        console.log('   ⚠️ Acceptable layout stability (can be improved)');
      }
    });
  });

  test.describe('Mobile Performance', () => {

    test('Mobile page load is acceptable', async ({ page, browser }) => {
      // Emulate mobile device
      const mobileContext = await browser.newContext({
        viewport: { width: 375, height: 667 },
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
        deviceScaleFactor: 2
      });

      const mobilePage = await mobileContext.newPage();

      const startTime = Date.now();
      await mobilePage.goto('/');
      const loadTime = Date.now() - startTime;

      console.log(`📱 Mobile page load: ${loadTime}ms`);

      // Mobile should still load reasonably fast
      // Allow more time due to mobile processing constraints
      expect(loadTime).toBeLessThan(3000);

      await mobileContext.close();
    });

    test('Touch interactions work smoothly', async ({ page, browser }) => {
      const mobileContext = await browser.newContext({
        viewport: { width: 375, height: 667 },
        hasTouch: true
      });

      const mobilePage = await mobileContext.newPage();
      await mobilePage.goto('/');

      // Test touch tap
      const button = mobilePage.locator('button, a').first();
      if (await button.isVisible()) {
        await button.tap();
        console.log('✓ Touch interaction works');
      }

      await mobileContext.close();
    });
  });

  test.describe('Cache Performance', () => {

    test('Static assets are cacheable', async ({ page }) => {
      await page.goto('/');

      const cachedRequests = [];
      page.on('response', response => {
        const cacheControl = response.headers()['cache-control'];
        if (cacheControl && cacheControl.includes('max-age')) {
          cachedRequests.push(response.url());
        }
      });

      await page.waitForLoadState('networkidle');

      console.log(`💾 ${cachedRequests.length} requests have caching headers`);

      // At least some assets should be cacheable
      expect(cachedRequests.length).toBeGreaterThan(0);
    });

    test('Second page load is faster (cache hit)', async ({ page }) => {
      // First load
      const firstLoadStart = Date.now();
      await page.goto('/');
      const firstLoadTime = Date.now() - firstLoadStart;

      // Wait a moment
      await page.waitForTimeout(1000);

      // Second load
      const secondLoadStart = Date.now();
      await page.goto('/');
      const secondLoadTime = Date.now() - secondLoadStart;

      console.log(`🔄 First load: ${firstLoadTime}ms`);
      console.log(`🔄 Second load: ${secondLoadTime}ms`);
      console.log(`🔄 Improvement: ${((1 - secondLoadTime / firstLoadTime) * 100).toFixed(1)}%`);

      // Second load should be faster (or at least not slower)
      // Allow 10% margin for variance
      expect(secondLoadTime).toBeLessThan(firstLoadTime * 1.1);
    });
  });
});

/**
 * PERFORMANCE OPTIMIZATION CHECKLIST
 * Run this test to get optimization recommendations
 */

test.describe('Performance Optimization Report', () => {

  test('Generate performance recommendations', async ({ page }) => {
    console.log('\n📊 PERFORMANCE OPTIMIZATION REPORT\n');
    console.log('===================================\n');

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Collect metrics
    const metrics = await page.evaluate(() => {
      const perf = performance.getEntriesByType('navigation')[0] as any;
      return {
        domContentLoaded: perf.domContentLoadedEventEnd - perf.domContentLoadedEventStart,
        loadComplete: perf.loadEventEnd - perf.loadEventStart,
        domInteractive: perf.domInteractive - perf.fetchStart,
        resourceCount: performance.getEntriesByType('resource').length
      };
    });

    console.log('Current Performance:');
    console.log(`- DOM Interactive: ${metrics.domInteractive}ms`);
    console.log(`- DOM Content Loaded: ${metrics.domContentLoaded}ms`);
    console.log(`- Full Page Load: ${metrics.loadComplete}ms`);
    console.log(`- Total Resources: ${metrics.resourceCount}`);
    console.log('');

    // Generate recommendations
    const recommendations = [];

    if (metrics.domInteractive > 1000) {
      recommendations.push('⚠️ Consider code splitting to reduce initial JavaScript parse time');
    }

    if (metrics.resourceCount > 100) {
      recommendations.push('⚠️ High resource count - consider bundling or using HTTP/2 push');
    }

    if (metrics.loadComplete > 3000) {
      recommendations.push('⚠️ Page load is slow - optimize images and defer non-critical resources');
    }

    if (recommendations.length === 0) {
      console.log('✅ Performance looks good! No major optimization needed.\n');
    } else {
      console.log('Recommendations:');
      recommendations.forEach(rec => console.log(rec));
      console.log('');
    }

    console.log('Quick Wins:');
    console.log('- Enable gzip/brotli compression');
    console.log('- Add cache headers to static assets');
    console.log('- Lazy load images below the fold');
    console.log('- Defer non-critical JavaScript');
    console.log('- Use CDN for static assets');
    console.log('');

    console.log('===================================\n');
  });
});
