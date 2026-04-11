import { test, expect, Page } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { searchTerms } from '../helpers/testData';

// Use .serial to guarantee order and allow sharing the state
test.describe.serial('Search functionality — desktop', () => {
  let page: Page;
  let home: HomePage;
  let searchResults: SearchResultsPage;

  // Create one browser context and page for the entire suite
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    home = new HomePage(page);
    searchResults = new SearchResultsPage(page);
  });

  // Ensure the page gets closed after the tests finish
  test.afterAll(async () => {
    await page.close();
  });

  test('should verify all search results contain the search keyword', async () => {
    await home.navigate();
    await home.search(searchTerms.iphone15);
    
    const titleLocators = await searchResults.itemTitles.all();
    const failedTitles: string[] = [];

    for (const titleLoc of titleLocators) {
      // Exclude items from "Other Popular Brands" and other inline carousels.
      // These modules are typically wrapped inside a list item with the class .srp-river-answer
      const isCarouselItem = await titleLoc.evaluate(node => !!node.closest('li.srp-river-answer'));
      if (isCarouselItem) continue;

      const text = await titleLoc.textContent() || '';
      const title = text.replace(/Opens in a new condition|Opens in a new window or tab/g, '').trim();

      if (!title || title.includes('Shop on eBay')) continue; // Ignore ad banners

      if (!/iphone\s*15/i.test(title)) {
        failedTitles.push(title);
      }
    }

    expect(failedTitles, `The following items did not contain "iphone 15":\n${failedTitles.join('\n')}`).toEqual([]);
  });
});
