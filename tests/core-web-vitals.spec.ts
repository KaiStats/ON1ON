import { test, expect } from '@playwright/test';

/**
 * Core Web Vitals Testing Suite
 *
 * Target Metrics:
 * - LCP (Largest Contentful Paint): < 2.5s
 * - FID (First Input Delay): < 100ms
 * - CLS (Cumulative Layout Shift): < 0.1
 * - FCP (First Contentful Paint): < 1.8s
 * - TTI (Time to Interactive): < 3.5s
 */

interface WebVitalsMetrics {
  lcp?: number;
  fid?: number;
  cls?: number;
  fcp?: number;
  tti?: number;
  ttfb?: number;
}

test.describe('Core Web Vitals Performance Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should meet LCP target (< 2.5s)', async ({ page }) => {
    const metrics = await page.evaluate(() => {
      return new Promise<WebVitalsMetrics>((resolve) => {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1] as any;
          const lcp = lastEntry.renderTime || lastEntry.loadTime;

          observer.disconnect();
          resolve({ lcp });
        });

        observer.observe({ entryTypes: ['largest-contentful-paint'] });

        // Timeout after 5 seconds
        setTimeout(() => {
          observer.disconnect();
          resolve({ lcp: 5000 });
        }, 5000);
      });
    });

    console.log(`✓ LCP: ${metrics.lcp}ms`);
    expect(metrics.lcp).toBeLessThan(2500);
  });

  test('should meet FCP target (< 1.8s)', async ({ page }) => {
    const metrics = await page.evaluate(() => {
      const paintEntries = performance.getEntriesByType('paint');
      const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');
      return {
        fcp: fcpEntry ? fcpEntry.startTime : 0
      };
    });

    console.log(`✓ FCP: ${metrics.fcp}ms`);
    expect(metrics.fcp).toBeLessThan(1800);
  });

  test('should meet CLS target (< 0.1)', async ({ page }) => {
    // Wait for page to fully load and settle
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const metrics = await page.evaluate(() => {
      return new Promise<WebVitalsMetrics>((resolve) => {
        let clsValue = 0;
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const layoutShift = entry as any;
            if (!layoutShift.hadRecentInput) {
              clsValue += layoutShift.value;
            }
          }
        });

        observer.observe({ entryTypes: ['layout-shift'] });

        // Report after 3 seconds
        setTimeout(() => {
          observer.disconnect();
          resolve({ cls: clsValue });
        }, 3000);
      });
    });

    console.log(`✓ CLS: ${metrics.cls?.toFixed(3)}`);
    expect(metrics.cls).toBeLessThan(0.1);
  });

  test('should meet TTI target (< 3.5s)', async ({ page }) => {
    const startTime = Date.now();

    // Wait for the page to become interactive
    await page.waitForLoadState('domcontentloaded');
    await page.waitForLoadState('networkidle');

    // Check that interactive elements are clickable
    await page.waitForSelector('button:not([disabled])', { timeout: 5000 });

    const tti = Date.now() - startTime;

    console.log(`✓ TTI: ${tti}ms`);
    expect(tti).toBeLessThan(3500);
  });

  test('should have good TTFB (< 800ms)', async ({ page }) => {
    const metrics = await page.evaluate(() => {
      const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        ttfb: navEntry ? navEntry.responseStart - navEntry.requestStart : 0
      };
    });

    console.log(`✓ TTFB: ${metrics.ttfb}ms`);
    expect(metrics.ttfb).toBeLessThan(800);
  });

  test('should load critical resources quickly', async ({ page }) => {
    const resourceTimings = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];

      const criticalResources = resources.filter(r =>
        r.name.includes('.js') ||
        r.name.includes('.css') ||
        r.name.includes('font')
      );

      return criticalResources.map(r => ({
        name: r.name.split('/').pop(),
        duration: r.duration,
        size: r.transferSize
      }));
    });

    // Log resource timings
    resourceTimings.forEach(resource => {
      console.log(`  ${resource.name}: ${Math.round(resource.duration)}ms (${Math.round(resource.size / 1024)}KB)`);
    });

    // Verify no single resource takes too long
    const slowResources = resourceTimings.filter(r => r.duration > 2000);
    expect(slowResources.length).toBe(0);
  });

  test('should have minimal main thread blocking', async ({ page }) => {
    const longTasks = await page.evaluate(() => {
      return new Promise<number>((resolve) => {
        let taskCount = 0;

        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.duration > 50) {
              taskCount++;
            }
          }
        });

        observer.observe({ entryTypes: ['longtask'] });

        setTimeout(() => {
          observer.disconnect();
          resolve(taskCount);
        }, 5000);
      });
    });

    console.log(`✓ Long tasks (>50ms): ${longTasks}`);
    expect(longTasks).toBeLessThan(5);
  });

  test('should measure all Core Web Vitals in production mode', async ({ page }) => {
    // Inject Web Vitals measurement
    const allMetrics = await page.evaluate(() => {
      return new Promise<WebVitalsMetrics>((resolve) => {
        const metrics: WebVitalsMetrics = {};
        let metricsCollected = 0;
        const totalMetrics = 3; // LCP, FCP, CLS

        const checkComplete = () => {
          metricsCollected++;
          if (metricsCollected >= totalMetrics) {
            resolve(metrics);
          }
        };

        // LCP
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1] as any;
          metrics.lcp = lastEntry.renderTime || lastEntry.loadTime;
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

        setTimeout(() => {
          lcpObserver.disconnect();
          checkComplete();
        }, 2500);

        // FCP
        const paintEntries = performance.getEntriesByType('paint');
        const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');
        metrics.fcp = fcpEntry ? fcpEntry.startTime : 0;
        checkComplete();

        // CLS
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const layoutShift = entry as any;
            if (!layoutShift.hadRecentInput) {
              clsValue += layoutShift.value;
            }
          }
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });

        setTimeout(() => {
          metrics.cls = clsValue;
          clsObserver.disconnect();
          checkComplete();
        }, 3000);

        // Timeout fallback
        setTimeout(() => {
          resolve(metrics);
        }, 5000);
      });
    });

    console.log('\n📊 Complete Web Vitals Report:');
    console.log(`  LCP: ${allMetrics.lcp}ms (target: <2500ms)`);
    console.log(`  FCP: ${allMetrics.fcp}ms (target: <1800ms)`);
    console.log(`  CLS: ${allMetrics.cls?.toFixed(3)} (target: <0.1)`);

    // Verify all metrics
    expect(allMetrics.lcp).toBeLessThan(2500);
    expect(allMetrics.fcp).toBeLessThan(1800);
    expect(allMetrics.cls).toBeLessThan(0.1);
  });

  test('should have fast page navigation', async ({ page }) => {
    // Measure navigation to different pages
    const pages = [
      { path: '/pricing', name: 'Pricing' },
      { path: '/why-on1on', name: 'Why ON1ON' },
    ];

    for (const testPage of pages) {
      const startTime = Date.now();
      await page.goto(testPage.path);
      await page.waitForLoadState('domcontentloaded');
      const loadTime = Date.now() - startTime;

      console.log(`✓ ${testPage.name} load: ${loadTime}ms`);
      expect(loadTime).toBeLessThan(2000);
    }
  });

  test('should have efficient memory usage', async ({ page }) => {
    // Check memory usage (if available)
    const memoryInfo = await page.evaluate(() => {
      const perf = performance as any;
      if (perf.memory) {
        return {
          usedJSHeapSize: perf.memory.usedJSHeapSize,
          totalJSHeapSize: perf.memory.totalJSHeapSize,
          jsHeapSizeLimit: perf.memory.jsHeapSizeLimit
        };
      }
      return null;
    });

    if (memoryInfo) {
      const usedMB = Math.round(memoryInfo.usedJSHeapSize / 1024 / 1024);
      console.log(`✓ Memory used: ${usedMB}MB`);

      // Memory should be under 100MB for initial load
      expect(memoryInfo.usedJSHeapSize).toBeLessThan(100 * 1024 * 1024);
    }
  });
});

