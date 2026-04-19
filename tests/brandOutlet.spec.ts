import { test, expect, devices } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { BrandOutletPage } from '../pages/BrandOutletPage';
import { expectedText, brands } from '../helpers/testData';
import { config } from '../helpers/config';

test.use({
  ...devices['Desktop Chrome'],
  channel: 'chrome',
  viewport: { width: 1440, height: 900 },
});

test.describe('Brand Outlet — desktop', () => {
  // Run tests sequentially to avoid parallel browser timeouts, while keeping them independent
  test.describe.configure({ mode: 'default' });

  // TC-BRANDOUTLET-01
  test('should navigate to Brand Outlet page from home page', async ({ page }) => {
    const home = new HomePage(page);
    const brandOutlet = new BrandOutletPage(page);

    await home.navigate();
    await home.brandOutletLink.click();
    await home.waitForPageLoad();

    // Verify the URL contains Brand-Outlet
    await expect(page).toHaveURL(new RegExp(expectedText.brandOutletUrlPath));
    // Verify the page title
    await expect(page).toHaveTitle(expectedText.brandOutletTitle);
  });

  // TC-BRANDOUTLET-02
  test('should filter items by the Gucci brand', async ({ page }) => {
    const brandOutlet = new BrandOutletPage(page);

    await brandOutlet.navigate();
    await brandOutlet.selectBrandFilter(brands.gucci);

    // Wait for the results to potentially load/refresh by checking until at least one item has the brand name
    await expect(async () => {
      const titles = await brandOutlet.resultsList.allTextContents();
      expect(titles.length).toBeGreaterThan(0);
      expect(titles[0].toLowerCase()).toContain(brands.gucci.toLowerCase());
    }).toPass({ timeout: config.expectTimeout });

    const titles = await brandOutlet.resultsList.allTextContents();
    console.log('Extracted titles:', titles);

    expect(titles.length).toBeGreaterThan(0);
    for (const title of titles) {
      expect(title.toLowerCase()).toContain(brands.gucci.toLowerCase());
    }
  });

  // TC-BRANDOUTLET-03
  test('should verify filtering results are displayed correctly in List and Gallery view', async ({ page }) => {
    const brandOutlet = new BrandOutletPage(page);

    // Tests run independently, so we navigate directly to the correct starting point
    await brandOutlet.navigate();

    // Choose a standard filter so we have a consistent set of results to view
    await brandOutlet.selectBrandFilter(brands.gucci);

    // Switch to gallery view
    await brandOutlet.toggleView(expectedText.galleryViewText);

    // Verify it applied by checking URL parameter
    await expect(page).toHaveURL(new RegExp(expectedText.galleryViewUrlParam));

    // Verify each result item contains the '--gallery' class constraint as requested
    await expect(brandOutlet.resultListItems.nth(0)).toBeVisible();
    const galleryItems = await brandOutlet.resultListItems.all();
    expect(galleryItems.length).toBeGreaterThan(0);
    for (const item of galleryItems) {
      await expect(item).toHaveClass(new RegExp(expectedText.galleryClass));
    }

    // Switch to list view
    await brandOutlet.toggleView(expectedText.listViewText);

    // Verify it applied
    await expect(page).toHaveURL(new RegExp(expectedText.listViewUrlParam));

    // Verify each result item contains the '--list' class constraint
    await expect(brandOutlet.resultListItems.nth(0)).toBeVisible();
    const listItems = await brandOutlet.resultListItems.all();
    expect(listItems.length).toBeGreaterThan(0);
    for (const item of listItems) {
      await expect(item).toHaveClass(new RegExp(expectedText.listClass));
    }
  });
});
