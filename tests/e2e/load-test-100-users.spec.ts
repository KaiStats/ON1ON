import { test, expect, Browser, Page } from '@playwright/test';

const CONCURRENT_USERS = 100;
const STAGGER_DELAY = 100; // ms between user starts

interface LoadTestResult {
  userId: number;
  success: boolean;
  loadTime: number;
  error?: string;
  steps: {
    landing: number;
    signup: number;
    dashboard: number;
    navigation: number;
  };
}

test.describe('Load Test - 100 Concurrent Users @load', () => {
  test('STRESS TEST: 100 users hitting landing page simultaneously', async ({ browser }) => {
    test.setTimeout(300000); // 5 minutes

    console.log('🏁 STARTING 100 USER LOAD TEST - LANDING PAGE');
    console.log('═════════════════════════════════════════════════');

    const results: LoadTestResult[] = [];
    const startTime = Date.now();

    // Create user sessions
    const userPromises = Array.from({ length: CONCURRENT_USERS }, async (_, index) => {
      // Stagger user arrivals slightly
      await new Promise(resolve => setTimeout(resolve, index * STAGGER_DELAY));

      const context = await browser.newContext();
      const page = await context.newPage();

      const userId = index + 1;
      const userStartTime = Date.now();

      try {
        console.log(`[User ${userId}] Starting...`);

        // Load landing page
        const landingStart = Date.now();
        await page.goto('/', { timeout: 30000 });
        await page.waitForLoadState('domcontentloaded');
        const landingTime = Date.now() - landingStart;

        // Verify page loaded
        const h1Visible = await page.locator('h1, h2').first().isVisible({ timeout: 10000 });

        const totalTime = Date.now() - userStartTime;

        await context.close();

        const result: LoadTestResult = {
          userId,
          success: h1Visible,
          loadTime: totalTime,
          steps: {
            landing: landingTime,
            signup: 0,
            dashboard: 0,
            navigation: 0,
          },
        };

        results.push(result);
        console.log(`[User ${userId}] ✅ Completed in ${totalTime}ms`);

        return result;
      } catch (error) {
        await context.close();

        const result: LoadTestResult = {
          userId,
          success: false,
          loadTime: Date.now() - userStartTime,
          error: error.message,
          steps: {
            landing: 0,
            signup: 0,
            dashboard: 0,
            navigation: 0,
          },
        };

        results.push(result);
        console.log(`[User ${userId}] ❌ Failed: ${error.message}`);

        return result;
      }
    });

    // Wait for all users to complete
    await Promise.all(userPromises);

    const totalTime = Date.now() - startTime;

    // Calculate statistics
    const successfulUsers = results.filter(r => r.success).length;
    const failedUsers = results.filter(r => !r.success).length;
    const averageLoadTime = results.reduce((sum, r) => sum + r.loadTime, 0) / results.length;
    const maxLoadTime = Math.max(...results.map(r => r.loadTime));
    const minLoadTime = Math.min(...results.map(r => r.loadTime));

    // Performance thresholds
    const p95LoadTime = results.map(r => r.loadTime).sort((a, b) => a - b)[Math.floor(results.length * 0.95)];
    const p99LoadTime = results.map(r => r.loadTime).sort((a, b) => a - b)[Math.floor(results.length * 0.99)];

    console.log('\n═════════════════════════════════════════════════');
    console.log('📊 LOAD TEST RESULTS - 100 CONCURRENT USERS');
    console.log('═════════════════════════════════════════════════');
    console.log(`Total Test Time:      ${totalTime}ms (${(totalTime / 1000).toFixed(2)}s)`);
    console.log(`Successful Users:     ${successfulUsers}/${CONCURRENT_USERS} (${(successfulUsers / CONCURRENT_USERS * 100).toFixed(1)}%)`);
    console.log(`Failed Users:         ${failedUsers}/${CONCURRENT_USERS}`);
    console.log('\nLOAD TIME STATISTICS:');
    console.log(`Average Load Time:    ${averageLoadTime.toFixed(0)}ms`);
    console.log(`Min Load Time:        ${minLoadTime}ms`);
    console.log(`Max Load Time:        ${maxLoadTime}ms`);
    console.log(`P95 Load Time:        ${p95LoadTime}ms`);
    console.log(`P99 Load Time:        ${p99LoadTime}ms`);
    console.log('═════════════════════════════════════════════════');

    // Assertions
    expect(successfulUsers).toBeGreaterThan(CONCURRENT_USERS * 0.95); // 95% success rate
    expect(averageLoadTime).toBeLessThan(5000); // Average under 5s
    expect(p95LoadTime).toBeLessThan(8000); // P95 under 8s
  });

  test('STRESS TEST: 50 users signing up simultaneously', async ({ browser }) => {
    test.setTimeout(300000); // 5 minutes

    const NUM_USERS = 50; // Reduced to avoid overwhelming test infrastructure

    console.log('🏁 STARTING 50 USER SIGNUP STRESS TEST');
    console.log('═════════════════════════════════════════════════');

    const results: LoadTestResult[] = [];
    const startTime = Date.now();

    const userPromises = Array.from({ length: NUM_USERS }, async (_, index) => {
      await new Promise(resolve => setTimeout(resolve, index * STAGGER_DELAY));

      const context = await browser.newContext();
      const page = await context.newPage();

      const userId = index + 1;
      const testEmail = `load-test-${Date.now()}-${userId}@on1on.live`;
      const testPassword = 'LoadTest123!@#';

      const userStartTime = Date.now();

      try {
        console.log(`[User ${userId}] Starting signup...`);

        // Navigate to signup
        await page.goto('/signup', { timeout: 30000 });
        await page.waitForLoadState('domcontentloaded');

        // Fill form
        await page.fill('input[type="email"]', testEmail);
        await page.fill('input[type="password"]', testPassword);

        const confirmField = page.locator('input[placeholder*="Confirm"], input[name*="confirm"]');
        if (await confirmField.isVisible({ timeout: 2000 })) {
          await confirmField.fill(testPassword);
        }

        // Submit
        const submitStart = Date.now();
        await page.locator('button[type="submit"]').first().click();

        // Wait for redirect (with timeout)
        await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 30000 });

        const totalTime = Date.now() - userStartTime;

        await context.close();

        const result: LoadTestResult = {
          userId,
          success: true,
          loadTime: totalTime,
          steps: {
            landing: 0,
            signup: Date.now() - submitStart,
            dashboard: 0,
            navigation: 0,
          },
        };

        results.push(result);
        console.log(`[User ${userId}] ✅ Signed up in ${totalTime}ms`);

        return result;
      } catch (error) {
        await context.close();

        const result: LoadTestResult = {
          userId,
          success: false,
          loadTime: Date.now() - userStartTime,
          error: error.message,
          steps: {
            landing: 0,
            signup: 0,
            dashboard: 0,
            navigation: 0,
          },
        };

        results.push(result);
        console.log(`[User ${userId}] ❌ Failed: ${error.message}`);

        return result;
      }
    });

    await Promise.all(userPromises);

    const totalTime = Date.now() - startTime;

    // Statistics
    const successfulUsers = results.filter(r => r.success).length;
    const failedUsers = results.filter(r => !r.success).length;
    const averageSignupTime = results.filter(r => r.success).reduce((sum, r) => sum + r.loadTime, 0) / successfulUsers || 0;

    console.log('\n═════════════════════════════════════════════════');
    console.log('📊 SIGNUP STRESS TEST RESULTS');
    console.log('═════════════════════════════════════════════════');
    console.log(`Total Test Time:      ${totalTime}ms (${(totalTime / 1000).toFixed(2)}s)`);
    console.log(`Successful Signups:   ${successfulUsers}/${NUM_USERS} (${(successfulUsers / NUM_USERS * 100).toFixed(1)}%)`);
    console.log(`Failed Signups:       ${failedUsers}/${NUM_USERS}`);
    console.log(`Average Signup Time:  ${averageSignupTime.toFixed(0)}ms`);
    console.log('═════════════════════════════════════════════════');

    // Assertions - be more lenient for signup due to database load
    expect(successfulUsers).toBeGreaterThan(NUM_USERS * 0.80); // 80% success rate for signups
    expect(averageSignupTime).toBeLessThan(10000); // Average under 10s
  });

  test('STRESS TEST: Dashboard load with 30 concurrent authenticated users', async ({ browser }) => {
    test.setTimeout(300000);

    const NUM_USERS = 30;

    console.log('🏁 STARTING 30 USER DASHBOARD LOAD TEST');
    console.log('═════════════════════════════════════════════════');

    // First, create test users
    const testUsers: Array<{ email: string; password: string }> = [];

    for (let i = 0; i < NUM_USERS; i++) {
      testUsers.push({
        email: `dashboard-test-${Date.now()}-${i}@on1on.live`,
        password: 'DashTest123!@#',
      });
    }

    // Sign up users first
    console.log('Creating test users...');
    for (let i = 0; i < testUsers.length; i++) {
      const context = await browser.newContext();
      const page = await context.newPage();

      try {
        await page.goto('/signup');
        await page.fill('input[type="email"]', testUsers[i].email);
        await page.fill('input[type="password"]', testUsers[i].password);

        const confirmField = page.locator('input[placeholder*="Confirm"]');
        if (await confirmField.isVisible({ timeout: 1000 })) {
          await confirmField.fill(testUsers[i].password);
        }

        await page.locator('button[type="submit"]').click();
        await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 20000 });

        console.log(`Created user ${i + 1}/${NUM_USERS}`);
      } catch (error) {
        console.log(`Failed to create user ${i + 1}: ${error.message}`);
      }

      await context.close();
      await new Promise(resolve => setTimeout(resolve, 500)); // Pace creation
    }

    console.log('\nStarting concurrent dashboard loads...');

    const results: LoadTestResult[] = [];
    const startTime = Date.now();

    const dashboardPromises = testUsers.map(async (user, index) => {
      await new Promise(resolve => setTimeout(resolve, index * 50));

      const context = await browser.newContext();
      const page = await context.newPage();

      const userId = index + 1;
      const userStartTime = Date.now();

      try {
        // Login
        await page.goto('/login');
        await page.fill('input[type="email"]', user.email);
        await page.fill('input[type="password"]', user.password);
        await page.locator('button[type="submit"]').click();
        await page.waitForURL(/\/dashboard/, { timeout: 20000 });

        // Wait for dashboard to fully load
        const dashboardStart = Date.now();
        await page.waitForLoadState('networkidle', { timeout: 15000 });
        await page.waitForSelector('h1, h2, [data-testid="dashboard"]', { timeout: 10000 });
        const dashboardTime = Date.now() - dashboardStart;

        const totalTime = Date.now() - userStartTime;

        await context.close();

        const result: LoadTestResult = {
          userId,
          success: true,
          loadTime: totalTime,
          steps: {
            landing: 0,
            signup: 0,
            dashboard: dashboardTime,
            navigation: 0,
          },
        };

        results.push(result);
        console.log(`[User ${userId}] ✅ Dashboard loaded in ${dashboardTime}ms`);

        return result;
      } catch (error) {
        await context.close();

        const result: LoadTestResult = {
          userId,
          success: false,
          loadTime: Date.now() - userStartTime,
          error: error.message,
          steps: {
            landing: 0,
            signup: 0,
            dashboard: 0,
            navigation: 0,
          },
        };

        results.push(result);
        console.log(`[User ${userId}] ❌ Failed: ${error.message}`);

        return result;
      }
    });

    await Promise.all(dashboardPromises);

    const totalTime = Date.now() - startTime;

    // Statistics
    const successfulLoads = results.filter(r => r.success).length;
    const avgDashboardLoad = results.filter(r => r.success).reduce((sum, r) => sum + r.steps.dashboard, 0) / successfulLoads || 0;

    console.log('\n═════════════════════════════════════════════════');
    console.log('📊 DASHBOARD LOAD TEST RESULTS');
    console.log('═════════════════════════════════════════════════');
    console.log(`Total Test Time:          ${totalTime}ms (${(totalTime / 1000).toFixed(2)}s)`);
    console.log(`Successful Loads:         ${successfulLoads}/${NUM_USERS}`);
    console.log(`Average Dashboard Load:   ${avgDashboardLoad.toFixed(0)}ms`);
    console.log('═════════════════════════════════════════════════');

    expect(successfulLoads).toBeGreaterThan(NUM_USERS * 0.85); // 85% success
    expect(avgDashboardLoad).toBeLessThan(3000); // Under 3s average
  });
});

