import { Page, expect } from '@playwright/test';
import { testUsers } from './fixtures';

export class TestHelpers {
  static async login(page: Page, email?: string, password?: string) {
    console.log('[TEST HELPER] Starting login process');

    const credentials = {
      email: email || testUsers.standard.email,
      password: password || testUsers.standard.password,
    };

    console.log(`[TEST HELPER] Logging in with email: ${credentials.email}`);

    await page.goto('/login');
    await page.waitForLoadState('domcontentloaded');

    let emailInput = null;
    const emailSelectors = [
      'input[type="email"]',
      'input[name="email"]',
      '[data-testid="email-input"]',
      'form input:first-of-type',
    ];

    for (const selector of emailSelectors) {
      const element = page.locator(selector);
      if (await element.isVisible({ timeout: 2000 }).catch(() => false)) {
        emailInput = element;
        break;
      }
    }

    if (!emailInput) {
      throw new Error('Email input field not found with any selector');
    }

    await emailInput.fill(credentials.email);

    let passwordInput = null;
    const passwordSelectors = [
      'input[type="password"]',
      'input[name="password"]',
      '[data-testid="password-input"]',
      'form input:nth-of-type(2)',
    ];

    for (const selector of passwordSelectors) {
      const element = page.locator(selector);
      if (await element.isVisible({ timeout: 2000 }).catch(() => false)) {
        passwordInput = element;
        break;
      }
    }

    if (!passwordInput) {
      throw new Error('Password input field not found with any selector');
    }

    await passwordInput.fill(credentials.password);

    const submitButton = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign In")').first();
    await submitButton.click();

    await page.waitForURL(url => url.includes('/dashboard') || url.includes('/onboarding'), { timeout: 15000 });
    console.log('[TEST HELPER] Login successful');

    return credentials;
  }

  static async logout(page: Page) {
    console.log('[TEST HELPER] Starting logout process');

    const logoutButton = page.locator('button:has-text("Logout"), button:has-text("Sign Out")').first();

    if (await logoutButton.isVisible()) {
      await logoutButton.click();
      await page.waitForURL('**/login', { timeout: 5000 });
      console.log('[TEST HELPER] Logout successful');
    }
  }

  static async createTestUser(page: Page, userData?: {
    email?: string;
    password?: string;
    truckName?: string;
  }) {
    console.log('[TEST HELPER] Creating test user');

    const user = {
      email: userData?.email || `test-${Date.now()}@example.com`,
      password: userData?.password || 'TestPassword123!',
      truckName: userData?.truckName || 'Test Truck',
    };

    console.log(`[TEST HELPER] Creating user with email: ${user.email}`);

    await page.goto('/signup');
    await page.waitForLoadState('networkidle');

    await page.fill('input[type="email"]', user.email);
    await page.fill('input[type="password"]', user.password);

    const truckNameInput = page.locator('input[name="truckName"], input[placeholder*="truck" i]').first();
    if (await truckNameInput.isVisible()) {
      await truckNameInput.fill(user.truckName);
    }

    await page.click('button[type="submit"]');

    await page.waitForURL(url => url.includes('/dashboard') || url.includes('/onboarding'), {
      timeout: 15000,
    });

    console.log('[TEST HELPER] User created successfully');

    return user;
  }

