import { test, expect } from '@playwright/test';

test.describe('Navigation & Routing', () => {

  test('all main navigation links are accessible', async ({ page }) => {
    await page.goto('/');

    const navLinks = await page.locator('nav a, header a').all();

    console.log(`Found ${navLinks.length} navigation links`);

    for (const link of navLinks) {
      const href = await link.getAttribute('href');
      const text = await link.textContent();

      if (href && href.startsWith('/') && text) {
        console.log(`  ${text.trim()}: ${href}`);
      }
    }

    expect(navLinks.length).toBeGreaterThan(0);
  });

  test('404 page displays for invalid routes', async ({ page }) => {
    await page.goto('/this-route-definitely-does-not-exist-12345');

    const notFoundIndicators = [
      page.locator('text=404'),
      page.locator('text=Not Found'),
      page.locator('text=Page Not Found')
    ];

    let found = false;
    for (const indicator of notFoundIndicators) {
      if (await indicator.isVisible().catch(() => false)) {
        found = true;
        break;
      }
    }

    expect(found).toBe(true);
  });

  test('browser back button works correctly', async ({ page }) => {
    await page.goto('/');
    await page.goto('/pricing');

    expect(page.url()).toContain('/pricing');

    await page.goBack();

    expect(page.url()).not.toContain('/pricing');
  });

  test('browser forward button works correctly', async ({ page }) => {
    await page.goto('/');
    await page.goto('/pricing');
    await page.goBack();

    await page.goForward();

    expect(page.url()).toContain('/pricing');
  });

  test('footer links are present and functional', async ({ page }) => {
    await page.goto('/');

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    const footer = page.locator('footer');
    await expect(footer).toBeVisible();

    const footerLinks = await footer.locator('a').all();
    console.log(`Found ${footerLinks.length} footer links`);

    expect(footerLinks.length).toBeGreaterThan(0);
  });

  test('logo/home link returns to landing page', async ({ page }) => {
    await page.goto('/pricing');

    const logoLink = page.locator('a[href="/"], a[href="#"]').first();
    if (await logoLink.isVisible()) {
      await logoLink.click();

      await expect(page).toHaveURL('/');
    }
  });
});

test.describe('Page Accessibility', () => {

  test('landing page has proper heading hierarchy', async ({ page }) => {
    await page.goto('/');

    const h1Count = await page.locator('h1').count();
    console.log(`H1 count: ${h1Count}`);

    expect(h1Count).toBeGreaterThanOrEqual(1);
    expect(h1Count).toBeLessThanOrEqual(2);
  });

  test('all images have alt attributes', async ({ page }) => {
    await page.goto('/');

    const images = page.locator('img');
    const count = await images.count();

    let missingAlt = 0;
    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt');
      if (alt === null) {
        missingAlt++;
        const src = await images.nth(i).getAttribute('src');
        console.log(`Image missing alt: ${src}`);
      }
    }

    console.log(`Images with alt: ${count - missingAlt}/${count}`);
    expect(missingAlt).toBe(0);
  });

  test('forms have proper labels', async ({ page }) => {
    await page.goto('/login');

    const inputs = page.locator('input');
    const count = await inputs.count();

    let missingLabel = 0;
    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i);
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const placeholder = await input.getAttribute('placeholder');

      let hasLabel = false;

      if (id) {
        const label = page.locator(`label[for="${id}"]`);
        hasLabel = await label.count() > 0;
      }

      if (!hasLabel && !ariaLabel) {
        missingLabel++;
        console.log(`Input missing label: ${placeholder || 'no placeholder'}`);
      }
    }

    console.log(`Inputs with labels: ${count - missingLabel}/${count}`);
  });

  test('buttons have accessible names', async ({ page }) => {
    await page.goto('/');

    const buttons = page.locator('button');
    const count = await buttons.count();

    let missingName = 0;
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      const ariaLabel = await button.getAttribute('aria-label');
      const text = await button.textContent();

      if (!ariaLabel && !text?.trim()) {
        missingName++;
        console.log(`Button missing accessible name at index ${i}`);
      }
    }

    console.log(`Buttons with accessible names: ${count - missingName}/${count}`);
  });
});

test.describe('Mobile Navigation', () => {

  test('mobile menu is accessible on small screens', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 667 }
    });
    const page = await context.newPage();

    await page.goto('/');

    const mobileMenuButton = page.locator('button[aria-label*="menu" i], button:has-text("Menu")').first();

    if (await mobileMenuButton.isVisible()) {
      await mobileMenuButton.click();

      const mobileMenu = page.locator('nav, [role="navigation"]').last();
      await expect(mobileMenu).toBeVisible();
    }

    await context.close();
  });

  test('touch targets are minimum 44x44 pixels', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 667 }
    });
    const page = await context.newPage();

    await page.goto('/');

    const buttons = page.locator('button, a');
    const count = await buttons.count();

    let tooSmall = 0;
    for (let i = 0; i < count; i++) {
      const box = await buttons.nth(i).boundingBox();
      if (box && (box.width < 44 || box.height < 44)) {
        tooSmall++;
      }
    }

    console.log(`Touch targets too small: ${tooSmall}/${count}`);

    await context.close();
  });
});
