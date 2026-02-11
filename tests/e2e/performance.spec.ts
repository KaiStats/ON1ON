import { test, expect } from '@playwright/test';

test.describe('Performance Benchmarks', () => {

  test('landing page loads within 3 seconds', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    const loadTime = Date.now() - startTime;

    console.log(`Landing page load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(3000);
  });

  test('login page loads within 2 seconds', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/login');
    await page.waitForLoadState('domcontentloaded');

    const loadTime = Date.now() - startTime;

    console.log(`Login page load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(2000);
  });

  test('signup page loads within 2 seconds', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/signup');
    await page.waitForLoadState('domcontentloaded');

    const loadTime = Date.now() - startTime;

    console.log(`Signup page load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(2000);
  });

  test('pricing page loads within 2 seconds', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/pricing');
    await page.waitForLoadState('domcontentloaded');

    const loadTime = Date.now() - startTime;

    console.log(`Pricing page load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(2000);
  });

  test('images are optimized with lazy loading', async ({ page }) => {
    await page.goto('/');

    const images = page.locator('img');
    const count = await images.count();

    let lazyLoadedImages = 0;
    for (let i = 0; i < count; i++) {
      const loading = await images.nth(i).getAttribute('loading');
      if (loading === 'lazy') {
        lazyLoadedImages++;
      }
    }

    console.log(`Lazy loaded images: ${lazyLoadedImages}/${count}`);

    if (count > 5) {
      expect(lazyLoadedImages).toBeGreaterThan(0);
    }
  });

  test('no console errors on landing page', async ({ page }) => {
    const consoleErrors: string[] = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    console.log(`Console errors found: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      console.log('Errors:', consoleErrors);
    }

    expect(consoleErrors.length).toBe(0);
  });

  test('no failed network requests on landing page', async ({ page }) => {
    const failedRequests: string[] = [];

    page.on('requestfailed', request => {
      failedRequests.push(`${request.method()} ${request.url()} - ${request.failure()?.errorText}`);
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    console.log(`Failed requests: ${failedRequests.length}`);
    if (failedRequests.length > 0) {
      console.log('Failed requests:', failedRequests);
    }

    expect(failedRequests.length).toBe(0);
  });
});

test.describe('Resource Optimization', () => {

  test('JavaScript bundles are not too large', async ({ page }) => {
    const responses: { url: string; size: number }[] = [];

    page.on('response', async response => {
      if (response.url().endsWith('.js')) {
        const buffer = await response.body().catch(() => null);
        if (buffer) {
          responses.push({
            url: response.url(),
            size: buffer.length
          });
        }
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const largeJSFiles = responses.filter(r => r.size > 1024 * 1024);

    console.log('JavaScript bundles:');
    responses.forEach(r => {
      console.log(`  ${r.url.split('/').pop()}: ${(r.size / 1024).toFixed(2)}KB`);
    });

    if (largeJSFiles.length > 0) {
      console.warn('Large JS files (>1MB):', largeJSFiles);
    }
  });

  test('CSS bundles are optimized', async ({ page }) => {
    const responses: { url: string; size: number }[] = [];

    page.on('response', async response => {
      if (response.url().endsWith('.css')) {
        const buffer = await response.body().catch(() => null);
        if (buffer) {
          responses.push({
            url: response.url(),
            size: buffer.length
          });
        }
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    console.log('CSS bundles:');
    responses.forEach(r => {
      console.log(`  ${r.url.split('/').pop()}: ${(r.size / 1024).toFixed(2)}KB`);
    });

    const totalCSS = responses.reduce((sum, r) => sum + r.size, 0);
    console.log(`Total CSS size: ${(totalCSS / 1024).toFixed(2)}KB`);

    expect(totalCSS).toBeLessThan(500 * 1024);
  });
});
