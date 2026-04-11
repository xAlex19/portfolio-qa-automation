# 🚀 CONTRIBUTING.md - Guía de Contribución

## Bienvenida

Gracias por tu interés en contribuir a este portfolio de QA. Este documento te guía en el proceso.

---

## 📋 Antes de Empezar

1. Fork el repositorio
2. Clona tu fork: `git clone https://github.com/tu-usuario/portfolio-qa.git`
3. Crea una rama: `git checkout -b feature/mi-feature`
4. Instala dependencias: `npm install`

---

## ✨ Proceso de Contribución

### 1. Crear Tests

#### Tests de Cypress
```javascript
// projects/cypress-ecommerce/cypress/e2e/features.cy.js
describe('Feature Name', () => {
  beforeEach(() => {
    cy.loginWithFixture();
    cy.visit('/feature');
  });

  it('Should do something', () => {
    // Arrange
    cy.get('[data-testid="button"]').should('exist');
    
    // Act
    cy.get('[data-testid="button"]').click();
    
    // Assert
    cy.get('[data-testid="result"]').should('contain', 'success');
  });
});
```

#### Tests de Playwright
```javascript
// projects/playwright-api/tests/feature.spec.js
import { test, expect } from '@playwright/test';

test.describe('API Feature', () => {
  test('Should do something', async ({ request }) => {
    const response = await request.post(`${API_URL}/feature`, {
      data: { test: 'data' }
    });
    
    expect(response.status()).toBe(200);
  });
});
```

### 2. Convenciones de Código

#### Nombres
```javascript
// ✅ Bueno
it('Should add product to cart when user clicks button', () => {});
cy.addProductToCart(productId);

// ❌ Malo
it('Test add product', () => {});
cy.add(1);
```

#### Estructura
```javascript
describe('Feature', () => {                 // Grupo
  describe('Sub-feature', () => {           // Subgrupo
    it('Should do something', () => {       // Test específico
      // Arrange - Preparar datos
      cy.fixture('users.json').then(users => {
        // Act - Ejecutar acción
        cy.login(users.validUser.email, users.validUser.password);
        
        // Assert - Verificar resultado
        cy.shouldBeLoggedIn();
      });
    });
  });
});
```

### 3. Selectors

```javascript
// ✅ Preferido: data-testid
cy.get('[data-testid="add-to-cart"]');

// ✅ Aceptable: role attributes
cy.get('[role="button"]').contains('Add');

// ⚠️ Evitar
cy.get('.btn-primary'); // Demasiado general
cy.get('div:nth-child(3)'); // Frágil
```

### 4. ESLint y Formateo

```bash
# Lint automático
npm run lint

# Los hooks pre-commit lo hacen automáticamente
```

### 5. Commits

```bash
# Mensaje claro y descriptivo
git commit -m "Add tests for product filtering feature"

# Formato
# [tipo] descripción breve
# Tipos: feat, fix, test, docs, chore

git commit -m "test: add 5 new test cases for checkout flow"
```

---

## 📝 Tipos de Contribución

### 🧪 Agregar Tests
- [ ] Tests están bien organizados
- [ ] Usan data-testid
- [ ] Siguen AAA pattern (Arrange/Act/Assert)
- [ ] Tienen comentarios claros
- [ ] Pasan en local

### 🔧 Mejorar Código Existente
- [ ] Código sigue convenciones
- [ ] Está documentado
- [ ] Pasa linting
- [ ] No rompe tests existentes

### 📖 Actualizar Documentación
- [ ] Correcciones de typos
- [ ] Mejoras de claridad
- [ ] Nuevas guías
- [ ] Ejemplos actualizados

### 🐛 Reportar Bugs
- Describir paso a paso
- Incluir screenshot/video
- Mencionar sistema operativo
- Versión de Node.js

---

## 🏁 Checklist Antes de PR

- [ ] Tests pasan localmente
- [ ] No hay console errors
- [ ] ESLint ok (`npm run lint`)
- [ ] Commits están organizados
- [ ] Descripción clara del PR
- [ ] Cambios son mínimos y focalizados

---

## 📤 Enviar Pull Request

1. Push a tu rama: `git push origin feature/mi-feature`
2. Abre PR en GitHub
3. Rellena el template
4. Espera review

**Template de PR:**
```markdown
## Descripción
Breve descripción de los cambios

## Tipo de Cambio
- [ ] Nuevo test
- [ ] Bug fix
- [ ] Mejora
- [ ] Documentación

## Cambios
- Cambio 1
- Cambio 2

## Testing
- [ ] Test X pasa
- [ ] Sin errores en console

## Screenshots
(Si aplica)
```

---

## 🔍 Proceso de Review

1. Un maintainer revisa tu PR
2. Puedo solicitar cambios
3. Haces updates
4. Se mergea cuando esté ok

---

## 📚 Recursos

- [Cypress Best Practices](https://docs.cypress.io/guides/references/best-practices)
- [Playwright Testing](https://playwright.dev/docs/intro)
- [Git Workflow](https://github.com/firstcontributions/first-contributions)

---

## ❓ Preguntas

Abre una issue si tienes dudas

¡Gracias por contribuir! 🙏
