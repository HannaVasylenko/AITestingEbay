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
