# Brand Outlet

## TC-BRANDOUTLET-01
**Summary**: Verify navigation to Brand Outlet page from the eBay home page.
**Priority**: Medium
**Preconditions**: User is on the eBay home page.
**Steps**:
1. Click on the "Brand Outlet" link in the top header navigation => Navigates to the Brand Outlet page.
2. Verify the URL contains "Brand-Outlet" => URL matches the Brand Outlet path.
3. Verify the page title is "Brand Outlet | eBay" => Page title matches expected value.
**Linked test**: `tests/brandOutlet.spec.ts` → `'should navigate to Brand Outlet page from home page'`
**Status**: Passed

## TC-BRANDOUTLET-02
**Summary**: Verify Brand Outlet filtering by specific brand (Gucci).
**Priority**: High
**Preconditions**: User is on the eBay Brand Outlet page.
**Steps**:
1. Click on the "Brand" dropdown filter => The filter menu opens.
2. Select "Gucci" from the brand options => The page reloads and filters the results.
3. Extract all product titles from the search results list => A list of clean titles is extracted.
4. Verify each value contains "Gucci" => Every valid product title contains "Gucci" case-insensitively.
**Linked test**: `tests/brandOutlet.spec.ts` → `'should filter items by the Gucci brand'`
**Status**: Passed
