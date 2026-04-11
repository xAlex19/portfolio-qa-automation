/**
 * PÁGINA OBJECT MODEL - PATRÓN DE GETTERS (Senior Grade)
 * 
 * Este documento explica por qué los GETTERS son el patrón correcto
 * en Page Object Model en lugar de métodos como getElement()
 */

// ============================================================================
// ❌ ANTI-PATTERN: get* Methods (Before)
// ============================================================================

class LoginPageAntiPattern {
  selectors = {
    emailInput: '[data-testid="email-input"]',
    submitButton: '[data-testid="submit-button"]',
    errorMessage: '[data-testid="error-message"]',
  };

  // ❌ No es idiomático JavaScript
  getEmailInput() {
    return cy.get(this.selectors.emailInput);
  }

  getSubmitButton() {
    return cy.get(this.selectors.submitButton);
  }

  getErrorMessage() {
    return cy.get(this.selectors.errorMessage);
  }

  // Uso en tests (verboso y no idiomático)
  login(email, password) {
    this.getEmailInput().type(email);        // Métodos prefijados con "get"
    this.getSubmitButton().click();
    this.getErrorMessage().should(...);      // Lee como acción, no como propiedad
  }
}

// ============================================================================
// ✅ CORRECT PATTERN: Getters (After)
// ============================================================================

