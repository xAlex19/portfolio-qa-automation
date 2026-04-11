<!-- ARCHITECTURE.md: Complete POM Architecture Documentation -->

# 🏗️ QA Automation Architecture Guide

A comprehensive guide to the senior-grade Page Object Model (POM) architecture used in this portfolio.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Core Design Principles](#core-design-principles)
3. [Page Object Classes](#page-object-classes)
4. [Design Patterns](#design-patterns)
5. [Integration Examples](#integration-examples)
6. [Best Practices](#best-practices)
7. [Common Issues & Solutions](#common-issues--solutions)

---

## Architecture Overview

### What is Page Object Model?

The **Page Object Model (POM)** is an architectural pattern that:

- **Encapsulates** page elements as private selectors
- **Exposes** functionality through public getter and method patterns
- **Centralizes** page-specific logic in dedicated classes
- **Reduces** test code duplication and maintenance burden
- **Improves** test readability and maintainability

### Senior-Grade POM Features in This Portfolio

✅ **Private Selectors**: All selectors are private (`#selector`) preventing direct test access  
✅ **Getter Pattern**: Elements exposed via getter methods (idiomatic JavaScript)  
✅ **Singleton Pattern**: Page objects maintain single instance per session  
✅ **Comprehensive Validation**: Built-in validation methods prevent test failures  
✅ **Error Handling**: Custom error classes and retry logic for robustness  
✅ **State Management**: Page objects track application state (filters, cart, etc.)  

---

## Core Design Principles

### 1. Encapsulation

**Principle**: Hide implementation details from tests.

```javascript
// ❌ WRONG: Direct selector in test
cy.get('input[data-testid="email"]').type('test@example.com');

// ✅ CORRECT: Use page object getter
loginPage.emailInput.type('test@example.com');
```

**Benefits**:
- Selectors change → Update only in POM, not in 100 tests
- Prevents accidental direct DOM access
- Forces interaction through intended APIs

### 2. Single Responsibility

**Principle**: Each page object owns exactly ONE page/workflow.

```
LoginPage.js      → Authentication workflow
ProductsPage.js   → Product search & filtering
CartPage.js       → Shopping cart management
CheckoutPage.js   → Payment & order placement
OrdersPage.js     → Order history & management
```

### 3. Getter-Based Element Access

**Principle**: Use JavaScript getters for element retrieval (not `get*()` methods).

```javascript
// ❌ ANTI-PATTERN: Method-based (redundant "get")
get getLoginButton() { ... }
// Usage: loginPage.getLoginButton().click()

// ✅ IDIOMATIC: Getter-based approach
get loginButton() { ... }
// Usage: loginPage.loginButton.click()
```

**Advantages**:
- Reads naturally: `page.element` vs `page.getElement()`
- Consistent with JavaScript conventions
- Cleaner test code without method call syntax

### 4. Clear Separation of Concerns

```
Selectors (Private)    → Implementation details (#selector)
Getters (Public)       → Element access (get element() { ... })
Methods (Public)       → Business logic (login(), search(), etc.)
Assertions (Public)    → Validations (assertCartEmpty())
```

---

## Page Object Classes

### BasePage (Foundation Class)

**Purpose**: Common functionality for all pages  
**Located**: `cypress/support/pom/BasePage.js`

#### Key Getters
```javascript
// Element interaction helpers
get pageTitle() { ... }
```

#### Key Methods
```javascript
waitForElement(selector, timeout = 5000)           // Wait for element visibility
clickElement(selector)                             // Wrapped click with retry
typeText(selector, text)                           // Type with clear
assertElement(selector, expectation)               // Assertion wrapper
switchToIframe(selector)                           // Handle iframe navigation
handleAlert(action = 'accept')                     // Dialog handling
mockApiResponse(endpoint, response)                // API mocking
getNetworkMetrics()                                // Performance measurement
takeScreenshot(filename)                           // Screenshot utility
authenticateIfNeeded()                             // Re-auth helper
```

#### Usage
```javascript
// All page objects extend BasePage
class ProductsPage extends BasePage {
  visit() {
    cy.visit('/products');
    this.waitForElement('[data-testid="product-card"]');
  }
}
```

---

### LoginPage

**Purpose**: Senior-grade authentication with security features  
**Located**: `cypress/support/pom/LoginPage.js`

#### Private Selectors (Implementation Details)
```javascript
// All selectors are private - tests cannot access directly
#emailInput = '[data-testid="email-input"]'
#passwordInput = '[data-testid="password-input"]'
#submitButton = '[data-testid="login-button"]'
#errorMessage = '[data-testid="login-error"]'
#rememberMeCheckbox = '[data-testid="remember-me"]'
#forgotPasswordLink = '[data-testid="forgot-password"]'
#lockedMessage = '[data-testid="account-locked"]'
#loadingSpinner = '[data-testid="login-spinner"]'
```

#### Public Getters (API)
```javascript
get emailInput()           // Returns email input element
get passwordInput()        // Returns password input element
get submitButton()         // Returns login button element
get errorMessage()         // Returns error message element
get rememberMeCheckbox()   // Returns checkbox element
get forgotPasswordLink()   // Returns forgot password link
get lockedMessage()        // Returns account locked message
get loadingSpinner()       // Returns loading indicator
```

#### Public Methods (Business Logic)
```javascript
visit()                    // Navigate to login page
clickLoginButton()         // Click submit with validation
fillEmail(email)           // Type email with validation
fillPassword(password)     // Type password securely
submitForm()               // Submit login form
login(email, password)     // Complete login workflow
checkRememberMe()          // Toggle remember me checkbox
assertPageState(state)     // Verify page application state
```

#### Validation Features
```javascript
// Email format validation (RFC 5322 compliant)
isValidEmail(email)        // Returns boolean

// Login attempt tracking
trackLoginAttempt()        // Counts failed attempts
hasExceededLoginAttempts() // Enforces 5-attempt limit
isAccountLocked()          // Detects lockout state

// Password strength validation
isValidPassword(password)  // Min 8 chars, complexity
```

#### Example Test
```javascript
describe('LoginPage', () => {
  it('Should login successfully', () => {
    const loginPage = new LoginPage();
    
    loginPage.visit();
    loginPage.fillEmail('test@example.com');
    loginPage.fillPassword('SecurePass123!');
    loginPage.clickLoginButton();
    
    loginPage.assertPageState('authenticated');
    cy.url().should('include', '/dashboard');
  });

  it('Should show error for invalid email', () => {
    const loginPage = new LoginPage();
    
    loginPage.visit();
    loginPage.fillEmail('invalid-email');
    loginPage.submitForm();
    
    loginPage.errorMessage
      .should('be.visible')
      .and('contain.text', 'Invalid email format');
  });
});
```

---

### ProductsPage

**Purpose**: Product listing, search, and filtering with state tracking  
**Located**: `cypress/support/pom/ProductsPage.js`

#### Private Selectors
```javascript
#searchInput = '[data-testid="search-input"]'
#filterButton = '[data-testid="filter-button"]'
#clearFiltersButton = '[data-testid="clear-filters"]'
#productCards = '[data-testid="product-card"]'
#priceRangeMin = '[data-testid="price-min"]'
#priceRangeMax = '[data-testid="price-max"]'
#categoryFilter = '[data-testid="category-filter"]'
#sortDropdown = '[data-testid="sort-dropdown"]'
#loader = '[data-testid="loader"]'
```

#### Public Getters
```javascript
get searchInput()      // Returns search input element
get filterButton()     // Returns filter button
get clearFiltersButton() // Returns clear filters button
get productCards()     // Returns NodeList of product cards
get loader()           // Returns loading spinner
get sortDropdown()     // Returns sort dropdown element
```

#### Public Methods
```javascript
visit()                         // Navigate to products page
search(searchTerm)              // Search with validation
filterByPriceRange(min, max)    // Apply price filter
filterByCategory(category)      // Apply category filter
sortBy(sortOption)              // Sort products
getProductData(index)           // Retrieve specific product data
addProductToCart(index)         // Add product with validation
clearFilters()                  // Reset all filters
getProductCount()               // Return total product count
```

#### State Tracking
```javascript
// Internal state management
currentFilters = {
  search: null,
  minPrice: null,
  maxPrice: null,
  category: null,
  sort: 'relevance'
}

// Methods update state automatically
filterByPriceRange(500, 1000)  // Updates: currentFilters.minPrice/maxPrice
search('laptop')               // Updates: currentFilters.search
```

#### Validation Features
```javascript
validateSearchTerm(term)       // Validates length and content
validatePriceRange(min, max)   // Min < Max validation
validateCategory(category)     // Category existence check
```

#### Example Test
```javascript
describe('ProductsPage - Advanced Filtering', () => {
  it('Should filter with multiple criteria', () => {
    const page = new ProductsPage();
    
    page.visit();
    page.search('laptop');
    page.filterByCategory('Electronics');
    page.filterByPriceRange(1000, 1500);
    page.sortBy('price-low-high');
    
    // All filters applied automatically
    page.productCards.each(($card) => {
      // Each card should match all filter criteria
      cy.wrap($card).should('contain.text', 'laptop');
      cy.wrap($card)
        .find('[data-testid="product-category"]')
        .should('contain.text', 'Electronics');
      cy.wrap($card)
        .find('[data-testid="product-price"]')
        .invoke('text')
        .then((price) => {
          const amount = parseFloat(price.replace('$', ''));
          expect(amount).to.be.within(1000, 1500);
        });
    });
  });
});
```

---

### CartPage

**Purpose**: Shopping cart management with calculations  
**Located**: `cypress/support/pom/CartPage.js`

#### Private Selectors
```javascript
#cartItems = '[data-testid="cart-item"]'
#quantityInputs = '[data-testid="quantity-input"]'
#subtotalPrice = '[data-testid="subtotal"]'
#taxPrice = '[data-testid="tax"]'
#totalPrice = '[data-testid="total"]'
#discountInput = '[data-testid="discount-input"]'
#applyDiscountButton = '[data-testid="apply-discount"]'
#removeItemButton = '[data-testid="remove-item"]'
#proceedCheckoutButton = '[data-testid="checkout-button"]'
```

#### Public Getters
```javascript
get items()                 // Returns cart item elements
get quantityInputs()        // Returns quantity input elements
get subtotalPrice()         // Returns subtotal display
get taxPrice()             // Returns tax display
get totalPrice()           // Returns total display
get discountInput()        // Returns discount code input
get applyDiscountButton()  // Returns apply discount button
```

#### Public Methods
```javascript
updateItemQuantity(index, quantity)    // Update quantity with validation
removeItem(index)                      // Remove item from cart
getTotal()                             // Returns calculated total as number
applyDiscount(code)                    // Apply discount code
validateTotalCalculation()             // Verify total accuracy
proceedToCheckout()                    // Navigate to checkout
getItemPrice(index)                    // Get specific item price
calculateEstimatedTotal()              // Calculate with current filters
```

#### Calculation Features
```javascript
// Automatic price calculation with floating-point tolerance
validateTotalCalculation()
// Validates: subtotal + tax + shipping - discount = total
// Tolerance: ±0.01 for floating-point precision

// Formula:
// Total = (sum of item prices × quantities) + tax - discount + shipping
```

#### Discount Code Validation
```javascript
isValidDiscountCode(code)
// Validates:
// - Format: A-Z0-9 uppercase only
// - Length: 3-20 characters
// - Not expired
// - Not already applied
```

#### State Tracking
```javascript
currentState = {
  itemCount: 0,
  appliedDiscounts: [],
  calculatedTotal: 0,
  subtotal: 0,
  tax: 0
}
```

#### Example Test
```javascript
describe('CartPage - discount management', () => {
  it('Should calculate total with discount correctly', () => {
    const cart = new CartPage();
    
    // Get initial total
    cart.getTotal().then((initialTotal) => {
      cy.log(`Initial total: $${initialTotal}`);
      
      // Apply 10% discount
      cart.applyDiscount('SAVE10');
      
      // Verify new total is lower
      cart.getTotal().then((discountedTotal) => {
        expect(discountedTotal).to.be.lessThan(initialTotal);
        
        // Verify discount percentage applied correctly
        const expectedDiscount = initialTotal * 0.10;
        const actualDiscount = initialTotal - discountedTotal;
        expect(actualDiscount).to.be.closeTo(expectedDiscount, 0.01);
      });
    });
    
    // Validate calculation is accurate
    cart.validateTotalCalculation();
  });
});
```

---

### CheckoutPage

**Purpose**: Senior-grade checkout flow with payment validation  
**Located**: `cypress/support/pom/CheckoutPage.js`

#### Private Selectors (24 total)
```javascript
#shippingAddressInput = '[data-testid="shipping-address"]'
#cityInput = '[data-testid="city-input"]'
#zipCodeInput = '[data-testid="zip-code"]'
#cardNumberInput = '[data-testid="card-number"]'
#cardExpiryInput = '[data-testid="card-expiry"]'
#cardCvcInput = '[data-testid="card-cvc"]'
#cardholderNameInput = '[data-testid="cardholder-name"]'
#billingAddressSameCheckbox = '[data-testid="billing-address-same"]'
#billingAddressInput = '[data-testid="billing-address"]'
#subtotalPrice = '[data-testid="checkout-subtotal"]'
#shippingCost = '[data-testid="shipping-cost"]'
#taxPrice = '[data-testid="checkout-tax"]'
#totalPrice = '[data-testid="checkout-total"]'
#placeOrderButton = '[data-testid="place-order"]'
#continueButton = '[data-testid="continue-button"]'
#successMessage = '[data-testid="order-success"]'
#errorMessage = '[data-testid="checkout-error"]'
```

#### Public Getters (22 total)
```javascript
get shippingAddressInput()
get cityInput()
get zipCodeInput()
get cardNumberInput()
get cardExpiryInput()
get cardCvcInput()
get cardholderNameInput()
get billingAddressSameCheckbox()
get subtotalPrice()
get shippingCost()
get taxPrice()
get totalPrice()
get placeOrderButton()
get continueButton()
get successMessage()
get errorMessage()
// ... and 6 more
```

#### Public Methods (15+ total)
```javascript
fillShippingInfo(address, city, zipCode)      // Fill shipping with validation
fillPaymentInfo(cardNum, expiry, cvc, name)   // Fill payment with validation
fillBillingInfo(address, city, zipCode)       // Fill billing address
toggleBillingAddressSame()                     // Toggle checkbox
validateOrderTotal()                           // Verify calculation accuracy
placeOrder()                                   // Place order with validation
waitForOrderSuccess(timeout = 10000)           // Wait for success state
completeCheckout()                             // High-level orchestration
```

#### Payment Validation Features
```javascript
// Luhn Algorithm Implementation
isValidCardNumber(cardNumber)
// Validates card number using industry-standard Luhn algorithm
// Rejects: invalid format, wrong length, failed checksum

// Expiry Validation
isValidExpiry(expiry)
// Format: MM/YY (e.g., 1225)
// Validates: not expired, valid month (01-12), future year
// Rejects: past dates, invalid format

// CVC Validation
isValidCVC(cvc)
// Length: 3-4 digits
// Validates: numeric only, correct length for card type
// American Express: 4 digits
// Visa/MasterCard/Discover: 3 digits

// Zip Code Validation
isValidZipCode(zipCode)
// Formats:
// - XXXXX (5 digits): 12345
// - XXXXX-XXXX (ZIP+4): 12345-6789
// Rejects: invalid format, non-numeric characters
```

#### Order Calculation with Precision
```javascript
calculateOrderTotal()
// Formula: subtotal + shipping + tax - discount = total
// Tolerance: ±0.01 (handles floating-point precision)
// Validates: all components exist and are numbers
// Returns: rounded to 2 decimal places

validateOrderTotal()
// Performs calculation
// Compares with displayed total
// Throws error if mismatch exceeds tolerance
```

#### State Management
```javascript
currentState = {
  SHIPPING = 'shipping',
  PAYMENT = 'payment',
  REVIEW = 'review',
  PROCESSING = 'processing',
  SUCCESS = 'success',
  ERROR = 'error'
}

// Automatically updated based on form state
getCurrentState()  // Returns current checkout stage
```

#### Example Test
```javascript
describe('CheckoutPage - Payment Validation', () => {
  it('Should reject card with invalid Luhn checksum', () => {
    const checkout = new CheckoutPage();
    
    checkout.fillShippingInfo('123 Main St', 'New York', '10001');
    checkout.fillPaymentInfo('4111111111111110', '1225', '123', 'John Doe');
    
    // Luhn validation fails (invalid checksum)
    checkout.placeOrder();
    
    checkout.errorMessage
      .should('be.visible')
      .and('contain.text', 'Invalid card number');
  });

  it('Should reject expired card', () => {
    const checkout = new CheckoutPage();
    
    checkout.fillShippingInfo('123 Main St', 'New York', '10001');
    checkout.fillPaymentInfo('4111111111111111', '0120', '123', 'John Doe');
    
    // Expiry in past
    checkout.placeOrder();
    
    checkout.errorMessage
      .should('be.visible')
      .and('contain.text', 'Card has expired');
  });

  it('Should complete checkout successfully', () => {
    const checkout = new CheckoutPage();
    
    checkout.fillShippingInfo('123 Main St', 'New York', '10001');
    checkout.fillPaymentInfo('4111111111111111', '1225', '123', 'John Doe');
    
    // High-level orchestration
    checkout.completeCheckout();
    
    // Wait for success
    checkout.waitForOrderSuccess();
    
    checkout.successMessage.should('be.visible');
  });
});
```

---

### OrdersPage

**Purpose**: Order history and management with filtering  
**Located**: `cypress/support/pom/OrdersPage.js`

#### Private Selectors (20+ total)
```javascript
#orderCards = '[data-testid="order-card"]'
#emptyOrdersMessage = '[data-testid="empty-orders"]'
#filterStatusDropdown = '[data-testid="filter-status"]'
#dateRangeFilter = '[data-testid="date-range"]'
#searchInput = '[data-testid="order-search"]'
#loader = '[data-testid="orders-loader"]'
#viewDetailsButton = '[data-testid="view-details"]'
#downloadInvoiceButton = '[data-testid="download-invoice"]'
#trackOrderButton = '[data-testid="track-order"]'
#reorderButton = '[data-testid="reorder"]'
#cancelOrderButton = '[data-testid="cancel-order"]'
#sortDropdown = '[data-testid="sort-orders"]'
```

#### Public Getters (17 total)
```javascript
get orderCards()              // Returns all order card elements
get emptyOrdersMessage()      // Returns empty state message
get filterStatusDropdown()    // Returns status filter dropdown
get dateRangeFilter()         // Returns date range filter
get searchInput()             // Returns search input
get loader()                  // Returns loading spinner
// ... additional getters for specific order elements
```

#### Public Methods (13+ total)
```javascript
getOrderCount()                           // Return total order count
getOrderByIndex(index)                    // Get specific order object
viewOrderDetails(index)                   // Navigate to order details
downloadInvoice(index)                    // Download order invoice
trackOrder(index)                         // View shipment tracking
reorderFromOrder(index)                   // Reorder all items from order
cancelOrder(index)                        // Cancel pending order
filterByStatus(status)                    // Filter by order status
filterByDateRange(startDate, endDate)     // Filter by date range
searchOrders(searchTerm)                  // Search order history
sortBy(sortOption)                        // Sort orders by criteria
clearFilters()                            // Reset all filters
```

#### Order Statuses
```javascript
STATUSES = {
  PENDING: 'PENDING',         // Awaiting processing
  PROCESSING: 'PROCESSING',   // Being prepared
  SHIPPED: 'SHIPPED',         // In transit
  DELIVERED: 'DELIVERED',     // Successfully delivered
  CANCELLED: 'CANCELLED',     // User-cancelled
  REFUNDED: 'REFUNDED'        // Refund processed
}
```

#### Filter State Management
```javascript
currentFilters = {
  status: null,
  searchTerm: null,
  dateRange: { start: null, end: null },
  sortBy: 'date-newest'
}

// All filter methods update state automatically
filterByStatus('DELIVERED')   // Updates: currentFilters.status
searchOrders('ORD')           // Updates: currentFilters.searchTerm
filterByDateRange('2024-01-01', '2024-12-31')  // Updates: currentFilters.dateRange
```

#### Assertion Methods
```javascript
assertOrderExists(index)           // Verify order card exists
assertOrderStatus(index, status)   // Verify order has status
assertOrdersDisplayed()            // Verify any orders shown
assertEmptyOrderMessage()          // Verify empty state message
```

#### Example Test
```javascript
describe('OrdersPage - Order Management', () => {
  it('Should filter and view delivered orders', () => {
    const orders = new OrdersPage();
    
    cy.visit('/my-orders');
    
    // Filter by status
    orders.filterByStatus('DELIVERED');
    
    // Verify all displayed orders are delivered
    orders.orderCards.each(($card) => {
      cy.wrap($card)
        .find('[data-testid="order-status"]')
        .should('contain.text', 'DELIVERED');
    });
    
    // View details of first delivered order
    orders.viewOrderDetails(0);
    cy.url().should('include', '/orders/');
  });

  it('Should search and reorder previous order', () => {
    const orders = new OrdersPage();
    
    cy.visit('/my-orders');
    
    // Search for specific order
    orders.searchOrders('ORD-2024-001');
    
    // Find and reorder
    orders.reorderFromOrder(0);
    
    // Should navigate to cart with items
    cy.url().should('include', '/cart');
    cy.get('[data-testid="cart-item"]').should('have.length.greaterThan', 0);
  });

  it('Should cancel pending order with confirmation', () => {
    const orders = new OrdersPage();
    
    cy.visit('/my-orders');
    
    // Filter for pending only
    orders.filterByStatus('PENDING');
    
    // Cancel first pending order
    orders.cancelOrder(0);
    
    // Confirm cancellation
    cy.get('[data-testid="cancel-confirmation"]')
      .should('be.visible');
    cy.get('[data-testid="confirm-cancel"]').click();
    
    // Verify success
    cy.get('[data-testid="cancel-success"]').should('be.visible');
  });
});
```

---

## Design Patterns

### 1. Singleton Pattern

Each page object maintains a single instance per session:

```javascript
// ❌ Creating new instance each time (inefficient)
const login1 = new LoginPage();
const login2 = new LoginPage();
// Two separate instances exist

// ✅ Reusing same instance (efficient)
const loginPage = new LoginPage();
loginPage.visit();
loginPage.fillEmail('test@example.com');
// Same instance used throughout test
```

### 2. Builder Pattern (Test Data)

```javascript
// Flexible test data creation
const user = new UserBuilder()
  .withEmail('test@example.com')
  .withPassword('SecurePass123!')
  .withFirstName('John')
  .asVerified()
  .build();
// Result: Complete user object with validation
```

### 3. Factory Pattern (API Interactions)

```javascript
// Centralized API client factory
const apiClient = new ApiClient(baseUrl);

// Automatic error handling and retry logic
apiClient.post('/api/orders', orderData)
  .then(response => {
    // Automatic retries on 5xx errors
    // Custom error classes for different failures
    // Built-in logging and metrics
  });
```

### 4. Page Factory (Page Object Instantiation)

```javascript
// Helper for accessing pages
function getLoginPage() {
  return new LoginPage();
}

function getProductsPage() {
  return new ProductsPage();
}

// In tests
getLoginPage().login('user@example.com', 'password');
getProductsPage().search('laptop');
```

---

## Integration Examples

### Simple Multi-Page Flow

```javascript
describe('Login and Product Search', () => {
  it('Should login and search for products', () => {
    // Initialize pages
    const loginPage = new LoginPage();
    const productsPage = new ProductsPage();
    
    // Login
    loginPage.visit();
    loginPage.login('user@example.com', 'Password123!');
    
    // Search on products page
    productsPage.visit();
    productsPage.search('laptop');
    
    // Verify results
    productsPage.productCards.should('have.length.greaterThan', 0);
  });
});
```

### Complex E-Commerce Workflow

```javascript
describe('Complete Purchase', () => {
  it('Should complete full purchase flow', () => {
    const login = new LoginPage();
    const products = new ProductsPage();
    const cart = new CartPage();
    const checkout = new CheckoutPage();
    
    // 1. Login
    login.visit();
    login.login('user@example.com', 'Password123!');
    
    // 2. Search and filter
    products.visit();
    products.search('laptop');
    products.filterByPriceRange(1000, 1500);
    
    // 3. Add to cart
    products.addProductToCart(0);
    
    // 4. Apply discount
    cy.visit('/cart');
    cart.applyDiscount('SAVE10');
    
    // 5. Checkout
    cart.proceedToCheckout();
    checkout.fillShippingInfo('123 Main St', 'New York', '10001');
    checkout.fillPaymentInfo('4111111111111111', '1225', '123', 'John Doe');
    checkout.completeCheckout();
    
    // 6. Verify success
    checkout.waitForOrderSuccess();
    cy.get('[data-testid="order-number"]').should('be.visible');
  });
});
```

### Multi-Page State Validation

```javascript
describe('State Persistence', () => {
  it('Should maintain cart state across navigation', () => {
    const products = new ProductsPage();
    const cart = new CartPage();
    
    // Add products
    products.visit();
    products.addProductToCart(0);
    products.addProductToCart(1);
    
    cy.get('[data-testid="cart-badge"]').should('contain', '2');
    
    // Navigate away
    cy.visit('/');
    cy.visit('/products');
    
    // Cart items persist
    cy.get('[data-testid="cart-badge"]').should('contain', '2');
    
    // Verify in cart page
    cy.visit('/cart');
    cart.items.should('have.length', 2);
  });
});
```

---

## Best Practices

### 1. Meaningful Getter Names

```javascript
// ✅ Clear and descriptive
get loginButton() { ... }
get productCards() { ... }
get totalPrice() { ... }
get emptyOrdersMessage() { ... }

// ❌ Vague or misleading
get button1() { ... }
get items() { ... }           // Too generic
get price() { ... }            // Which price?
get message() { ... }          // What message?
```

### 2. Validation in Methods

```javascript
// ✅ Validate before interaction
search(term) {
  if (!term || term.length === 0) {
    throw new Error('Search term cannot be empty');
  }
  cy.get(this.#searchInput).clear().type(term);
}

// ❌ Let invalid data through to tests
search(term) {
  cy.get(this.#searchInput).clear().type(term);
}
```

### 3. Clear Method Names

```javascript
// ✅ Action-based naming
login(email, password)
addProductToCart(index)
completeCheckout()
filterByPriceRange(min, max)

// ❌ Ambiguous naming
doLogin(email, password)           // "do" is redundant
cart(index)                        // Unclear action
submit()                           // Submit what?
filter(options)                    // Filter what?
```

### 4. Chainable Methods (When Appropriate)

```javascript
// ✅ Some methods can return `this` for chaining
filterByCategory(category) {
  // ... implementation
  return this;  // Enable chaining
}

// Usage
products
  .filterByCategory('Electronics')
  .filterByPriceRange(500, 1000)
  .sortBy('price-low-high');

// ✅ But not for methods that navigate
proceedToCheckout()  // Don't return `this` - changes page
```

### 5. Consistent Error Handling

```javascript
// ✅ Use custom error classes
if (!this.isValidEmail(email)) {
  throw new InvalidEmailError(`Invalid email format: ${email}`);
}

// ✅ Provide helpful error messages
throw new Error(`Product at index ${index} not found. ${this.productCards.length} products available.`);

// ❌ Generic or unhelpful errors
throw new Error('Error');
throw new Error('Failed');
```

### 6. Documentation with JSDoc

```javascript
/**
 * Search for products by keyword
 * 
 * @param {string} searchTerm - The product name or keyword to search
 * @returns {Cypress.Chainable} - Returns cy.get promise for chaining
 * 
 * @example
 * productsPage.search('laptop');
 * productsPage.productCards.should('have.length.greaterThan', 0);
 * 
 * @throws {Error} - If search term is empty or exceeds 100 characters
 */
search(searchTerm) {
  if (!searchTerm || searchTerm.length > 100) {
    throw new Error('Search term must be 1-100 characters');
  }
  cy.get(this.#searchInput).clear().type(searchTerm);
  cy.get(this.#loader).should('not.exist');
}
```

---

## Common Issues & Solutions

### Issue 1: Tests Pass but Selectors Are Fragile

**Problem**: Selectors break frequently when UI changes

**Solution**: Use stable selectors
```javascript
// ❌ Fragile (brittle to CSS/DOM changes)
cy.get('.btn.primary.large')

// ✅ Stable (official test IDs)
cy.get('[data-testid="login-button"]')

// ✅ Encapsulated in POM
get loginButton() {
  return cy.get('[data-testid="login-button"]');
}
```

### Issue 2: Flaky Tests Due to Timing

**Problem**: Tests fail intermittently due to loading states

**Solution**: Use explicit waits in POMs
```javascript
// ❌ Flaky (no wait for loading)
search(term) {
  cy.get(this.#searchInput).type(term);
  cy.get(this.#productCards).first().click();  // Might execute before results load
}

// ✅ Robust (waits for loading)
search(term) {
  cy.get(this.#searchInput).type(term);
  cy.get(this.#loader).should('not.exist');  // Wait for search to complete
  cy.get(this.#productCards).should('have.length.greaterThan', 0);
}
```

### Issue 3: Duplicate Test Code

**Problem**: Same interactions repeated across tests

**Solution**: Extract to POM methods
```javascript
// ❌ Duplicated in multiple tests
cy.get('[data-testid="email"]').type('test@example.com');
cy.get('[data-testid="password"]').type('password123');
cy.get('[data-testid="login"]').click();

cy.get('[data-testid="email"]').type('test2@example.com');
cy.get('[data-testid="password"]').type('password456');
cy.get('[data-testid="login"]').click();

// ✅ Extracted to POM method
loginPage.login('test@example.com', 'password123');
loginPage.login('test2@example.com', 'password456');
```

### Issue 4: Difficult to Maintain Validation Rules

**Problem**: Validation logic scattered across tests

**Solution**: Centralize in POM
```javascript
// ❌ Validation in tests (hard to maintain)
cy.get('[data-testid="discount"]').type('INVALID@CODE');
cy.get('[data-testid="error"]').should('contain.text', 'Invalid');

// ✅ Validation in POM (single source of truth)
applyDiscount(code) {
  if (!/^[A-Z0-9]{3,20}$/.test(code)) {
    throw new Error(`Invalid discount code format: ${code}`);
  }
  cy.get(this.#discountInput).type(code);
}
```

### Issue 5: Cart Calculations Don't Match UI

**Problem**: Manual calculation in tests vs actual totals

**Solution**: Use POM with built-in validation
```javascript
// ✅ POM handles calculation validation
cartPage.validateTotalCalculation();

// ✅ POM provides calculated value
cartPage.getTotal().then((total) => {
  expect(total).to.equal(expectedAmount);
});
```

---

## Testing the POM Layer

### POM Unit Tests

```javascript
describe('LoginPage POM', () => {
  describe('Email Validation', () => {
    it('Should accept valid email formats', () => {
      const page = new LoginPage();
      
      expect(page.isValidEmail('test@example.com')).to.be.true;
      expect(page.isValidEmail('user+tag@domain.co.uk')).to.be.true;
    });

    it('Should reject invalid email formats', () => {
      const page = new LoginPage();
      
      expect(page.isValidEmail('invalid')).to.be.false;
      expect(page.isValidEmail('test@')).to.be.false;
    });
  });

  describe('Password Validation', () => {
    it('Should enforce minimum length', () => {
      const page = new LoginPage();
      
      expect(page.isValidPassword('Short1')).to.be.false;
      expect(page.isValidPassword('ValidPass123')).to.be.true;
    });
  });
});
```

### Integration Tests

See `ecommerce-pom.cy.js` and `integration-pom.cy.js` for complete test suites demonstrating:
- Single page workflows
- Multi-page workflows
- State management across pages
- Error scenarios
- Edge cases
- Performance validation

---

## File Structure

```
cypress/
├── e2e/
│   ├── auth-pom.cy.js              # Authentication tests using POM
│   ├── ecommerce-pom.cy.js         # E-commerce tests using POM
│   └── integration-pom.cy.js       # Complex integration tests
│
├── support/
│   ├── pom/
│   │   ├── BasePage.js             # Base class for all pages
│   │   ├── LoginPage.js            # Login page object
│   │   ├── ProductsPage.js         # Products page object
│   │   ├── CartPage.js             # Cart page object
│   │   ├── CheckoutPage.js         # Checkout page object
│   │   └── OrdersPage.js           # Orders page object
│   │
│   ├── e2e.js                      # Cypress setup
│   ├── commands.js                 # Custom commands
│   └── helpers/
│       ├── TestDataBuilder.js      # Test data factories
│       └── ApiClient.js            # API client factory
```

---

## Conclusion

This senior-grade POM architecture demonstrates:

✅ **Encapsulation**: Private selectors, public APIs  
✅ **Maintainability**: Single source of truth for page logic  
✅ **Robustness**: Built-in validation and error handling  
✅ **Readability**: Clear method names and getter patterns  
✅ **Scalability**: Easily extend with new pages and features  
✅ **Best Practices**: Following industry-standard patterns  

For detailed examples, see the test files:
- `ecommerce-pom.cy.js` - Page object demonstration
- `integration-pom.cy.js` - Complex workflow validation
- Individual page classes in `cypress/support/pom/`

---

**Last Updated**: 2024  
**Pattern Version**: 2.0 (Senior Grade)  
**Status**: Production Ready
