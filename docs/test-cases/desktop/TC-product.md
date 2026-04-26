# Test Cases — Product Page (Desktop)

## TC-PRODUCT-01

**Summary**: Verify the product page loads from search results and displays the product title  
**Priority**: High  
**Preconditions**: No authentication required; network is available  
**Steps**:

1. Open the eBay home page and search for "iphone 15" => Navigates to search results page  
2. Extract the first product listing URL from search results => A valid `/itm/` URL is captured  
3. Navigate directly to the product page URL => Browser navigates to the product detail page  
4. Wait for the page to reach `networkidle` => Page is fully loaded  
5. Assert that the current URL contains `/itm/` => URL matches the product page pattern  
6. Assert that the product title (h1) is visible and non-empty => Product title is displayed

**Linked test**: `tests/product.spec.ts` → `'should display the product title on the product page'`  
**Status**: Passed

## TC-PRODUCT-02

**Summary**: Verify guest checkout flow from product page using Buy It Now
**Priority**: High  
**Preconditions**: No authentication required; network is available  
**Steps**:

1. Open the eBay home page and search for "iphone 15" => Navigates to search results page  
2. Extract the first product listing URL from search results that has a "Buy It Now" option => A valid `/itm/` URL is captured  
3. Navigate directly to the product page URL => Browser navigates to the product detail page  
4. Get the product title text from the h1 heading => Product title is stored
5. Click the "Buy It Now" button => A modal appears
6. Click the "Check out as guest" button in the modal => Browser navigates to the checkout page
7. Assert that the checkout item title matches the stored product title => Item title is displayed on checkout page

**Linked test**: `tests/product.spec.ts` → `'should allow guest checkout via Buy It Now'`  
**Status**: Passed
