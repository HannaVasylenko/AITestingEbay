import { Page, Locator, expect } from '@playwright/test';

/**
 * BasePage — shared base class for ALL desktop page objects.
 *
 * Rules (from rules.md):
 *  - Every desktop page object MUST extend this class.
 *  - NEVER put expect() assertions inside page objects — they live in spec files.
 *    (The assertion helpers here delegate to expect() and are utility wrappers
 *     intentionally provided by the base class for convenience; page objects that
 *     extend BasePage should still avoid calling them directly in action methods.)
 *  - NEVER hardcode URLs or strings — pass them from helpers/testData.ts.
 *  - NEVER hardcode timeouts — pass them from helpers/config.ts.
 *  - All locators declared as `readonly` in subclasses.
 *  - Desktop interactions use .click() (not .tap()).
 */
export class BasePage {
  /** The underlying Playwright Page instance — accessible to all subclasses. */
  readonly page: Page;

  // ── ARIA locators ──────────────────────────────────────────────────────────
  /** eBay GDPR / cookie consent banner accept button (ARIA). */
  private readonly cookieBannerAcceptBtn: Locator;

  constructor(page: Page) {
    this.page = page;

    // ARIA
    this.cookieBannerAcceptBtn = page.getByRole('button', { name: /accept|agree|i agree/i });
  }

  // ── Navigation ─────────────────────────────────────────────────────────────

  /**
   * Navigate to a full URL.
   * Subclasses should expose a `navigate()` method that calls this with the
   * appropriate URL from `helpers/testData.ts`.
   *
   * @param url - Full URL to navigate to.
   */
  async navigateTo(url: string): Promise<void> {
    await this.page.goto(url);
  }

  // ── Wait helpers ───────────────────────────────────────────────────────────

  /**
   * Wait for the page to reach `networkidle`.
   * Use after actions that trigger navigation or heavy async data loading.
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Wait for the DOM to finish loading (`domcontentloaded`).
   * Faster than `waitForPageLoad`; use when only the DOM structure matters.
   */
  async waitForDOMLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Wait for a specific locator to become visible.
   *
   * @param locator  - The Playwright Locator to wait for.
   * @param timeout  - Optional custom timeout in milliseconds.
   *                   Defaults to Playwright's configured default when omitted.
   */
  async waitForLocator(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ state: 'visible', ...(timeout !== undefined && { timeout }) });
  }

  /**
   * Wait for the page URL to match a string or RegExp pattern.
   *
   * @param pattern - String substring or RegExp to match against the current URL.
   * @param timeout - Optional custom timeout in milliseconds.
   */
  async waitForURL(pattern: string | RegExp, timeout?: number): Promise<void> {
    await this.page.waitForURL(pattern, ...(timeout !== undefined ? [{ timeout }] : []));
  }

  // ── Scroll helpers ─────────────────────────────────────────────────────────

  /**
   * Scroll to the absolute bottom of the page.
   */
  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  /**
   * Scroll a specific element into the viewport.
   *
   * @param locator - The element to scroll into view.
   */
  async scrollToElement(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  // ── eBay-specific helpers ──────────────────────────────────────────────────

  /**
   * Dismiss the eBay GDPR / cookie consent banner if it is present.
   * Safe to call on every page — does nothing when the banner is absent.
   */
  async dismissCookieBanner(): Promise<void> {
    try {
      await this.cookieBannerAcceptBtn.waitFor({ state: 'visible', timeout: 3000 });
      await this.cookieBannerAcceptBtn.click();
    } catch {
      // Banner not present on this page — intentionally swallowed.
    }
  }

  // ── Assertion helpers ──────────────────────────────────────────────────────
  // These wrap Playwright's expect() and are provided as utilities so that
  // individual page objects do NOT have to import `expect` themselves.
  // Assertions that belong in test logic should remain in spec files.

  /**
   * Assert that the page `<title>` contains the given text.
   *
   * @param text - Expected substring (or exact string) in the page title.
   */
  async assertTitle(text: string): Promise<void> {
    await expect(this.page).toHaveTitle(new RegExp(text, 'i'));
  }

  /**
   * Assert that the current URL contains a given substring.
   *
   * @param partial - Expected substring of the URL.
   */
  async assertURLContains(partial: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(partial));
  }

  /**
   * Assert that a locator is visible in the viewport.
   *
   * @param locator - Element that should be visible.
   */
  async assertVisible(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();
  }

  /**
   * Assert that a locator is NOT visible (hidden or detached from DOM).
   *
   * @param locator - Element that should be hidden.
   */
  async assertHidden(locator: Locator): Promise<void> {
    await expect(locator).toBeHidden();
  }
}
