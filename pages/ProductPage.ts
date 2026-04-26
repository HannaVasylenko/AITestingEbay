import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { expectedText } from '../helpers/testData';

/**
 * ProductPage — desktop page object for eBay product detail pages (/itm/).
 *
 * Selector priority (SKILL.md): ARIA first; CSS or XPath when simpler/more stable.
 * Verified at 1440×900 viewport.
 */
export class ProductPage extends BasePage {
  // ── ARIA ────────────────────────────────────────────────────────────────────
  // ARIA — preferred: unique heading level 1 on the product page
  readonly productTitle: Locator;
  // ARIA — preferred: unique button name in the purchase actions
  readonly buyItNowButton: Locator;
  // ARIA — preferred: unique button name in the guest checkout modal
  readonly guestCheckoutButton: Locator;

  constructor(page: Page) {
    super(page);

    // ARIA
    this.productTitle = page.getByRole('heading', { level: 1 });
    this.buyItNowButton = page.getByRole('button', { name: 'Buy It Now' });
    this.guestCheckoutButton = page.getByRole('link', { name: expectedText.guestCheckout });
  }

  /**
   * Navigate to a product page by its full URL.
   * Typically used when a URL is captured from a search results click.
   *
   * @param url - Full product page URL.
   */
  async navigateToProduct(url: string): Promise<void> {
    await this.navigateTo(url);
  }

  /**
   * Get the product title text from the h1 heading.
   * @returns The trimmed product title string.
   */
  async getProductTitle(): Promise<string> {
    await this.waitForLocator(this.productTitle);
    return (await this.productTitle.textContent() ?? '').trim();
  }
}
