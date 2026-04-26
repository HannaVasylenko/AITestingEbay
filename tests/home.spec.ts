import { test, expect, devices } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { expectedText, categories } from '../helpers/testData';

test.use({
  ...devices['Desktop Chrome'],
  channel: 'chrome',
  viewport: { width: 1440, height: 900 },
});

/**
 * Home page — desktop
 *
 * Tests execute sequentially automatically within a single file.
 * Each test receives an independent `page` fixture, meaning a failure
 * in one test does NOT skip the rest, and state doesn't leak.
 */
test.describe('Home page — desktop', () => {
  // Run tests sequentially to avoid parallel browser timeouts, while keeping them independent
  test.describe.configure({ mode: 'default' });

  // TC-HOME-01
  test('should load the eBay home page and verify the URL', async ({ page }) => {
    const home = new HomePage(page);
    await home.navigate();
    await home.waitForPageLoad();

    await expect(page).toHaveURL(new RegExp(expectedText.homeURLPattern));
  });

  // TC-HOME-02
  test('should change shipping location to United States', async ({ page }) => {
    // Add logging to track API requests and responses during this test
    page.on('request', request => {
      if (['fetch', 'xhr'].includes(request.resourceType())) {
        console.log(`[>> Network Request] ${request.method()} ${request.url()}`);
      }
    });
    
    page.on('response', response => {
      if (['fetch', 'xhr'].includes(response.request().resourceType())) {
        console.log(`[<< Network Response] ${response.status()} ${response.url()}`);
      }
    });

    const home = new HomePage(page);
    await home.navigate();
    await home.waitForPageLoad();
    await home.changeShippingCountry(expectedText.shippingCountry);

    // eBay updates the aria-label attribute (not visible text) to reflect the selected country.
    // Extended timeout covers the async location API round-trip on slow CI.
    
    // DEBUG: Let's dump the physical HTML of the button to see if eBay removed the aria-label
    try {
      await page.waitForLoadState('domcontentloaded');
      const buttonHtml = await home.shipToButton.evaluate(el => el.outerHTML);
      console.log(`\n[DEBUG] Button HTML after selection:\n${buttonHtml}\n`);
    } catch (e) {
      console.log(`\n[DEBUG] Could not get button HTML: ${e}\n`);
    }

    await expect(home.shipToButton).toHaveAttribute(
      'aria-label',
      `Ship to: ${expectedText.shippingCountry}`,
      { timeout: 15_000 }
    );
  });

  // TC-HOME-03
  test('should navigate to Computers, Tablets & Network Hardware via Shop by category', async ({ page }) => {
    const home = new HomePage(page);
    await home.navigate();
    await home.waitForPageLoad();
    await home.navigateToCategory(categories.computersTabletsNetworkHardware);

    await expect(page).toHaveTitle(expectedText.computersTabletsCategoryTitle);
  });
});
