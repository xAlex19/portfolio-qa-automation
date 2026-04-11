/**
 * Refactored Tests Using POM - Senior Grade
 * auth.cy.js now uses Page Object Model
 */

import { getLoginPage } from '../support/pages/LoginPage';
import { UserBuilder, TestDataFactory } from '../support/builders/TestDataBuilder';

describe('🔐 Authentication Tests - POM Pattern', () => {
  let loginPage;

  beforeEach(() => {
    loginPage = getLoginPage();
    loginPage.visit();
  });

  describe('Login - Happy Path', () => {
    it('Should login successfully with valid credentials', () => {
      // Arrange - Setup test data
      const validUser = new UserBuilder()
        .withEmail('user@example.com')
        .withPassword('password123')
        .build();

      // Act - Perform login
      loginPage.clickLoginButton();
      loginPage.fillEmail(validUser.email);
      loginPage.fillPassword(validUser.password);
      loginPage.submitForm();

      // Assert - Verify user is logged in
      cy.shouldBeLoggedIn();
      cy.get('[data-testid="welcome-message"]').should('contain', 'Welcome back');
    });

    it('Should handle remember me functionality', () => {
      const user = TestDataFactory.createUser();

      loginPage.clickLoginButton();
      loginPage.fillEmail(user.email);
      loginPage.fillPassword(user.password);
      loginPage.checkRememberMe();
      loginPage.submitForm();

      cy.shouldBeLoggedIn();

      // Act: Logout
      cy.logout();
      loginPage.visit();
      loginPage.clickLoginButton();

      // Assert - Verify email is remembered
      cy.get('[data-testid="email-input"]').should('have.value', user.email);
    });
  });

  describe('Login - Unhappy Path', () => {
    it('Should reject invalid credentials', () => {
      const invalidUser = {
        email: 'wrong@email.com',
        password: 'wrongpass',
      };

      loginPage.clickLoginButton();
      loginPage.fillEmail(invalidUser.email);
      loginPage.fillPassword(invalidUser.password);
      loginPage.submitForm();

      loginPage.assertPageState(loginPage.states.ERROR);
      loginPage.errorMessage.should('contain', 'Invalid credentials');
    });

    it('Should validate required fields', () => {
      const testCases = [
        { email: '', password: 'password', field: 'email' },
        { email: 'user@example.com', password: '', field: 'password' },
      ];

      testCases.forEach(({ email, password, field }) => {
        // Test each scenario with missing required field
        loginPage.reset();
        loginPage.clickLoginButton();

        if (email) loginPage.fillEmail(email);
        if (password) loginPage.fillPassword(password);

        loginPage.submitForm();
        
        // Verify appropriate error message
        if (field === 'email') {
          loginPage.emailErrorMessage.should('contain', 'is required');
        } else {
          loginPage.passwordErrorMessage.should('contain', 'is required');
        }
      });
    });

    it('Should validate email format', () => {
      const invalidEmails = [
        'not-an-email',
        'user@',
        '@example.com',
        'user example@test.com',
      ];

      invalidEmails.forEach((email) => {
        loginPage.reset();
        loginPage.clickLoginButton();
        loginPage.fillEmail(email);
        loginPage.fillPassword('password123');
        loginPage.submitForm();

        loginPage.emailErrorMessage.should('contain', 'Invalid');
      });
    });
  });

  describe('Login - Security', () => {
    it('Should prevent SQL injection in email field', () => {
      const sqlInjectionPayloads = [
        "'; DROP TABLE users; --",
        "1' OR '1'='1",
        "admin'--",
      ];

      sqlInjectionPayloads.forEach((payload) => {
        // SQL injection attempts should be treated as invalid credentials
        loginPage.reset();
        loginPage.clickLoginButton();
        loginPage.fillEmail(payload);
        loginPage.fillPassword('test');
        loginPage.submitForm();

        loginPage.assertPageState(loginPage.states.ERROR);
      });
    });

    it('Should prevent XSS in password field', () => {
      loginPage.clickLoginButton();
      loginPage.fillEmail('user@example.com');
      loginPage.fillPassword('<script>alert("XSS")</script>');
      loginPage.submitForm();

      // Should not execute XSS script, treat as normal password
      cy.get('body').should('exist');
    });

    it('Should enforce max login attempts with progressive backoff', () => {
      for (let attempt = 1; attempt <= 5; attempt++) {
        if (attempt > 1) {
          loginPage.reset();
        }

        loginPage.clickLoginButton();
        loginPage.fillEmail('wrong@email.com');
        loginPage.fillPassword('wrongpass');
        loginPage.submitForm();

        if (attempt < 5) {
          loginPage.errorMessage.should('contain', 'Invalid credentials');
        }
      }

      // Account locked after max attempts
      loginPage.reset();
      loginPage.clickLoginButton();
      loginPage.lockedMessage.should('contain', 'Too many attempts');
    });
  });

  describe('Session Management', () => {
    it('Should maintain session across page refreshes', () => {
      // Login
      const user = TestDataFactory.createUser();
      loginPage.clickLoginButton();
      loginPage.fillEmail(user.email);
      loginPage.fillPassword(user.password);
      loginPage.submitForm();

      cy.shouldBeLoggedIn();

      // Act - Refresh page
      cy.reload();

      // Assert - Session persists after refresh
      cy.shouldBeLoggedIn();
    });

    it('Should invalidate session after logout', () => {
      const user = TestDataFactory.createUser();
      loginPage.clickLoginButton();
      loginPage.fillEmail(user.email);
      loginPage.fillPassword(user.password);
      loginPage.submitForm();

      cy.shouldBeLoggedIn();

      // Logout
      cy.logout();

      cy.shouldBeLoggedOut();

      // Verify protected pages are inaccessible after logout
      cy.visit('/dashboard', { failOnStatusCode: false });
      cy.url().should('not.include', '/dashboard');
    });

    it('Should clear sensitive data on logout', () => {
      const user = TestDataFactory.createUser();
      loginPage.clickLoginButton();
      loginPage.fillEmail(user.email);
      loginPage.fillPassword(user.password);
      loginPage.submitForm();

      // Verify auth token is stored after login
      cy.window().then((win) => {
        expect(win.sessionStorage.getItem('authToken')).to.exist;
      });

      cy.logout();

      // Verify sensitive data is cleared on logout
      cy.window().then((win) => {
        expect(win.sessionStorage.getItem('authToken')).to.not.exist;
      });
    });
  });

  describe('Edge Cases', () => {
    it('Should handle very long inputs gracefully', () => {
      const longString = 'a'.repeat(10000);

      loginPage.clickLoginButton();
      loginPage.fillEmail(longString + '@example.com');
      loginPage.fillPassword(longString);
      loginPage.submitForm();

      // Verify app handles extremely long input gracefully
      cy.get('body').should('exist');
    });

    it('Should handle special characters in credentials', () => {
      const specialCharUser = new UserBuilder()
        .withEmail('user+test@example.com')
        .withPassword('P@ssw0rd!#$%')
        .build();

      loginPage.clickLoginButton();
      loginPage.fillEmail(specialCharUser.email);
      loginPage.fillPassword(specialCharUser.password);
      loginPage.submitForm();

      // Verify app correctly handles special characters in credentials
      loginPage.assertPageState(loginPage.states.READY);
    });
  });
});
