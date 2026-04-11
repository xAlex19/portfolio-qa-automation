/**
 * 🔐 Authentication Tests
 * Suite de pruebas para funcionalidad de autenticación
 */

describe('Authentication Tests', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  describe('Login', () => {
    it('Should login successfully with valid credentials', () => {
      cy.get('[data-testid="login-button"]').click();
      cy.get('[data-testid="email-input"]').type('user@example.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="submit-button"]').click();

      cy.shouldBeLoggedIn();
      cy.get('[data-testid="welcome-message"]').should(
        'contain',
        'Welcome back'
      );
    });

    it('Should display error message with invalid credentials', () => {
      cy.get('[data-testid="login-button"]').click();
      cy.get('[data-testid="email-input"]').type('wrong@email.com');
      cy.get('[data-testid="password-input"]').type('wrongpass');
      cy.get('[data-testid="submit-button"]').click();

      cy.get('[data-testid="error-message"]')
        .should('be.visible')
        .and('contain', 'Invalid credentials');
    });

    it('Should display error when email field is empty', () => {
      cy.get('[data-testid="login-button"]').click();
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="submit-button"]').click();

      cy.get('[data-testid="email-error"]')
        .should('be.visible')
        .and('contain', 'Email is required');
    });

    it('Should display error when password field is empty', () => {
      cy.get('[data-testid="login-button"]').click();
      cy.get('[data-testid="email-input"]').type('user@example.com');
      cy.get('[data-testid="submit-button"]').click();

      cy.get('[data-testid="password-error"]')
        .should('be.visible')
        .and('contain', 'Password is required');
    });

    it('Should validate email format', () => {
      cy.get('[data-testid="login-button"]').click();
      cy.get('[data-testid="email-input"]').type('invalid-email');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="submit-button"]').click();

      cy.get('[data-testid="email-error"]')
        .should('be.visible')
        .and('contain', 'Invalid email format');
    });

    it('Should prevent SQL injection attempts', () => {
      cy.get('[data-testid="login-button"]').click();
      cy.get('[data-testid="email-input"]').type("'; DROP TABLE users; --");
      cy.get('[data-testid="password-input"]').type('test123');
      cy.get('[data-testid="submit-button"]').click();

      cy.get('[data-testid="error-message"]')
        .should('be.visible')
        .and('contain', 'Invalid credentials');
    });

    it('Should have maximum login attempts protection', () => {
      // Intentar login 5 veces con credenciales inválidas
      for (let i = 0; i < 5; i++) {
        cy.get('[data-testid="login-button"]').click();
        cy.get('[data-testid="email-input"]').type('wrong@email.com');
        cy.get('[data-testid="password-input"]').type('wrongpass');
        cy.get('[data-testid="submit-button"]').click();
        cy.get('[data-testid="error-message"]').should('be.visible');
      }

      // En el 6to intento, debería mostrar bloqueo
      cy.get('[data-testid="login-button"]').click();
      cy.get('[data-testid="locked-message"]')
        .should('be.visible')
        .and('contain', 'Too many attempts');
    });
  });

  describe('Logout', () => {
    beforeEach(() => {
      cy.loginWithFixture();
    });

    it('Should logout successfully', () => {
      cy.get('[data-testid="user-menu"]').click();
      cy.get('[data-testid="logout-button"]').click();

      cy.shouldBeLoggedOut();
    });

    it('Should clear session data on logout', () => {
      // Verificar que hay datos de sesión
      cy.window().then((win) => {
        expect(win.sessionStorage.length).to.be.greaterThan(0);
      });

      cy.get('[data-testid="user-menu"]').click();
      cy.get('[data-testid="logout-button"]').click();

      // Verificar que la sesión se limpió
      cy.window().then((win) => {
        expect(win.sessionStorage.length).to.equal(0);
      });
    });

    it('Should redirect to home page after logout', () => {
      cy.get('[data-testid="user-menu"]').click();
      cy.get('[data-testid="logout-button"]').click();

      cy.url().should('eq', Cypress.config().baseUrl + '/');
    });
  });

  describe('Session Management', () => {
    it('Should maintain session after page refresh', () => {
      cy.loginWithFixture();
      cy.shouldBeLoggedIn();

      cy.reload();

      cy.shouldBeLoggedIn();
    });

    it('Should clear session after session timeout', () => {
      cy.loginWithFixture();
      cy.shouldBeLoggedIn();

      // Simular timeout de sesión
      cy.window().then((win) => {
        win.sessionStorage.removeItem('authToken');
      });

      cy.reload();

      cy.shouldBeLoggedOut();
    });
  });

  describe('Remember Me Feature', () => {
    it('Should pre-fill email when remember me is checked', () => {
      cy.visit('/');
      cy.get('[data-testid="login-button"]').click();
      cy.get('[data-testid="email-input"]').type('user@example.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="remember-me"]').check();
      cy.get('[data-testid="submit-button"]').click();

      cy.logout();

      cy.visit('/');
      cy.get('[data-testid="login-button"]').click();

      cy.get('[data-testid="email-input"]').should('have.value', 'user@example.com');
    });
  });
});
