import { test, expect, devices } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { ProductPage } from '../pages/ProductPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { searchTerms, expectedText } from '../helpers/testData';

test.use({
  ...devices['Desktop Chrome'],
  channel: 'chrome',
  viewport: { width: 1440, height: 900 },
});

/**
 * Product page — desktop
 *
 * Navigates to search results, clicks the first product, and
 * verifies elements on the product detail page.
 */
test.describe('Product page — desktop', () => {
  test.describe.configure({ mode: 'default' });

  // TC-PRODUCT-01
  test('should display the product title on the product page', async ({ page }) => {
    const home = new HomePage(page);
    const searchResults = new SearchResultsPage(page);
    const product = new ProductPage(page);

    await home.navigate();
    await home.search(searchTerms.iphone15);

    // Click the first product result to navigate to the PDP
    const firstItemLink = searchResults.resultsList.locator(`a[href*="${expectedText.productURLPattern}"]`).first();
    const productUrl = await firstItemLink.getAttribute('href') ?? '';

    await product.navigateToProduct(productUrl);

    // Product title (h1) should be visible and contain the search term
    await expect(product.productTitle).toBeVisible();
    const title = await product.getProductTitle();
    expect(title.toLowerCase()).toContain(searchTerms.iphone15.toLowerCase());
  });

  // TC-PRODUCT-02
  test('should allow guest checkout via Buy It Now', async ({ page }) => {
    const home = new HomePage(page);
    const searchResults = new SearchResultsPage(page);
    const product = new ProductPage(page);
    const checkout = new CheckoutPage(page);

    await home.navigate();
    await home.search(searchTerms.iphone15);

    // Click the first product result that has a "Buy It Now" option to navigate to the PDP
    const firstBuyItNowItem = searchResults.itemContainers.filter({ hasText: expectedText.buyItNow }).first();
    const firstItemLink = firstBuyItNowItem.locator(`a[href*="${expectedText.productURLPattern}"]`).first();
    const productUrl = await firstItemLink.getAttribute('href') ?? '';

    await product.navigateToProduct(productUrl);

    // Get the product title from the PDP
    await expect(product.productTitle).toBeVisible();
    const productTitle = await product.getProductTitle();

    // Click "Buy It Now" and proceed as guest
    await product.buyItNowButton.waitFor({ state: 'visible' });
    await product.buyItNowButton.scrollIntoViewIfNeeded();
    await product.buyItNowButton.click();
    
    // Wait for modal and click "Check out as guest"
    await product.guestCheckoutButton.waitFor({ state: 'visible' });
    await product.guestCheckoutButton.click();

    // Verify the product title is displayed on the checkout page
    await expect(checkout.itemTitle).toBeVisible({ timeout: 15_000 });
    const checkoutTitle = await checkout.getItemTitle();
    
    // Check if the checkout title shares a significant part with the product title
    // (We use substring because eBay checkout titles might be truncated)
    const shortTitle = productTitle.substring(0, 15).toLowerCase();
    expect(checkoutTitle.toLowerCase()).toContain(shortTitle);
  });
});
