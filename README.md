# 🧪 QA Automation Portfolio

Portfolio profesional de **QA Automation Engineer** con experiencia en **Cypress**, **Playwright**, **API Testing** y **CI/CD**.

> Un portfolio completo mostrando mejores prácticas en testing, automatización y calidad de software.

---

## 📊 Contenido del Portfolio

### 🎯 **1. Cypress E2E Testing**
Automatización completa de tests end-to-end para aplicación de e-commerce.

**Características:**
- ✅ Tests de autenticación y seguridad
- ✅ Funcionalidad de carrito de compras
- ✅ Proceso de checkout completo
- ✅ Búsqueda y filtrado de productos
- ✅ Tests de accesibilidad (WCAG 2.1)
- ✅ Tests de performance
- ✅ Tests de seguridad (XSS, SQL Injection)

**Carpeta:** `projects/cypress-ecommerce/`

**Comandos:**
```bash
npm run test:cypress              # Ejecutar en headless
npm run test:cypress:open         # Abrir Cypress UI
```

**Estructura:**
```
cypress/
├── e2e/
│   ├── auth.cy.js              # Tests de autenticación (18 tests)
│   ├── ecommerce.cy.js         # Tests de flujo de compra (22 tests)
│   ├── accessibility.cy.js     # Tests de accesibilidad (7 tests)
│   ├── performance.cy.js       # Tests de rendimiento (5 tests)
│   └── security.cy.js          # Tests de seguridad (7 tests)
├── support/
│   ├── commands.js             # Comandos personalizados (35+)
│   ├── helpers.js              # Funciones de utilidad
│   └── e2e.js                  # Configuración global
└── fixtures/
    ├── users.json              # Datos de usuarios
    └── products.json           # Datos de productos
```

**Total Tests:** 59+ casos de prueba

---

### 🔌 **2. Playwright API Testing**
Suite completa de tests para validar APIs REST con Playwright.

**Características:**
- ✅ Tests de autenticación
- ✅ Tests de CRUD de productos
- ✅ Tests de carrito de compras
- ✅ Tests de órdenes
- ✅ Validación de errores (400, 401, 403, 404, 500)
- ✅ Tests de rendimiento
- ✅ Manejo de headers y tokens

**Carpeta:** `projects/playwright-api/`

**Comandos:**
```bash
npm run test:playwright          # Ejecutar con reportes HTML
playwright show-report           # Ver reporte
```

**Total Tests:** 25+ casos de prueba

---

### 📋 **3. Suite de Regresión Documentada**
Documentación completa de casos de prueba manual para regresión.

**Contenido:**
- 14 casos de prueba detallados
- Precondiciones y pasos
- Resultados esperados
- Matriz de ejecución
- Reporte de defectos

**Archivo:** `projects/regression-suite/REGRESSION_SUITE.md`

---

### 🔄 **4. CI/CD Automático**
Workflows de GitHub Actions para ejecutar tests automáticamente.

**Características:**
- ✅ Tests en múltiples navegadores (Chrome, Firefox, Edge)
- ✅ Ejecución en schedule (diaria a las 2 AM)
- ✅ Reporte de cobertura con CodeCov
- ✅ Análisis con SonarQube
- ✅ Notificaciones en Slack
- ✅ Artefactos de screenshots y reportes

**Carpeta:** `.github/workflows/tests.yml`

---

### 🐳 **5. Docker & Containerización**
Ejecutar todos los tests en un contenedor consistente.

**Comandos:**
```bash
docker build -t qa-portfolio .
docker run qa-portfolio npm run test:all

# Con docker-compose
docker-compose up
```

---

### 🪝 **6. Pre-commit Hooks**
Validaciones automáticas antes de hacer commit.

**Validaciones:**
- ❌ Detecta `.only` y `.skip` en tests
- ❌ Valida sintaxis con ESLint
- ❌ Detecta console.log
- ❌ Valida JSON files
- ❌ Detecta datos sensibles
- ✅ Ejecuta tests rápidos

**Instalación:**
```bash
npm install husky --save-dev
npx husky install
chmod +x .husky/pre-commit
```

---

## 🚀 Inicio Rápido

### Requisitos
- Node.js 18+
- npm 9+
- Git

### Instalación

```bash
# Clonar repositorio
git clone https://github.com/tu-usuario/portfolio-qa.git
cd portfolio-qa

# Instalar dependencias
npm install

# Configurar Husky
npm run prepare

# Crear archivo .env
cp .env.example .env
```

### Ejecutar Tests

```bash
# Ejecutar todos los tests
npm run test:all

# Cypress (headless)
npm run test:cypress

# Cypress (UI interactivo)
npm run test:cypress:open

# Playwright
npm run test:playwright

# API tests (Jest)
npm run test:api

# Específico
cd projects/cypress-ecommerce && npm run test:cypress
```