test.describe('Performance Benchmarks', () => {
  test('complete performance audit', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const performanceReport = await page.evaluate(() => {
      const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const paintEntries = performance.getEntriesByType('paint');
      const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');

      return {
        timing: {
          domContentLoaded: navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart,
          domInteractive: navEntry.domInteractive - navEntry.fetchStart,
          domComplete: navEntry.domComplete - navEntry.fetchStart,
          loadComplete: navEntry.loadEventEnd - navEntry.fetchStart,
          ttfb: navEntry.responseStart - navEntry.requestStart,
          fcp: fcpEntry ? fcpEntry.startTime : 0
        },
        resources: {
          total: performance.getEntriesByType('resource').length,
          totalSize: performance.getEntriesByType('resource')
            .reduce((acc: number, r: any) => acc + (r.transferSize || 0), 0)
        }
      };
    });

    console.log('\n⚡ Performance Benchmark Report:');
    console.log('  Timing Metrics:');
    console.log(`    TTFB: ${Math.round(performanceReport.timing.ttfb)}ms`);
    console.log(`    FCP: ${Math.round(performanceReport.timing.fcp)}ms`);
    console.log(`    DOM Interactive: ${Math.round(performanceReport.timing.domInteractive)}ms`);
    console.log(`    DOM Complete: ${Math.round(performanceReport.timing.domComplete)}ms`);
    console.log(`    Load Complete: ${Math.round(performanceReport.timing.loadComplete)}ms`);
    console.log('  Resources:');
    console.log(`    Total Resources: ${performanceReport.resources.total}`);
    console.log(`    Total Size: ${Math.round(performanceReport.resources.totalSize / 1024)}KB`);

    // Assertions
    expect(performanceReport.timing.ttfb).toBeLessThan(800);
    expect(performanceReport.timing.fcp).toBeLessThan(1800);
    expect(performanceReport.timing.domInteractive).toBeLessThan(3000);
    expect(performanceReport.timing.loadComplete).toBeLessThan(5000);
  });
});
