import { Page, Locator } from '@playwright/test';
import { MobileBasePage } from './MobileBasePage';
import { urls } from '../../helpers/testData';

/**
 * MobileHomePage — mobile page object for https://www.ebay.com/
 *
 * Selector priority (SKILL.md): ARIA first; CSS or XPath when simpler/more stable.
 * Verified at 390×844 viewport (iPhone 15).
 */
export class MobileHomePage extends MobileBasePage {
  // ── ARIA ────────────────────────────────────────────────────────────────────
  /** Hamburger navigation menu button in the mobile header. */
  readonly menuButton: Locator;

  // ── CSS ─────────────────────────────────────────────────────────────────────
  /** Search icon that expands the search bar — stable class, simpler than XPath here. */
  readonly searchIcon: Locator;
  /** eBay logo / home link — stable class, no reliable ARIA label on mobile. */
  readonly logo: Locator;

  // ── XPath ───────────────────────────────────────────────────────────────────
  /** Search input that appears after tapping the search icon — aria-label attribute
   *  match is clearer than a class selector which changes between eBay A/B variants. */
  readonly searchInput: Locator;

  constructor(page: Page) {
    super(page);

    // ARIA — preferred
    this.menuButton = page.getByRole('button', { name: /open navigation menu|menu/i });

    // CSS — stable classes, shorter and clearer than XPath or ARIA alternatives
    this.searchIcon = page.locator('.gh-search-btn, [aria-label="Expand search bar"]');
    this.logo = page.locator('a.gh-logo');

    // XPath — attribute match on aria-label, more stable than CSS class across A/B variants
    this.searchInput = page.locator('//input[@aria-label="Search for anything"]');
  }

  /** Navigate to the eBay home page. */
  async navigate(): Promise<void> {
    await this.navigateTo(urls.home);
  }

  /**
   * Tap the search icon, type a search term, and submit via Enter.
   * @param term - The search string to enter.
   */
  async search(term: string): Promise<void> {
    await this.tap(this.searchIcon);
    await this.searchInput.fill(term);
    await this.page.keyboard.press('Enter');
    await this.waitForPageLoad();
  }

  /** Open the hamburger navigation menu. */
  async openMenu(): Promise<void> {
    await this.tap(this.menuButton);
  }
}