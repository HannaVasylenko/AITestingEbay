# Search Functionality

## TC-SEARCH-01
**Summary**: Verify search functionality returns items containing the search keyword.
**Priority**: High
**Preconditions**: User is on the eBay home page.
**Steps**:
1. Enter "iphone 15" in search field on home page => Search input is filled
2. Click Search button => Navigates to search results page
3. Extract all product titles from the search results list (excluding inline modules like "Other Popular Brands", "Shop on eBay" ad banners, and cleaning up hidden window/tab text) => A list of clean titles is extracted
4. Verify each value contains "iphone 15" => Every valid product title contains "iphone 15" case-insensitively.
**Linked test**: `tests/search.spec.ts` → `'should verify all search results contain the search keyword'`
**Status**: Failed

## TC-SEARCH-02
**Summary**: Verify search results sorting by lowest price.
**Priority**: Medium
**Preconditions**: User is on the eBay home page.
**Steps**:
1. Search for "iphone 15" on the home page => Navigates to search results page.
2. Click on the "Sort" dropdown button => The sort menu opens.
3. Select "Price + Shipping: lowest first" from the menu => The page reloads and sorts the results.
4. Extract all available prices from the items listed => A sequential list of numeric prices is extracted.
5. Verify that the prices are in ascending order => Each retrieved price is less than or equal to the subsequent price.
**Linked test**: `tests/search.spec.ts` → `'should verify items are sorted by lowest price first'`
**Status**: Failed

## TC-SEARCH-03
**Summary**: Verify search results sorting by highest price.
**Priority**: Medium
**Preconditions**: User is on the eBay home page.
**Steps**:
1. Search for "iphone 15" on the home page => Navigates to search results page.
2. Click on the "Sort" dropdown button => The sort menu opens.
3. Select "Price + Shipping: highest first" from the menu => The page reloads and sorts the results.
4. Extract all available prices from the items listed => A sequential list of numeric prices is extracted.
5. Verify that the prices are in descending order => Each retrieved price is greater than or equal to the subsequent price.
**Linked test**: `tests/search.spec.ts` → `'should verify items are sorted by highest price first'`
**Status**: Failed
