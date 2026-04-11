/**
 * Cypress Support - E2E Configuration
 */

// Importar comandos personalizados
import './commands';
import './helpers';

// Configuración global
beforeEach(() => {
  // Limpiar localStorage y sessionStorage entre tests
  cy.clearAllLocalStorage();
});

// Eventos globales
Cypress.on('uncaught:exception', (err, runnable) => {
  // Retornar false solo para errores específicos que queremos ignorar
  if (err.message.includes('ResizeObserver loop limit exceeded')) {
    return false;
  }
  return true;
});

// Logging mejorado para debugging
// Note: Cypress.log removed - not required in modern Cypress versions

// Aumentar timeout para imágenes lentas en CI
if (Cypress.env('CI')) {
  Cypress.config('defaultCommandTimeout', 10000);
  Cypress.config('requestTimeout', 10000);
}
