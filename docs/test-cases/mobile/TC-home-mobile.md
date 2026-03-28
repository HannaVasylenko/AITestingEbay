# Test Cases — Home Page (Mobile)

## TC-HOME-M01

**Summary**: Verify the eBay home page loads on mobile and its URL contains `ebay.com`  
**Priority**: High  
**Preconditions**: No authentication required; network is available; iPhone 15 device profile (390×844, Mobile Safari)  
**Steps**:

1. Open the eBay home page (`https://www.ebay.com`) with mobile user agent => Browser navigates successfully with no errors  
2. Wait for the page to reach `networkidle` => Page is fully loaded  
3. Assert that the current URL contains `ebay.com` => URL matches `/ebay\.com/`

**Linked test**: `tests/mobile/home.spec.ts` → `'should load the eBay home page and verify the URL'`  
**Status**: In Progress
