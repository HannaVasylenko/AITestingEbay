import { Page, Locator, expect } from '@playwright/test';

/**
 * MobileBasePage — standalone base class for ALL mobile page objects.
 *
 * This is a fully independent class (does NOT extend BasePage).
 * It mirrors the desktop BasePage API and adds mobile-specific helpers.
 *
 * Rules (rules.md / mobile.md):
 *  - Every mobile page object MUST extend this class.
 *  - NEVER extend BasePage from here — mobile is a separate hierarchy.
 *  - Use .tap() instead of .click() for all interactions.
 *  - NEVER put expect() inside page objects — assertions belong in spec files.
 *  - NEVER hardcode URLs, strings, or timeouts — use helpers/.
 *  - All locators in subclasses declared as `readonly`.
 *  - Verify selectors at 390×844 viewport (iPhone 15 profile).
 */
export class MobileBasePage {
  /** The underlying Playwright Page instance — accessible to all subclasses. */
  readonly page: Page;

  // ── ARIA locators ──────────────────────────────────────────────────────────
  /** eBay GDPR / cookie consent banner accept button on mobile (ARIA). */
  private readonly mobileCookieBannerBtn: Locator;

  /** eBay "Download the app" smart-banner close button (CSS). */
  private readonly appBannerCloseBtn: Locator;

  constructor(page: Page) {
    this.page = page;

    // ARIA — mobile GDPR overlay
    this.mobileCookieBannerBtn = page.getByRole('button', { name: /accept|agree|i agree/i });

    // CSS — eBay app smart-banner dismiss button
    this.appBannerCloseBtn = page.locator('.s-close-btn, [data-testid="overlay-close"], .gh-App-promoBtn-close');
  }

  // ── Navigation ─────────────────────────────────────────────────────────────

  /**
   * Navigate to a full URL.
   * Subclasses expose a `navigate()` method that calls this with the
   * appropriate URL from `helpers/testData.ts`.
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

  // ── Touch interaction helpers ──────────────────────────────────────────────

  /**
   * Wait for a locator to be visible then tap it.
   * Always use this instead of `.click()` in mobile page objects.
   *
   * @param locator  - Element to tap.
   * @param timeout  - Optional visibility wait timeout in milliseconds.
   */
  async tap(locator: Locator, timeout?: number): Promise<void> {
    await this.waitForLocator(locator, timeout);
    await locator.tap();
  }

  /**
   * Swipe up — simulates scrolling DOWN the page by 400 px.
   */
  async swipeUp(): Promise<void> {
    await this.page.evaluate(() => window.scrollBy(0, 400));
  }

  /**
   * Swipe down — simulates scrolling UP the page by 400 px.
   */
  async swipeDown(): Promise<void> {
    await this.page.evaluate(() => window.scrollBy(0, -400));
  }

  // ── eBay mobile-specific helpers ───────────────────────────────────────────

  /**
   * Dismiss the eBay GDPR cookie / privacy overlay on mobile if present.
   * Safe to call on every page — silently does nothing when absent.
   */
  async dismissMobileBanner(): Promise<void> {
    try {
      await this.mobileCookieBannerBtn.waitFor({ state: 'visible', timeout: 3000 });
      await this.mobileCookieBannerBtn.tap();
    } catch {
      // Banner not present — intentionally swallowed.
    }
  }

  /**
   * Dismiss the eBay "Download the app" smart banner if present.
   * Safe to call on every page — silently does nothing when absent.
   */
  async dismissAppBanner(): Promise<void> {
    try {
      await this.appBannerCloseBtn.first().waitFor({ state: 'visible', timeout: 3000 });
      await this.appBannerCloseBtn.first().tap();
    } catch {
      // App banner not present — intentionally swallowed.
    }
  }

  // ── Assertion helpers ──────────────────────────────────────────────────────

  /**
   * Assert that the page <title> contains the given text.
   */
  async assertTitle(text: string): Promise<void> {
    await expect(this.page).toHaveTitle(new RegExp(text, 'i'));
  }

  /**
   * Assert that the current URL contains a given substring.
   */
  async assertURLContains(partial: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(partial));
  }

  /**
   * Assert that a locator is visible in the viewport.
   */
  async assertVisible(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();
  }

  /**
   * Assert that a locator is NOT visible (hidden or detached from DOM).
   */
  async assertHidden(locator: Locator): Promise<void> {
    await expect(locator).toBeHidden();
  }
}
