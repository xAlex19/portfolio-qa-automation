/**
 * OrdersPage POM - Refactored with Getters
 * Senior-grade order history and management
 */

import { BasePage } from './BasePage';

export class OrdersPage extends BasePage {
  // Private selectors
  #selectors = {
    ordersContainer: '[data-testid="orders-container"]',
    ordersList: '[data-testid="orders-list"]',
    orderCard: '[data-testid="order-card"]',
    orderNumber: '[data-testid="order-number"]',
    orderDate: '[data-testid="order-date"]',
    orderStatus: '[data-testid="order-status"]',
    orderTotal: '[data-testid="order-total"]',
    orderItems: '[data-testid="order-items"]',
    orderDetails: '[data-testid="order-details"]',
    orderHistory: '[data-testid="order-history"]',
    viewDetailsButton: '[data-testid="view-details"]',
    downloadInvoiceButton: '[data-testid="download-invoice"]',
    trackOrderButton: '[data-testid="track-order"]',
    reorderButton: '[data-testid="reorder"]',
    cancelOrderButton: '[data-testid="cancel-order"]',
    emptyOrdersMessage: '[data-testid="no-orders"]',
    sortDropdown: '[data-testid="sort-orders"]',
    filterStatus: '[data-testid="filter-status"]',
    dateRangeFilter: '[data-testid="date-range"]',
    searchInput: '[data-testid="search-orders"]',
    loader: '[data-testid="loader"]',
  };

  // Order statuses
  statuses = {
    PENDING: 'pending',
    PROCESSING: 'processing',
    SHIPPED: 'shipped',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled',
    REFUNDED: 'refunded',
  };

  constructor() {
    super();
    this.orders = [];
    this.currentFilters = {
      status: null,
      searchTerm: null,
      dateRange: null,
    };
  }

  // ============ GETTERS - Element Access ============

  /**
   * Orders container
   */
  get ordersContainer() {
    return cy.get(this.#selectors.ordersContainer);
  }

  /**
   * Orders list
   */
  get ordersList() {
    return cy.get(this.#selectors.ordersList);
  }

  /**
   * Order cards
   */
  get orderCards() {
    return cy.get(this.#selectors.orderCard);
  }

  /**
   * Empty orders message
   */
  get emptyOrdersMessage() {
    return cy.get(this.#selectors.emptyOrdersMessage);
  }

  /**
   * Sort dropdown
   */
  get sortDropdown() {
    return cy.get(this.#selectors.sortDropdown);
  }

  /**
   * Filter by status dropdown
   */
  get filterStatusDropdown() {
    return cy.get(this.#selectors.filterStatus);
  }

  /**
   * Date range filter
   */
  get dateRangeFilter() {
    return cy.get(this.#selectors.dateRangeFilter);
  }

  /**
   * Search input
   */
  get searchInput() {
    return cy.get(this.#selectors.searchInput);
  }

  /**
   * Loading spinner
   */
  get loader() {
    return cy.get(this.#selectors.loader);
  }

  // ============ METHODS - Interaction Logic ============

  /**
   * Navigate to orders page
   */
  visit() {
    cy.visit('/orders');
    this.waitForPageLoad();
  }

  /**
   * Wait for page load
   */
  waitForPageLoad() {
    this.ordersContainer.should('be.visible');
    this.loader.should('not.exist');
  }

  /**
   * Get total number of orders
   */
  getOrderCount() {
    return this.orderCards.then(($cards) => $cards.length);
  }

  /**
   * Get order by index
   */
  getOrderByIndex(index) {
    return this.orderCards.eq(index);
  }

  /**
   * Get order data
   */
  getOrderData(index) {
    const order = this.getOrderByIndex(index);

    return cy.wrap(order).then(() => {
      return {
        number: cy.wrap(order).find(this.#selectors.orderNumber),
        date: cy.wrap(order).find(this.#selectors.orderDate),
        status: cy.wrap(order).find(this.#selectors.orderStatus),
        total: cy.wrap(order).find(this.#selectors.orderTotal),
      };
    });
  }

  /**
   * View order details
   */
  viewOrderDetails(index) {
    this.getOrderByIndex(index).find(this.#selectors.viewDetailsButton).click();
    cy.url().should('include', '/orders/');
    this.loader.should('not.exist');
  }

  /**
   * Download invoice
   */
  downloadInvoice(index) {
    this.getOrderByIndex(index)
      .find(this.#selectors.downloadInvoiceButton)
      .click();

    // Wait for download
    cy.readFile('cypress/downloads/invoice.pdf').should('exist');
  }

  /**
   * Track order
   */
  trackOrder(index) {
    this.getOrderByIndex(index)
      .find(this.#selectors.trackOrderButton)
      .click();
    cy.url().should('include', '/track/');
  }

  /**
   * Reorder items from previous order
   */
  reorderFromOrder(index) {
    this.getOrderByIndex(index).find(this.#selectors.reorderButton).click();

    // Should add items to cart and redirect
    cy.url().should('include', '/cart');
  }

  /**
   * Cancel order
   */
  cancelOrder(index) {
    this.getOrderByIndex(index).find(this.#selectors.cancelOrderButton).click();

    // Confirm cancellation dialog
    cy.get('[data-testid="confirm-cancel"]').click();
    this.loader.should('not.exist');
  }

  /**
   * Filter orders by status
   */
  filterByStatus(status) {
    this.validateStatus(status);

    this.filterStatusDropdown.select(status);
    this.currentFilters.status = status;

    this.loader.should('not.exist');
    this.waitForFilterApplied();
  }

  /**
   * Filter orders by date range
   */
  filterByDateRange(startDate, endDate) {
    cy.get('[data-testid="date-start"]').clear().type(startDate);
    cy.get('[data-testid="date-end"]').clear().type(endDate);
    cy.get('[data-testid="apply-date-filter"]').click();

    this.currentFilters.dateRange = { startDate, endDate };
    this.waitForFilterApplied();
  }

  /**
   * Search orders
   */
  searchOrders(searchTerm) {
    this.validateSearchTerm(searchTerm);

    this.searchInput.clear().type(searchTerm);
    cy.get('[data-testid="search-button"]').click();

    this.currentFilters.searchTerm = searchTerm;
    this.waitForFilterApplied();
  }

  /**
   * Wait for filter to apply
   */
  waitForFilterApplied() {
    this.loader.should('not.exist');
    cy.get('@orders', { timeout: 5000 });
  }

  /**
   * Sort orders
   */
  sortBy(sortOption) {
    this.sortDropdown.select(sortOption);
    this.loader.should('not.exist');
  }

  /**
   * Clear all filters
   */
  clearAllFilters() {
    cy.get('[data-testid="clear-filters"]').click();

    this.currentFilters = {
      status: null,
      searchTerm: null,
      dateRange: null,
    };

    this.waitForFilterApplied();
  }

  /**
   * Assert order exists
   */
  assertOrderExists(orderNumber) {
    cy.get(this.#selectors.orderNumber)
      .contains(orderNumber)
      .should('be.visible');
  }

  /**
   * Assert order status
   */
  assertOrderStatus(index, expectedStatus) {
    this.getOrderByIndex(index)
      .find(this.#selectors.orderStatus)
      .should('contain', expectedStatus);
  }

  /**
   * Get order total
   */
  getOrderTotalByIndex(index) {
    return this.getOrderByIndex(index)
      .find(this.#selectors.orderTotal)
      .invoke('text')
      .then((text) => this.extractPrice(text));
  }

  // ============ VALIDATIONS ============

  /**
   * Validate order status
   */
  validateStatus(status) {
    const validStatuses = Object.values(this.statuses);
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}`);
    }
  }

  /**
   * Validate search term
   */
  validateSearchTerm(searchTerm) {
    if (typeof searchTerm !== 'string' || searchTerm.trim().length === 0) {
      throw new Error('Search term cannot be empty');
    }
  }

  /**
   * Extract price from text
   */
  extractPrice(text) {
    const match = text.match(/\$?([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }

  /**
   * Assert page is empty
   */
  assertNoOrders() {
    this.emptyOrdersMessage.should('be.visible');
    this.orderCards.should('not.exist');
  }

  /**
   * Assert orders are displayed
   */
  assertOrdersDisplayed(expectedCount = null) {
    this.orderCards.should('have.length.greaterThan', 0);

    if (expectedCount) {
      this.orderCards.should('have.length', expectedCount);
    }
  }
}

// Singleton pattern
let ordersPageInstance = null;

export function getOrdersPage() {
  if (!ordersPageInstance) {
    ordersPageInstance = new OrdersPage();
  }
  return ordersPageInstance;
}
