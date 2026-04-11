import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { BrandOutletPage } from '../pages/BrandOutletPage';
import { expectedText, brands } from '../helpers/testData';

test.describe('Brand Outlet — desktop', () => {
  // Run tests sequentially to avoid parallel browser timeouts, while keeping them independent
  test.describe.configure({ mode: 'default', timeout: 60_000 });

  // TC-BRANDOUTLET-01
  test('should navigate to Brand Outlet page from home page', async ({ page }) => {
    const home = new HomePage(page);
    const brandOutlet = new BrandOutletPage(page);

    await home.navigate();
    await home.brandOutletLink.click();
    await home.waitForPageLoad();

    // Verify the URL contains Brand-Outlet
    await expect(page).toHaveURL(/Brand-Outlet/);
    // Verify the page title
    await expect(page).toHaveTitle(expectedText.brandOutletTitle);
  });

  // TC-BRANDOUTLET-02
  test('should filter items by the Gucci brand', async ({ page }) => {
    const brandOutlet = new BrandOutletPage(page);

    // Tests run independently, so we navigate directly to the correct starting point
    await brandOutlet.navigate();
    
    // Select the brand filter
    await brandOutlet.selectBrandFilter(brands.gucci);

    // Extract the titles of the results
    const extractedTitles = await brandOutlet.getItemTitles();
    const failedTitles: string[] = [];

    // Evaluate each title
    for (const title of extractedTitles) {
      if (!title.toLowerCase().includes(brands.gucci.toLowerCase())) {
        failedTitles.push(title);
      }
    }

    // Attach extracted titles to the test report (always visible in test results tab)
    await test.info().attach('Extracted titles', {
      body: JSON.stringify(extractedTitles, null, 2),
      contentType: 'application/json',
    });

    // Ensure we actually got some results
    expect(extractedTitles.length).toBeGreaterThan(0);

    // Expect the failed titles array to be empty, echoing the full list for visibility on failure
    expect(failedTitles, `Full list of extracted titles:\n${JSON.stringify(extractedTitles, null, 2)}\n\nThe following items did not contain "${brands.gucci}":\n${failedTitles.join('\n')}`).toEqual([]);
  });
});
