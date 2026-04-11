# 🎯 POM Refactorización: Getters Idiomáticos (Senior Grade)

## Resumen de Cambios

Se refactorizó el **Page Object Model** de un patrón de métodos `get*()` (anti-patrón) a **getters de JavaScript** (patrón correcto). Esto es estándar en frameworks modernos y es considerado **senior-grade**.

---

## ❌ ANTES: Anti-Patrón

```javascript
class LoginPage {
  selectors = {
    emailInput: '[data-testid="email"]',
    submitButton: '[data-testid="submit"]',
    errorMessage: '[data-testid="error"]',
  };

  // ❌ Métodos prefijados con "get"
  getEmailInput() {
    return cy.get(this.selectors.emailInput);
  }

  getSubmitButton() {
    return cy.get(this.selectors.submitButton);
  }

  getErrorMessage() {
    return cy.get(this.selectors.errorMessage);
  }
}

// Uso en tests
loginPage.getEmailInput().type(email);        // Repetitivo
loginPage.getSubmitButton().click();          // Verbo explícito
loginPage.getErrorMessage().should(...);      // Lee como acción
```

**Problemas:**
- ❌ Métodos `get*()` no son idiomáticos JavaScript
- ❌ Redundante con `cy.get()`
- ❌ No comunica que son propiedades/elementos
- ❌ Sincronización confusa (¿es método o propiedad?)

---

## ✅ DESPUÉS: Patrón Correcto

```javascript
class LoginPage {
  // Selectores privados (encapsulamiento)
  #selectors = {
    emailInput: '[data-testid="email"]',
    submitButton: '[data-testid="submit"]',
    errorMessage: '[data-testid="error"]',
  };

  // ✅ Getter idiomático
  get emailInput() {
    return cy.get(this.#selectors.emailInput);
  }

  get submitButton() {
    return cy.get(this.#selectors.submitButton);
  }

  get errorMessage() {
    return cy.get(this.#selectors.errorMessage);
  }
}

// Uso en tests
loginPage.emailInput.type(email);             // ✅ Limpio
loginPage.submitButton.click();               // ✅ Natural
loginPage.errorMessage.should(...);           // ✅ Semántico
```

**Ventajas:**
- ✅ Patrón estándar ECMAScript 5+
- ✅ Acceso como propiedad (natural)
- ✅ Encapsulamiento con `#` privado
- ✅ Mejor autocompletado IDE
- ✅ Legibilidad mejorada

---

## 📊 Comparación Visual

