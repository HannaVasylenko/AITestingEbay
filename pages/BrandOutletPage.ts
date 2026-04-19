import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { urls } from '../helpers/testData';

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
  /** The main results list container. */
  readonly resultsList: Locator;
  /** Item titles within results. */
  readonly itemTitles: Locator;
  /** Individual result list items based on user requested locator. */
  readonly resultListItems: Locator;

  constructor(page: Page) {
    super(page);

    // ARIA — main heading
    this.pageHeading = page.getByRole('heading', { name: 'Brand Outlet', level: 1 });
    // CSS — Brand filter button in the filter bar
    this.brandFilterButton = page.locator('button.filter-menu-button__button').filter({ hasText: 'Brand' });
    // CSS — results container and item titles
    this.dynamicResultsContainer = page.locator('ul.brwrvr__item-list').first();
    this.resultsList = page.locator('ul.brwrvr__item-cards, ul.srp-results');
    this.itemTitles = page.locator('h3.bsig__title__text, h3.s-item__title');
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

    // The brand options are checkboxes inside the dropdown — click the one matching brandName
    const brandOption = this.page.locator(`//span[contains(@class, 'cbx') or contains(@class, 'filter')]//ancestor::a[contains(., '${brandName}')]`).first();

    // Fallback: try a broader selector if the specific one doesn't match
    const fallbackOption = this.page.locator(`a.brwr__aspect-item`).filter({ hasText: brandName }).first();

    if (await brandOption.isVisible().catch(() => false)) {
      await brandOption.click();
    } else {
      await fallbackOption.click();
    }

    // Wait for the filtered results to load
    await this.page.waitForLoadState('domcontentloaded');
    // Instead of waiting 2000ms arbitrarily...
    await this.page.waitForLoadState('networkidle');
    // Or await the specific component to load!
    await this.resultListItems.first().waitFor({ state: 'attached' });

  }

  /**
   * Extract all item titles from the Brand Outlet results.
   * @returns Array of title strings.
   */
  async getItemTitles(): Promise<string[]> {
    await this.itemTitles.first().waitFor({ state: 'visible', timeout: 10000 });

    const rawTitles = await this.itemTitles.allTextContents();

    return rawTitles
      .map(t => t.trim())
      .filter(t => t.length > 0 && !t.includes('Shop on eBay'));
  }

  /**
   * Toggles the result layout view between List and Gallery. 
   * @param viewType The target view label.
   */
  async toggleView(viewType: 'List View' | 'Gallery View'): Promise<void> {
    const viewMenuButton = this.page.locator("button.fake-menu-button__button[aria-label^='View:']").first();

    // Ensure the menu button is visible before interacting
    await viewMenuButton.waitFor({ state: 'visible', timeout: 10000 });
    await viewMenuButton.click();

    // Locate the specific active view option in the dropdown and click it
    const viewOption = this.page.locator('a.fake-menu-button__item').filter({ hasText: viewType }).first();
    await viewOption.click();

    // The page will trigger a reload to apply the View parameter to the URL
    await this.waitForPageLoad();
    // Allow brief time for DOM classes (--grid / --list) to settle
    // Instead of waiting 2000ms arbitrarily...
    await this.page.waitForLoadState('networkidle');
    // Or await the specific component to load!
    await this.resultListItems.first().waitFor({ state: 'attached' });
  }
}
