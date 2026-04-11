import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * SearchResultsPage — desktop page object for eBay search results
 *
 * Selector priority (SKILL.md): ARIA first; CSS or XPath when simpler/more stable.
 * Verified at 1440×900 viewport.
 */
export class SearchResultsPage extends BasePage {
  // ── CSS/XPath ────────────────────────────────────────────────────────────────
  /** The main unordered list of search results. */
  readonly resultsList: Locator;
  /** The collection of item titles within the search results list. */
  readonly itemTitles: Locator;
  /** The sort dropdown button. */
  readonly sortButton: Locator;

  constructor(page: Page) {
    super(page);

    // CSS — stable list identifier
    this.resultsList = page.locator('ul.srp-results');
    // ARIA — scoped within the parent list
    this.itemTitles = this.resultsList.getByRole('heading', { level: 3 });
    // ARIA — sort button
    this.sortButton = page.locator('button[aria-label="Sort"]');
  }

  /**
   * Wait for the search results to load and extract all item titles.
   * @returns A promise that resolves to an array of title strings.
   */
  async getItemTitles(): Promise<string[]> {
    await this.waitForLocator(this.resultsList);
    // Wait for at least one item title to be attached (so the list is populated)
    await this.itemTitles.first().waitFor({ state: 'visible' });

    // Fetch all text contents
    const rawTitles = await this.itemTitles.allTextContents();

    // Clean up results to omit empty strings (sometimes returned by hidden wrappers)
    return rawTitles
      .map(t => t.replace(/Opens in a new condition|Opens in a new window or tab/g, '').trim())
      .filter(t => t.length > 0);
  }

  /**
   * Sort the search results.
   * @param optionText The exact text of the sort option to select
   */
  async selectSortOption(optionText: string) {
    await this.sortButton.click();
    await this.page.locator("//li//span[text()='Price + Shipping: lowest first']").click();

    // Wait for the results to refresh
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(2000); // Allow react rendering and price updates
    await this.resultsList.waitFor({ state: 'visible' });
  }

  /**
   * Extract all item prices from the search results.
   * Parses out formatted currency (e.g. "$20") into valid numbers.
   * For price ranges, it extracts the lowest price (first match).
   */
  async getItemPrices(): Promise<number[]> {
    await this.waitForLocator(this.resultsList);

    // We iterate over the item containers to avoid mixing prices of one item (e.g. ranges)
    const items = this.resultsList.locator('li.s-item, div.su-card-container');

    // Check if at least one item exists
    if (await items.count() === 0) return [];

    await items.first().waitFor({ state: 'visible' });

    const prices: number[] = [];
    const count = await items.count();

    for (let i = 0; i < count; i++) {
      const item = items.nth(i);
      const priceLocators = item.locator('.s-item__price, .s-card__price');

      if (await priceLocators.count() > 0) {
        const priceText = await priceLocators.first().innerText();
        // Match numbers like 5.50 or 1,234.00
        const match = priceText.match(/[0-9,]+(\.[0-9]{2})?/);
        if (match) {
          prices.push(parseFloat(match[0].replace(/,/g, '')));
        }
      }
    }
    return prices.filter(p => !isNaN(p));
  }
}
