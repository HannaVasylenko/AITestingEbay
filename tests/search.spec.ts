import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { searchTerms, expectedText, regexPatterns } from '../helpers/testData';

// Pin to the correct project natively (desktop)
test.use({ viewport: { width: 1440, height: 900 } });

test.describe('Search functionality — desktop', () => {
  // Run tests one after another, but independently (failure won't skip the next test)
  test.describe.configure({ mode: 'default' });

  test('should verify all search results contain the search keyword', async ({ page }) => {
    const home = new HomePage(page);
    const searchResults = new SearchResultsPage(page);

    await home.navigate();
    await home.search(searchTerms.iphone15);

    const titleLocators = await searchResults.itemTitles.all();
    const failedTitles: string[] = [];
    const extractedTitles: string[] = [];
    
    // Construct regex dynamically from testData to avoid magic strings
    const searchRegex = new RegExp(searchTerms.iphone15.replace(/\s+/g, '\\s*'), 'i');

    for (const titleLoc of titleLocators) {
      // Exclude items from "Other Popular Brands" and other inline carousels.
      const isCarouselItem = await titleLoc.evaluate(node => !!node.closest('li.srp-river-answer'));
      if (isCarouselItem) continue;

      const text = await titleLoc.textContent() || '';
      const title = text.replace(regexPatterns.itemTitleCleanup, '').trim();

      if (!title || title.includes(expectedText.shopOnEbay)) continue; // Ignore ad banners

      extractedTitles.push(title);

      if (!searchRegex.test(title)) {
        failedTitles.push(title);
      }
    }

    // Attach extracted titles to the test report (always visible in test results tab)
    await test.info().attach('Extracted titles', {
      body: JSON.stringify(extractedTitles, null, 2),
      contentType: 'application/json',
    });

    expect(failedTitles, `Full list of extracted titles:\n${JSON.stringify(extractedTitles, null, 2)}\n\nThe following items did not contain "${searchTerms.iphone15}":\n${failedTitles.join('\n')}`).toEqual([]);
  });

  test('should verify items are sorted by lowest price first', async ({ page }) => {
    const home = new HomePage(page);
    const searchResults = new SearchResultsPage(page);

    // Because this case runs independently, we need to reach the results page first
    await home.navigate();
    await home.search(searchTerms.iphone15);

    // Now apply sorting
    await searchResults.selectSortOption(expectedText.sortLowestPrice);

    const prices = await searchResults.getItemPrices();

    // Ensure we actually got some prices
    expect(prices.length).toBeGreaterThan(0);

    // Attach extracted prices to the test report (always visible in test results tab)
    await test.info().attach('Extracted prices (lowest first)', {
      body: JSON.stringify(prices, null, 2),
      contentType: 'application/json',
    });

    const outOfOrderPrices: string[] = [];

    // Collect any prices that break the ascending order
    for (let i = 0; i < prices.length - 1; i++) {
      if (prices[i] > prices[i + 1]) {
        outOfOrderPrices.push(`Position ${i} ($${prices[i]}) is greater than Position ${i + 1} ($${prices[i + 1]})`);
      }
    }

    expect(outOfOrderPrices, `Full list of extracted prices:\n${JSON.stringify(prices, null, 2)}\n\nThe following prices were not in ascending order:\n${outOfOrderPrices.join('\n')}`).toEqual([]);
  });

  test('should verify items are sorted by highest price first', async ({ page }) => {
    const home = new HomePage(page);
    const searchResults = new SearchResultsPage(page);

    // Because this case runs independently, we need to reach the results page first
    await home.navigate();
    await home.search(searchTerms.iphone15);

    // Now apply sorting
    await searchResults.selectSortOption(expectedText.sortHighestPrice);

    const prices = await searchResults.getItemPrices();

    // Ensure we actually got some prices
    expect(prices.length).toBeGreaterThan(0);

    // Attach extracted prices to the test report (always visible in test results tab)
    await test.info().attach('Extracted prices (highest first)', {
      body: JSON.stringify(prices, null, 2),
      contentType: 'application/json',
    });

    const outOfOrderPrices: string[] = [];

    // Collect any prices that break the descending order
    for (let i = 0; i < prices.length - 1; i++) {
      if (prices[i] < prices[i + 1]) {
        outOfOrderPrices.push(`Position ${i} ($${prices[i]}) is less than Position ${i + 1} ($${prices[i + 1]})`);
      }
    }

    expect(outOfOrderPrices, `Full list of extracted prices:\n${JSON.stringify(prices, null, 2)}\n\nThe following prices were not in descending order:\n${outOfOrderPrices.join('\n')}`).toEqual([]);
  });
});
