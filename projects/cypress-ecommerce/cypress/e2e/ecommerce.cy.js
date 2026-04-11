/**
 * 🛒 E-Commerce Functionality Tests
 * Suite completa de tests para flujo de compra
 */

describe('E-Commerce Functionality', () => {
  beforeEach(() => {
    cy.loginWithFixture();
    cy.visit('/products');
    cy.waitForLoader();
  });

  describe('Product Search', () => {
    it('Should search for products successfully', () => {
      cy.searchProducts('laptop');

      cy.get('[data-testid="product-card"]').should(
        'have.length.greaterThan',
        0
      );
      cy.get('[data-testid="product-name"]')
        .first()
        .should('contain.text', 'Laptop');
    });

    it('Should display no results for non-existent product', () => {
      cy.searchProducts('xyznonexistentproduct123');

      cy.get('[data-testid="no-results-message"]')
        .should('be.visible')
        .and('contain', 'No products found');
    });

    it('Should clear search and show all products', () => {
      cy.searchProducts('laptop');
      cy.get('[data-testid="clear-search-button"]').click();

      cy.get('[data-testid="product-card"]').should(
        'have.length.greaterThan',
        3
      );
    });

    it('Should search with special characters', () => {
      cy.searchProducts('USB-C');

      cy.get('[data-testid="product-card"]').should('have.length.greaterThan', 0);
    });

    it('Should handle search case insensitivity', () => {
      cy.searchProducts('LAPTOP');

      cy.get('[data-testid="product-card"]').should('have.length.greaterThan', 0);
      cy.get('[data-testid="product-name"]')
        .first()
        .should('contain.text', 'Laptop');
    });
  });

  describe('Product Filtering', () => {
    it('Should filter products by price range', () => {
      cy.filterByPriceRange(100, 500);

      cy.get('[data-testid="product-price"]').each(($price) => {
        const price = parseFloat($price.text().replace('$', ''));
        expect(price).to.be.greaterThanOrEqual(100);
        expect(price).to.be.lessThanOrEqual(500);
      });
    });

    it('Should filter products by category', () => {
      cy.filterByCategory('Electronics');

      cy.get('[data-testid="product-category"]').each(($category) => {
        expect($category.text()).to.equal('Electronics');
      });
    });

    it('Should apply multiple filters', () => {
      cy.filterByCategory('Electronics');
      cy.filterByPriceRange(500, 1500);

      cy.get('[data-testid="product-card"]').each(($product) => {
        cy.wrap($product)
          .find('[data-testid="product-category"]')
          .should('contain', 'Electronics');
        cy.wrap($product)
          .find('[data-testid="product-price"]')
          .then(($price) => {
            const price = parseFloat($price.text().replace('$', ''));
            expect(price).to.be.greaterThanOrEqual(500);
            expect(price).to.be.lessThanOrEqual(1500);
          });
      });
    });

    it('Should clear filters and show all products', () => {
      cy.filterByPriceRange(100, 500);
      cy.get('[data-testid="clear-filters"]').click();

      cy.get('[data-testid="product-card"]').should(
        'have.length.greaterThan',
        3
      );
    });
  });

  describe('Shopping Cart', () => {
    it('Should add product to cart', () => {
      cy.get('[data-testid="product-card"]').first().click();
      cy.get('[data-testid="add-to-cart-button"]').click();

      cy.getToastMessage().should('contain', 'Added to cart');
      cy.get('[data-testid="cart-badge"]').should('contain', '1');
    });

    it('Should add multiple products to cart', () => {
      cy.addProductToCart(1);
      cy.addProductToCart(2);

      cy.get('[data-testid="cart-badge"]').should('contain', '2');
    });

    it('Should update quantity in cart', () => {
      cy.addProductToCart(1);
      cy.visit('/cart');

      cy.get('[data-testid="quantity-input"]').first().clear().type('3');
      cy.get('[data-testid="update-cart"]').click();

      cy.get('[data-testid="cart-item"]').should('have.length', 1);
      cy.get('[data-testid="quantity-input"]').first().should('have.value', '3');
    });

    it('Should remove product from cart', () => {
      cy.addProductToCart(1);
      cy.visit('/cart');

      cy.get('[data-testid="remove-product-1"]').click();
      cy.get('[data-testid="confirm-remove"]').click();

      cy.getToastMessage().should('contain', 'Removed from cart');
      cy.get('[data-testid="cart-item"]').should('have.length', 0);
    });

    it('Should display empty cart message', () => {
      cy.visit('/cart');

      cy.get('[data-testid="empty-cart-message"]')
        .should('be.visible')
        .and('contain', 'Your cart is empty');
    });

    it('Should calculate total price correctly', () => {
      cy.addProductToCart(1); // $1299.99
      cy.addProductToCart(2); // $29.99
      cy.visit('/cart');

      cy.get('[data-testid="total-price"]')
        .invoke('text')
        .then((text) => {
          const total = parseFloat(text.replace('$', ''));
          expect(total).to.equal(1329.98);
        });
    });
  });

  describe('Discount Codes', () => {
    beforeEach(() => {
      cy.addProductToCart(1);
      cy.visit('/cart');
    });

    it('Should apply valid discount code', () => {
      cy.applyDiscountCode('SAVE10');

      cy.get('[data-testid="discount-applied"]')
        .should('be.visible')
        .and('contain', 'SAVE10');
      cy.get('[data-testid="discount-value"]').should('contain', '10%');
    });

    it('Should show error for invalid discount code', () => {
      cy.applyDiscountCode('INVALID2024');

      cy.get('[data-testid="discount-error"]')
        .should('be.visible')
        .and('contain', 'Invalid or expired code');
    });

    it('Should remove discount code', () => {
      cy.applyDiscountCode('SAVE10');
      cy.get('[data-testid="remove-discount"]').click();

      cy.get('[data-testid="discount-applied"]').should('not.exist');
    });

    it('Should calculate total with discount correctly', () => {
      cy.fixture('products.json').then((data) => {
        const productPrice = data.products[0].price;
        const discountPercent = 10;
        const expectedDiscount = productPrice * (discountPercent / 100);

        cy.applyDiscountCode('SAVE10');

        cy.get('[data-testid="discount-amount"]')
          .invoke('text')
          .then((text) => {
            const discountAmount = parseFloat(text.replace('$', ''));
            expect(discountAmount).to.be.closeTo(expectedDiscount, 0.01);
          });
      });
    });
  });

  describe('Checkout Process', () => {
    beforeEach(() => {
      cy.addProductToCart(1);
      cy.addProductToCart(2);
      cy.goToCheckout();
    });

    it('Should complete full checkout successfully', () => {
      // Shipping info
      cy.fillShippingInfo('123 Main St', 'New York', '10001');

      // Payment info
      cy.fillPaymentInfo('4111111111111111', '1225', '123');

      // Complete
      cy.completeCheckout();

      cy.get('[data-testid="order-number"]')
        .invoke('text')
        .then((orderNumber) => {
          expect(orderNumber).to.match(/^ORD-\d+$/);
        });
    });

    it('Should require shipping address', () => {
      cy.get('[data-testid="continue-button"]').click();

      cy.get('[data-testid="address-error"]')
        .should('be.visible')
        .and('contain', 'Address is required');
    });

    it('Should require city', () => {
      cy.get('[data-testid="address-input"]').type('123 Main St');
      cy.get('[data-testid="zip-input"]').type('10001');
      cy.get('[data-testid="continue-button"]').click();

      cy.get('[data-testid="city-error"]')
        .should('be.visible')
        .and('contain', 'City is required');
    });

    it('Should validate zip code format', () => {
      cy.fillShippingInfo('123 Main St', 'New York', 'invalid');

      cy.get('[data-testid="zip-error"]')
        .should('be.visible')
        .and('contain', 'Invalid zip code');
    });

    it('Should validate credit card number with Luhn', () => {
      cy.fillShippingInfo('123 Main St', 'New York', '10001');
      cy.fillPaymentInfo('4111111111111110', '1225', '123');
      cy.get('[data-testid="place-order-button"]').click();

      cy.get('[data-testid="card-error"]')
        .should('be.visible')
        .and('contain', 'Invalid card number');
    });

    it('Should validate expiry date', () => {
      cy.fillShippingInfo('123 Main St', 'New York', '10001');
      cy.fillPaymentInfo('4111111111111111', '0120', '123');
      cy.get('[data-testid="place-order-button"]').click();

      cy.get('[data-testid="expiry-error"]')
        .should('be.visible')
        .and('contain', 'Card has expired');
    });
  });

  describe('Order History', () => {
    it('Should display user orders', () => {
      cy.visit('/my-orders');

      cy.get('[data-testid="order-list"]').should('be.visible');
      cy.get('[data-testid="order-item"]').should('have.length.greaterThan', 0);
    });

    it('Should view order details', () => {
      cy.visit('/my-orders');
      cy.get('[data-testid="order-item"]').first().click();

      cy.url().should('include', '/orders/');
      cy.get('[data-testid="order-details"]').should('be.visible');
    });
  });
});
