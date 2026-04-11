/**
 * ProductsPage POM (Page Object Model)
 * Senior-grade products listing and filtering
 */

import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  selectors = {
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

  /**
   * Navegar a página de productos
   */
  visit() {
    cy.visit('/products');
    this.waitForPageLoad();
  }

  /**
   * Esperar a que página esté lista
   */
  waitForPageLoad() {
    cy.get(this.selectors.loader).should('not.exist');
    cy.get(this.selectors.productCard).should('have.length.greaterThan', 0);
  }

  /**
   * Búsqueda con validación
   */
  search(term) {
    this.validateSearchTerm(term);
    
    cy.get(this.selectors.searchInput).clear().type(term);
    cy.get(this.selectors.searchButton).click();
    
    // Esperar resultados
    this.waitForSearch();
    this.currentFilters.search = term;
    this.logger.info('Search performed', { term });
  }

  /**
   * Esperar resultados de búsqueda
   */
  waitForSearch() {
    cy.get(this.selectors.loader).should('not.exist');
    cy.get('body').then(($body) => {
      if ($body.find(this.selectors.noResultsMessage).length > 0) {
        cy.get(this.selectors.noResultsMessage).should('be.visible');
      } else {
        cy.get(this.selectors.productCard).should('have.length.greaterThan', 0);
      }
    });
  }

  /**
   * Limpiar búsqueda
   */
  clearSearch() {
    cy.get(this.selectors.clearSearchButton).click();
    this.waitForPageLoad();
    this.currentFilters.search = null;
  }

  /**
   * Filtrar por rango de precio
   */
  filterByPriceRange(minPrice, maxPrice) {
    this.validatePriceRange(minPrice, maxPrice);
    
    cy.get(this.selectors.priceMinInput).clear().type(minPrice);
    cy.get(this.selectors.priceMaxInput).clear().type(maxPrice);
    cy.get(this.selectors.filterButton).click();
    
    this.validateFilteredPrices(minPrice, maxPrice);
    this.currentFilters.minPrice = minPrice;
    this.currentFilters.maxPrice = maxPrice;
  }

  /**
   * Filtrar por categoría
   */
  filterByCategory(categoryName) {
    const selector = this.selectors.categoryFilter.replace('%s', categoryName);
    cy.get(selector).click();
    
    this.waitForFilterApplied();
    this.validateFilteredCategory(categoryName);
    this.currentFilters.category = categoryName;
  }

  /**
   * Esperar a que se aplique filtro
   */
  waitForFilterApplied() {
    cy.get(this.selectors.loader).should('not.exist');
    cy.get(this.selectors.productCard).should('have.length.greaterThan', 0);
  }

  /**
   * Limpiar todos los filtros
   */
  clearAllFilters() {
    cy.get(this.selectors.clearFiltersButton).click();
    this.waitForPageLoad();
    this.currentFilters = {
      search: null,
      minPrice: null,
      maxPrice: null,
      category: null,
    };
  }

  /**
   * Ordenar productos
   */
  sortBy(option) {
    cy.get(this.selectors.sortDropdown).select(option);
    this.waitForPageLoad();
  }

  /**
   * Get producto by índice
   */
  getProductByIndex(index) {
    return cy.get(this.selectors.productCard).eq(index);
  }

  /**
   * Get datos de producto específico
   */
  getProductData(index) {
    return cy
      .get(this.selectors.productCard)
      .eq(index)
      .then(($product) => {
        const name = $product.find(this.selectors.productName).text();
        const price = parseFloat(
          $product.find(this.selectors.productPrice).text().replace('$', '')
        );
        const category = $product.find(this.selectors.productCategory).text();
        
        return { name, price, category };
      });
  }

  /**
   * Click en agregar al carrito
   */
  addProductToCart(index) {
    cy.get(this.selectors.productCard)
      .eq(index)
      .find(this.selectors.addToCartButton)
      .click();
    
    cy.get('[data-testid="toast-message"]')
      .should('be.visible')
      .should('contain', 'Added to cart');
  }

  /**
   * Validaciones privadas
   */
  validateSearchTerm(term) {
    if (!term || term.length === 0) {
      throw new Error('Search term cannot be empty');
    }
    if (term.length > 100) {
      throw new Error('Search term is too long');
    }
  }

  validatePriceRange(min, max) {
    const minPrice = parseFloat(min);
    const maxPrice = parseFloat(max);
    
    if (minPrice < 0 || maxPrice < 0) {
      throw new Error('Prices cannot be negative');
    }
    if (minPrice > maxPrice) {
      throw new Error('Min price cannot be greater than max price');
    }
  }

  validateFilteredPrices(minPrice, maxPrice) {
    const min = parseFloat(minPrice);
    const max = parseFloat(maxPrice);

    cy.get(this.selectors.productPrice).each(($price) => {
      const price = parseFloat($price.text().replace('$', ''));
      expect(price).to.be.greaterThanOrEqual(min);
      expect(price).to.be.lessThanOrEqual(max);
    });
  }

  validateFilteredCategory(category) {
    cy.get(this.selectors.productCategory).each(($cat) => {
      expect($cat.text()).to.equal(category);
    });
  }

  /**
   * Getters para estado actual
   */
  getCurrentFilters() {
    return { ...this.currentFilters };
  }

  getProductCount() {
    return cy.get(this.selectors.productCard).then(($cards) => $cards.length);
  }
}

// Singleton
let productsPageInstance = null;

export function getProductsPage() {
  if (!productsPageInstance) {
    productsPageInstance = new ProductsPage();
  }
  return productsPageInstance;
}
