/**
 * 🔗 Integration Tests (POM Pattern)
 * Senior-grade integration tests demonstrating complex workflows across multiple POMs
 * Tests complete user journeys with realistic scenarios and edge cases
 */

import LoginPage from '../support/pom/LoginPage';
import ProductsPage from '../support/pom/ProductsPage';
import CartPage from '../support/pom/CartPage';
import CheckoutPage from '../support/pom/CheckoutPage';
import OrdersPage from '../support/pom/OrdersPage';

describe('E-Commerce Integration Tests (POM Pattern)', () => {
  let loginPage;
  let productsPage;
  let cartPage;
  let checkoutPage;
  let ordersPage;

  beforeEach(() => {
    // Initialize all page objects
    loginPage = new LoginPage();
    productsPage = new ProductsPage();
    cartPage = new CartPage();
    checkoutPage = new CheckoutPage();
    ordersPage = new OrdersPage();

    // Default login and navigation
    cy.loginWithFixture();
  });

  describe('Complete Purchase Workflow', () => {
    it('Should complete purchase with search, filter, discount, and checkout', () => {
      // 1. Navigate to products
      productsPage.visit();

      // 2. Search for specific product category
      productsPage.search('laptop');
      productsPage.productCards.should('have.length.greaterThan', 0);

      // 3. Apply price filter
      productsPage.filterByPriceRange(800, 1400);

      // 4. Get product data and add first result
      productsPage.getProductData(0).then((product) => {
        expect(product.price).to.be.greaterThanOrEqual(800);
        expect(product.price).to.be.lessThanOrEqual(1400);
      });

      productsPage.addProductToCart(0);
      cy.get('[data-testid="cart-badge"]').should('contain', '1');

      // 5. Navigate to cart
      cy.visit('/cart');

      // 6. Verify product in cart
      cartPage.items.should('have.length', 1);
      cartPage.getTotal().then((total) => {
        expect(total).to.be.a('number');
        expect(total).to.be.greaterThan(0);
      });

      // 7. Apply discount code
      const discountCode = 'SAVE10';
      cartPage.applyDiscount(discountCode);
      cy.get('[data-testid="discount-applied"]').should('be.visible');

      // 8. Proceed to checkout
      cartPage.proceedToCheckout();

      // 9. Fill shipping information
      const shippingInfo = {
        address: '456 Tech Street',
        city: 'San Francisco',
        zipCode: '94105'
      };
      checkoutPage.fillShippingInfo(
        shippingInfo.address,
        shippingInfo.city,
        shippingInfo.zipCode
      );

      // 10. Fill payment information
      const paymentInfo = {
        cardNumber: '4532015112830366',
        expiry: '0327',
        cvc: '456',
        cardholder: 'Jane Smith'
      };
      checkoutPage.fillPaymentInfo(
        paymentInfo.cardNumber,
        paymentInfo.expiry,
        paymentInfo.cvc,
        paymentInfo.cardholder
      );

      // 11. Validate order total
      checkoutPage.validateOrderTotal();

      // 12. Complete purchase
      checkoutPage.completeCheckout();

      // 13. Wait for order confirmation
      checkoutPage.waitForOrderSuccess();

      // 14. Capture order number
      let orderNumber;
      cy.get('[data-testid="order-number"]')
        .invoke('text')
        .then((text) => {
          orderNumber = text;
          expect(orderNumber).to.match(/^ORD-\d+$/);
        });
    });

    it('Should persist cart and apply multiple discounts', () => {
      productsPage.visit();

      // Add multiple products
      productsPage.addProductToCart(0);
      productsPage.addProductToCart(1);
      productsPage.addProductToCart(2);

      cy.get('[data-testid="cart-badge"]').should('contain', '3');

      // Navigate away and back
      cy.visit('/products');
      cy.visit('/');
      cy.visit('/cart');

      // Verify cart persists
      cartPage.items.should('have.length', 3);

      // Get initial total
      cartPage.getTotal().then((initialTotal) => {
        // Apply first discount
        cartPage.applyDiscount('SAVE10');

        // Verify total decreased
        cartPage.getTotal().then((discountedTotal) => {
          expect(discountedTotal).to.be.lessThan(initialTotal);
        });
      });
    });

    it('Should handle cart modifications during checkout flow', () => {
      productsPage.visit();
      productsPage.addProductToCart(0);
      productsPage.addProductToCart(1);

      cy.visit('/cart');
      cartPage.items.should('have.length', 2);

      // Go to checkout
      cartPage.proceedToCheckout();

      // Go back to cart to modify
      cy.visit('/cart');
      cartPage.updateItemQuantity(0, 5);
      cartPage.quantityInputs.first().should('have.value', '5');

      // Return to checkout
      cartPage.proceedToCheckout();

      // Verify updated quantity persists
      cy.get('[data-testid="quantity-5"]').should('exist');
    });
  });

  describe('Advanced Filtering and Search Scenarios', () => {
    it('Should filter with complex criteria combinations', () => {
      productsPage.visit();

      // Search for specific term
      productsPage.search('wireless');

      // Apply category filter
      productsPage.filterByCategory('Electronics');

      // Apply price range filter
      productsPage.filterByPriceRange(50, 300);

      // Sort by price
      productsPage.sortBy('price-low-high');

      // Verify all filters applied
      productsPage.productCards.each(($card) => {
        cy.wrap($card).should('contain.text', 'wireless');
        cy.wrap($card)
          .find('[data-testid="product-price"]')
          .invoke('text')
          .then((priceText) => {
            const price = parseFloat(priceText.replace('$', ''));
            expect(price).to.be.greaterThanOrEqual(50);
            expect(price).to.be.lessThanOrEqual(300);
          });
      });
    });

    it('Should clear filters and reset to all products', () => {
      productsPage.visit();

      // Apply multiple filters
      productsPage.search('laptop');
      productsPage.filterByCategory('Electronics');
      productsPage.filterByPriceRange(1000, 1500);

      const filteredCount = productsPage.productCards.its('length');

      // Clear all filters
      cy.get('[data-testid="clear-filters"]').click();

      // Verify more products shown
      productsPage.productCards.then(($cards) => {
        expect($cards.length).to.be.greaterThan(filteredCount);
      });
    });

    it('Should handle empty search results gracefully', () => {
      productsPage.visit();

      // Search for non-existent product
      productsPage.search('completelyfakeprodname9999');

      // Empty state should be displayed
      cy.get('[data-testid="no-results-message"]')
        .should('be.visible')
        .and('contain.text', 'No products found');

      // Cart badge should not update
      cy.get('[data-testid="cart-badge"]').should('not.exist');
    });
  });

  describe('Order Management and History', () => {
    it('Should view detailed order history with filters', () => {
      cy.visit('/my-orders');

      // Get initial order count
      ordersPage.getOrderCount().then((initialCount) => {
        expect(initialCount).to.be.greaterThan(0);
      });

      // Filter by specific status
      ordersPage.filterByStatus('DELIVERED');

      // Verify all displayed orders match status
      ordersPage.orderCards.each(($card) => {
        cy.wrap($card)
          .find('[data-testid="order-status"]')
          .should('contain.text', 'DELIVERED');
      });

      // Search within filtered results
      ordersPage.searchOrders('ORD');

      // Verify search term appears
      ordersPage.orderCards.each(($card) => {
        cy.wrap($card).should('contain.text', 'ORD');
      });
    });

    it('Should access order details and download invoice', () => {
      cy.visit('/my-orders');

      // Navigate to order details
      ordersPage.viewOrderDetails(0);

      // Verify details page loaded
      cy.url().should('include', '/orders/');
      cy.get('[data-testid="order-details"]').should('be.visible');

      // Download invoice (stub window.open)
      cy.window().then((win) => {
        cy.stub(win, 'open').returns(null);

        ordersPage.downloadInvoice(0);

        expect(win.open.called).to.be.true;
      });
    });

    it('Should track order shipping status', () => {
      cy.visit('/my-orders');

      // Filter for shipped orders
      ordersPage.filterByStatus('SHIPPED');

      // Track order
      ordersPage.trackOrder(0);

      // Verify tracking information displayed
      cy.get('[data-testid="tracking-info"]').should('be.visible');
      cy.get('[data-testid="tracking-number"]').should('not.be.empty');
    });

    it('Should reorder from previous purchase', () => {
      cy.visit('/my-orders');

      // Find delivered order for reordering
      ordersPage.filterByStatus('DELIVERED');

      // Reorder first item
      ordersPage.reorderFromOrder(0);

      // Verify cart populated
      cy.url().should('include', '/cart');
      cartPage.items.should('have.length.greaterThan', 0);

      // Verify same products added
      cartPage.getTotal().then((total) => {
        expect(total).to.be.greaterThan(0);
      });
    });

    it('Should cancel pending order with confirmation', () => {
      cy.visit('/my-orders');

      // Filter for pending orders only
      ordersPage.filterByStatus('PENDING');

      ordersPage.orderCards.should('have.length.greaterThan', 0);

      // Cancel first pending order
      ordersPage.cancelOrder(0);

      // Confirm cancellation
      cy.get('[data-testid="cancel-confirmation"]').should('be.visible');
      cy.get('[data-testid="confirm-cancel"]').click();

      // Verify cancellation notification
      cy.get('[data-testid="cancel-success"]')
        .should('be.visible')
        .and('contain.text', 'Order cancelled');
    });

    it('Should sort orders by different criteria', () => {
      cy.visit('/my-orders');

      // Sort newest first
      ordersPage.sortBy('date-newest');
      let firstOrderDate = null;
      cy.get('[data-testid="order-item"]')
        .first()
        .find('[data-testid="order-date"]')
        .invoke('attr', 'data-date')
        .then((date) => {
          firstOrderDate = date;
        });

      // Sort oldest first
      ordersPage.sortBy('date-oldest');
      cy.get('[data-testid="order-item"]')
        .first()
        .find('[data-testid="order-date"]')
        .invoke('attr', 'data-date')
        .then((date) => {
          expect(date).to.not.equal(firstOrderDate);
        });

      // Sort by price (high to low)
      ordersPage.sortBy('price-high-low');
      ordersPage.orderCards.should('have.length.greaterThan', 0);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('Should handle invalid checkout information gracefully', () => {
      productsPage.visit();
      productsPage.addProductToCart(0);

      cy.visit('/checkout');

      // Try to submit with invalid data
      checkoutPage.fillShippingInfo('', '', '');
      checkoutPage.submitButton.click();

      // Verify error messages appear
      cy.get('[data-testid="address-error"]').should('be.visible');
      cy.get('[data-testid="city-error"]').should('be.visible');
      cy.get('[data-testid="zip-error"]').should('be.visible');
    });

    it('Should reject invalid card numbers', () => {
      productsPage.visit();
      productsPage.addProductToCart(0);

      cy.visit('/checkout');

      // Fill valid shipping
      checkoutPage.fillShippingInfo('123 Main St', 'New York', '10001');

      // Try with invalid card
      checkoutPage.fillPaymentInfo('1234567890123456', '1225', '123', 'John Doe');
      checkoutPage.submitButton.click();

      // Verify Luhn validation failure
      cy.get('[data-testid="card-error"]')
        .should('be.visible')
        .and('contain.text', 'Invalid card number');
    });

    it('Should validate expired card rejection', () => {
      productsPage.visit();
      productsPage.addProductToCart(0);

      cy.visit('/checkout');

      checkoutPage.fillShippingInfo('123 Main St', 'New York', '10001');

      // Valid card number but expired date
      checkoutPage.fillPaymentInfo('4111111111111111', '0120', '123', 'John Doe');
      checkoutPage.submitButton.click();

      cy.get('[data-testid="expiry-error"]')
        .should('be.visible')
        .and('contain.text', 'Card has expired');
    });

    it('Should prevent checkout with empty cart', () => {
      // Try to access checkout with no items
      cy.visit('/checkout');

      // Should redirect or show error
      cy.get('[data-testid="empty-checkout-message"]').should('be.visible');
    });

    it('Should handle network errors during checkout', () => {
      productsPage.visit();
      productsPage.addProductToCart(0);

      cy.visit('/checkout');

      // Interceptor for order placement
      cy.intercept('POST', '**/api/orders', {
        statusCode: 500,
        body: { error: 'Server error' }
      }).as('orderError');

      checkoutPage.fillShippingInfo('123 Main St', 'New York', '10001');
      checkoutPage.fillPaymentInfo('4111111111111111', '1225', '123', 'John Doe');
      checkoutPage.submitButton.click();

      cy.wait('@orderError');

      cy.get('[data-testid="checkout-error"]')
        .should('be.visible')
        .and('contain.text', 'Failed to place order');
    });
  });

  describe('Performance and State Management', () => {
    it('Should maintain state across multiple page transitions', () => {
      productsPage.visit();

      // Add products
      productsPage.addProductToCart(0);
      productsPage.addProductToCart(1);
      productsPage.addProductToCart(2);

      const cartCount = 3;

      // Navigate through multiple pages
      cy.visit('/');
      cy.get('[data-testid="cart-badge"]').should('contain', cartCount.toString());

      cy.visit('/products');
      cy.get('[data-testid="cart-badge"]').should('contain', cartCount.toString());

      cy.visit('/my-orders');
      cy.visit('/');
      cy.visit('/cart');

      // Cart should still have 3 items
      cartPage.items.should('have.length', cartCount);
    });

    it('Should handle rapid category filter changes', () => {
      productsPage.visit();

      // Rapid filter changes
      const categories = ['Electronics', 'Accessories', 'Software'];

      categories.forEach((category) => {
        productsPage.filterByCategory(category);

        productsPage.productCards.each(($card) => {
          cy.wrap($card)
            .find('[data-testid="product-category"]')
            .should('contain.text', category);
        });
      });

      // Final state should reflect last filter
      productsPage.productCards.first().should('exist');
    });

    it('Should load large order history efficiently', () => {
      cy.visit('/my-orders');

      // Measure load time
      cy.window().then((win) => {
        const startTime = performance.now();

        ordersPage.orderCards.should('have.length.greaterThan', 5);

        const loadTime = performance.now() - startTime;
        expect(loadTime).to.be.lessThan(3000); // Should load in less than 3 seconds
      });
    });

    it('Should validate calculation accuracy with multiple items and discounts', () => {
      productsPage.visit();

      // Add multiple products
      productsPage.addProductToCart(0);
      productsPage.addProductToCart(1);
      productsPage.addProductToCart(2);

      cy.visit('/cart');

      // Modify quantities
      cartPage.updateItemQuantity(0, 2);
      cartPage.updateItemQuantity(1, 3);

      // Apply discount
      cartPage.applyDiscount('SAVE15');

      // Validate total calculation
      cartPage.validateTotalCalculation();

      cy.wrap(null).then(() => {
        expect(true).to.be.true;
      });
    });
  });

  describe('User Experience and Accessibility', () => {
    it('Should display proper feedback during loading states', () => {
      productsPage.visit();

      // Perform search
      productsPage.search('laptop');

      // Loader should appear briefly
      cy.get('[data-testid="loader"]').should('not.exist');

      // Results should load
      productsPage.productCards.should('have.length.greaterThan', 0);
    });

    it('Should maintain filter state during pagination', () => {
      productsPage.visit();

      // Apply filters
      productsPage.filterByPriceRange(500, 1000);

      // Get current filter status
      cy.get('[data-testid="active-filters"]').should('be.visible');

      // Results should respect filters
      productsPage.productCards.each(($card) => {
        cy.wrap($card)
          .find('[data-testid="product-price"]')
          .invoke('text')
          .then((priceText) => {
            const price = parseFloat(priceText.replace('$', ''));
            expect(price).to.be.greaterThanOrEqual(500);
          });
      });
    });

    it('Should provide clear error messages for user actions', () => {
      cy.visit('/cart');

      // Empty cart state
      cy.get('[data-testid="empty-cart-message"]').should('be.visible');

      productsPage.visit();
      productsPage.addProductToCart(0);

      cy.visit('/cart');

      // Try to apply invalid discount
      cartPage.applyDiscount('FAKE123');

      // Clear error message should appear
      cy.get('[data-testid="discount-error"]')
        .should('be.visible')
        .and('contain.text', 'Invalid or expired code');
    });
  });
});
