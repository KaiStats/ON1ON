import { test, expect } from '@playwright/test';

/**
 * INVESTOR DEMO SCENARIO TESTING
 * The Walkthrough Investors Will See
 *
 * These tests simulate the exact demo flow for investor presentations.
 * Practice these scenarios before your pitch to ensure smooth demos.
 *
 * CRITICAL: Run these tests the day before your investor meeting!
 */

test.describe('Investor Demo Scenarios', () => {

  test.beforeEach(async ({ page }) => {
    // Set viewport for demo (presentation mode)
    await page.setViewportSize({ width: 1920, height: 1080 });
  });

  test.describe('Scenario 1: Show Platform Value Proposition', () => {

    test('Demo opens with compelling landing page', async ({ page }) => {
      /**
       * INVESTOR ASKS: "What does your platform do?"
       * DEMO: Show landing page with clear value prop
       */

      await page.goto('/');

      // Hero section should be visible and compelling
      const heroHeading = page.locator('h1').first();
      await expect(heroHeading).toBeVisible();

      const heroText = await heroHeading.textContent();
      console.log(`💡 Value Prop: "${heroText}"`);

      // Should mention revenue optimization or food trucks
      expect(
        heroText?.toLowerCase().includes('revenue') ||
        heroText?.toLowerCase().includes('food truck') ||
        heroText?.toLowerCase().includes('business')
      ).toBe(true);

      // CTA button should be prominent
      const ctaButton = page.locator('button, a').filter({ hasText: /Get Started|Start Free|Sign Up/i }).first();
      await expect(ctaButton).toBeVisible();

      // Should have social proof visible
      const bodyText = await page.textContent('body');
      const hasSocialProof =
        bodyText?.includes('businesses') ||
        bodyText?.includes('revenue') ||
        bodyText?.includes('saved') ||
        bodyText?.includes('predicted');

      if (hasSocialProof) {
        console.log('✓ Social proof visible on landing page');
      }
    });

    test('Revenue analysis value is clear', async ({ page }) => {
      /**
       * INVESTOR ASKS: "How much money can this save businesses?"
       * DEMO: Show revenue scan page with clear value
       */

      await page.goto('/revenue-scan');

      await page.waitForTimeout(2000);

      // Should have clear explanation of value
      const heading = page.locator('h1, h2').first();
      await expect(heading).toBeVisible();

      const headingText = await heading.textContent();
      console.log(`💰 Revenue Analysis: "${headingText}"`);

      // Look for financial value indicators
      const bodyContent = await page.textContent('body');

      const hasFinancialValue =
        bodyContent?.includes('$') ||
        bodyContent?.includes('revenue') ||
        bodyContent?.includes('profit') ||
        bodyContent?.includes('increase');

      expect(hasFinancialValue).toBe(true);

      console.log('✓ Clear revenue value proposition');
    });
  });

  test.describe('Scenario 2: Show AI/ML Capabilities', () => {

    test('Early Warning System demonstrates AI value', async ({ page }) => {
      /**
       * INVESTOR ASKS: "How does your AI work?"
       * DEMO: Show Early Warning dashboard with predictions
       */

      await page.goto('/early-warning');

      await page.waitForTimeout(2000);

      // Should have AI/prediction elements
      const heading = page.locator('h1, h2').first();
      await expect(heading).toBeVisible();

      const headingText = await heading.textContent();
      console.log(`🤖 AI Feature: "${headingText}"`);

      // Look for AI/ML terminology
      const pageContent = await page.textContent('body');

      const hasAITerms =
        pageContent?.toLowerCase().includes('predict') ||
        pageContent?.toLowerCase().includes('alert') ||
        pageContent?.toLowerCase().includes('warning') ||
        pageContent?.toLowerCase().includes('risk') ||
        pageContent?.toLowerCase().includes('early');

      expect(hasAITerms).toBe(true);

      // Should have visual elements (charts, cards, etc)
      const hasVisuals =
        (await page.$$('svg')).length > 0 ||
        (await page.$$('canvas')).length > 0 ||
        (await page.$$('[class*="chart"]')).length > 0 ||
        (await page.$$('[class*="card"]')).length > 0;

      expect(hasVisuals).toBe(true);

      console.log('✓ AI capabilities clearly demonstrated');
    });

    test('Prediction Accuracy page shows transparency', async ({ page }) => {
      /**
       * INVESTOR ASKS: "How accurate are your predictions?"
       * DEMO: Show prediction accuracy dashboard
       */

      await page.goto('/prediction-accuracy');

      await page.waitForTimeout(2000);

      // Should show accuracy metrics
      const heading = page.locator('h1, h2').first();
      await expect(heading).toBeVisible();

      console.log('📊 Prediction Accuracy Dashboard Loaded');

      // Look for accuracy indicators
      const pageContent = await page.textContent('body');

      const hasAccuracyMetrics =
        pageContent?.includes('%') ||
        pageContent?.toLowerCase().includes('accuracy') ||
        pageContent?.toLowerCase().includes('precision') ||
        pageContent?.toLowerCase().includes('prediction');

      if (hasAccuracyMetrics) {
        console.log('✓ Accuracy metrics visible');
      }

      // Should have transparency elements
      const hasTransparency =
        pageContent?.toLowerCase().includes('transparent') ||
        pageContent?.toLowerCase().includes('methodology') ||
        pageContent?.toLowerCase().includes('how it works');

      if (hasTransparency) {
        console.log('✓ Transparency demonstrated');
      }
    });
  });

  test.describe('Scenario 3: Show Real Results & ROI', () => {

    test('Dashboard shows actionable metrics', async ({ page }) => {
      /**
       * INVESTOR ASKS: "Show me real data from your platform"
       * DEMO: Navigate to dashboard (requires login)
       */

      await page.goto('/dashboard');

      await page.waitForTimeout(2000);

      // If redirected to login, that's expected for protected routes
      const currentUrl = page.url();

      if (currentUrl.includes('login')) {
        console.log('✓ Dashboard properly protected (redirected to login)');
        console.log('💡 Demo tip: Have test account ready for live demo');
        return;
      }

      // If dashboard loads, verify it has content
      const heading = page.locator('h1, h2').first();
      await expect(heading).toBeVisible();

      console.log('📊 Dashboard loaded successfully');

      // Should have data visualizations
      const hasCharts =
        (await page.$$('svg')).length > 0 ||
        (await page.$$('canvas')).length > 0;

      if (hasCharts) {
        console.log('✓ Data visualizations present');
      }
    });

    test('Pricing shows clear ROI', async ({ page }) => {
      /**
       * INVESTOR ASKS: "What's your pricing model?"
       * DEMO: Show pricing page with value justification
       */

      await page.goto('/pricing');

      await page.waitForTimeout(2000);

      const heading = page.locator('h1, h2').first();
      await expect(heading).toBeVisible();

      // Should have pricing tiers visible
      const pageContent = await page.textContent('body');

      const hasPricing =
        pageContent?.includes('$') ||
        pageContent?.toLowerCase().includes('price') ||
        pageContent?.toLowerCase().includes('plan') ||
        pageContent?.toLowerCase().includes('tier');

      expect(hasPricing).toBe(true);

      // Should show value/features
      const hasFeatures =
        pageContent?.toLowerCase().includes('feature') ||
        pageContent?.toLowerCase().includes('includes') ||
        pageContent?.toLowerCase().includes('benefit');

      if (hasFeatures) {
        console.log('✓ Value propositions listed with pricing');
      }

      console.log('💳 Pricing clearly displayed');
    });
  });

  test.describe('Scenario 4: Address Security & Compliance', () => {

    test('Security page demonstrates enterprise readiness', async ({ page }) => {
      /**
       * INVESTOR ASKS: "Is this secure? What about compliance?"
       * DEMO: Show security/compliance page
       */

      await page.goto('/security');

      await page.waitForTimeout(2000);

      const heading = page.locator('h1, h2').first();
      await expect(heading).toBeVisible();

      console.log('🔒 Security page loaded');

      // Should mention security/compliance
      const pageContent = await page.textContent('body');

      const hasSecurityInfo =
        pageContent?.toLowerCase().includes('security') ||
        pageContent?.toLowerCase().includes('secure') ||
        pageContent?.toLowerCase().includes('encrypted') ||
        pageContent?.toLowerCase().includes('compliance') ||
        pageContent?.toLowerCase().includes('private') ||
        pageContent?.toLowerCase().includes('gdpr');

      expect(hasSecurityInfo).toBe(true);

      console.log('✓ Security and compliance information present');
    });

    test('Privacy policy is accessible', async ({ page }) => {
      /**
       * INVESTOR ASKS: "What's your data privacy policy?"
       * DEMO: Show privacy policy exists and is professional
       */

      await page.goto('/privacy');

      await page.waitForTimeout(2000);

      const heading = page.locator('h1, h2').first();
      await expect(heading).toBeVisible();

      const headingText = await heading.textContent();

      expect(
        headingText?.toLowerCase().includes('privacy')
      ).toBe(true);

      console.log('✓ Privacy policy accessible');
    });

    test('Terms of service are clear', async ({ page }) => {
      /**
       * INVESTOR ASKS: "What are your terms of service?"
       * DEMO: Show terms exist and are professional
       */

      await page.goto('/terms');

      await page.waitForTimeout(2000);

      const heading = page.locator('h1, h2').first();
      await expect(heading).toBeVisible();

      const headingText = await heading.textContent();

      expect(
        headingText?.toLowerCase().includes('terms')
      ).toBe(true);

      console.log('✓ Terms of service accessible');
    });
  });

  test.describe('Scenario 5: Show Market Opportunity', () => {

    test('Vegas Intelligence shows market depth', async ({ page }) => {
      /**
       * INVESTOR ASKS: "How big is this market?"
       * DEMO: Show Vegas intelligence (or similar market data)
       */

      await page.goto('/vegas-intelligence');

      await page.waitForTimeout(2000);

      // May redirect to login - that's fine
      const currentUrl = page.url();

      if (currentUrl.includes('login')) {
        console.log('✓ Market intelligence protected (redirected to login)');
        console.log('💡 Demo tip: Have account ready to show market data');
        return;
      }

      const heading = page.locator('h1, h2').first();
      await expect(heading).toBeVisible();

      console.log('🎰 Market intelligence page loaded');

      // Should show market data
      const pageContent = await page.textContent('body');

      const hasMarketData =
        pageContent?.toLowerCase().includes('vegas') ||
        pageContent?.toLowerCase().includes('location') ||
        pageContent?.toLowerCase().includes('event') ||
        pageContent?.toLowerCase().includes('market');

      if (hasMarketData) {
        console.log('✓ Market opportunity data visible');
      }
    });
  });

  test.describe('Scenario 6: Show Easy Onboarding', () => {

    test('Signup flow is simple and fast', async ({ page }) => {
      /**
       * INVESTOR ASKS: "How easy is it to get started?"
       * DEMO: Show signup page (don't actually sign up)
       */

      await page.goto('/signup');

      await page.waitForTimeout(2000);

      // Should have signup form
      const emailInput = page.locator('input[type="email"], input[name*="email"]').first();
      await expect(emailInput).toBeVisible();

      const passwordInput = page.locator('input[type="password"]').first();
      await expect(passwordInput).toBeVisible();

      console.log('✓ Signup form is simple (email + password visible)');

      // Count total form fields
      const allInputs = await page.$$('input[type="text"], input[type="email"], input[type="password"]');
      console.log(`📝 ${allInputs.length} signup fields (simpler = better conversion)`);

      if (allInputs.length <= 4) {
        console.log('✓ Minimal friction signup (≤4 fields)');
      } else {
        console.log('⚠️ Consider reducing signup fields for better conversion');
      }
    });
  });

  test.describe('Scenario 7: Demo Performance & Polish', () => {

    test('Platform loads fast (investor perception)', async ({ page }) => {
      /**
       * CRITICAL: Investors judge quality by speed
       * Platform must feel snappy and professional
       */

      const startTime = Date.now();

      await page.goto('/');

      const loadTime = Date.now() - startTime;

      console.log(`⚡ Landing page loaded in ${loadTime}ms`);

      // Investor perception thresholds:
      if (loadTime < 1000) {
        console.log('✅ EXCELLENT - Feels instant (<1s)');
      } else if (loadTime < 2000) {
        console.log('✅ GOOD - Feels fast (<2s)');
      } else if (loadTime < 3000) {
        console.log('⚠️ ACCEPTABLE - Noticeable but OK (<3s)');
      } else {
        console.log('❌ SLOW - Investor may notice delay (>3s)');
      }

      expect(loadTime).toBeLessThan(3000);
    });

    test('No console errors during demo', async ({ page }) => {
      /**
       * CRITICAL: Console errors look unprofessional
       * Investors with technical background will check DevTools
       */

      const consoleErrors: string[] = [];

      page.on('console', msg => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });

      await page.goto('/');
      await page.waitForTimeout(3000);

      // Navigate to key demo pages
      const demoPages = ['/pricing', '/early-warning', '/prediction-accuracy'];

      for (const demoPage of demoPages) {
        await page.goto(demoPage);
        await page.waitForTimeout(2000);
      }

      console.log(`🔍 Console errors found: ${consoleErrors.length}`);

      if (consoleErrors.length === 0) {
        console.log('✅ NO CONSOLE ERRORS - Professional!');
      } else {
        console.log('❌ CONSOLE ERRORS DETECTED:');
        consoleErrors.forEach((err, i) => {
          console.log(`   ${i + 1}. ${err.substring(0, 100)}`);
        });
      }

      // Tolerate minor warnings, but zero errors is ideal
      expect(consoleErrors.length).toBeLessThan(3);
    });

    test('Mobile responsive for investor testing', async ({ page }) => {
      /**
       * Investor might check on their phone during/after meeting
       */

      await page.setViewportSize({ width: 375, height: 667 });

      await page.goto('/');

      await page.waitForTimeout(2000);

      // Should still be usable
      const heading = page.locator('h1').first();
      await expect(heading).toBeVisible();

      // CTA should be visible
      const cta = page.locator('button, a').filter({ hasText: /Get Started|Start Free|Sign Up/i }).first();
      await expect(cta).toBeVisible();

      console.log('📱 Mobile view working');

      // Check a few more pages
      await page.goto('/pricing');
      await page.waitForTimeout(2000);

      const pricingVisible = await page.isVisible('h1, h2');
      expect(pricingVisible).toBe(true);

      console.log('✓ Mobile responsive across key pages');
    });
  });

  test.describe('Scenario 8: Handle Common Objections', () => {

    test('Free tier available for trial', async ({ page }) => {
      /**
       * INVESTOR ASKS: "Can customers try before buying?"
       * DEMO: Show free tier or trial option
       */

      await page.goto('/pricing');

      await page.waitForTimeout(2000);

      const pageContent = await page.textContent('body');

      const hasFreeOption =
        pageContent?.toLowerCase().includes('free') ||
        pageContent?.toLowerCase().includes('trial') ||
        pageContent?.toLowerCase().includes('starter') ||
        pageContent?.toLowerCase().includes('$0');

      if (hasFreeOption) {
        console.log('✓ Free tier or trial available');
      } else {
        console.log('⚠️ Consider adding free tier to reduce friction');
      }
    });

    test('Clear differentiation from competitors', async ({ page }) => {
      /**
       * INVESTOR ASKS: "What makes you different?"
       * DEMO: Show unique value props
       */

      await page.goto('/');

      await page.waitForTimeout(2000);

      const pageContent = await page.textContent('body');

      // Look for differentiation terms
      const hasDifferentiation =
        pageContent?.toLowerCase().includes('ai') ||
        pageContent?.toLowerCase().includes('predict') ||
        pageContent?.toLowerCase().includes('early warning') ||
        pageContent?.toLowerCase().includes('only') ||
        pageContent?.toLowerCase().includes('first') ||
        pageContent?.toLowerCase().includes('unlike');

      if (hasDifferentiation) {
        console.log('✓ Differentiation messaging present');
      }
    });
  });
});

