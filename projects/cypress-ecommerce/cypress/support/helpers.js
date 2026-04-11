/**
 * Test Helpers & Utilities
 * Reutilizable functions para tests
 */

// Validar que un número está en un rango
export const isInRange = (value, min, max) => {
  return value >= min && value <= max;
};

// Formatear precio
export const formatPrice = (price) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(price);
};

// Validar estructura de producto
export const validateProductStructure = (product) => {
  return (
    product.hasOwnProperty('id') &&
    product.hasOwnProperty('name') &&
    product.hasOwnProperty('price') &&
    product.hasOwnProperty('category')
  );
};

// Esperar a que desaparezca un loader
export const waitForLoader = () => {
  cy.get('[data-testid="loader"]', { timeout: 5000 }).should('not.exist');
};

// Captura de pantalla con timestamp
export const takeScreenshot = (testName) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  cy.screenshot(`${testName}-${timestamp}`);
};

// Validar que la URL contiene algo
export const checkUrlContains = (path) => {
  cy.url().should('include', path);
};

// Tomar screenshot solo en caso de error
Cypress.Commands.add('screenshotOnError', (testName) => {
  Cypress.on('test:after:run', (test) => {
    if (test.state === 'failed') {
      takeScreenshot(`${testName}-failed`);
    }
  });
});
