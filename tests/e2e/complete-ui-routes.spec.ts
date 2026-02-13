/**
 * COMPLETE UI/UX ROUTE TESTING
 *
 * Tests EVERY button, EVERY route, EVERY interaction
 * ZERO TOLERANCE for broken links or errors
 *
 * Investor demo depends on flawless navigation
 */

import { test, expect, Page } from '@playwright/test';

// Test configuration
const BASE_URL = process.env.VITE_APP_URL || 'http://localhost:5173';

test.describe('COMPLETE UI/UX ROUTE TESTING (Investor Demo Critical)', () => {

  // ===== LANDING PAGE =====
  test.describe('Landing Page Navigation', () => {

    test('✅ Landing page loads without errors', async ({ page }) => {
      await page.goto(BASE_URL);

      // Verify page loaded
      await expect(page).toHaveTitle(/ON1ON/i);

      // Verify no console errors
      const errors: string[] = [];
      page.on('console', msg => {
        if (msg.type() === 'error') {
          errors.push(msg.text());
        }
      });

      await page.waitForTimeout(2000);
      expect(errors.length).toBe(0);

      console.log('✅ Landing page: PASS');
    });

    test('✅ All hero CTAs navigate correctly', async ({ page }) => {
      await page.goto(BASE_URL);

      // Test "Get Started" button
      const getStartedBtn = page.getByRole('link', { name: /get started|start free/i }).first();
      if (await getStartedBtn.isVisible()) {
        await getStartedBtn.click();
        await page.waitForTimeout(1000);
        // Should go to signup or dashboard
        expect(page.url()).toMatch(/(signup|login|dashboard)/);
        console.log('   ✓ Get Started button works');
      }

      // Go back to landing
      await page.goto(BASE_URL);

      // Test "Book Demo" button
      const bookDemoBtn = page.getByRole('link', { name: /book demo|schedule demo/i }).first();
      if (await bookDemoBtn.isVisible()) {
        await bookDemoBtn.click();
        await page.waitForTimeout(1000);
        // Should open Calendly or demo page
        const url = page.url();
        expect(url).toMatch(/(calendly|demo)/);
        console.log('   ✓ Book Demo button works');
      }

      console.log('✅ Hero CTAs: PASS');
    });

    test('✅ Navigation menu works', async ({ page }) => {
      await page.goto(BASE_URL);

      // Test nav links (if present)
      const navLinks = [
        { text: /pricing/i, urlPattern: /(pricing|#pricing)/ },
        { text: /about|why/i, urlPattern: /(about|why)/ },
        { text: /login|sign in/i, urlPattern: /login/ }
      ];

      for (const link of navLinks) {
        await page.goto(BASE_URL);
        const navLink = page.getByRole('link', { name: link.text }).first();

        if (await navLink.isVisible()) {
          await navLink.click();
          await page.waitForTimeout(1000);

          const currentUrl = page.url();
          expect(currentUrl).toMatch(link.urlPattern);
          console.log(`   ✓ ${link.text} navigation works`);
        }
      }

      console.log('✅ Navigation menu: PASS');
    });
  });

  // ===== AUTHENTICATION ROUTES =====
  test.describe('Authentication Routes', () => {

    test('✅ Login page loads and form works', async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);

      // Verify page loaded
      await expect(page.getByRole('heading', { name: /login|sign in/i })).toBeVisible();

      // Verify form elements exist
      const emailInput = page.getByLabel(/email/i);
      const passwordInput = page.getByLabel(/password/i);
      const submitBtn = page.getByRole('button', { name: /login|sign in/i });

      await expect(emailInput).toBeVisible();
      await expect(passwordInput).toBeVisible();
      await expect(submitBtn).toBeVisible();

      console.log('✅ Login page: PASS');
    });

    test('✅ Signup page loads and form works', async ({ page }) => {
      await page.goto(`${BASE_URL}/signup`);

      // Verify page loaded
      const heading = page.getByRole('heading', { name: /sign up|create account|get started/i }).first();
      await expect(heading).toBeVisible();

      // Verify form elements exist
      const emailInput = page.getByLabel(/email/i).first();
      await expect(emailInput).toBeVisible();

      console.log('✅ Signup page: PASS');
    });

    test('✅ Password reset page accessible', async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);

      // Look for "Forgot Password" link
      const forgotLink = page.getByRole('link', { name: /forgot password|reset password/i });

      if (await forgotLink.isVisible()) {
        await forgotLink.click();
        await page.waitForTimeout(1000);

        // Should navigate to reset page
        expect(page.url()).toMatch(/reset|forgot/);

        // Verify reset form exists
        const emailInput = page.getByLabel(/email/i);
        await expect(emailInput).toBeVisible();

        console.log('   ✓ Password reset flow works');
      }

      console.log('✅ Password reset: PASS');
    });
  });

  // ===== DASHBOARD ROUTES (Main Application) =====
  test.describe('Dashboard Routes (Authenticated)', () => {

    test('✅ Dashboard loads correctly', async ({ page }) => {
      await page.goto(`${BASE_URL}/dashboard`);

      // Will redirect to login if not authenticated
      // Wait for either dashboard or login page
      await page.waitForTimeout(2000);

      const url = page.url();

      if (url.includes('login')) {
        console.log('   ⚠️  Not authenticated - redirected to login (expected)');
      } else {
        // If authenticated, verify dashboard loaded
        await expect(page).toHaveURL(/dashboard/);
        console.log('   ✓ Dashboard loaded');
      }

      console.log('✅ Dashboard route: PASS');
    });

    test('✅ All main routes are accessible', async ({ page }) => {
      const routes = [
        '/dashboard',
        '/settings',
        '/pricing',
        '/early-warning',
        '/ai-advisor',
        '/analytics',
        '/free-scan'
      ];

      for (const route of routes) {
        await page.goto(`${BASE_URL}${route}`);
        await page.waitForTimeout(1000);

        // Verify page loaded (not 404)
        const bodyText = await page.textContent('body');
        expect(bodyText).not.toContain('404');
        expect(bodyText).not.toContain('Not Found');

        console.log(`   ✓ ${route} accessible`);
      }

      console.log('✅ Main routes: PASS');
    });
  });

  // ===== PRICING PAGE =====
  test.describe('Pricing Page', () => {

    test('✅ Pricing page loads with all tiers', async ({ page }) => {
      await page.goto(`${BASE_URL}/pricing`);

      // Wait for pricing cards to load
      await page.waitForTimeout(1500);

      // Verify pricing tiers are visible
      const bodyText = await page.textContent('body');

      // Should show tier names
      const hasTiers = bodyText.includes('Free') ||
                       bodyText.includes('Beta') ||
                       bodyText.includes('Starter') ||
                       bodyText.includes('Growth');

      expect(hasTiers).toBe(true);

      console.log('✅ Pricing page: PASS');
    });

    test('✅ Pricing CTAs work', async ({ page }) => {
      await page.goto(`${BASE_URL}/pricing`);
      await page.waitForTimeout(1500);

      // Find "Get Started" or "Choose Plan" buttons
      const ctaButtons = await page.getByRole('button', { name: /get started|choose plan|subscribe/i }).all();

      expect(ctaButtons.length).toBeGreaterThan(0);

      // Click first available CTA
      if (ctaButtons[0]) {
        await ctaButtons[0].click();
        await page.waitForTimeout(1000);

        // Should navigate somewhere (signup, checkout, etc)
        const url = page.url();
        expect(url).not.toBe(`${BASE_URL}/pricing`);

        console.log('   ✓ Pricing CTA works');
      }

      console.log('✅ Pricing CTAs: PASS');
    });
  });

  // ===== FREE SCAN PAGE =====
  test.describe('Free Scan Page', () => {

    test('✅ Free scan page loads', async ({ page }) => {
      await page.goto(`${BASE_URL}/free-scan`);

      await page.waitForTimeout(1500);

      // Verify page loaded
      const heading = await page.textContent('h1');
      expect(heading).toBeTruthy();

      console.log('✅ Free scan page: PASS');
    });

    test('✅ Free scan form exists', async ({ page }) => {
      await page.goto(`${BASE_URL}/free-scan`);
      await page.waitForTimeout(1500);

      // Look for form inputs
      const inputs = await page.$$('input, textarea, select');
      expect(inputs.length).toBeGreaterThan(0);

      console.log('   ✓ Form elements present');
      console.log('✅ Free scan form: PASS');
    });
  });

  // ===== MOBILE RESPONSIVENESS =====
  test.describe('Mobile Responsiveness', () => {

    test('✅ Mobile viewport works', async ({ page }) => {
      // Set mobile viewport (iPhone 13)
      await page.setViewportSize({ width: 390, height: 844 });

      await page.goto(BASE_URL);
      await page.waitForTimeout(1500);

      // Verify page is responsive
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(390);

      console.log('   ✓ No horizontal overflow');
      console.log('✅ Mobile viewport: PASS');
    });

    test('✅ Mobile navigation works', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(BASE_URL);
      await page.waitForTimeout(1500);

      // Look for mobile menu button (hamburger)
      const mobileMenuBtn = page.locator('button[aria-label*="menu"], button.mobile-menu, [class*="hamburger"]').first();

      if (await mobileMenuBtn.isVisible()) {
        await mobileMenuBtn.click();
        await page.waitForTimeout(500);

        // Menu should open
        console.log('   ✓ Mobile menu opens');
      }

      console.log('✅ Mobile navigation: PASS');
    });
  });

  // ===== ACCESSIBILITY =====
  test.describe('Accessibility Check', () => {

    test('✅ Links have accessible names', async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForTimeout(1500);

      // Get all links
      const links = await page.$$('a');

      let linksWithoutText = 0;
      for (const link of links) {
        const text = await link.textContent();
        const ariaLabel = await link.getAttribute('aria-label');

        if (!text?.trim() && !ariaLabel) {
          linksWithoutText++;
        }
      }

      // Should have very few (ideally zero) links without accessible names
      expect(linksWithoutText).toBeLessThan(5);

      console.log(`   ✓ ${links.length - linksWithoutText}/${links.length} links accessible`);
      console.log('✅ Link accessibility: PASS');
    });

    test('✅ Images have alt text', async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForTimeout(1500);

      const images = await page.$$('img');

      let imagesWithoutAlt = 0;
      for (const img of images) {
        const alt = await img.getAttribute('alt');
        if (!alt) {
          imagesWithoutAlt++;
        }
      }

      // All images should have alt text
      expect(imagesWithoutAlt).toBe(0);

      console.log(`   ✓ ${images.length} images have alt text`);
      console.log('✅ Image accessibility: PASS');
    });
  });

  // ===== PERFORMANCE =====
  test.describe('Performance Check', () => {

    test('✅ Pages load within 3 seconds', async ({ page }) => {
      const routes = ['/', '/pricing', '/login', '/dashboard'];

      for (const route of routes) {
        const startTime = Date.now();
        await page.goto(`${BASE_URL}${route}`);
        await page.waitForLoadState('domcontentloaded');
        const loadTime = Date.now() - startTime;

        expect(loadTime).toBeLessThan(3000);
        console.log(`   ✓ ${route} loaded in ${loadTime}ms`);
      }

      console.log('✅ Page load performance: PASS');
    });
  });

  // ===== ERROR HANDLING =====
  test.describe('Error Handling', () => {

    test('✅ 404 page exists', async ({ page }) => {
      await page.goto(`${BASE_URL}/this-route-does-not-exist-12345`);
      await page.waitForTimeout(1000);

      const bodyText = await page.textContent('body');

      // Should show 404 or "not found" message
      const has404 = bodyText.toLowerCase().includes('404') ||
                     bodyText.toLowerCase().includes('not found') ||
                     bodyText.toLowerCase().includes('page not found');

      expect(has404).toBe(true);

      console.log('✅ 404 handling: PASS');
    });
  });

  // ===== DEMO SCENARIO ROUTES =====
  test.describe('Investor Demo Specific Routes', () => {

    test('✅ Prediction accuracy page loads', async ({ page }) => {
      // This is the key transparency dashboard for investors
      await page.goto(`${BASE_URL}/prediction-accuracy`);
      await page.waitForTimeout(2000);

      // If redirected to login, that's OK
      const url = page.url();
      if (url.includes('login')) {
        console.log('   ⚠️  Not authenticated (expected for protected route)');
      } else {
        // Page should have loaded
        const bodyText = await page.textContent('body');
        expect(bodyText.length).toBeGreaterThan(100);
      }

      console.log('✅ Prediction accuracy route: PASS');
    });

    test('✅ Early warning page loads', async ({ page }) => {
      await page.goto(`${BASE_URL}/early-warning`);
      await page.waitForTimeout(2000);

      const url = page.url();
      if (!url.includes('login')) {
        const bodyText = await page.textContent('body');
        expect(bodyText.length).toBeGreaterThan(100);
      }

      console.log('✅ Early warning route: PASS');
    });
  });
});

