/**
 * LoginPage POM (Page Object Model)
 * Senior-grade implementation with complete validations
 */

import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // Private selectors
  #selectors = {
    loginButton: '[data-testid="login-button"]',
    logoHome: '[data-testid="logo"]',
    emailInput: '[data-testid="email-input"]',
    passwordInput: '[data-testid="password-input"]',
    submitButton: '[data-testid="submit-button"]',
    errorMessage: '[data-testid="error-message"]',
    emailError: '[data-testid="email-error"]',
    passwordError: '[data-testid="password-error"]',
    rememberMeCheckbox: '[data-testid="remember-me"]',
    forgotPasswordLink: '[data-testid="forgot-password-link"]',
    lockedMessage: '[data-testid="locked-message"]',
    loadingSpinner: '[data-testid="loading-spinner"]',
  };

  // Public state constants
  states = {
    LOADING: 'loading',
    READY: 'ready',
    ERROR: 'error',
    LOCKED: 'locked',
  };

  constructor() {
    super();
    this.loginAttempts = 0;
    this.maxLoginAttempts = 5;
  }

  // ============ GETTERS - Element Access ============

  /**
   * Elemento del botón de login
   */
  get loginButton() {
    return cy.get(this.#selectors.loginButton);
  }

  /**
   * Elemento del logo
   */
  get logo() {
    return cy.get(this.#selectors.logoHome);
  }

  /**
   * Input de email
   */
  get emailInput() {
    return cy.get(this.#selectors.emailInput);
  }

  /**
   * Input de password
   */
  get passwordInput() {
    return cy.get(this.#selectors.passwordInput);
  }

  /**
   * Botón de submit
   */
  get submitButton() {
    return cy.get(this.#selectors.submitButton);
  }

  /**
   * Mensaje de error general
   */
  get errorMessage() {
    return cy.get(this.#selectors.errorMessage).should('be.visible');
  }

  /**
   * Mensaje de error del campo email
   */
  get emailErrorMessage() {
    return cy.get(this.#selectors.emailError).should('be.visible');
  }

  /**
   * Mensaje de error del campo password
   */
  get passwordErrorMessage() {
    return cy.get(this.#selectors.passwordError).should('be.visible');
  }

  /**
   * Checkbox de "Remember Me"
   */
  get rememberMeCheckbox() {
    return cy.get(this.#selectors.rememberMeCheckbox);
  }

  /**
   * Link de "Forgot Password"
   */
  get forgotPasswordLink() {
    return cy.get(this.#selectors.forgotPasswordLink);
  }

  /**
   * Mensaje de formulario bloqueado
   */
  get lockedMessage() {
    return cy.get(this.#selectors.lockedMessage).should('be.visible');
  }

  /**
   * Spinner de carga
   */
  get loadingSpinner() {
    return cy.get(this.#selectors.loadingSpinner);
  }

  // ============ METHODS - Interaction Logic ============

  /**
   * Ir a página de login
   */
  visit() {
    cy.visit('/');
    this.waitForPageLoad();
    this.logger.info('Navigated to login page');
  }

  /**
   * Validar que la página está lista
   */
  waitForPageLoad() {
    this.logo.should('be.visible');
    this.loginButton.should('be.visible');
  }

  /**
   * Click en botón de login
   */
  clickLoginButton() {
    this.loginButton.click();
    this.waitForLoginForm();
  }

  /**
   * Esperar a que el formulario esté listo
   */
  waitForLoginForm() {
    this.emailInput.should('be.visible');
    this.passwordInput.should('be.visible');
    this.submitButton.should('be.visible');
  }

  /**
   * Completar email con validación
   */
  fillEmail(email) {
    this.validateEmail(email);
    this.emailInput.clear().type(email);
    this.logger.debug('Email filled', { email });
  }

  /**
   * Completar password con enmascaramiento
   */
  fillPassword(password) {
    if (!password || password.length === 0) {
      throw new Error('Password cannot be empty');
    }
    this.passwordInput.type(password, { log: false });
    this.logger.debug('Password filled');
  }

  /**
   * Submit formulario
   */
  submitForm() {
    this.submitButton.should('be.visible');
    this.submitButton.click();
    this.loginAttempts++;

    // Esperar por spinner
    cy.get(this.#selectors.loadingSpinner, { timeout: 2000 })
      .should('exist')
      .then(() => {
        cy.get(this.#selectors.loadingSpinner).should('not.exist');
      });
  }

  /**
   * Login completo (high-level)
   */
  login(email, password) {
    this.validateLoginAttempts();
    this.visit();
    this.clickLoginButton();
    this.fillEmail(email);
    this.fillPassword(password);
    this.submitForm();
  }

  /**
   * Obtener texto del mensaje de error
   */
  getErrorText() {
    return this.errorMessage.invoke('text');
  }

  /**
   * Obtener texto del error del campo email
   */
  getEmailErrorText() {
    return this.emailErrorMessage.invoke('text');
  }

  /**
   * Obtener texto del error del campo password
   */
  getPasswordErrorText() {
    return this.passwordErrorMessage.invoke('text');
  }

  /**
   * Check remember me
   */
  checkRememberMe() {
    this.rememberMeCheckbox.check();
  }

  /**
   * Click forgot password
   */
  clickForgotPassword() {
    this.forgotPasswordLink.click();
  }

  /**
   * Validar estado de la página
   */
  assertPageState(state) {
    switch (state) {
      case this.states.READY:
        this.emailInput.should('be.visible');
        break;
      case this.states.ERROR:
        this.errorMessage.should('be.visible');
        break;
      case this.states.LOCKED:
        this.lockedMessage.should('be.visible');
        break;
    }
  }

  /**
   * Utility: Validar formato de email
   */
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      this.logger.warn(`Invalid email format: ${email}`);
    }
  }

  /**
   * Validar intentos de login
   */
  validateLoginAttempts() {
    if (this.loginAttempts >= this.maxLoginAttempts) {
      throw new Error('Max login attempts exceeded');
    }
  }

  /**
   * Reset state después de login fallido
   */
  reset() {
    this.visit();
    this.loginAttempts = 0;
  }
}

// Singleton pattern
let loginPageInstance = null;

export function getLoginPage() {
  if (!loginPageInstance) {
    loginPageInstance = new LoginPage();
  }
  return loginPageInstance;
}
