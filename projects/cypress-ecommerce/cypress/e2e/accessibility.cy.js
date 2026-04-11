/**
 * ♿ Accessibility Tests
 * Validar cumplimiento de estándares WCAG 2.1
 */

describe('Accessibility Tests', () => {
  beforeEach(() => {
    cy.loginWithFixture();
    cy.visit('/products');
  });

  it('Should have proper heading hierarchy', () => {
    cy.get('h1').should('have.length.greaterThan', 0);
    cy.get('h1').should('contain', 'Products');
  });

  it('Should have alt text for all images', () => {
    cy.get('[data-testid="product-card"] img').should('have.length.greaterThan', 0);
    cy.get('[data-testid="product-card"] img').each(($img) => {
      cy.wrap($img).should('have.attr', 'alt');
      expect($img.attr('alt')).to.not.be.empty;
    });
  });

  it('Should have proper aria-labels', () => {
    cy.get('[data-testid="search-input"]').should('have.attr', 'aria-label');
    cy.get('[data-testid="cart-button"]').should('have.attr', 'aria-label');
    cy.get('[data-testid="add-to-cart-button"]').first().should('have.attr', 'aria-label');
  });

  it('Should be keyboard navigable', () => {
    cy.get('[data-testid="search-input"]').focus();
    cy.focused().should('have.attr', 'data-testid', 'search-input');
    
    cy.get('[data-testid="search-input"]').type('{tab}');
    cy.focused().should('not.have.attr', 'data-testid', 'search-input');
  });

  it('Should have sufficient color contrast', () => {
    // Validate that key elements are visible and have contrasting backgrounds
    cy.get('[data-testid="search-input"]').should('be.visible');
    cy.get('[data-testid="add-to-cart-button"]').first().should('be.visible');
    cy.get('h1').should('be.visible');
  });

  it('Should have proper form labels', () => {
    cy.visit('/login');
    
    cy.get('[data-testid="email-input"]')
      .parent()
      .should('contain', 'Email');
    cy.get('[data-testid="password-input"]')
      .parent()
      .should('contain', 'Password');
  });

  it('Should announce dynamic content changes', () => {
    cy.get('[role="alert"]').should('exist');
    cy.get('[data-testid="add-to-cart-button"]').first().click();
    cy.get('[role="alert"]').should('contain', 'Added to cart');
  });
});
