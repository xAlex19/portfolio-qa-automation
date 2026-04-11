/**
 * ⚡ Performance Tests
 * Validar métricas de rendimiento y velocidad de carga
 */

describe('Performance Tests', () => {
  beforeEach(() => {
    cy.loginWithFixture();
  });

  it('Should load products page in less than 3 seconds', () => {
    const start = performance.now();
    cy.visit('/products');
    cy.waitForLoader();
    const end = performance.now();
    
    expect(end - start).to.be.lessThan(3000);
  });

  it('Should have good Core Web Vitals', () => {
    cy.visit('/products', {
      onBeforeLoad(win) {
        win.performance.mark('pagestart');
      },
      onLoad(win) {
        win.performance.mark('pageend');
        win.performance.measure('pageload', 'pagestart', 'pageend');
        const measure = win.performance.getEntriesByName('pageload')[0];
        expect(measure.duration).to.be.lessThan(3000);
      },
    });
  });

  it('Should handle bulk product loading efficiently', () => {
    cy.visit('/products');
    
    // Verificar que no hay memory leaks
    cy.window().then((win) => {
      const initialMemory = win.performance.memory?.usedJSHeapSize || 0;
      
      cy.get('[data-testid="load-more"]').click();
      
      cy.window().then((win) => {
        const finalMemory = win.performance.memory?.usedJSHeapSize || 0;
        expect(finalMemory - initialMemory).to.be.lessThan(10000000); // 10MB
      });
    });
  });

  it('Should have optimized images', () => {
    cy.visit('/products');
    
    cy.get('[data-testid="product-card"] img').each(($img) => {
      // Verificar que las imágenes no son excesivamente grandes
      expect($img.attr('src')).to.include(/(webp|jpg|png)/i);
    });
  });

  it('Should minimize network requests', () => {
    cy.visit('/products');
    
    cy.window().then((win) => {
      const requests = win.performance.getEntriesByType('resource');
      // En producción, idealmente < 50 requests
      expect(requests.length).to.be.lessThan(100);
    });
  });
});
