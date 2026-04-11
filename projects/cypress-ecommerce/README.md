# 🎯 Cypress E2E Testing - Guía Completa

## Descripción
Suite de tests E2E completa usando Cypress para validar funcionalidad de una aplicación de e-commerce.

---

## 📊 Cobertura de Tests

### Tests de Autenticación (18)
- Login válido
- Login con credenciales inválidas
- Validación de campos requeridos
- Validación de formato de email
- Prevención de SQL Injection
- Protección contra brute force
- Logout
- Limpieza de sesión
- Mantenimiento de sesión
- Feature "Remember Me"

### Tests de E-Commerce (22)
- Búsqueda de productos
- No resultados
- Case insensitive search
- Caracteres especiales
- Filtrado por categoría
- Filtrado por rango de precio
- Múltiples filtros
- Agregar al carrito
- Actualizar cantidad
- Eliminar del carrito
- Carrito vacío
- Cálculo de total
- Aplicar descuento válido
- Descuento inválido
- Remover descuento
- Checkout completo
- Validaciones de checkout
- Historial de órdenes

### Tests de Accesibilidad (7)
- Jerarquía de headings
- Alt text en imágenes
- ARIA labels
- Navegación por teclado
- Contraste de colores
- Labels en formularios
- Anuncios de cambios dinámicos

### Tests de Performance (5)
- Velocidad de carga
- Core Web Vitals
- Eficiencia de memory
- Optimización de imágenes
- Minimización de requests

### Tests de Seguridad (7)
- XSS Prevention
- SQL Injection Prevention
- Headers HTTP seguros
- HTTPS enforcement
- CSRF protection
- No exposición de tokens

---

## 🚀 Comenzar

### Instalación
```bash
cd projects/cypress-ecommerce
npm install
```

### Configuración
```bash
# Crear .env local
cp .env.example .env

# Actualizar valores según tu entorno
CYPRESS_baseUrl=https://tu-app.local
```

---

## 🏃 Ejecutar Tests

### UI Interactivo
```bash
npm run test:cypress:open
```

### Headless (CLI)
```bash
npm run test:cypress
```

### Navegador específico
```bash
npm run test:cypress -- --browser chrome
npm run test:cypress -- --browser firefox
```

### Suite específica
```bash
npm run test:cypress -- --spec "cypress/e2e/auth.cy.js"
```

### Con filtro de tag
```bash
npm run test:cypress -- --env grepTags="@smoke"
```

### Debug mode
```bash
npm run test:cypress -- --headed --no-exit
```

---

## 📋 Estructura de Carpetas

```
cypress-ecommerce/
├── cypress/
│   ├── e2e/
│   │   ├── auth.cy.js           # 18 tests
│   │   ├── ecommerce.cy.js      # 22 tests
│   │   ├── accessibility.cy.js  # 7 tests
│   │   ├── performance.cy.js    # 5 tests
│   │   └── security.cy.js       # 7 tests
│   ├── support/
│   │   ├── commands.js          # Comandos personalizados
│   │   ├── helpers.js           # Funciones de utilidad
│   │   ├── e2e.js               # Configuración
│   │   └── utils.js             # Utilidades avanzadas
│   ├── fixtures/
│   │   ├── users.json           # Datos de usuarios
│   │   └── products.json        # Datos de productos
│   └── reports/
│       └── mochawesome-report/
├── .env.example
├── cypress.config.js
└── package.json
```

---

## 🔧 Comandos Personalizados

### Autenticación
```javascript
cy.login('email@example.com', 'password');
cy.loginWithFixture();  // Usa datos de fixture
cy.logout();
cy.shouldBeLoggedIn();
cy.shouldBeLoggedOut();
```

### Shopping
```javascript
cy.searchProducts('laptop');
cy.filterByPriceRange(100, 500);
cy.filterByCategory('Electronics');
cy.addProductToCart(productId);
cy.removeProductFromCart(productId);
cy.goToCheckout();
cy.applyDiscountCode('CODE10');
```

### Checkout
```javascript
cy.fillShippingInfo(address, city, zip);
cy.fillPaymentInfo(cardNumber, expiry, cvc);
cy.completeCheckout();
cy.shouldBeCheckoutPage();
```

### UI
```javascript
cy.waitForLoader();
cy.getToastMessage();
cy.closeToast();
cy.selectDropdownOption(selector, optionText);
```

---

## 📊 Reportes

### Ver Reporte
```bash
npm run test:cypress:report
# Abre: cypress/reports/mochawesome-report/report.html
```

### Generar Video
Los videos se generan automáticamente para tests que fallan

### Screenshots
Capturados automáticamente en caso de fallo

---

## 🐛 Debugging

### Modo Debug
```bash
npm run test:cypress -- --headed --no-exit
```

### Console en el Test
```javascript
cy.debug();
cy.pause();
cy.task('log', data);
```

### Network Tab
```javascript
cy.intercept('GET', '/api/products').as('getProducts');
cy.wait('@getProducts');
```

---

## 🔐 Mejores Prácticas

### Selectores
- Usar `data-testid` siempre que sea posible
- Evitar selectores frágiles (.item:nth-child(3))
- Usar semantic HTML

### Waits
```javascript
// ✅ BIEN
cy.get('[data-testid="item"]').should('be.visible');

// ❌ MAL
cy.wait(5000);
cy.get('[data-testid="item"]');
```

### Assertions
```javascript
// Ser específico con mensajes
cy.get('[data-testid="price"]').should('have.text', '$99.99');
```

### Datos
```javascript
// Usar fixtures para datos constantes
cy.fixture('users.json').then(users => {
  cy.login(users.validUser.email, users.validUser.password);
});
```

---

## 🚨 Solución de Problemas

### Test timeout
```javascript
// Aumentar timeout para operaciones lentas
cy.get('[data-testid="item"]', { timeout: 10000 });
```

### ResizeObserver error
```javascript
// Configurado en e2e.js para ignorar este error específico
```

### Flaky tests
```javascript
// Usar retry logic
import { retry } from '../support/utils';
retry(() => cy.get('[data-testid="item"]'), 3);
```

---

## 📈 Métricas

- **Total Tests:** 59
- **Cobertura:** 80%+
- **Tiempo promedio:** 3-5 minutos (suite completa)
- **Tasa de éxito:** 95%+

---

## 🔄 Integración con CI/CD

Los tests se ejecutan automáticamente en:
- Push a main/develop
- Pull requests
- Schedule diario (2 AM)

Ver `.github/workflows/tests.yml`

---

## 📚 Recursos

- [Cypress Documentation](https://docs.cypress.io)
- [Best Practices](https://docs.cypress.io/guides/references/best-practices)
- [Debugging](https://docs.cypress.io/guides/guides/debugging)
