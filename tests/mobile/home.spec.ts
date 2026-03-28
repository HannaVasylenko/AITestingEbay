import { test, expect, devices } from '@playwright/test';
import { MobileHomePage } from '../../pages/mobile/MobileHomePage';
import { expectedText } from '../../helpers/testData';

// Pin this spec to the iphone-15-mobile project (390×844, Mobile Safari).
test.use({ ...devices['iPhone 15'] });

test.describe('Home page — mobile', () => {
  // TC-HOME-M01
  test('should load the eBay home page and verify the URL', async ({ page }) => {
    const home = new MobileHomePage(page);

    // Navigate → Wait → Assert
    await home.navigate();
    await home.waitForPageLoad();

    await expect(page).toHaveURL(new RegExp(expectedText.homeURLPattern));
  });
});
