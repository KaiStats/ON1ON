import { chromium, FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  const { baseURL } = config.projects[0].use;

  if (!baseURL) {
    console.error('No baseURL configured');
    return;
  }

  console.log(`Waiting for ${baseURL} to be ready...`);

  const browser = await chromium.launch();
  const page = await browser.newPage();

  let retries = 30;
  while (retries > 0) {
    try {
      await page.goto(baseURL, { timeout: 5000, waitUntil: 'domcontentloaded' });
      console.log(`✓ Application is ready at ${baseURL}`);
      await browser.close();
      return;
    } catch (error) {
      retries--;
      if (retries === 0) {
        console.error(`Failed to connect to ${baseURL}`);
        await browser.close();
        throw error;
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

export default globalSetup;
