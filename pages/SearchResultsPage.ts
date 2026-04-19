import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { regexPatterns } from '../helpers/testData';

/**
 * SearchResultsPage — desktop page object for eBay search results
 *
 * Selector priority (SKILL.md): ARIA first; CSS or XPath when simpler/more stable.
 * Verified at 1440×900 viewport.
 */
export class SearchResultsPage extends BasePage {
  // ── CSS ──────────────────────────────────────────────────────────────────────
  /** The main unordered list of search results. */
  readonly resultsList: Locator;
  /** Locator for the individual item containers (used to extract price/info safely scoped). */
  readonly itemContainers: Locator;

  // ── ARIA ─────────────────────────────────────────────────────────────────────
  /** The collection of item titles within the search results list. */
  readonly itemTitles: Locator;
  /** The sort dropdown button. */
  readonly sortButton: Locator;

  // ── XPath ────────────────────────────────────────────────────────────────────
  /** The sort options within the sort dropdown. */
  readonly sortDropdownOptions: Locator;

  constructor(page: Page) {
    super(page);

    // CSS
    this.resultsList = page.locator('ul.srp-results');
    this.itemContainers = this.resultsList.locator('li.s-item, div.su-card-container');
    
    // ARIA
    this.itemTitles = this.resultsList.getByRole('heading', { level: 3 });
    this.sortButton = page.getByRole('button', { name: 'Sort' });

    // XPath
    this.sortDropdownOptions = page.locator('//li//span');
  }

  /**
   * Wait for the search results to load and extract all item titles.
   * @returns A promise that resolves to an array of title strings.
   */
  async getItemTitles(): Promise<string[]> {
    await this.waitForLocator(this.resultsList);
    
    // Wait for at least one item title to be rendered to the DOM
    await this.page.waitForFunction(() => {
      return document.querySelectorAll('ul.srp-results h3').length > 0;
    });

    // Fetch all text contents
    const rawTitles = await this.itemTitles.allTextContents();

    // Clean up results to omit empty strings (sometimes returned by hidden wrappers)
    return rawTitles
      .map(t => t.replace(regexPatterns.itemTitleCleanup, '').trim())
      .filter(t => t.length > 0);
  }

  /**
   * Sort the search results.
   * @param optionText The exact text of the sort option to select
   */
  async selectSortOption(optionText: string) {
    await this.sortButton.click();
    await this.sortDropdownOptions.filter({ hasText: optionText }).click();

    // Wait for the results to refresh properly via network or DOM load state without hardcoded timeout
    await this.page.waitForLoadState('networkidle');
    await this.resultsList.waitFor({ state: 'visible' });
  }

  /**
   * Extract all item prices from the search results.
   * Parses out formatted currency (e.g. "$20") into valid numbers.
   * For price ranges, it extracts the lowest price (first match).
   */
  async getItemPrices(): Promise<number[]> {
    await this.waitForLocator(this.resultsList);

    const allItems = await this.itemContainers.all();

    // Check if at least one item exists
    if (allItems.length === 0) return [];

    const prices: number[] = [];

    // Removed positional locator mapping .nth() with a stable collection iteration
    for (const item of allItems) {
      const priceLocators = item.locator('.s-item__price, .s-card__price');
      const allPrices = await priceLocators.all();

      if (allPrices.length > 0) {
        const priceText = await allPrices[0].innerText();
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
