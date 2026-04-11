// cypress/support/commands.js
/**
 * Custom Cypress Commands
 * Comandos reutilizables para optimizar los tests
 */

// ============================================
// LOGIN & AUTHENTICATION 🔐
// ============================================
// ============================================
// LOGIN & AUTHENTICATION 🔐
// ============================================
Cypress.Commands.add('login', (email, password) => {
  // Make API login request
  cy.request({
    method: 'POST',
    url: '/api/login',
    body: {
      email: email,
      password: password
    }
  }).then((response) => {
    expect(response.status).to.eq(200);
    expect(response.body.success).to.be.true;
  });
  
  // Navigate to products page
  cy.visit('/products');
  cy.url().should('include', '/products');
});

Cypress.Commands.add('loginWithFixture', () => {
  cy.fixture('users.json').then((user) => {
    cy.login(user.validUser.email, user.validUser.password);
  });
});

Cypress.Commands.add('logout', () => {
  cy.get('[data-testid="logout-button"]').click();
  cy.url().should('not.include', '/dashboard');
});

// ============================================
// SHOPPING FUNCTIONALITY 🛒
// ============================================
Cypress.Commands.add('addProductToCart', (productId) => {
  cy.visit(`/products/${productId}`);
  cy.get('[data-testid="add-to-cart-button"]').click();
  cy.get('[data-testid="toast-message"]')
    .should('be.visible')
    .and('contain', 'Added to cart');
  cy.get('[data-testid="cart-badge"]').should('contain.text', /\d+/);
});

Cypress.Commands.add('removeProductFromCart', (productId) => {
  cy.visit('/cart');
  cy.get(`[data-testid="remove-product-${productId}"]`).click();
  cy.get('[data-testid="confirm-remove"]').click();
  cy.get('[data-testid="toast-message"]')
    .should('contain', 'Removed from cart');
});

Cypress.Commands.add('goToCheckout', () => {
  cy.visit('/cart');
  cy.get('[data-testid="checkout-button"]').should('be.enabled').click();
  cy.url().should('include', '/checkout');
});

Cypress.Commands.add('fillShippingInfo', (address, city, zip) => {
  cy.get('[data-testid="address-input"]').type(address);
  cy.get('[data-testid="city-input"]').type(city);
  cy.get('[data-testid="zip-input"]').type(zip);
  cy.get('[data-testid="continue-button"]').click();
});

Cypress.Commands.add('fillPaymentInfo', (cardNumber, expiry, cvc) => {
  cy.get('[data-testid="card-number"]').type(cardNumber, { delay: 50 });
  cy.get('[data-testid="expiry"]').type(expiry);
  cy.get('[data-testid="cvc"]').type(cvc);
});

Cypress.Commands.add('completeCheckout', () => {
  cy.get('[data-testid="place-order-button"]').should('be.enabled').click();
  cy.url().should('include', '/order-confirmation');
  cy.get('[data-testid="order-number"]').should('be.visible');
  cy.get('[data-testid="success-message"]').should(
    'contain',
    'Thank you for your purchase'
  );
});

Cypress.Commands.add('applyDiscountCode', (code) => {
  cy.get('[data-testid="discount-input"]').type(code);
  cy.get('[data-testid="apply-discount"]').click();
});

// ============================================
// SEARCH & FILTER 🔍
// ============================================
Cypress.Commands.add('searchProducts', (searchTerm) => {
  cy.get('[data-testid="search-input"]').clear().type(searchTerm);
  cy.get('[data-testid="search-button"]').click();
  cy.get('[data-testid="product-card"]').should('have.length.greaterThan', 0);
});

Cypress.Commands.add('filterByPriceRange', (minPrice, maxPrice) => {
  cy.get('[data-testid="price-min"]').type(minPrice);
  cy.get('[data-testid="price-max"]').type(maxPrice);
  cy.get('[data-testid="filter-button"]').click();
});

Cypress.Commands.add('filterByCategory', (categoryName) => {
  cy.get(`[data-testid="category-${categoryName}"]`).click();
});

// ============================================
// UI INTERACTIONS 🎨
// ============================================
Cypress.Commands.add('waitForLoader', () => {
  cy.get('[data-testid="loader"]', { timeout: 5000 }).should('not.exist');
});

Cypress.Commands.add('getToastMessage', () => {
  return cy.get('[data-testid="toast-message"]', { timeout: 5000 });
});

Cypress.Commands.add('closeToast', () => {
  cy.get('[data-testid="toast-close"]').click({ force: true });
});

Cypress.Commands.add('selectDropdownOption', (selector, optionText) => {
  cy.get(selector).click();
  cy.get('[role="option"]').contains(optionText).click();
});

// ============================================
// ASSERTIONS 📋
// ============================================
Cypress.Commands.add('shouldBeCheckoutPage', () => {
  cy.url().should('include', '/checkout');
  cy.get('[data-testid="checkout-title"]').should(
    'contain',
    'Checkout'
  );
});

Cypress.Commands.add('shouldBeLoggedIn', () => {
  cy.get('[data-testid="user-menu"]').should('be.visible');
  cy.url().should('include', '/dashboard');
});

Cypress.Commands.add('shouldBeLoggedOut', () => {
  cy.get('[data-testid="login-button"]').should('be.visible');
  cy.url().should('not.include', '/dashboard');
});

// ============================================
// ERROR HANDLING
// ============================================
// Ignorar errores específicos de ResizeObserver
Cypress.on('uncaught:exception', (err) => {
  if (err.message.includes('ResizeObserver loop')) {
    return false;
  }
  // Por defecto, dejar que otros errores causen fallo
  return true;
});
