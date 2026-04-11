/**
 * CartPage POM - Refactored with Getters
 * Senior-grade shopping cart management
 */

import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  // Private selectors
  #selectors = {
    cartContainer: '[data-testid="cart-container"]',
    cartItem: '[data-testid="cart-item"]',
    itemQuantityInput: '[data-testid="quantity-input"]',
    itemRemoveButton: '[data-testid="remove-product-%s"]',
    confirmRemoveButton: '[data-testid="confirm-remove"]',
    emptyCartMessage: '[data-testid="empty-cart-message"]',
    subtotalPrice: '[data-testid="subtotal-price"]',
    taxPrice: '[data-testid="tax-price"]',
    totalPrice: '[data-testid="total-price"]',
    discountInput: '[data-testid="discount-input"]',
    applyDiscountButton: '[data-testid="apply-discount"]',
    removeDiscountButton: '[data-testid="remove-discount"]',
    discountApplied: '[data-testid="discount-applied"]',
    discountError: '[data-testid="discount-error"]',
    discountAmount: '[data-testid="discount-amount"]',
    checkoutButton: '[data-testid="checkout-button"]',
    continueShoppingButton: '[data-testid="continue-shopping"]',
    updateCartButton: '[data-testid="update-cart"]',
    loader: '[data-testid="loader"]',
  };

  constructor() {
    super();
    this.cartItems = [];
    this.appliedDiscount = null;
  }

  // ============ GETTERS - Element Access ============

  /**
   * Cart container
   */
  get cartContainer() {
    return cy.get(this.#selectors.cartContainer);
  }

  /**
   * Cart items
   */
  get items() {
    return cy.get(this.#selectors.cartItem);
  }

  /**
   * Quantity inputs
   */
  get quantityInputs() {
    return cy.get(this.#selectors.itemQuantityInput);
  }

  /**
   * Empty cart message
   */
  get emptyCartMessage() {
    return cy.get(this.#selectors.emptyCartMessage);
  }

  /**
   * Subtotal price
   */
  get subtotalPrice() {
    return cy.get(this.#selectors.subtotalPrice);
  }

  /**
   * Tax price
   */
  get taxPrice() {
    return cy.get(this.#selectors.taxPrice);
  }

  /**
   * Total price
   */
  get totalPrice() {
    return cy.get(this.#selectors.totalPrice);
  }

  /**
   * Discount code input
   */
  get discountInput() {
    return cy.get(this.#selectors.discountInput);
  }

  /**
   * Apply discount button
   */
  get applyDiscountButton() {
    return cy.get(this.#selectors.applyDiscountButton);
  }

  /**
   * Remove discount button
   */
  get removeDiscountButton() {
    return cy.get(this.#selectors.removeDiscountButton);
  }

  /**
   * Discount applied message
   */
  get discountAppliedMessage() {
    return cy.get(this.#selectors.discountApplied);
  }

  /**
   * Discount error message
   */
  get discountErrorMessage() {
    return cy.get(this.#selectors.discountError);
  }

  /**
   * Applied discount amount
   */
  get discountAmount() {
    return cy.get(this.#selectors.discountAmount);
  }

  /**
   * Checkout button
   */
  get checkoutButton() {
    return cy.get(this.#selectors.checkoutButton);
  }

  /**
   * Continue shopping button
   */
  get continueShoppingButton() {
    return cy.get(this.#selectors.continueShoppingButton);
  }

  /**
   * Loader
   */
  get loader() {
    return cy.get(this.#selectors.loader);
  }

  // ============ METHODS - Interaction Logic ============

  /**
   * Navigate to cart page
   */
  visit() {
    cy.visit('/cart');
    this.waitForPageLoad();
  }

  /**
   * Wait for page load
   */
  waitForPageLoad() {
    this.cartContainer.should('be.visible');
    this.loader.should('not.exist');
  }

  /**
   * Get cart item count
   */
  getItemCount() {
    return this.items.then(($items) => $items.length);
  }

  /**
   * Get item data
   */
  getItemData(index) {
    return this.items.eq(index).then(($item) => {
      return {
        name: $item.find('[data-testid="item-name"]').text(),
        price: this.extractPrice($item.find('[data-testid="item-price"]').text()),
        quantity: parseInt($item.find(this.#selectors.itemQuantityInput).val()),
      };
    });
  }

  /**
   * Update item quantity
   */
  updateItemQuantity(index, newQuantity) {
    this.validateQuantity(newQuantity);
    
    this.items
      .eq(index)
      .find(this.#selectors.itemQuantityInput)
      .clear()
      .type(newQuantity.toString());
    
    cy.get(this.#selectors.updateCartButton).click();
    this.loader.should('not.exist');
  }

  /**
   * Remove item from cart
   */
  removeItem(index) {
    this.items.eq(index).find('[data-testid="remove-button"]').click();
    
    // Confirm removal if dialog appears
    cy.get(this.#selectors.confirmRemoveButton).then(($btn) => {
      if ($btn.length > 0) {
        cy.wrap($btn).click();
      }
    });
    
    this.loader.should('not.exist');
  }

  /**
   * Get cart total
   */
  getTotal() {
    return this.totalPrice.invoke('text').then((text) => {
      return this.extractPrice(text);
    });
  }

  /**
   * Get subtotal
   */
  getSubtotal() {
    return this.subtotalPrice.invoke('text').then((text) => {
      return this.extractPrice(text);
    });
  }

  /**
   * Get tax amount
   */
  getTax() {
    return this.taxPrice.invoke('text').then((text) => {
      return this.extractPrice(text);
    });
  }

  /**
   * Validate total calculation
   */
  validateTotalCalculation() {
    let subtotal, tax, discount, expectedTotal;

    this.getSubtotal().then((st) => {
      subtotal = st;
    });

    this.getTax().then((t) => {
      tax = t;
    });

    this.getDiscountAmount().then((d) => {
      discount = d || 0;
      expectedTotal = subtotal + tax - discount;

      this.getTotal().then((total) => {
        // Verify total with small tolerance for floating point
        if (Math.abs(total - expectedTotal) > 0.01) {
          throw new Error(
            `Total calculation error. Expected: ${expectedTotal}, Got: ${total}`
          );
        }
      });
    });
  }

  /**
   * Get discount amount
   */
  getDiscountAmount() {
    return this.discountAmount
      .invoke('text')
      .then((text) => {
        const amount = this.extractPrice(text);
        return amount || 0;
      })
      .catch(() => 0);
  }

  /**
   * Apply discount code
   */
  applyDiscount(code) {
    this.validateDiscountCode(code);
    
    this.discountInput.clear().type(code);
    this.applyDiscountButton.click();
    
    this.appliedDiscount = code;
    this.loader.should('not.exist');
  }

  /**
   * Remove discount
   */
  removeDiscount() {
    this.removeDiscountButton.click();
    this.appliedDiscount = null;
    this.loader.should('not.exist');
  }

  /**
   * Proceed to checkout
   */
  proceedToCheckout() {
    this.checkoutButton.click();
    cy.url().should('include', '/checkout');
  }

  /**
   * Continue shopping
   */
  continueShopping() {
    this.continueShoppingButton.click();
    cy.url().should('include', '/products');
  }

  // ============ UTILITIES ============

  /**
   * Extract price from text
   */
  extractPrice(text) {
    const match = text.match(/\$?([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }

  /**
   * Validate item quantity
   */
  validateQuantity(quantity) {
    if (typeof quantity !== 'number' || quantity < 1 || !Number.isInteger(quantity)) {
      throw new Error('Quantity must be a positive integer');
    }
    if (quantity > 999) {
      throw new Error('Quantity exceeds maximum limit');
    }
  }

  /**
   * Validate discount code
   */
  validateDiscountCode(code) {
    if (typeof code !== 'string' || code.trim().length === 0) {
      throw new Error('Discount code cannot be empty');
    }
    if (!/^[A-Z0-9]{3,20}$/.test(code)) {
      throw new Error('Invalid discount code format');
    }
  }
}

// Singleton pattern
let cartPageInstance = null;

export function getCartPage() {
  if (!cartPageInstance) {
    cartPageInstance = new CartPage();
  }
  return cartPageInstance;
}