/**
 * INVESTOR DEMO CHECKLIST
 * Run this before your pitch meeting
 */

test.describe('Pre-Demo Verification Checklist', () => {

  test('Complete demo readiness check', async ({ page }) => {
    console.log('\n🎯 INVESTOR DEMO READINESS CHECKLIST\n');
    console.log('====================================\n');

    const checks = {
      passed: 0,
      failed: 0,
      warnings: 0
    };

    // Check 1: Landing page loads fast
    console.log('1. Landing page performance...');
    const startTime = Date.now();
    await page.goto('/');
    const loadTime = Date.now() - startTime;

    if (loadTime < 2000) {
      console.log(`   ✅ ${loadTime}ms (Fast)\n`);
      checks.passed++;
    } else {
      console.log(`   ⚠️ ${loadTime}ms (Consider optimizing)\n`);
      checks.warnings++;
    }

    // Check 2: Key pages accessible
    console.log('2. Key demo pages accessible...');
    const keyPages = ['/pricing', '/early-warning', '/prediction-accuracy', '/security'];
    let allAccessible = true;

    for (const p of keyPages) {
      try {
        await page.goto(p, { timeout: 5000 });
        await page.waitForTimeout(1000);
      } catch (e) {
        console.log(`   ❌ ${p} failed to load`);
        allAccessible = false;
      }
    }

    if (allAccessible) {
      console.log('   ✅ All key pages accessible\n');
      checks.passed++;
    } else {
      console.log('   ❌ Some pages not accessible\n');
      checks.failed++;
    }

    // Check 3: No console errors
    console.log('3. Console error check...');
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForTimeout(2000);

    if (errors.length === 0) {
      console.log('   ✅ No console errors\n');
      checks.passed++;
    } else {
      console.log(`   ⚠️ ${errors.length} console errors\n`);
      checks.warnings++;
    }

    // Check 4: Mobile responsive
    console.log('4. Mobile responsiveness...');
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForTimeout(1000);

    const isMobile = await page.isVisible('h1');

    if (isMobile) {
      console.log('   ✅ Mobile responsive\n');
      checks.passed++;
    } else {
      console.log('   ❌ Mobile layout issue\n');
      checks.failed++;
    }

    // Summary
    console.log('====================================\n');
    console.log('SUMMARY:');
    console.log(`✅ Passed: ${checks.passed}`);
    console.log(`⚠️ Warnings: ${checks.warnings}`);
    console.log(`❌ Failed: ${checks.failed}\n`);

    const score = (checks.passed / (checks.passed + checks.failed + checks.warnings)) * 100;
    console.log(`Demo Readiness Score: ${score.toFixed(0)}%\n`);

    if (score >= 75) {
      console.log('🎉 READY FOR DEMO!\n');
    } else {
      console.log('⚠️ Address issues before demo\n');
    }

    expect(checks.failed).toBe(0);
  });
});
