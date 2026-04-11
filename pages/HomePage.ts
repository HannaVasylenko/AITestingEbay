import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { urls } from '../helpers/testData';

/**
 * HomePage — desktop page object for https://www.ebay.com/
 *
 * Selector priority (SKILL.md): ARIA first; CSS or XPath when simpler/more stable.
 * Verified at 1440×900 viewport.
 */
export class HomePage extends BasePage {
  // ── ARIA ────────────────────────────────────────────────────────────────────
  /** "Ship to" button in the global header. */
  readonly shipToButton: Locator;
  /** Shipping location modal overlay */
  readonly shippingModal: Locator;
  /** Dropdown in the shipping modal. */
  readonly dropdown: Locator;
  /** "Done" button in the shipping modal. */
  readonly modalDoneButton: Locator;
  /** Main search submit button. */
  readonly searchButton: Locator;
  /** eBay logo / home link. */
  readonly logo: Locator;
  /** "Sign in" link in the global header. */
  readonly signIn: Locator;
  /** "Shop by category" dropdown trigger button. */
  readonly shopByCategory: Locator;
  /** "Brand Outlet" link in the top header navigation. */
  readonly brandOutletLink: Locator;

  // ── CSS ─────────────────────────────────────────────────────────────────────
  /** Keyword search input — stable id, shorter than an XPath or ARIA query. */
  readonly searchInput: Locator;
  /** Category navigation bar — stable id, simpler than traversing ARIA landmarks. */
  readonly categoryNavBar: Locator;
  /** "Shop by category" flyout panel — stable class, appears after clicking shopByCategory. */
  readonly categoryDropdownPanel: Locator;

  constructor(page: Page) {
    super(page);

    // ARIA — preferred
    this.shipToButton = page.locator("//div[@class='gh-ship-to']/button");
    this.shippingModal = page.locator("//span[text()='Set your shipping location']");
    this.dropdown = page.getByRole('button', { name: 'Ship to:' });
    this.modalDoneButton = page.getByRole('button', { name: 'Done' });
    this.searchButton = page.locator("#gh-search-btn");
    this.logo = page.getByRole('link', { name: 'eBay Home' });
    this.signIn = page.getByRole('link', { name: 'Sign in' });
    this.shopByCategory = page.getByRole('button', { name: 'Shop by category' });
    this.brandOutletLink = page.getByRole('link', { name: 'Brand Outlet' });

    // CSS — stable ids/classes, simpler than ARIA or XPath for these elements
    this.searchInput = page.locator('input#gh-ac');
    this.categoryNavBar = page.locator('#gh-p-1');
    this.categoryDropdownPanel = page.locator('.gh-categories__main');
  }

  /** Navigate to the eBay home page. */
  async navigate(): Promise<void> {
    await this.navigateTo(urls.home);
  }

  /**
   * Type a search term and submit.
   * @param term - The search string to enter.
   */
  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
    await this.waitForPageLoad();
  }

  /**
   * Open "Shop by category" and click a subcategory link by its visible text.
   * @param subcategoryName - Exact visible text of the subcategory link (e.g. "Computers, Tablets & Network Hardware").
   */
  async navigateToCategory(subcategoryName: string): Promise<void> {
    await this.shopByCategory.click();
    await this.waitForLocator(this.categoryDropdownPanel);
    // XPath — text match inside the flyout panel, reliable across layout changes
    const subcategoryLink = this.categoryDropdownPanel.locator(`a`, { hasText: subcategoryName });
    await subcategoryLink.click();
    await this.waitForPageLoad();
  }

  /**
   * Change the global shipping location.
   * @param country - The name of the country to select (e.g., "United States").
   */
  async changeShippingCountry(country: string): Promise<void> {
    await this.shipToButton.click();
    await this.waitForLocator(this.shippingModal);

    // Click the country dropdown using a broader ARIA/CSS fallback
    await this.dropdown.click();

    // Select the target country from the list
    const option = this.page.locator(`//div[@class='shipto__country-list']//span[@class='menu-button__menu']//span[text()='${country}']`);
    await option.waitFor({ state: 'visible' }); // ensure the dropdown animation finished
    await option.scrollIntoViewIfNeeded();
    await option.click();
    await this.page.waitForTimeout(5000);
    // Wait for the dropdown button to update its text to the newly selected country
    // This confirms the UI registered the click before we hit "Done"
    await this.dropdown.filter({ hasText: country }).waitFor({ state: 'attached' });
    await this.modalDoneButton.click();
    await this.waitForPageLoad();
  }
}