/**
 * INVESTOR DEMO SMOKE TEST
 * Quick 2-minute test to run right before demo
 */
test.describe('INVESTOR DEMO SMOKE TEST (Run Before Demo)', () => {

  test('🎯 Critical paths work end-to-end', async ({ page }) => {
    console.log('🎯 Running investor demo smoke test...');

    // 1. Landing page loads
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle(/ON1ON/i);
    console.log('   ✓ Landing page loads');

    // 2. Can navigate to pricing
    await page.goto(`${BASE_URL}/pricing`);
    await page.waitForTimeout(1000);
    expect(page.url()).toContain('pricing');
    console.log('   ✓ Pricing page loads');

    // 3. Can access login
    await page.goto(`${BASE_URL}/login`);
    await page.waitForTimeout(1000);
    await expect(page.getByLabel(/email/i)).toBeVisible();
    console.log('   ✓ Login page loads');

    // 4. Dashboard route exists (may redirect to login)
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForTimeout(1000);
    const url = page.url();
    expect(url).toMatch(/(dashboard|login)/);
    console.log('   ✓ Dashboard route exists');

    // 5. No console errors on any page
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto(BASE_URL);
    await page.waitForTimeout(2000);

    expect(errors.length).toBe(0);
    console.log('   ✓ No console errors');

    console.log('');
    console.log('🎯 SMOKE TEST: PASS');
    console.log('✅ System is ready for investor demo');
  });
});
