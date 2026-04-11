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
    cy.get('h1').should('have.length', 1);
    cy.get('h1').should('contain', 'Products');
    
    cy.get('h2').should('exist');
    cy.get('h3').should('exist');
  });

  it('Should have alt text for all images', () => {
    cy.get('[data-testid="product-card"] img').each(($img) => {
      expect($img.attr('alt')).to.not.be.empty;
    });
  });

  it('Should have proper aria-labels', () => {
    cy.get('[data-testid="search-input"]').should('have.attr', 'aria-label');
    cy.get('[data-testid="cart-button"]').should('have.attr', 'aria-label');
  });

  it('Should be keyboard navigable', () => {
    cy.get('[data-testid="search-input"]').focus();
    cy.focused().should('have.attr', 'data-testid', 'search-input');
    
    cy.get('body').tab();
    cy.focused().should('not.equal', 'search-input');
  });

  it('Should have sufficient color contrast', () => {
    // Usar axe-core para validar contraste
    cy.injectAxe();
    cy.checkA11y(null, {
      rules: {
        'color-contrast': { enabled: true },
      },
    });
  });

  it('Should have proper form labels', () => {
    cy.get('[data-testid="login-button"]').click();
    
    cy.get('[data-testid="email-input"]')
      .parent()
      .should('contain', 'Email');
    cy.get('[data-testid="password-input"]')
      .parent()
      .should('contain', 'Password');
  });

  it('Should announce dynamic content changes', () => {
    cy.get('[role="alert"]').should('exist');
    cy.addProductToCart(1);
    cy.get('[role="alert"]').should('contain', 'Added to cart');
  });
});
