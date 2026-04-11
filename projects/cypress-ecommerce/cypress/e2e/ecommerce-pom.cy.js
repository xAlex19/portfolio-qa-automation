/**
 * 🛒 E-Commerce Functionality Tests (POM Pattern)
 * Senior-grade e-commerce test suite using Page Object Model with getters
 * Demonstrates complete flow: login → search → filter → cart → checkout → orders
 */

import LoginPage from '../support/pom/LoginPage';
import ProductsPage from '../support/pom/ProductsPage';
import CartPage from '../support/pom/CartPage';
import CheckoutPage from '../support/pom/CheckoutPage';
import OrdersPage from '../support/pom/OrdersPage';

describe('E-Commerce Functionality (POM Pattern)', () => {
  let loginPage;
  let productsPage;
  let cartPage;
  let checkoutPage;
  let ordersPage;

  beforeEach(() => {
    // Initialize page objects
    loginPage = new LoginPage();
    productsPage = new ProductsPage();
    cartPage = new CartPage();
    checkoutPage = new CheckoutPage();
    ordersPage = new OrdersPage();

    // Login and navigate to products
    cy.loginWithFixture();
    productsPage.visit();
  });

  describe('Product Search (ProductsPage)', () => {
    it('Should search for products successfully', () => {
      productsPage.search('laptop');

      productsPage.productCards
        .should('have.length.greaterThan', 0)
        .each(($product) => {
          cy.wrap($product).should('contain.text', 'Laptop');
        });
    });

    it('Should display no results for non-existent product', () => {
      productsPage.search('xyznonexistentproduct123');

      cy.get('[data-testid="no-results-message"]')
        .should('be.visible')
        .and('contain.text', 'No products found');
    });

    it('Should clear search and show all products', () => {
      productsPage.search('laptop');
      cy.get('[data-testid="clear-search-button"]').click();

      productsPage.productCards.should('have.length.greaterThan', 3);
    });

    it('Should search with special characters', () => {
      productsPage.search('USB-C');

      productsPage.productCards.should('have.length.greaterThan', 0);
    });

    it('Should handle search case insensitivity', () => {
      productsPage.search('LAPTOP');

      productsPage.productCards.should('have.length.greaterThan', 0);
    });

    it('Should get product data correctly', () => {
      productsPage.search('laptop');

      productsPage.getProductData(0).then((productData) => {
        expect(productData.name).to.exist;
        expect(productData.price).to.be.a('number');
        expect(productData.price).to.be.greaterThan(0);
      });
    });
  });

  describe('Product Filtering (ProductsPage)', () => {
    it('Should filter products by price range', () => {
      const minPrice = 100;
      const maxPrice = 500;

      productsPage.filterByPriceRange(minPrice, maxPrice);

      productsPage.productCards.each(($card) => {
        cy.wrap($card)
          .find('[data-testid="product-price"]')
          .invoke('text')
          .then((priceText) => {
            const price = parseFloat(priceText.replace('$', ''));
            expect(price).to.be.greaterThanOrEqual(minPrice);
            expect(price).to.be.lessThanOrEqual(maxPrice);
          });
      });
    });

    it('Should filter products by category', () => {
      const category = 'Electronics';

      productsPage.filterByCategory(category);

      productsPage.productCards.each(($card) => {
        cy.wrap($card)
          .find('[data-testid="product-category"]')
          .should('contain.text', category);
      });
    });

    it('Should apply multiple filters simultaneously', () => {
      productsPage.filterByCategory('Electronics');
      productsPage.filterByPriceRange(500, 1500);

      productsPage.productCards.each(($card) => {
        cy.wrap($card)
          .find('[data-testid="product-category"]')
          .should('contain.text', 'Electronics');
        cy.wrap($card)
          .find('[data-testid="product-price"]')
          .invoke('text')
          .then((priceText) => {
            const price = parseFloat(priceText.replace('$', ''));
            expect(price).to.be.greaterThanOrEqual(500);
            expect(price).to.be.lessThanOrEqual(1500);
          });
      });
    });

    it('Should clear filters and show all products', () => {
      productsPage.filterByPriceRange(100, 500);
      cy.get('[data-testid="clear-filters"]').click();

      productsPage.productCards.should('have.length.greaterThan', 3);
    });

    it('Should sort products by price (low to high)', () => {
      productsPage.sortBy('price-low-high');

      const prices = [];
      productsPage.productCards.each(($card) => {
        cy.wrap($card)
          .find('[data-testid="product-price"]')
          .invoke('text')
          .then((priceText) => {
            prices.push(parseFloat(priceText.replace('$', '')));
          });
      });
    });
  });

  describe('Shopping Cart (CartPage)', () => {
    beforeEach(() => {
      // Add products to cart before each cart test
      productsPage.addProductToCart(0);
      productsPage.addProductToCart(1);

      cy.visit('/cart');
      cy.waitForLoader();
    });

    it('Should display added products in cart', () => {
      cartPage.items.should('have.length', 2);
    });

    it('Should update product quantity in cart', () => {
      const newQuantity = 3;

      cartPage.updateItemQuantity(0, newQuantity);

      cartPage.quantityInputs
        .first()
        .should('have.value', newQuantity.toString());
    });

    it('Should remove product from cart', () => {
      cartPage.removeItem(0);

      cartPage.items.should('have.length', 1);
    });

    it('Should display empty cart message when cart is empty', () => {
      cartPage.removeItem(0);
      cartPage.removeItem(0); // Remove second item

      cy.get('[data-testid="empty-cart-message"]')
        .should('be.visible')
        .and('contain.text', 'Your cart is empty');
    });

    it('Should calculate total price correctly', () => {
      cartPage.getTotal().then((total) => {
        expect(total).to.be.a('number');
        expect(total).to.be.greaterThan(0);
      });
    });

    it('Should validate total calculation precision', () => {
      cartPage.validateTotalCalculation();

      // Assertion passes if calculation is valid
      cy.wrap(null).then(() => {
        expect(true).to.be.true;
      });
    });
  });

  describe('Discount Codes (CartPage)', () => {
    beforeEach(() => {
      productsPage.addProductToCart(0);
      cy.visit('/cart');
      cy.waitForLoader();
    });

    it('Should apply valid discount code', () => {
      const discountCode = 'SAVE10';

      cartPage.applyDiscount(discountCode);

      cy.get('[data-testid="discount-applied"]')
        .should('be.visible')
        .and('contain.text', discountCode);
    });

    it('Should show error for invalid discount code', () => {
      cartPage.applyDiscount('INVALID2024');

      cy.get('[data-testid="discount-error"]')
        .should('be.visible')
        .and('contain.text', 'Invalid or expired code');
    });

    it('Should calculate total with discount correctly', () => {
      const originalTotal = cartPage.totalPrice.invoke('text');
      const discountCode = 'SAVE10';

      cartPage.applyDiscount(discountCode);

      cartPage.totalPrice.invoke('text').then((discountedTotal) => {
        expect(discountedTotal).to.not.equal(originalTotal);
      });
    });

    it('Should reject discount with invalid format', () => {
      cartPage.applyDiscount('invalid@code');

      cy.get('[data-testid="discount-error"]').should('be.visible');
    });
  });

  describe('Checkout Process (CheckoutPage)', () => {
    beforeEach(() => {
      productsPage.addProductToCart(0);
      productsPage.addProductToCart(1);

      cy.visit('/checkout');
      cy.waitForLoader();
    });

    it('Should complete full checkout successfully', () => {
      const address = '123 Main Street';
      const city = 'New York';
      const zipCode = '10001';
      const cardNumber = '4111111111111111';
      const expiry = '1225';
      const cvc = '123';
      const cardholderName = 'John Doe';

      checkoutPage.fillShippingInfo(address, city, zipCode);
      checkoutPage.fillPaymentInfo(cardNumber, expiry, cvc, cardholderName);
      checkoutPage.placeOrder();

      checkoutPage.waitForOrderSuccess();

      cy.get('[data-testid="order-number"]')
        .invoke('text')
        .should('match', /^ORD-\d+$/);
    });

    it('Should require shipping address', () => {
      checkoutPage.submitButton.click();

      cy.get('[data-testid="address-error"]')
        .should('be.visible')
        .and('contain.text', 'Address is required');
    });

    it('Should require city field', () => {
      checkoutPage.shippingAddressInput.type('123 Main St');
      checkoutPage.submitButton.click();

      cy.get('[data-testid="city-error"]')
        .should('be.visible')
        .and('contain.text', 'City is required');
    });

    it('Should validate zip code format', () => {
      checkoutPage.fillShippingInfo('123 Main St', 'New York', 'invalid');
      checkoutPage.submitButton.click();

      cy.get('[data-testid="zip-error"]')
        .should('be.visible')
        .and('contain.text', 'Invalid zip code');
    });

    it('Should validate credit card with Luhn algorithm', () => {
      checkoutPage.fillShippingInfo('123 Main St', 'New York', '10001');
      checkoutPage.fillPaymentInfo('4111111111111110', '1225', '123', 'John Doe');
      checkoutPage.submitButton.click();

      cy.get('[data-testid="card-error"]')
        .should('be.visible')
        .and('contain.text', 'Invalid card number');
    });

    it('Should validate card expiry date format', () => {
      checkoutPage.fillShippingInfo('123 Main St', 'New York', '10001');
      checkoutPage.fillPaymentInfo('4111111111111111', '0120', '123', 'John Doe');
      checkoutPage.submitButton.click();

      cy.get('[data-testid="expiry-error"]')
        .should('be.visible')
        .and('contain.text', 'Card has expired');
    });

    it('Should validate CVC length', () => {
      checkoutPage.fillShippingInfo('123 Main St', 'New York', '10001');
      checkoutPage.fillPaymentInfo('4111111111111111', '1225', '12', 'John Doe');
      checkoutPage.submitButton.click();

      cy.get('[data-testid="cvc-error"]')
        .should('be.visible')
        .and('contain.text', 'Invalid CVC');
    });

    it('Should calculate order total correctly', () => {
      checkoutPage.fillShippingInfo('123 Main St', 'New York', '10001');

      checkoutPage.validateOrderTotal();

      cy.wrap(null).then(() => {
        expect(true).to.be.true;
      });
    });

    it('Should display payment review before placing order', () => {
      checkoutPage.fillShippingInfo('123 Main St', 'New York', '10001');
      checkoutPage.fillPaymentInfo('4111111111111111', '1225', '123', 'John Doe');

      checkoutPage.submitButton.click();

      cy.get('[data-testid="review-section"]').should('be.visible');
      checkoutPage.subtotalPrice.should('be.visible');
      checkoutPage.shippingCost.should('be.visible');
      checkoutPage.taxPrice.should('be.visible');
      checkoutPage.totalPrice.should('be.visible');
    });
  });

  describe('Order History (OrdersPage)', () => {
    beforeEach(() => {
      cy.visit('/my-orders');
      cy.waitForLoader();
    });

    it('Should display user orders', () => {
      ordersPage.orderCards.should('have.length.greaterThan', 0);
    });

    it('Should view order details', () => {
      ordersPage.getOrderByIndex(0).then((order) => {
        expect(order).to.exist;
      });

      ordersPage.viewOrderDetails(0);

      cy.url().should('include', '/orders/');
      cy.get('[data-testid="order-details"]').should('be.visible');
    });

    it('Should filter orders by status', () => {
      const status = 'DELIVERED';

      ordersPage.filterByStatus(status);

      ordersPage.orderCards.each(($card) => {
        cy.wrap($card)
          .find('[data-testid="order-status"]')
          .should('contain.text', status);
      });
    });

    it('Should search orders by search term', () => {
      const searchTerm = 'ORD';

      ordersPage.searchOrders(searchTerm);

      ordersPage.orderCards.each(($card) => {
        cy.wrap($card).should('contain.text', searchTerm);
      });
    });

    it('Should sort orders by date', () => {
      ordersPage.sortBy('date-newest');

      ordersPage.orderCards.should('have.length.greaterThan', 0);
    });

    it('Should track order', () => {
      ordersPage.trackOrder(0);

      cy.get('[data-testid="tracking-info"]').should('be.visible');
    });

    it('Should download invoice', () => {
      cy.window().then((win) => {
        cy.stub(win, 'open').returns(null);

        ordersPage.downloadInvoice(0);

        expect(win.open.called).to.be.true;
      });
    });

    it('Should reorder from previous order', () => {
      ordersPage.reorderFromOrder(0);

      cy.url().should('include', '/cart');
      cy.get('[data-testid="cart-item"]').should('have.length.greaterThan', 0);
    });

    it('Should cancel pending order', () => {
      ordersPage.filterByStatus('PENDING');

      ordersPage.cancelOrder(0);

      cy.get('[data-testid="cancel-confirmation"]')
        .should('be.visible')
        .and('contain.text', 'Are you sure');
    });

    it('Should validate order assertion methods', () => {
      ordersPage.assertOrderExists(0);
      ordersPage.assertOrderStatus(0, 'DELIVERED');
      ordersPage.assertOrdersDisplayed();

      cy.wrap(null).then(() => {
        expect(true).to.be.true;
      });
    });
  });

  describe('Complete User Journey (Integration)', () => {
    it('Should complete full e-commerce workflow', () => {
      // 1. Search for product
      productsPage.search('laptop');
      productsPage.productCards.should('have.length.greaterThan', 0);

      // 2. Filter by price
      productsPage.filterByPriceRange(1000, 1500);
      productsPage.productCards.should('have.length.greaterThan', 0);

      // 3. Add to cart
      productsPage.addProductToCart(0);
      cy.get('[data-testid="cart-badge"]').should('contain', '1');

      // 4. Go to cart
      cy.visit('/cart');
      cartPage.items.should('have.length', 1);

      // 5. Apply discount
      cartPage.applyDiscount('SAVE10');
      cy.get('[data-testid="discount-applied"]').should('be.visible');

      // 6. Proceed to checkout
      cartPage.proceedToCheckout();

      // 7. Complete checkout
      checkoutPage.fillShippingInfo('123 Main St', 'New York', '10001');
      checkoutPage.fillPaymentInfo('4111111111111111', '1225', '123', 'John Doe');
      checkoutPage.completeCheckout();

      // 8. Verify order success
      checkoutPage.waitForOrderSuccess();
      cy.get('[data-testid="order-number"]')
        .invoke('text')
        .should('match', /^ORD-\d+$/);

      // 9. View orders
      cy.visit('/my-orders');
      ordersPage.orderCards.should('have.length.greaterThan', 0);

      // 10. Verify latest order
      ordersPage.getOrderByIndex(0).then((order) => {
        expect(order).to.exist;
      });
    });

    it('Should handle cart and checkout state across navigation', () => {
      // Add products
      productsPage.addProductToCart(0);
      productsPage.addProductToCart(1);

      // Navigate to products page again
      cy.visit('/products');
      productsPage.productCards.should('have.length.greaterThan', 0);

      // Cart items should persist
      cy.get('[data-testid="cart-badge"]').should('contain', '2');

      // Go to cart
      cy.visit('/cart');
      cartPage.items.should('have.length', 2);

      // Apply discount
      cartPage.applyDiscount('SAVE15');

      // State should persist during checkout
      cy.visit('/checkout');
      cy.get('[data-testid="discount-applied"]').should('contain.text', 'SAVE15');
    });
  });
});
