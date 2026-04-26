import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * CheckoutPage — desktop page object for eBay checkout.
 */
export class CheckoutPage extends BasePage {
  // ── CSS ─────────────────────────────────────────────────────────────────────
  // CSS — stable class for the item title in the checkout summary
  readonly itemTitle: Locator;

  constructor(page: Page) {
    super(page);

    // CSS
    this.itemTitle = page.locator('.item-title');
  }

  /**
   * Get the product title text from the checkout item summary.
   * @returns The trimmed product title string.
   */
  async getItemTitle(): Promise<string> {
    await this.waitForLocator(this.itemTitle);
    return (await this.itemTitle.textContent() ?? '').trim();
  }
}
