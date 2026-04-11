import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { searchTerms, expectedText } from '../helpers/testData';

test.describe('Search functionality — desktop', () => {

  test('should verify all search results contain the search keyword', async ({ page }) => {
    const home = new HomePage(page);
    const searchResults = new SearchResultsPage(page);

    await home.navigate();
    await home.search(searchTerms.iphone15);
    
    const titleLocators = await searchResults.itemTitles.all();
    const failedTitles: string[] = [];
    const extractedTitles: string[] = [];

    for (const titleLoc of titleLocators) {
      // Exclude items from "Other Popular Brands" and other inline carousels.
      const isCarouselItem = await titleLoc.evaluate(node => !!node.closest('li.srp-river-answer'));
      if (isCarouselItem) continue;

      const text = await titleLoc.textContent() || '';
      const title = text.replace(/Opens in a new condition|Opens in a new window or tab/g, '').trim();

      if (!title || title.includes('Shop on eBay')) continue; // Ignore ad banners

      extractedTitles.push(title);

      if (!/iphone\s*15/i.test(title)) {
        failedTitles.push(title);
      }
    }

    // Log all extracted titles to terminal for visibility
    console.log('Extracted titles list:', extractedTitles);

    expect(failedTitles, `Full list of extracted titles:\n${JSON.stringify(extractedTitles, null, 2)}\n\nThe following items did not contain "iphone 15":\n${failedTitles.join('\n')}`).toEqual([]);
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
    
    // Log all extracted prices to terminal for visibility
    console.log('Extracted prices list:', prices);

    const outOfOrderPrices: string[] = [];
    
    // Collect any prices that break the ascending order
    for (let i = 0; i < prices.length - 1; i++) {
      if (prices[i] > prices[i + 1]) {
        outOfOrderPrices.push(`Position ${i} ($${prices[i]}) is greater than Position ${i + 1} ($${prices[i + 1]})`);
      }
    }

    expect(outOfOrderPrices, `Full list of extracted prices:\n${JSON.stringify(prices, null, 2)}\n\nThe following prices were not in ascending order:\n${outOfOrderPrices.join('\n')}`).toEqual([]);
  });
});


