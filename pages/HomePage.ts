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
  // ARIA — preferred: accessible name uniquely identifies the button
  readonly countryDropdownButton: Locator;
  // ARIA — preferred: unique button name in the modal
  readonly modalDoneButton: Locator;
  // ARIA — preferred: unique link name in the global header
  readonly logo: Locator;
  // ARIA — preferred: unique link name in the global header
  readonly signIn: Locator;
  // ARIA — preferred: unique button name in the category bar
  readonly shopByCategory: Locator;
  // ARIA — preferred: unique link name in the top navigation
  readonly brandOutletLink: Locator;

  // ── CSS ─────────────────────────────────────────────────────────────────────
  // CSS — stable id, shorter than an XPath or ARIA query
  readonly searchInput: Locator;
  // CSS — stable id, simpler than traversing ARIA landmarks
  readonly searchButton: Locator;
  // CSS — stable id, simpler than traversing ARIA landmarks
  readonly categoryNavBar: Locator;
  // CSS — stable class, appears after clicking shopByCategory
  readonly categoryDropdownPanel: Locator;
  // CSS — stable class scoped inside .shipto__country-list, the dropdown menu that lists countries
  readonly countryListMenu: Locator;
  // CSS — scoped to country list, targets the country selection button
  readonly countryListButton: Locator;

  // ── XPath ───────────────────────────────────────────────────────────────────
  // XPath — scoped class + element traversal, more reliable than ARIA for this composite button
  readonly shipToButton: Locator;
  // XPath — text match to identify the modal heading uniquely
  readonly shippingModal: Locator;

  constructor(page: Page) {
    super(page);

    // ARIA
    this.countryDropdownButton = page.getByRole('button', { name: 'Ship to:' });
    this.modalDoneButton = page.getByRole('button', { name: 'Done' });
    this.logo = page.getByRole('link', { name: 'eBay Home' });
    this.signIn = page.getByRole('link', { name: 'Sign in' });
    this.shopByCategory = page.getByRole('button', { name: 'Shop by category' });
    this.brandOutletLink = page.getByRole('link', { name: 'Brand Outlet' });

    // CSS
    this.searchInput = page.locator('input#gh-ac');
    this.searchButton = page.locator('#gh-search-btn');
    this.categoryNavBar = page.locator('#gh-p-1');
    this.categoryDropdownPanel = page.locator('.gh-categories__main');
    this.countryListMenu = page.locator('.shipto__country-list .menu-button__menu');
    this.countryListButton = page.locator('.shipto__country-list button');

    // XPath
    this.shipToButton = page.locator("//div[@class='gh-ship-to']/button");
    this.shippingModal = page.locator("//span[text()='Set your shipping location']");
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

    // Click the country dropdown trigger inside the modal
    await this.countryDropdownButton.click();

    // Wait for the dropdown button to signal that the list is open
    await this.countryDropdownButton
      .and(this.page.locator('[aria-expanded="true"]'))
      .waitFor({ state: 'visible' });

    // Wait for the country list to fully appear before interacting with options
    await this.countryListMenu.waitFor({ state: 'visible' });

    // Select the target country from the dropdown list.
    // click() auto-scrolls into view and waits for the element to be stable.
    const option = this.getCountryOption(country);
    await option.waitFor({ state: 'visible' });
    await option.click();

    // Wait for the dropdown list to close after selection
    await this.countryListMenu.waitFor({ state: 'hidden' });

    // Wait for the dropdown button text to update to the selected country.
    // This confirms the UI registered the click before we hit "Done".
    await this.countryDropdownButton.filter({ hasText: country }).waitFor({ state: 'visible' });
    await this.modalDoneButton.click();

    // Wait for the modal to disappear — confirms the location API round-trip completed
    await this.shippingModal.waitFor({ state: 'hidden' });
  }

  /**
   * Build a locator for a country option in the shipping-location dropdown.
   * Extracted as a helper because the selector is parameterised by country name
   * and cannot be a static readonly property.
   *
   * @param country - Visible text of the country option.
   * @returns A Playwright Locator scoped to the matching country span.
   */
  private getCountryOption(country: string): Locator {
    // XPath — scoped to the country list panel, matches by exact visible text
    return this.page.locator(
      `//div[@class='shipto__country-list']//span[@class='menu-button__menu']//span[text()='${country}']`,
    );
  }
}
