/**
 * CartPage POM - Senior level implementation
 */

import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  selectors = {
    cartContainer: '[data-testid="cart-container"]',
    cartItem: '[data-testid="cart-item"]',
    itemQuantityInput: '[data-testid="quantity-input"]',
    itemRemoveButton: '[data-testid="remove-product-%s"]',
    confirmRemoven: '[data-testid="confirm-remove"]',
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

  /**
   * Navegar a carrito
   */
  visit() {
    cy.visit('/cart');
    this.waitForPageLoad();
  }

  /**
   * Esperar a que la página esté lista
   */
  waitForPageLoad() {
    cy.get(this.selectors.cartContainer).should('be.visible');
    cy.get(this.selectors.loader).should('not.exist');
  }

  /**
   * Check si carrito está vacío
   */
  isCartEmpty() {
    return cy
      .get('body')
      .then(($body) => $body.find(this.selectors.emptyCartMessage).length > 0);
  }

  /**
   * Get cantidad de items
   */
  getItemCount() {
    return cy.get(this.selectors.cartItem).then(($items) => $items.length);
  }

  /**
   * Get datos de item específico
   */
  getItemData(index) {
    return cy
      .get(this.selectors.cartItem)
      .eq(index)
      .then(($item) => {
        const quantity = parseInt($item.find(this.selectors.itemQuantityInput).val());
        const price = this.parsePrice($item.find('[data-testid="item-price"]').text());
        
        return { quantity, price, subtotal: quantity * price };
      });
  }

  /**
   * Actualizar cantidad de item
   */
  updateItemQuantity(index, newQuantity) {
    if (newQuantity < 1) {
      throw new Error('Quantity must be at least 1');
    }

    cy.get(this.selectors.cartItem)
      .eq(index)
      .find(this.selectors.itemQuantityInput)
      .clear()
      .type(newQuantity);

    cy.get(this.selectors.updateCartButton).click();
    this.waitForPageLoad();
  }

  /**
   * Remover item del carrito
   */
  removeItem(index) {
    cy.get(this.selectors.cartItem).eq(index).find(this.selectors.itemRemoveButton).click();
    cy.get(this.selectors.confirmRemoven).click();
    
    cy.get('[data-testid="toast-message"]')
      .should('contain', 'Removed from cart');
    
    this.waitForPageLoad();
  }

  /**
   * Get total del carrito
   */
  getTotal() {
    return cy.get(this.selectors.totalPrice).then(($total) => {
      return this.parsePrice($total.text());
    });
  }

  /**
   * Get subtotal
   */
  getSubtotal() {
    return cy.get(this.selectors.subtotalPrice).then(($subtotal) => {
      return this.parsePrice($subtotal.text());
    });
  }

  /**
   * Get tax
   */
  getTax() {
    return cy.get(this.selectors.taxPrice).then(($tax) => {
      return this.parsePrice($tax.text());
    });
  }

  /**
   * Validar cálculo de totales
   */
  validateTotalCalculation() {
    cy.all([this.getSubtotal(), this.getTax(), this.getTotal()]).then(
      ([subtotal, tax, total]) => {
        const expectedTotal = subtotal + tax;
        expect(total).to.be.closeTo(expectedTotal, 0.01);
      }
    );
  }

  /**
   * Aplicar código de descuento
   */
  applyDiscount(code) {
    this.validateDiscountCode(code);
    
    cy.get(this.selectors.discountInput).type(code);
    cy.get(this.selectors.applyDiscountButton).click();
    
    // Esperar por resultado
    cy.get('body').then(($body) => {
      if ($body.find(this.selectors.discountApplied).length > 0) {
        cy.get(this.selectors.discountApplied).should('be.visible');
        this.appliedDiscount = code;
      } else {
        cy.get(this.selectors.discountError).should('be.visible');
      }
    });
  }

  /**
   * Remover descuento
   */
  removeDiscount() {
    cy.get(this.selectors.removeDiscountButton).click();
    cy.get(this.selectors.discountApplied).should('not.exist');
    this.appliedDiscount = null;
  }

  /**
   * Get monto del descuento
   */
  getDiscountAmount() {
    return cy.get(this.selectors.discountAmount).then(($amount) => {
      return this.parsePrice($amount.text());
    });
  }

  /**
   * Click checkout
   */
  proceedToCheckout() {
    cy.get(this.selectors.checkoutButton).should('be.enabled').click();
    cy.url().should('include', '/checkout');
  }

  /**
   * Click continue shopping
   */
  continueShopping() {
    cy.get(this.selectors.continueShoppingButton).click();
    cy.url().should('include', '/products');
  }

  /**
   * Validaciones privadas
   */
  validateDiscountCode(code) {
    if (!code || code.length === 0) {
      throw new Error('Discount code cannot be empty');
    }
    if (code.length > 20) {
      throw new Error('Discount code is too long');
    }
  }

  parsePrice(priceString) {
    return parseFloat(priceString.replace('$', '').replace(',', ''));
  }

  getAppliedDiscount() {
    return this.appliedDiscount;
  }
}

let cartPageInstance = null;

export function getCartPage() {
  if (!cartPageInstance) {
    cartPageInstance = new CartPage();
  }
  return cartPageInstance;
}
