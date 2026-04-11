# 🚀 Quick Start - Comienza en 2 minutos

## 1️⃣ Instalación (1 minuto)

```bash
cd portfolio-qa
npm install
```

## 2️⃣ Primer Test (1 minuto)

```bash
# Opción A: Cypress Interactivo
npm run test:cypress:open

# O Opción B: Playwright con reportes
npm run test:playwright

# O Opción C: Todos los tests
npm run test:all
```

---

## 📚 Comandos Principales

```bash
# Cypress
npm run test:cypress              # Ejecutar tests (headless)
npm run test:cypress:open         # Abrir UI interactivo

# Playwright
npm run test:playwright           # Ejecutar tests con reportes

# Todos
npm run test:all                  # Ejecutar suite completa

# Utilidades
npm run lint                       # Revisar código
npm run setup                      # Setup completo (primera vez)
npm run prepare                    # Instalar Husky
```

---

## 🎯 Estructura de Carpetas

```
cypress/e2e/
├── auth.cy.js              ← Autenticación (18 tests)
├── ecommerce.cy.js         ← E-Commerce (22 tests)
├── accessibility.cy.js     ← Accesibilidad (7 tests)
├── performance.cy.js       ← Performance (5 tests)
└── security.cy.js          ← Seguridad (7 tests)

tests/
└── api.spec.js             ← API tests (25+ tests)
```

---

## 📊 Ver Reportes

```bash
# Cypress
open cypress/reports/mochawesome-report/report.html

# Playwright
npx playwright show-report
```

---

## 🔧 Configuración (Primero)

1. Copiar `.env.example` → `.env`
2. Actualizar URLs según tu ambiente
3. Ejecutar tests

```bash
cp .env.example .env
# Editar .env con tus valores
npm run test:cypress
```

---

## ❓ ¿Necesitas Ayuda?

Ver: `TROUBLESHOOTING.md`

---

## 📖 Documentación Completa

- **README.md** - Guía principal
- **CONTRIBUTING.md** - Cómo contribuir
- **MAINTENANCE.md** - Mantenimiento
- **projects/cypress-ecommerce/README.md** - Cypress específico
- **projects/playwright-api/README.md** - Playwright específico

---

**¡A probar los tests!** 🎉