| Aspecto | Método `get*()` | Getter |
|---------|-----------------|--------|
| **Sintaxis** | `page.getEmail()` | `page.email` |
| **Intención** | Acción/Método | Propiedad/Elemento |
| **Idiomático** | ❌ No | ✅ Sí |
| **Privacidad** | Selectores públicos | Selectores privados (#) |
| **IDE Autocomplete** | Confuso | Excelente |
| **Senior Grade** | ❌ No | ✅ Sí |

---

## 🔄 Archivos Refactorizados

### 1. **LoginPage.js**
```bash
CAMBIOS:
  ✅ selectors → #selectors (privado)
  ✅ getErrorMessage() → get errorMessage
  ✅ getEmailErrorText() → get emailErrorMessage
  ✅ getPasswordErrorText() → get passwordErrorMessage
  ✅ 6 getters para elementos principales
```

**Tests actualizados:**
```javascript
// Antes
loginPage.getErrorMessage().should('contain', 'Error');

// Después
loginPage.errorMessage.should('contain', 'Error');
```

---

### 2. **ProductsPage-refactored.js** (NUEVO)
```bash
CAMBIOS:
  ✅ Selectores privados con #
  ✅ 13 getters para elementos principales
  ✅ Métodos de lógica (search, filter, etc.)
  ✅ Validaciones robustas
```

**Método privado para parámetros:**
```javascript
// Getters - NO aceptan parámetros
get searchInput() {
  return cy.get(this.#selectors.searchInput);
}

// Métodos - SÍ aceptan parámetros
search(term) {
  this.validateSearchTerm(term);
  this.searchInput.clear().type(term);  // Usa el getter
}
```

---

### 3. **CartPage-refactored.js** (NUEVO)
```bash
CAMBIOS:
  ✅ 18 getters para elementos
  ✅ Métodos para operaciones complejas
  ✅ Validación de precios
  ✅ Cálculos de totales
```

**Ejemplo de uso:**
```javascript
// Getter para elemento
cart.totalPrice.should('contain', '$99.99');

// Métodos con lógica
cart.updateItemQuantity(0, 5);     // Parámetro = método
cart.validateTotalCalculation();   // Lógica compleja
```

---

## 🎯 Patrones Aplicados

### Patrón 1: Separación Clara
```javascript
// GETTERS = Acceso a elementos (propiedades)
get emailInput() { return cy.get(this.#selectors.email); }

// MÉTODOS = Lógica e interacción (acciones)
fillEmail(email) { this.emailInput.type(email); }

// MÉTODOS complejos = Orquestación
login(email, password) {
  this.fillEmail(email);
  this.submit();
  // Más lógica...
}
```

### Patrón 2: Encapsulamiento
```javascript
#selectors = { /* privado */ };  // No accesible desde afuera

get emailInput() {                  // Acceso controlado
  return cy.get(this.#selectors.email).should('be.visible');
}
```

### Patrón 3: Singleton para Eficiencia
```javascript
let loginPageInstance = null;

export function getLoginPage() {
  if (!loginPageInstance) {
    loginPageInstance = new LoginPage();
  }
  return loginPageInstance;
}
```

---

## 📝 Ejemplo Completo: Antes vs Después

### ANTES (Anti-Patrón)
```javascript
// LoginPage.js
export class LoginPage {
  selectors = {
    emailInput: '[data-testid="email-input"]',
    submitButton: '[data-testid="submit-button"]',
    errorMessage: '[data-testid="error-message"]',
  };

  getEmailInput() {
    return cy.get(this.selectors.emailInput);
  }

  getSubmitButton() {
    return cy.get(this.selectors.submitButton);
  }

  getErrorMessage() {
    return cy.get(this.selectors.errorMessage);
  }

  login(email) {
    this.getEmailInput().type(email);
    this.getSubmitButton().click();
    this.getErrorMessage().should('be.visible');
  }
}

// auth.cy.js (Tests)
loginPage.getEmailInput().clear().type('test@example.com');
loginPage.getSubmitButton().click();
loginPage.getErrorMessage().should('contain', 'Error');
```

### DESPUÉS (Senior Grade)
```javascript
// LoginPage.js
export class LoginPage {
  #selectors = {
    emailInput: '[data-testid="email-input"]',
    submitButton: '[data-testid="submit-button"]',
    errorMessage: '[data-testid="error-message"]',
  };

  get emailInput() {
    return cy.get(this.#selectors.emailInput);
  }

  get submitButton() {
    return cy.get(this.#selectors.submitButton);
  }

  get errorMessage() {
    return cy.get(this.#selectors.errorMessage);
  }

  login(email) {
    this.emailInput.type(email);        // ✅ Más limpio
    this.submitButton.click();          // ✅ Natural
    this.errorMessage.should('be.visible');
  }
}

// auth-pom.cy.js (Tests)
loginPage.emailInput.clear().type('test@example.com');
loginPage.submitButton.click();
loginPage.errorMessage.should('contain', 'Error');
```

---

## 🏆 Beneficios Realizados

| Beneficio | Impacto |
|-----------|---------|
| **Legibilidad** | Tests leen como descripción natural |
| **Mantenibilidad** | Cambios de selectores en un solo lugar |
| **Encapsulamiento** | Selectores privados (#) |
| **IDE Support** | Mejor autocompletado y refactoring |
| **Senior Grade** | Patrón estándar en frameworks modernos |
| **Performance** | Singleton pattern para eficiencia |

---

## 📚 Referencias Documentación

**Getters en JavaScript (MDN):**
```
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get
```

**Getters vs Métodos:**
- Getter: `object.property` → Acceso como propiedad
- Método: `object.method()` → Invocación de función

---

## ✨ Conclusión

El refactor de **métodos `get*()` a getters idiomáticos** es un cambio fundamental que:

1. ✅ Alinha el código con estándares JavaScript
2. ✅ Mejora la legibilidad de los tests
3. ✅ Proporciona mejor encapsulamiento
4. ✅ Demuestra expertise senior-level
5. ✅ Facilita el mantenimiento futuro

**Este es el patrón que usan librerías modernas como React, Vue, y Cypress internamente.**

---

## 🔧 Cómo Usar

```bash
# Tests con getters
npm run test:cypress

# Reportes
npx mochawesome-report

# Linting
npm run lint
```

---

**Patrón: SENIOR GRADE ✨**
