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

  constructor(page: Page) {
    super(page);

    // CSS — stable list identifier
    this.resultsList = page.locator('ul.srp-results');
    // ARIA — scoped within the parent list
    this.itemTitles = this.resultsList.getByRole('heading', { level: 3 });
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
}