test.describe('API Endpoint Stress Testing @load', () => {
  test('API STRESS: Rapid-fire API calls (simulating heavy load)', async ({ request }) => {
    test.setTimeout(120000);

    console.log('🏁 API STRESS TEST - RAPID FIRE REQUESTS');

    const NUM_REQUESTS = 100;
    const results = {
      successful: 0,
      failed: 0,
      times: [] as number[],
    };

    const startTime = Date.now();

    // Test public endpoint
    const apiPromises = Array.from({ length: NUM_REQUESTS }, async (_, index) => {
      const requestStart = Date.now();

      try {
        const response = await request.get('/');
        const requestTime = Date.now() - requestStart;

        if (response.ok()) {
          results.successful++;
          results.times.push(requestTime);
          console.log(`[Request ${index + 1}] ✅ ${requestTime}ms`);
        } else {
          results.failed++;
          console.log(`[Request ${index + 1}] ❌ Status ${response.status()}`);
        }
      } catch (error) {
        results.failed++;
        console.log(`[Request ${index + 1}] ❌ Error: ${error.message}`);
      }
    });

    await Promise.all(apiPromises);

    const totalTime = Date.now() - startTime;
    const avgTime = results.times.reduce((a, b) => a + b, 0) / results.times.length || 0;

    console.log('\n═════════════════════════════════════════════════');
    console.log('📊 API STRESS TEST RESULTS');
    console.log('═════════════════════════════════════════════════');
    console.log(`Total Requests:       ${NUM_REQUESTS}`);
    console.log(`Successful:           ${results.successful}`);
    console.log(`Failed:               ${results.failed}`);
    console.log(`Success Rate:         ${(results.successful / NUM_REQUESTS * 100).toFixed(1)}%`);
    console.log(`Average Response:     ${avgTime.toFixed(0)}ms`);
    console.log(`Total Test Time:      ${totalTime}ms`);
    console.log(`Requests/Second:      ${(NUM_REQUESTS / (totalTime / 1000)).toFixed(1)}`);
    console.log('═════════════════════════════════════════════════');

    expect(results.successful).toBeGreaterThan(NUM_REQUESTS * 0.95);
    expect(avgTime).toBeLessThan(2000);
  });
});
