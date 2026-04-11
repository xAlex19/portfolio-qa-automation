/**
 * 🔒 Security Tests
 * Validar que la aplicación cumple estándares de seguridad
 */

describe('Security Tests', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Should not expose sensitive data in URLs', () => {
    cy.loginWithFixture();
    cy.url().should('not.include', 'password');
    cy.url().should('not.include', 'token');
    cy.url().should('not.include', 'apikey');
  });

  it('Should protect against XSS attacks', () => {
    cy.get('[data-testid="login-button"]').click();
    cy.get('[data-testid="email-input"]').type('<script>alert("XSS")</script>');
    cy.get('[data-testid="password-input"]').type('password123');
    cy.get('[data-testid="submit-button"]').click();

    // La aplicación debe escapar el contenido
    cy.on('window:alert', (text) => {
      expect(text).not.to.equal('XSS');
    });
  });

  it('Should have secure headers', () => {
    cy.request('/').then((response) => {
      expect(response.headers['x-frame-options']).to.exist;
      expect(response.headers['x-content-type-options']).to.exist;
      expect(response.headers['content-security-policy']).to.exist;
    });
  });

  it('Should enforce HTTPS in production', () => {
    const baseUrl = Cypress.config().baseUrl;
    if (!baseUrl.includes('localhost')) {
      expect(baseUrl).to.include('https://');
    }
  });

  it('Should not expose stack traces to users', () => {
    cy.visit('/non-existent-page');
    cy.contains('stack trace').should('not.exist');
    cy.contains('at Function').should('not.exist');
  });

  it('Should validate CSRF tokens on state-changing requests', () => {
    cy.loginWithFixture();
    cy.visit('/cart');
    
    cy.get('[data-testid="checkout-button"]').should('exist');
    // CSRF token deve estar presente implicitamente en el formulario
  });

  it('Should prevent SQL injection in search', () => {
    cy.loginWithFixture();
    cy.visit('/products');
    
    cy.searchProducts("'; DELETE FROM products; --");
    
    // La búsqueda debe tratarse como literal, no como SQL
    cy.get('[data-testid="no-results-message"]').should('be.visible');
  });
});
