# eBay Playwright Test Suite

Automated end-to-end tests for [ebay.com](https://www.ebay.com) using Playwright, TypeScript, and Page Object Model (POM) architecture.

---

## Stack

| Tool | Purpose |
|---|---|
| [Playwright](https://playwright.dev) | Browser automation & test runner |
| TypeScript | Type-safe test code |
| POM (Page Object Model) | Separates selectors from test logic |
| Playwright MCP | Live browser inspection for selector discovery |

---

## Project Structure

```
pages/                              Desktop page objects
pages/mobile/                       Mobile page objects
tests/                              Desktop spec files
tests/mobile/                       Mobile spec files
helpers/config.ts                   Typed env var access
helpers/testData.ts                 All test strings, URLs, expected values
docs/test-cases/desktop/            Desktop test case documentation
docs/test-cases/mobile/             Mobile test case documentation
playwright.config.ts                Browser projects, timeouts, reporters
.mcp.json                           Playwright MCP server config
.claude/                            Claude skill and workspace rules
```

---

## Setup

### 1. Install Node dependencies
```bash
npm install
```

### 2. Install Playwright browsers
```bash
npx playwright install
```

### 3. Install system dependencies (Linux only)
```bash
npx playwright install-deps
```
---

## Running Tests

| Command | Description |
|---|---|
| `npm test` | All projects (desktop + mobile) |
| `npm run test:desktop` | Chrome desktop only |
| `npm run test:mobile` | iPhone 15 mobile only |
| `npm run test:headed` | All tests with browser visible |
| `npm run test:debug` | Step-through debugger |
| `npm run test:ui` | Interactive Playwright UI mode |
| `npm run report` | Open last HTML report |
| `npm run codegen` | Open Playwright codegen on eBay |

### Run a specific file
```bash
npx playwright test tests/search.spec.ts
npx playwright test tests/mobile/search.spec.ts
```
---

## Projects

| Project | Runs | Browser | Viewport |
|---|---|---|---|
| `chrome-desktop` | `tests/` | Chrome (installed) | 1440×900 |
| `iphone-15-mobile` | `tests/mobile/` | WebKit / Mobile Safari | 390×844 |

Firefox and Edge are defined in `playwright.config.ts` but commented out. Uncomment to enable.

---

## Test Cases

Test case documentation lives in `docs/test-cases/`.

| Folder | Contains |
|---|---|
| `docs/test-cases/desktop/` | TC-home.md, TC-search.md, TC-product.md |
| `docs/test-cases/mobile/` | TC-home-mobile.md, TC-search-mobile.md, TC-product-mobile.md |

TC ID format: `TC-PAGE-01` (desktop), `TC-PAGE-M01` (mobile)

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `BASE_URL` | `https://www.ebay.com` | Site under test |
| `EBAY_USERNAME` | — | Test account username |
| `EBAY_PASSWORD` | — | Test account password |
| `HEADLESS` | `true` | Set `false` to see the browser |