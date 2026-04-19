import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { urls, expectedText } from '../helpers/testData';
import { config } from '../helpers/config';

/**
 * BrandOutletPage — desktop page object for eBay Brand Outlet
 *
 * Selector priority (SKILL.md): ARIA first; CSS or XPath when simpler/more stable.
 * Verified at 1440×900 viewport.
 */
export class BrandOutletPage extends BasePage {
  // ── ARIA ────────────────────────────────────────────────────────────────────
  /** Main heading on the Brand Outlet page. */
  readonly pageHeading: Locator;
  /** Brand filter dropdown button. */
  readonly brandFilterButton: Locator;

  // ── CSS ─────────────────────────────────────────────────────────────────────
  /** The main container whose class toggles between list(--list) and grid(--grid) formats. */
  readonly dynamicResultsContainer: Locator;
  /** Item titles within results. */
  readonly itemTitles: Locator;
  /** Base locator for brand options within the dropdown */
  readonly brandDropdownOptions: Locator;
  /** Fallback base locator for brand options */
  readonly fallbackBrandOptions: Locator;
  /** View toggle menu button (List/Gallery) */
  readonly viewMenuButton: Locator;
  /** The options inside the View menu dropdown */
  readonly viewOptions: Locator;

  // ── XPath ───────────────────────────────────────────────────────────────────
  /** The main results list container. */
  readonly resultsList: Locator;
  /** Individual result list items based on user requested locator. */
  readonly resultListItems: Locator;

  constructor(page: Page) {
    super(page);

    // ARIA — main heading
    this.pageHeading = page.getByRole('heading', { name: 'Brand Outlet', level: 1 });
    // CSS — Brand filter button in the filter bar
    this.brandFilterButton = page.locator('button.filter-menu-button__button').filter({ hasText: 'Brand' });
    // CSS — results container and item titles
    this.dynamicResultsContainer = page.locator('ul.brwrvr__item-list');
    this.itemTitles = page.locator('h3.bsig__title__text, h3.s-item__title');

    // CSS — View and Filters Menus
    // Use stable structural classes instead of dynamic React IDs like nid-peu-4 which change every render
    this.brandDropdownOptions = page.locator(`a.brwr__inputs__actions, a.brwr__aspect-item`);
    this.fallbackBrandOptions = page.locator('a.brwr__aspect-item');
    this.viewMenuButton = page.locator("button.fake-menu-button__button[aria-label^='View:']");
    this.viewOptions = page.locator('a.fake-menu-button__item');

    // XPath — Lists and items
    this.resultsList = page.locator("//ul[contains(@class, 'brwrvr__item-results')]/li//h3");
    this.resultListItems = page.locator("//section[contains(@class, 'brw-river')]/ul/li");
  }

  /** Navigate directly to the Brand Outlet page. */
  async navigate(): Promise<void> {
    await this.navigateTo(urls.brandOutlet);
  }

  /**
   * Select a brand from the Brand filter dropdown.
   * @param brandName - The exact brand name to select (e.g. "Gucci").
   */
  async selectBrandFilter(brandName: string): Promise<void> {
    await this.brandFilterButton.click();

    // Chain a robust filter mapping exactly to the inner textual-display span that holds just the brand name string
    const brandOption = this.brandDropdownOptions.filter({ has: this.page.locator(`span.textual-display:text-is("${brandName}")`) });
    
    // Fallback: try a broader selector if the specific one doesn't match
    const fallbackOption = this.fallbackBrandOptions.filter({ hasText: brandName });
    
    await brandOption.click();
  }

  /**
   * Extract all item titles from the Brand Outlet results.
   * @returns Array of title strings.
   */
  async getItemTitles(): Promise<string[]> {
    //await this.resultsList.waitFor({ state: 'visible', timeout: 10000 });

    const rawTitles = await this.itemTitles.allTextContents();

    return rawTitles
      .map(t => t.trim())
      .filter(t => t.length > 0 && !t.includes(expectedText.shopOnEbay));
  }

  /**
   * Toggles the result layout view between List and Gallery. 
   * @param viewType The target view label.
   */
  async toggleView(viewType: string): Promise<void> {
    // Ensure the menu button is visible before interacting
    await this.viewMenuButton.waitFor({ state: 'visible', timeout: config.expectTimeout });
    await this.viewMenuButton.click();

    // Locate the specific active view option in the dropdown and click it
    const viewOption = this.viewOptions.filter({ hasText: viewType });

    // The page will trigger a reload to apply the View parameter to the URL
    await Promise.all([
      this.page.waitForNavigation(),
      viewOption.click()
    ]);
    await this.waitForPageLoad();
  }
}