### Reportes

```bash
# Cypress Mochawesome Report
open reports/cypress-report.html

# Playwright HTML Report
npx playwright show-report

# Coverage
open coverage/index.html
```

---

## 📁 Estructura del Proyecto

```
portfolio-qa/
├── projects/
│   ├── cypress-ecommerce/
│   │   ├── cypress/
│   │   │   ├── e2e/              # Tests E2E (59+ casos)
│   │   │   ├── support/          # Commands & helpers
│   │   │   └── fixtures/         # Test data
│   │   └── cypress.config.js
│   ├── playwright-api/
│   │   ├── tests/                # API tests (25+ casos)
│   │   └── playwright.config.js
│   └── regression-suite/
│       └── REGRESSION_SUITE.md    # Documentación regresión
├── .github/
│   └── workflows/
│       └── tests.yml             # CI/CD Pipeline
├── .husky/
│   └── pre-commit                # Pre-commit hooks
├── docker-compose.yml
├── Dockerfile
├── package.json
└── README.md
```

---

## 🛠️ Mejores Prácticas Implementadas

### Testing
- ✅ **Page Object Model (implícito)** - Comandos reutilizables
- ✅ **DRY Principle** - Código no repetido
- ✅ **Fixtures** - Datos de test centralizados
- ✅ **BDD Structure** - describe/it/beforeEach
- ✅ **Assertions claras** - Mensajes descriptivos
- ✅ **Error handling** - Validación de casos edge

### Código
- ✅ **ESLint** - Consistencia de código
- ✅ **Documentación** - Comentarios en JSDoc
- ✅ **Naming conventions** - Nombres descriptivos
- ✅ **SOLID principles** - Código mantenible

### DevOps
- ✅ **CI/CD Pipeline** - Automatización completa
- ✅ **Docker** - Reproducibilidad
- ✅ **Pre-commit hooks** - Calidad antes de commit
- ✅ **Reportes** - Trazabilidad de resultados

### Seguridad & Performance
- ✅ Tests de XSS, SQL Injection
- ✅ Validación de headers de seguridad
- ✅ Tests de performance
- ✅ Accesibilidad WCAG 2.1

---

## 📊 Estadísticas del Portfolio

| Métrica | Valor |
|---------|-------|
| Total de Tests | 85+ |
| Tests Cypress | 59 |
| Tests Playwright | 25+ |
| Archivos de test | 7 |
| Comandos personalizados | 35+ |
| Casos de regresión | 14 |
| Cobertura objetivo | 80%+ |
| Navegadores soportados | 3+ |

---

## 🔐 Seguridad

- Datos sensibles en `.env` (no en código)
- Validación contra XSS y SQL Injection
- Headers HTTP seguros
- Tokens JWT en tests
- CSRF protection validada

---

## 🤝 Contribuir

Este es un portfolio personal. Para propuestas:

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/mejora`)
3. Commit cambios (`git commit -m 'Mejora en tests'`)
4. Push a la rama (`git push origin feature/mejora`)
5. Abre un Pull Request

---

## 📞 Contacto

- **Email:** alexbeltrann2015@gmail.com
- **LinkedIn:** https://www.linkedin.com/in/alex-beltran-215239232/
- **GitHub:** github.com/xAlex19
- **Portfolio:** https://github.com/xAlex19/portfolio-qa-automation

---

## 📄 Licencia

MIT License - Ver LICENSE.md

---

## 🎓 Aprendizajes Clave

1. **Cypress** - Desde basics hasta patrones avanzados
2. **Playwright** - API testing y E2E testing
3. **CI/CD** - GitHub Actions, Docker, automatización
4. **QA Strategy** - Regresión, smoke tests, edge cases
5. **Best Practices** - Código limpio, documentación, reportes

---

## 🚦 Estado del Proyecto

[![Tests](https://github.com/xAlex19/portfolio-qa-automation/actions/workflows/tests.yml/badge.svg)](../../actions)
[![Coverage](https://codecov.io/gh/xAlex19/portfolio-qa-automation/branch/main/graph/badge.svg)](https://codecov.io/github/xAlex19/portfolio-qa-automation)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

---

**Actualizado:** 9 de abril de 2026
**Versión:** 1.0.0

---

## 📞 Contacto

- **Email**: alexbeltrann2015@gmail.com
- **LinkedIn**: [Alex Beltran](https://linkedin.com/in/alex-beltran-215239232/)
- **GitHub**: [@xAlex19](https://github.com/xAlex19)

---

## 📄 Licencia

MIT - Libre para uso educativo y demostrativo.
