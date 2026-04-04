# Test Cases — Home Page (Desktop)

## TC-HOME-01

**Summary**: Verify the eBay home page loads and its URL contains `ebay.com`  
**Priority**: High  
**Preconditions**: No authentication required; network is available  
**Steps**:

1. Open the eBay home page (`https://www.ebay.com`) => Browser navigates successfully with no errors  
2. Wait for the page to reach `networkidle` => Page is fully loaded  
3. Assert that the current URL contains `ebay.com` => URL matches `/ebay\.com/`

**Linked test**: `tests/home.spec.ts` → `'should load the eBay home page and verify the URL'`  
**Status**: Passed

---

## TC-HOME-02

**Summary**: Verify user can change the shipping location to United States
**Priority**: Medium
**Preconditions**: None
**Steps**:

1. Click the "Ship to" button in the global header => The "Set your shipping location" modal opens
2. Click the country dropdown => The list of countries appears
3. Select "United States" from the list => Modal updates to show United States selected
4. Click "Done" => Modal closes and the page reloads
5. Check the "Ship to" button => Button shows the selected country (ARIA label updated)

**Linked test**: `tests/home.spec.ts` → `'should change shipping location to United States'`
**Status**: Passed

---

## TC-HOME-03

**Summary**: Verify navigating to "Computers, Tablets & Network Hardware" category via "Shop by category" dropdown
**Priority**: Medium
**Preconditions**: None
**Steps**:

1. Open the eBay home page => Browser navigates successfully
2. Click the "Shop by category" button => The category flyout dropdown opens
3. Click "Computers, Tablets & Network Hardware" under the Electronics section => Browser navigates to the category page
4. Check the page title => Title is "Computers, Tablets & Network Hardware | eBay"

**Linked test**: `tests/home.spec.ts` → `'should navigate to Computers, Tablets & Network Hardware via Shop by category'`
**Status**: Passed