  static async mockAPIResponse(page: Page, url: string, response: any) {
    await page.route(url, async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(response),
      });
    });
  }

  static async mockAPIError(page: Page, url: string, statusCode: number = 500) {
    await page.route(url, async route => {
      await route.fulfill({
        status: statusCode,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'API Error' }),
      });
    });
  }

  static async waitForElement(page: Page, selector: string, timeout: number = 5000) {
    await page.waitForSelector(selector, { state: 'visible', timeout });
  }

  static async takeScreenshot(page: Page, name: string) {
    const timestamp = Date.now();
    const filename = `screenshots/${name}-${timestamp}.png`;
    await page.screenshot({ path: filename, fullPage: true });
    console.log(`[TEST HELPER] Screenshot saved: ${filename}`);
    return filename;
  }

  static async checkConsoleErrors(page: Page) {
    const errors: string[] = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    page.on('pageerror', error => {
      errors.push(error.message);
    });

    return errors;
  }

  static async fillForm(page: Page, fields: Record<string, string>) {
    for (const [selector, value] of Object.entries(fields)) {
      await page.fill(selector, value);
    }
  }

  static async waitForAPICall(page: Page, urlPattern: string, timeout: number = 10000) {
    console.log(`[TEST HELPER] Waiting for API call: ${urlPattern}`);

    return page.waitForResponse(
      response => response.url().includes(urlPattern) && response.status() === 200,
      { timeout }
    );
  }

  static async clearLocalStorage(page: Page) {
    try {
      await page.evaluate(() => {
        try {
          localStorage.clear();
        } catch (e) {
          console.warn('Could not clear localStorage:', e);
        }
        try {
          sessionStorage.clear();
        } catch (e) {
          console.warn('Could not clear sessionStorage:', e);
        }
      });
      console.log('[TEST HELPER] Storage cleared (with error handling)');
    } catch (error) {
      console.log('[TEST HELPER] Storage clearing skipped (security policy):', error instanceof Error ? error.message : 'unknown error');
    }
  }

  static async getLocalStorageItem(page: Page, key: string) {
    try {
      return await page.evaluate(key => {
        try {
          return localStorage.getItem(key);
        } catch (e) {
          return null;
        }
      }, key);
    } catch (error) {
      console.log('[TEST HELPER] Could not get localStorage item (security policy)');
      return null;
    }
  }

  static async setLocalStorageItem(page: Page, key: string, value: string) {
    try {
      await page.evaluate(
        ({ key, value }) => {
          try {
            localStorage.setItem(key, value);
          } catch (e) {
            console.warn('Could not set localStorage item:', e);
          }
        },
        { key, value }
      );
    } catch (error) {
      console.log('[TEST HELPER] Could not set localStorage item (security policy)');
    }
  }

  static async mockGeolocation(page: Page, latitude: number, longitude: number) {
    await page.context().setGeolocation({ latitude, longitude });
    await page.context().grantPermissions(['geolocation']);
    console.log(`[TEST HELPER] Geolocation mocked: ${latitude}, ${longitude}`);
  }

  static async waitForNetworkIdle(page: Page, timeout: number = 10000) {
    await page.waitForLoadState('networkidle', { timeout });
  }

  static async checkAccessibility(page: Page) {
    const violations: string[] = [];

    const ariaIssues = await page.evaluate(() => {
      const issues: string[] = [];

      const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
      if (buttons.length > 0) {
        issues.push(`Found ${buttons.length} buttons without aria-label`);
      }

      const images = document.querySelectorAll('img:not([alt])');
      if (images.length > 0) {
        issues.push(`Found ${images.length} images without alt text`);
      }

      const inputs = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])');
      if (inputs.length > 0) {
        issues.push(`Found ${inputs.length} inputs without labels`);
      }

      return issues;
    });

    violations.push(...ariaIssues);

    return violations;
  }

  static async measureLoadTime(page: Page): Promise<number> {
    const timing = await page.evaluate(() => {
      const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return perfData.loadEventEnd - perfData.fetchStart;
    });

    console.log(`[TEST HELPER] Page load time: ${timing}ms`);
    return timing;
  }

  static generateTestEmail(): string {
    return `test-${Date.now()}-${Math.random().toString(36).substring(7)}@test.com`;
  }

  static generateStrongPassword(): string {
    return `Test${Math.random().toString(36).substring(2)}!123`;
  }

  static async clickAndWaitForNavigation(page: Page, selector: string) {
    console.log(`[TEST HELPER] Clicking ${selector} and waiting for navigation`);

    await Promise.all([
      page.waitForNavigation({ timeout: 10000 }),
      page.click(selector),
    ]);
  }

  static async typeSlowly(page: Page, selector: string, text: string, delay: number = 50) {
    await page.type(selector, text, { delay });
  }

  static async scrollToElement(page: Page, selector: string) {
    await page.locator(selector).scrollIntoViewIfNeeded();
  }

  static async hoverElement(page: Page, selector: string) {
    await page.hover(selector);
  }

  static async doubleClick(page: Page, selector: string) {
    await page.dblclick(selector);
  }

  static async rightClick(page: Page, selector: string) {
    await page.click(selector, { button: 'right' });
  }

  static async pressKey(page: Page, key: string) {
    await page.keyboard.press(key);
  }

  static async uploadFile(page: Page, selector: string, filePath: string) {
    await page.setInputFiles(selector, filePath);
  }

  static async dragAndDrop(page: Page, sourceSelector: string, targetSelector: string) {
    await page.dragAndDrop(sourceSelector, targetSelector);
  }

  static async waitForAnimation(page: Page, selector: string) {
    await page.waitForFunction(
      (sel) => {
        const element = document.querySelector(sel);
        if (!element) return true;

        const styles = window.getComputedStyle(element);
        return styles.animationPlayState === 'paused' || styles.animationPlayState === 'finished';
      },
      selector,
      { timeout: 5000 }
    );
  }

  static async getElementText(page: Page, selector: string): Promise<string> {
    return page.locator(selector).textContent() || '';
  }

  static async getElementAttribute(page: Page, selector: string, attribute: string): Promise<string | null> {
    return page.locator(selector).getAttribute(attribute);
  }

  static async isElementVisible(page: Page, selector: string): Promise<boolean> {
    return page.locator(selector).isVisible();
  }

  static async isElementEnabled(page: Page, selector: string): Promise<boolean> {
    return page.locator(selector).isEnabled();
  }

  static async countElements(page: Page, selector: string): Promise<number> {
    return page.locator(selector).count();
  }

  static async mockStripeCheckout(page: Page) {
    await page.route('**/create-checkout', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          url: 'https://checkout.stripe.com/test',
          sessionId: 'test_session_' + Date.now(),
        }),
      });
    });

    console.log('[TEST HELPER] Stripe checkout mocked');
  }

  static async mockEmailService(page: Page) {
    const emailsSent: any[] = [];

    await page.route('**/send-email', async route => {
      const request = route.request();
      const postData = request.postDataJSON();

      emailsSent.push({
        to: postData.to,
        subject: postData.subject,
        timestamp: Date.now(),
      });

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, messageId: 'test_' + Date.now() }),
      });
    });

    console.log('[TEST HELPER] Email service mocked');

    return emailsSent;
  }

  static async mockSMS(page: Page) {
    const smsSent: any[] = [];

    await page.route('**/send-sms', async route => {
      const request = route.request();
      const postData = request.postDataJSON();

      smsSent.push({
        to: postData.to,
        message: postData.message,
        timestamp: Date.now(),
      });

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, sid: 'test_' + Date.now() }),
      });
    });

    console.log('[TEST HELPER] SMS service mocked');

    return smsSent;
  }

  static async interceptSupabaseAuth(page: Page) {
    await page.route('**/auth/v1/**', async route => {
      const url = route.request().url();

      if (url.includes('/token')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            access_token: 'test_token_' + Date.now(),
            refresh_token: 'test_refresh_' + Date.now(),
            user: {
              id: 'test_user_id',
              email: 'test@example.com',
            },
          }),
        });
      } else {
        await route.continue();
      }
    });
  }
}