class LoginPageCorrect {
  // Private selectors (encapsulation)
  #selectors = {
    emailInput: '[data-testid="email-input"]',
    submitButton: '[data-testid="submit-button"]',
    errorMessage: '[data-testid="error-message"]',
  };

  // ✅ Idiomatic getter - access as property
  get emailInput() {
    return cy.get(this.#selectors.emailInput);
  }

  // ✅ Properties communicate intent better
  get submitButton() {
    return cy.get(this.#selectors.submitButton);
  }

  // ✅ Reads natural: "page.errorMessage" NOT "page.getErrorMessage()"
  get errorMessage() {
    return cy.get(this.#selectors.errorMessage);
  }

  // Usage in tests (clean and natural)
  login(email, password) {
    this.emailInput.type(email);              // Read as property/element
    this.submitButton.click();                // More idiomatic
    this.errorMessage.should(...);            // Natural syntax
  }
}

// ============================================================================
// 📊 COMPARACIÓN DIRECTA
// ============================================================================

/*
ANTI-PATTERN (getEmailInput)          |  CORRECT PATTERN (getter)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
page.getEmailInput().type(text)      |  page.emailInput.type(text)
page.getSubmitButton().click()       |  page.submitButton.click()
page.getErrorMessage().should(...)   |  page.errorMessage.should(...)
page.getFieldError('email')          |  page.emailErrorMessage

❌ Explicit "get" verb             |  ✅ Semantic property
❌ Method syntax                   |  ✅ Property syntax
❌ Redundant with cy.get()         |  ✅ Semantic descriptor
❌ Not idiomatic JavaScript        |  ✅ ECMAScript 5+ standard
*/

// ============================================================================
// 🎯 WHY GETTERS ARE CORRECT
// ============================================================================

/**
 * 1. STANDARD JAVASCRIPT LANGUAGE
 * 
 * Getters (get keyword) are an official JavaScript feature since ES5.
 * It's the standard pattern in most libraries.
 * 
 * Examples of libraries using getters:
 * - React: element.props (getter)
 * - Vue: instance.$data (getter)
 * - jQuery: $(selector).val() uses getters internally
 * - Cypress itself: cy.get() uses getters
 */

class StandardPattern {
  get currentUser() {
    return this._user;  // GET es el patrón estándar
  }

  set currentUser(user) {
    this._user = user;
  }
}

/**
 * 2. READABILITY AND SEMANTICS
 * 
 * Getters communicate that something is a PROPERTY, not an ACTION.
 * Tests read more naturally:
 */

// ❌ Confusing: does it perform an action?
  loginPage.getErrorMessage().should('contain', 'Error');

  // ✅ Clear: accesses a property/element
loginPage.errorMessage.should('contain', 'Error');

/**
 * 3. ENCAPSULATION WITH "#" PRIVATE
 * 
 * Selectors as private properties (#) prevent direct access:
 */

class BetterEncapsulation {
  #selectors = {  // Private - cannot be accessed from outside
    email: '[data-testid="email"]',
  };

  get emailInput() {  // Controlled access through getter
    return cy.get(this.#selectors.email);
  }
}

// In tests
const page = new BetterEncapsulation();
page.emailInput;              // ✅ Works
page.#selectors.email;        // ❌ Error: private access not allowed
page.selectors.email;         // ❌ undefined

/**
 * 4. CONSISTENCY WITH CYPRESS
 * 
 * Cypress itself uses getters for elements:
 */

// cy.get() is a constructor that returns a "getter" under the hood
const element = cy.get('[selector]');  // Cypress getter pattern

// In POM should be similar:
page.emailInput;  // Our getter that encapsulates cy.get()

/**
 * 5. IDE AUTOCOMPLETE IMPROVES
 * 
 * IDEs understand getters better for autocomplete:
 */

// With getters:
  loginPage.email    // IDE suggests available properties ✅
  loginPage.error    // Good intelligence
  loginPage.

  // With get methods:
  loginPage.getEmail      // IDE notes that it's a method
  loginPage.get          // Confuses with "cy.get"
loginPage.

/**
 * 6. MORE NATURAL CHAINING
 * 
 * With getters, chaining is more fluid:
 */

// ✅ Getter (fluent)
  page.emailInput
    .clear()
    .type('user@example.com')
    .should('have.value', 'user@example.com');

  // ❌ get Method (repetitive)
page.getEmailInput()
  .clear()
  .type('user@example.com')
  .should('have.value', 'user@example.com');

/**
 * 7. CLEAR SEPARATION: GETTERS vs METHODS
 * 
 * Getters = DOM element access (properties)
 * Methods = interaction logic
 */

class ClearSeparation {
  // Getters - DOM elements (properties)
  get emailInput() {
    return cy.get('[data-testid="email"]');
  }

  get submitButton() {
    return cy.get('[data-testid="submit"]');
  }

  get errorMessage() {
    return cy.get('[data-testid="error"]');
  }

  // Methods - actions and interactive logic
  fillEmail(email) {
    this.emailInput.type(email);  // Method uses getters
  }

  submit() {
    this.submitButton.click();    // Method uses getters
  }

  login(email, password) {
    this.fillEmail(email);        // Method uses methods
    this.submit();
  }
}

// ============================================================================
// � COMPARISON IN ADVANCED PATTERNS
// ============================================================================

/**
 * PATTERN: Validation in getters
 * 
 * Getters can include validation without tests noticing:
 */

class SmartGetters {
  #selectors = { email: '[data-testid="email"]' };

  // Getter with implicit validation
  get emailInput() {
    // Validates element exists before returning it
    return cy.get(this.#selectors.email).should('be.visible');
  }
}

/**
 * PATTERN: Computed getters
 * 
 * Getters can compute elements based on parameters:
 */

class ComputedGetters {
  #selectors = { item: '[data-testid="item-%s"]' };

  // Parameter in method - Not in getter
  getItemByIndex(index) {
    const selector = this.#selectors.item.replace('%s', index);
    return cy.get(selector);
  }

  // Getter without parameters - for fixed elements
  get firstItem() {
    return this.getItemByIndex(0);
  }

  get lastItem() {
    return this.getItemByIndex(999);  // In practice would be more sophisticated
  }
}

/**
 * PATTERN: Getters with error handling
 */

class RobustGetters {
  #selectors = { optional: '[data-testid="optional"]' };

  // Getter que maneja elemento opcional
  get optionalElement() {
    return cy.get(this.#selectors.optional).then(($el) => {
      // Validar si existe o retornar null
      return $el.length > 0 ? cy.wrap($el) : null;
    });
  }
}

// ============================================================================
// 🏆 SENIOR PATTERNS - CONCLUSIONS
// ============================================================================

/*
✅ USE GETTERS WHEN:
  - Access specific DOM elements
  - Fixed property (no parameters needed)
  - Read-only pattern
  - Selector encapsulation

✅ USE METHODS WHEN:
  - Complex interaction logic
  - Requires parameters
  - Operations that modify state
  - Complex multiple validations

RESULT: More readable, maintainable, and idiomatic code.
*/

// ============================================================================
// 📝 REFACTORING GUIDE: HOW TO MIGRATE
// ============================================================================

/*
STEP 1: Change selectors to private (#)
getErrorMessage() → #selectors + get errorMessage()

STEP 2: Create getters for each selector
get emailInput() { return cy.get(this.#selectors.emailInput); }

STEP 3: Update methods that use selectors
Change: cy.get(this.selectors.email)
to: this.emailInput

STEP 4: Update tests to use getters
Change: page.getErrorMessage().should(...)
to: page.errorMessage.should(...)

STEP 5: Document clear separation
Getters = properties/elements
Methods = actions/logic
*/

export const GETTER_PATTERN_GUIDE = {
  title: 'Page Object Model - Getters Pattern',
  recommendation: 'Always use getters for element access, methods for actions',
  level: 'SENIOR GRADE',
};
