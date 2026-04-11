/**
 * CheckoutPage POM - Refactored with Getters
 * Senior-grade checkout process management
 */

import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  // Private selectors
  #selectors = {
    checkoutContainer: '[data-testid="checkout-container"]',
    shippingSection: '[data-testid="shipping-section"]',
    shippingAddressInput: '[data-testid="shipping-address"]',
    shippingCityInput: '[data-testid="shipping-city"]',
    shippingZipInput: '[data-testid="shipping-zip"]',
    paymentSection: '[data-testid="payment-section"]',
    cardNumberInput: '[data-testid="card-number"]',
    cardExpiryInput: '[data-testid="card-expiry"]',
    cardCvcInput: '[data-testid="card-cvc"]',
    cardholderInput: '[data-testid="cardholder-name"]',
    billingAddressCheckbox: '[data-testid="same-as-shipping"]',
    subtotalPrice: '[data-testid="order-subtotal"]',
    shippingCost: '[data-testid="shipping-cost"]',
    taxPrice: '[data-testid="order-tax"]',
    totalPrice: '[data-testid="order-total"]',
    placeOrderButton: '[data-testid="place-order"]',
    backToCartButton: '[data-testid="back-to-cart"]',
    orderSummary: '[data-testid="order-summary"]',
    errorMessage: '[data-testid="error-message"]',
    loader: '[data-testid="loader"]',
  };

  // Checkout states
  states = {
    SHIPPING: 'shipping',
    PAYMENT: 'payment',
    REVIEW: 'review',
    PROCESSING: 'processing',
    SUCCESS: 'success',
    ERROR: 'error',
  };

  constructor() {
    super();
    this.currentState = this.states.SHIPPING;
    this.shippingInfo = null;
    this.paymentInfo = null;
  }

  // ============ GETTERS - Element Access ============

  /**
   * Checkout container
   */
  get checkoutContainer() {
    return cy.get(this.#selectors.checkoutContainer);
  }

  /**
   * Shipping section
   */
  get shippingSection() {
    return cy.get(this.#selectors.shippingSection);
  }

  /**
   * Shipping address input
   */
  get shippingAddressInput() {
    return cy.get(this.#selectors.shippingAddressInput);
  }

  /**
   * Shipping city input
   */
  get shippingCityInput() {
    return cy.get(this.#selectors.shippingCityInput);
  }

  /**
   * Shipping zip code input
   */
  get shippingZipInput() {
    return cy.get(this.#selectors.shippingZipInput);
  }

  /**
   * Payment section
   */
  get paymentSection() {
    return cy.get(this.#selectors.paymentSection);
  }

  /**
   * Card number input
   */
  get cardNumberInput() {
    return cy.get(this.#selectors.cardNumberInput);
  }

  /**
   * Card expiry input
   */
  get cardExpiryInput() {
    return cy.get(this.#selectors.cardExpiryInput);
  }

  /**
   * Card CVC input
   */
  get cardCvcInput() {
    return cy.get(this.#selectors.cardCvcInput);
  }

  /**
   * Cardholder name input
   */
  get cardholderInput() {
    return cy.get(this.#selectors.cardholderInput);
  }

  /**
   * Same as shipping address checkbox
   */
  get billingAddressCheckbox() {
    return cy.get(this.#selectors.billingAddressCheckbox);
  }

  /**
   * Order subtotal
   */
  get subtotalPrice() {
    return cy.get(this.#selectors.subtotalPrice);
  }

  /**
   * Shipping cost
   */
  get shippingCost() {
    return cy.get(this.#selectors.shippingCost);
  }

  /**
   * Tax amount
   */
  get taxPrice() {
    return cy.get(this.#selectors.taxPrice);
  }

  /**
   * Order total
   */
  get totalPrice() {
    return cy.get(this.#selectors.totalPrice);
  }

  /**
   * Place order button
   */
  get placeOrderButton() {
    return cy.get(this.#selectors.placeOrderButton);
  }

  /**
   * Back to cart button
   */
  get backToCartButton() {
    return cy.get(this.#selectors.backToCartButton);
  }

  /**
   * Order summary
   */
  get orderSummary() {
    return cy.get(this.#selectors.orderSummary).should('be.visible');
  }

  /**
   * Error message
   */
  get errorMessage() {
    return cy.get(this.#selectors.errorMessage).should('be.visible');
  }

  /**
   * Loading spinner
   */
  get loader() {
    return cy.get(this.#selectors.loader);
  }

  // ============ METHODS - Interaction Logic ============

  /**
   * Navigate to checkout page
   */
  visit() {
    cy.visit('/checkout');
    this.waitForPageLoad();
  }

  /**
   * Wait for checkout page to load
   */
  waitForPageLoad() {
    this.checkoutContainer.should('be.visible');
    this.loader.should('not.exist');
  }

  /**
   * Fill shipping information
   */
  fillShippingInfo(address, city, zipCode) {
    this.validateShippingInfo(address, city, zipCode);

    this.shippingAddressInput.clear().type(address);
    this.shippingCityInput.clear().type(city);
    this.shippingZipInput.clear().type(zipCode);

    this.shippingInfo = { address, city, zipCode };
    this.logger.info('Shipping info filled', { address, city, zipCode });
  }

  /**
   * Fill payment information
   */
  fillPaymentInfo(cardNumber, expiry, cvc, cardholder) {
    this.validatePaymentInfo(cardNumber, expiry, cvc, cardholder);

    this.cardNumberInput.clear().type(cardNumber);
    this.cardExpiryInput.clear().type(expiry);
    this.cardCvcInput.clear().type(cvc);
    this.cardholderInput.clear().type(cardholder);

    this.paymentInfo = { cardNumber, expiry, cvc, cardholder };
    this.logger.info('Payment info filled (masked)');
  }

  /**
   * Set billing address same as shipping
   */
  setBillingAddressSameAsShipping(isSame = true) {
    if (isSame) {
      this.billingAddressCheckbox.check();
    } else {
      this.billingAddressCheckbox.uncheck();
    }
  }

  /**
   * Get order total
   */
  getOrderTotal() {
    return this.totalPrice.invoke('text').then((text) => {
      return this.extractPrice(text);
    });
  }

  /**
   * Get shipping cost
   */
  getShippingCost() {
    return this.shippingCost.invoke('text').then((text) => {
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
  validateOrderTotal() {
    let subtotal, tax, shipping, expectedTotal;

    this.getSubtotal().then((st) => {
      subtotal = st;
    });

    this.getTax().then((t) => {
      tax = t;
    });

    this.getShippingCost().then((sc) => {
      shipping = sc;
      expectedTotal = subtotal + tax + shipping;

      this.getOrderTotal().then((total) => {
        if (Math.abs(total - expectedTotal) > 0.01) {
          throw new Error(
            `Total calculation error. Expected: ${expectedTotal}, Got: ${total}`
          );
        }
      });
    });
  }

  /**
   * Place order
   */
  placeOrder() {
    if (!this.shippingInfo) {
      throw new Error('Shipping info not filled');
    }
    if (!this.paymentInfo) {
      throw new Error('Payment info not filled');
    }

    this.placeOrderButton.click();
    this.currentState = this.states.PROCESSING;

    // Wait for processing
    this.loader.should('exist');
    this.loader.should('not.exist', { timeout: 10000 });
  }

  /**
   * Wait for order success
   */
  waitForOrderSuccess() {
    cy.url().should('include', '/order-confirmation');
    cy.get('[data-testid="confirmation-message"]').should('be.visible');
    this.currentState = this.states.SUCCESS;
  }

  /**
   * Get order confirmation number
   */
  getOrderConfirmationNumber() {
    return cy.get('[data-testid="order-number"]').invoke('text');
  }

  /**
   * Go back to cart
   */
  backToCart() {
    this.backToCartButton.click();
    cy.url().should('include', '/cart');
  }

  /**
   * Complete full checkout flow
   */
  completeCheckout(shippingData, paymentData) {
    this.visit();
    this.fillShippingInfo(
      shippingData.address,
      shippingData.city,
      shippingData.zipCode
    );
    this.fillPaymentInfo(
      paymentData.cardNumber,
      paymentData.expiry,
      paymentData.cvc,
      paymentData.cardholder
    );
    this.validateOrderTotal();
    this.placeOrder();
    this.waitForOrderSuccess();
  }

  // ============ VALIDATIONS ============

  /**
   * Validate shipping information
   */
  validateShippingInfo(address, city, zipCode) {
    if (!address || address.trim().length === 0) {
      throw new Error('Address cannot be empty');
    }
    if (!city || city.trim().length === 0) {
      throw new Error('City cannot be empty');
    }
    if (!this.isValidZipCode(zipCode)) {
      throw new Error('Invalid zip code format');
    }
  }

  /**
   * Validate payment information
   */
  validatePaymentInfo(cardNumber, expiry, cvc, cardholder) {
    if (!this.isValidCardNumber(cardNumber)) {
      throw new Error('Invalid card number');
    }
    if (!this.isValidExpiry(expiry)) {
      throw new Error('Invalid expiry date (MM/YY format)');
    }
    if (!this.isValidCVC(cvc)) {
      throw new Error('Invalid CVC code');
    }
    if (!cardholder || cardholder.trim().length === 0) {
      throw new Error('Cardholder name cannot be empty');
    }
  }

  /**
   * Validate zip code format
   */
  isValidZipCode(zipCode) {
    return /^\d{5}(-\d{4})?$/.test(zipCode.replace(/\s/g, ''));
  }

  /**
   * Validate card number (Luhn algorithm)
   */
  isValidCardNumber(cardNumber) {
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length < 13 || digits.length > 19) return false;

    let sum = 0;
    let isEven = false;

    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = parseInt(digits[i]);

      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  }

  /**
   * Validate expiry date
   */
  isValidExpiry(expiry) {
    return /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry);
  }

  /**
   * Validate CVC
   */
  isValidCVC(cvc) {
    return /^\d{3,4}$/.test(cvc.replace(/\s/g, ''));
  }

  // ============ UTILITIES ============

  /**
   * Extract price from text
   */
  extractPrice(text) {
    const match = text.match(/\$?([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }
}

// Singleton pattern
let checkoutPageInstance = null;

export function getCheckoutPage() {
  if (!checkoutPageInstance) {
    checkoutPageInstance = new CheckoutPage();
  }
  return checkoutPageInstance;
}
