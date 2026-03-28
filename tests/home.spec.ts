import { test, expect, devices, Page } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { expectedText } from '../helpers/testData';



// Use .serial to guarantee order and allow sharing the state
test.describe.serial('Home page — desktop', () => {
  let page: Page;
  let home: HomePage;

  // Create one browser context and page for the entire suite
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    home = new HomePage(page);
  });

  // Ensure the page gets closed after the tests finish
  test.afterAll(async () => {
    await page.close();
  });

  // TC-HOME-01
  test('should load the eBay home page and verify the URL', async () => {
    // Navigate → Wait → Assert
    await home.navigate();
    await home.waitForPageLoad();

    await expect(page).toHaveURL(new RegExp(expectedText.homeURLPattern));
  });

  // TC-HOME-02
  test('should change shipping location to United States', async () => {
    // We don't need to navigate() again because we are still on the same page
    // from the previous test!
    await home.changeShippingCountry(expectedText.shippingCountry);

    // The visible text of this button is just "Ship to", but eBay updates
    // the 'aria-label' attribute to contain the selected country.
    await expect(home.shipToButton).toHaveAttribute('aria-label', `Ship to: ${expectedText.shippingCountry}`);
  });
});
