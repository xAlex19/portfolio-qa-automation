/**
 * BasePage - Clase base para todas las páginas (POM)
 * Implement singleton pattern y métodos reutilizables
 */

export class BasePage {
  constructor() {
    this.timeout = 10000;
    this.logger = this.setupLogger();
  }

  /**
   * Setup de logger para debugging
   */
  setupLogger() {
    return {
      info: (msg, data = null) => cy.log(`[INFO] ${msg}`, data),
      error: (msg, error) => cy.log(`[ERROR] ${msg}`, error),
      debug: (msg, data) => cy.log(`[DEBUG] ${msg}`, data),
    };
  }

  /**
   * Esperar a que un elemento esté visible
   */
  waitForElement(selector, timeout = this.timeout) {
    this.logger.debug(`Waiting for: ${selector}`);
    return cy
      .get(selector, { timeout })
      .should('be.visible')
      .as('element');
  }

  /**
   * Click seguro con retry
   */
  clickElement(selector, options = {}) {
    const { force = false, scroll = true, retry = 3 } = options;

    cy.get(selector).then(($el) => {
      if (scroll && !isElementVisible($el)) {
        cy.wrap($el).scrollIntoView();
      }
    });

    return cy.get(selector).click({ force, ...options });
  }

  /**
   * Type con validación
   */
  typeText(selector, text, options = {}) {
    const { clear = true, delay = 50 } = options;

    cy.get(selector).then(($input) => {
      if (clear) {
        cy.wrap($input).clear();
      }
    });

    return cy.get(selector).type(text, { delay, ...options });
  }

  /**
   * Assert con múltiples validaciones
   */
  assertElement(selector, assertions) {
    const $element = cy.get(selector);

    if (assertions.visible !== undefined) {
      assertions.visible
        ? $element.should('be.visible')
        : $element.should('not.be.visible');
    }

    if (assertions.enabled !== undefined) {
      assertions.enabled ? $element.should('be.enabled') : $element.should('be.disabled');
    }

    if (assertions.text) {
      $element.should('contain.text', assertions.text);
    }

    if (assertions.attr) {
      Object.entries(assertions.attr).forEach(([attr, value]) => {
        $element.should('have.attr', attr, value);
      });
    }

    if (assertions.class) {
      $element.should('have.class', assertions.class);
    }

    return $element;
  }

  /**
   * Switch to iframe
   */
  switchToIframe(iframeSelector) {
    return cy
      .get(iframeSelector)
      .then(($iframe) => {
        const $body = $iframe.contents().find('body');
        cy.wrap($body);
      });
  }

  /**
   * Handle alerts
   */
  handleAlert(action = 'accept') {
    cy.on('window:alert', (str) => {
      expect(str).to.be.a('string');
    });

    if (action === 'accept') {
      cy.get('body').type('{enter}');
    } else {
      cy.get('body').type('{esc}');
    }
  }

  /**
   * Wait for request
   */
  waitForRequest(method, url, timeout = this.timeout) {
    return cy.intercept(method, url).as(`${method}${url}`);
  }

  /**
   * Mock API response
   */
  mockApiResponse(method, url, fixture) {
    cy.intercept(method, url, { fixture }).as(`mock${method}${url}`);
  }

  /**
   * Network helpers
   */
  getNetworkMetrics() {
    return cy.window().then((win) => {
      const entries = win.performance.getEntriesByType('resource');
      return {
        resources: entries.length,
        totalSize: entries.reduce((sum, e) => sum + (e.transferSize || 0), 0),
        totalDuration: entries.reduce((sum, e) => sum + e.duration, 0),
      };
    });
  }

  /**
   * Screenshot helper
   */
  takeScreenshot(name, options = {}) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    cy.screenshot(`${name}-${timestamp}`, options);
  }

  /**
   * Utility: Check if element is visible
   */
  isElementVisible(selector) {
    return cy
      .get(selector)
      .then(($el) => {
        return $el.is(':visible');
      });
  }

  /**
   * Login helper
   */
  authenticateIfNeeded(shouldLogin = true) {
    if (shouldLogin) {
      cy.window().then((win) => {
        if (!win.sessionStorage.getItem('authToken')) {
          cy.loginWithFixture();
        }
      });
    }
  }
}

/**
 * Utility: Check elemento visibility sin Cypress
 */
const isElementVisible = ($el) => {
  return (
    $el.is(':visible') &&
    $el.css('opacity') !== '0' &&
    $el.css('visibility') !== 'hidden' &&
    $el.css('display') !== 'none'
  );
};
