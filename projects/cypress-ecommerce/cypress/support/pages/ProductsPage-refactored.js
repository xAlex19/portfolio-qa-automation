/**
 * ProductsPage POM - Refactored with Getters
 * Senior-grade products listing and filtering
 */

import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  // Private selectors
  #selectors = {
    searchInput: '[data-testid="search-input"]',
    searchButton: '[data-testid="search-button"]',
    clearSearchButton: '[data-testid="clear-search-button"]',
    priceMinInput: '[data-testid="price-min"]',
    priceMaxInput: '[data-testid="price-max"]',
    filterButton: '[data-testid="filter-button"]',
    clearFiltersButton: '[data-testid="clear-filters"]',
    categoryFilter: '[data-testid="category-%s"]',
    productCard: '[data-testid="product-card"]',
    productName: '[data-testid="product-name"]',
    productPrice: '[data-testid="product-price"]',
    productCategory: '[data-testid="product-category"]',
    addToCartButton: '[data-testid="add-to-cart-button"]',
    noResultsMessage: '[data-testid="no-results-message"]',
    loader: '[data-testid="loader"]',
    sortDropdown: '[data-testid="sort-dropdown"]',
  };

  constructor() {
    super();
    this.currentFilters = {
      search: null,
      minPrice: null,
      maxPrice: null,
      category: null,
    };
  }

  // ============ GETTERS - Element Access ============

  /**
   * Input de búsqueda
   */
  get searchInput() {
    return cy.get(this.#selectors.searchInput);
  }

  /**
   * Botón de búsqueda
   */
  get searchButton() {
    return cy.get(this.#selectors.searchButton);
  }

  /**
   * Botón para limpiar búsqueda
   */
  get clearSearchButton() {
    return cy.get(this.#selectors.clearSearchButton);
  }

  /**
   * Input de precio mínimo
   */
  get priceMinInput() {
    return cy.get(this.#selectors.priceMinInput);
  }

  /**
   * Maximum price input
   */
  get priceMaxInput() {
    return cy.get(this.#selectors.priceMaxInput);
  }

  /**
   * Filter button
   */
  get filterButton() {
    return cy.get(this.#selectors.filterButton);
  }

  /**
   * Clear filters button
   */
  get clearFiltersButton() {
    return cy.get(this.#selectors.clearFiltersButton);
  }

  /**
   * Product cards container
   */
  get productCards() {
    return cy.get(this.#selectors.productCard);
  }

  /**
   * No results message
   */
  get noResultsMessage() {
    return cy.get(this.#selectors.noResultsMessage);
  }

  /**
   * Spinner loader
   */
  get loader() {
    return cy.get(this.#selectors.loader);
  }

  /**
   * Sort dropdown
   */
  get sortDropdown() {
    return cy.get(this.#selectors.sortDropdown);
  }

  // ============ METHODS - Interaction Logic ============

  /**
   * Navigate to products page
   */
  visit() {
    cy.visit('/products');
    this.waitForPageLoad();
  }

  /**
   * Wait for page load
   */
  waitForPageLoad() {
    this.loader.should('not.exist');
    this.searchInput.should('be.visible');
  }

  /**
   * Search with validation
   */
  search(term) {
    this.validateSearchTerm(term);
    this.searchInput.clear().type(term);
    this.currentFilters.search = term;
    return this.waitForSearch();
  }

  /**
   * Wait for search to complete
   */
  waitForSearch() {
    this.loader.should('not.exist');
    return cy.get('@products', { timeout: 5000 });
  }

  /**
   * Clear search
   */
  clearSearch() {
    this.clearSearchButton.click();
    this.currentFilters.search = null;
    this.waitForSearch();
  }

  /**
   * Filter by price range
   */
  filterByPriceRange(minPrice, maxPrice) {
    this.validatePriceRange(minPrice, maxPrice);
    
    this.priceMinInput.clear().type(minPrice.toString());
    this.priceMaxInput.clear().type(maxPrice.toString());
    this.filterButton.click();
    
    this.currentFilters.minPrice = minPrice;
    this.currentFilters.maxPrice = maxPrice;
    
    return this.waitForFilterApplied();
  }

  /**
   * Filter by category
   */
  filterByCategory(category) {
    this.validateCategory(category);
    
    const categorySelector = this.#selectors.categoryFilter.replace('%s', category);
    cy.get(categorySelector).check();
    this.filterButton.click();
    
    this.currentFilters.category = category;
    return this.waitForFilterApplied();
  }

  /**
   * Wait for filter to apply
   */
  waitForFilterApplied() {
    this.loader.should('not.exist');
    return cy.get('@products', { timeout: 5000 });
  }

  /**
   * Clear all filters
   */
  clearAllFilters() {
    this.clearFiltersButton.click();
    this.currentFilters = {
      search: null,
      minPrice: null,
      maxPrice: null,
      category: null,
    };
    this.waitForFilterApplied();
  }

  /**
   * Sort products
   */
  sortBy(option) {
    this.sortDropdown.select(option);
    this.loader.should('not.exist');
  }

  /**
   * Get product by index
   */
  getProductByIndex(index) {
    return this.productCards.eq(index);
  }

  /**
   * Extract product data
   */
  getProductData(index) {
    const product = this.getProductByIndex(index);
    
    return cy.wrap(product).then(() => {
      return {
        name: cy.get(`${this.#selectors.productCard}:eq(${index}) ${this.#selectors.productName}`),
        price: cy.get(`${this.#selectors.productCard}:eq(${index}) ${this.#selectors.productPrice}`),
        category: cy.get(`${this.#selectors.productCard}:eq(${index}) ${this.#selectors.productCategory}`),
      };
    });
  }

  /**
   * Add product to cart
   */
  addProductToCart(index) {
    this.getProductByIndex(index)
      .find(this.#selectors.addToCartButton)
      .click();
  }

  // ============ VALIDATIONS ============

  /**
   * Validate search term
   */
  validateSearchTerm(term) {
    if (typeof term !== 'string' || term.trim().length === 0) {
      throw new Error('Search term cannot be empty');
    }
    if (term.length > 100) {
      throw new Error('Search term too long');
    }
  }

  /**
   * Validate price range
   */
  validatePriceRange(minPrice, maxPrice) {
    if (typeof minPrice !== 'number' || minPrice < 0) {
      throw new Error('Min price must be positive number');
    }
    if (typeof maxPrice !== 'number' || maxPrice < 0) {
      throw new Error('Max price must be positive number');
    }
    if (minPrice > maxPrice) {
      throw new Error('Min price cannot be greater than max price');
    }
  }

  /**
   * Validate category
   */
  validateCategory(category) {
    const validCategories = ['Electronics', 'Clothing', 'Books', 'Home'];
    if (!validCategories.includes(category)) {
      throw new Error(`Invalid category: ${category}`);
    }
  }
}

// Singleton pattern
let productsPageInstance = null;

export function getProductsPage() {
  if (!productsPageInstance) {
    productsPageInstance = new ProductsPage();
  }
  return productsPageInstance;
}
