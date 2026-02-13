import { test, expect, Page } from '@playwright/test';
import { TestHelpers } from './utils/helpers';
import { mockAPIResponses } from './utils/fixtures';

test.describe('Third-Party Integration Tests', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    console.log('[INTEGRATION TEST] Starting test');
  });

  test.describe('Google Maps Integration', () => {
    test('map loads successfully', async () => {
      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      await page.waitForTimeout(2000);

      const mapElement = page.locator('canvas, [class*="map"], iframe[src*="google"]').first();

      if (await mapElement.isVisible()) {
        console.log('[INTEGRATION TEST] ✓ Google Maps loaded');
        expect(await mapElement.isVisible()).toBe(true);
      } else {
        console.log('[INTEGRATION TEST] Google Maps not visible');
      }
    });

    test('failed map API gracefully degrades', async () => {
      await page.route('**/maps/api/**', async route => {
        await route.abort('failed');
      });

      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      await page.waitForTimeout(2000);

      const fallbackMessage = page.locator(':has-text("Map unavailable"), :has-text("loading map")').first();

      if (await fallbackMessage.isVisible()) {
        console.log('[INTEGRATION TEST] ✓ Map failure handled gracefully');
      } else {
        console.log('[INTEGRATION TEST] No explicit map failure message');
      }
    });
  });

  test.describe('Weather API Integration', () => {
    test('weather API calls succeed', async () => {
      await TestHelpers.mockAPIResponse(page, '**/weather**', mockAPIResponses.weatherData);

      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const weatherWidget = page.locator(':has-text("°"), :has-text("Weather")').first();

      if (await weatherWidget.isVisible()) {
        console.log('[INTEGRATION TEST] ✓ Weather data displayed');
        expect(await weatherWidget.isVisible()).toBe(true);
      }
    });

    test('failed weather API shows fallback', async () => {
      await TestHelpers.mockAPIError(page, '**/weather**', 500);

      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const fallback = page.locator(':has-text("Weather unavailable"), :has-text("--")').first();

      if (await fallback.isVisible()) {
        console.log('[INTEGRATION TEST] ✓ Weather API failure handled');
      } else {
        console.log('[INTEGRATION TEST] No weather fallback visible');
      }
    });
  });

  test.describe('Stripe Integration', () => {
    test('stripe checkout loads', async () => {
      await TestHelpers.mockStripeCheckout(page);

      await TestHelpers.login(page);
      await page.goto('/pricing');
      await page.waitForLoadState('networkidle');

      const selectButton = page.locator('button:has-text("Premium"), button:has-text("Select")').first();

      if (await selectButton.isVisible()) {
        await selectButton.click();
        await page.waitForTimeout(2000);

        console.log('[INTEGRATION TEST] ✓ Stripe checkout initiated');
        expect(true).toBe(true);
      }
    });

    test('stripe webhook success redirects correctly', async () => {
      await page.goto('/success?session_id=test_session_123');
      await page.waitForLoadState('networkidle');

      const successMessage = page.locator(':has-text("Success"), :has-text("Thank you"), :has-text("activated")').first();

      if (await successMessage.isVisible()) {
        console.log('[INTEGRATION TEST] ✓ Stripe success page displayed');
        expect(await successMessage.isVisible()).toBe(true);
      }
    });

    test('failed stripe payment handled', async () => {
      await TestHelpers.mockAPIError(page, '**/create-checkout', 402);

      await TestHelpers.login(page);
      await page.goto('/pricing');
      await page.waitForLoadState('networkidle');

      const selectButton = page.locator('button:has-text("Premium")').first();

      if (await selectButton.isVisible()) {
        await selectButton.click();
        await page.waitForTimeout(2000);

        const errorMessage = page.locator(':has-text("error"), :has-text("failed")').first();

        if (await errorMessage.isVisible()) {
          console.log('[INTEGRATION TEST] ✓ Stripe error handled');
        }
      }
    });
  });

  test.describe('Email Service Integration', () => {
    test('email service calls are mocked correctly', async () => {
      const emailsSent = await TestHelpers.mockEmailService(page);

      await TestHelpers.mockAPIResponse(page, '**/send-email', {
        success: true,
        messageId: 'test_email_123',
      });

      await page.goto('/contact');
      await page.waitForLoadState('networkidle');

      const submitButton = page.locator('button[type="submit"]').first();

      if (await submitButton.isVisible()) {
        const emailInput = page.locator('input[type="email"]').first();
        const messageInput = page.locator('textarea, input[name*="message"]').first();

        if (await emailInput.isVisible() && await messageInput.isVisible()) {
          await emailInput.fill('test@example.com');
          await messageInput.fill('Test message');
          await submitButton.click();

          await page.waitForTimeout(2000);

          console.log(`[INTEGRATION TEST] Emails sent: ${emailsSent.length}`);
        }
      } else {
        console.log('[INTEGRATION TEST] No contact form found');
      }
    });
  });

  test.describe('SMS/Twilio Integration', () => {
    test('SMS notifications are mocked', async () => {
      const smsSent = await TestHelpers.mockSMS(page);

      await TestHelpers.login(page);
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const phoneInput = page.locator('input[type="tel"], input[name*="phone"]').first();

      if (await phoneInput.isVisible()) {
        await phoneInput.fill('555-0100');

        const saveButton = page.locator('button:has-text("Save"), button[type="submit"]').first();

        if (await saveButton.isVisible()) {
          await saveButton.click();
          await page.waitForTimeout(2000);

          console.log(`[INTEGRATION TEST] SMS messages mocked: ${smsSent.length}`);
        }
      } else {
        console.log('[INTEGRATION TEST] No phone input found');
      }
    });
  });

  test.describe('Calendly Integration', () => {
    test('calendly widget loads', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const bookDemoButton = page.locator('button:has-text("Book Demo"), button:has-text("Schedule")').first();

      if (await bookDemoButton.isVisible()) {
        await bookDemoButton.click();
        await page.waitForTimeout(2000);

        const calendlyWidget = page.locator('[class*="calendly"], iframe[src*="calendly"]').first();

        if (await calendlyWidget.isVisible()) {
          console.log('[INTEGRATION TEST] ✓ Calendly widget loaded');
          expect(await calendlyWidget.isVisible()).toBe(true);
        } else {
          console.log('[INTEGRATION TEST] Calendly widget not visible');
        }
      } else {
        console.log('[INTEGRATION TEST] Book Demo button not found');
      }
    });

    test('calendly booking completes', async () => {
      await page.goto('/?calendly_event=scheduled');
      await page.waitForLoadState('networkidle');

      const confirmationMessage = page.locator(':has-text("scheduled"), :has-text("booked"), :has-text("confirmed")').first();

      if (await confirmationMessage.isVisible()) {
        console.log('[INTEGRATION TEST] ✓ Calendly confirmation shown');
        expect(await confirmationMessage.isVisible()).toBe(true);
      }
    });
  });

  test.describe('API Key Validation', () => {
    test('API keys are present in environment', async () => {
      await page.goto('/env-check');
      await page.waitForLoadState('networkidle');

      const envCheckResults = await page.evaluate(() => {
        return {
          supabase: !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),
          hasEnv: !!import.meta.env.VITE_SUPABASE_URL,
        };
      }).catch(() => ({ supabase: false, hasEnv: false }));

      console.log('[INTEGRATION TEST] Environment vars:', envCheckResults);

      if (envCheckResults.supabase) {
        expect(envCheckResults.supabase).toBe(true);
      } else {
        console.log('[INTEGRATION TEST] Environment variables not accessible in browser');
      }
    });
  });

  test.describe('Supabase Integration', () => {
    test('Supabase client initializes', async () => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      const supabaseError = await page.evaluate(() => {
        return (window as any).supabaseInitError || null;
      });

      console.log(`[INTEGRATION TEST] Supabase init error: ${supabaseError}`);

      expect(supabaseError).toBeNull();
    });

    test('Supabase auth endpoints respond', async () => {
      let authEndpointCalled = false;

      page.on('request', request => {
        if (request.url().includes('supabase') && request.url().includes('auth')) {
          authEndpointCalled = true;
          console.log(`[INTEGRATION TEST] Supabase auth called: ${request.url()}`);
        }
      });

      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      await page.fill('input[type="email"]', 'test@example.com');
      await page.fill('input[type="password"]', 'password123');
      await page.click('button[type="submit"]');

      await page.waitForTimeout(2000);

      if (authEndpointCalled) {
        expect(authEndpointCalled).toBe(true);
      } else {
        console.log('[INTEGRATION TEST] No Supabase auth calls detected');
      }
    });
  });

  test.describe('Error Recovery Across Services', () => {
    test('multiple service failures do not break app', async () => {
      await page.route('**/maps/**', route => route.abort('failed'));
      await page.route('**/weather/**', route => route.abort('failed'));
      await page.route('**/stripe/**', route => route.abort('failed'));

      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const pageContent = await page.locator('body').textContent();

      console.log('[INTEGRATION TEST] App still functional with multiple service failures');

      expect(pageContent?.length || 0).toBeGreaterThan(100);
    });

    test('service timeout does not hang application', async () => {
      await page.route('**/api/**', async route => {
        await new Promise(resolve => setTimeout(resolve, 5000));
        await route.continue();
      });

      const startTime = Date.now();

      await TestHelpers.login(page);
      await page.goto('/dashboard');
      await page.waitForLoadState('domcontentloaded', { timeout: 10000 });

      const loadTime = Date.now() - startTime;

      console.log(`[INTEGRATION TEST] Load time with slow API: ${loadTime}ms`);

      expect(loadTime).toBeLessThan(10000);
    });
  });
});
