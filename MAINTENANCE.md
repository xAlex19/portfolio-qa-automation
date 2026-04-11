# 🛠️ Guía de Mantenimiento

Cómo mantener y actualizar este portfolio de QA.

---

## 📋 Mantenimiento Rutinario

### Semanal
- [ ] Ejecutar test suite completa
- [ ] Revisar reportes
- [ ] Actualizar dependencias menores

### Mensual
- [ ] Revisar coverage
- [ ] Actualizar documentación
- [ ] Limpiar reportes viejos

### Trimestral
- [ ] Actualizar versiones mayores de dependencias
- [ ] Review de estructura del proyecto
- [ ] Optimizar tests lentos

---

## 🔄 Actualizar Dependencias

### Revisar Updates Disponibles
```bash
npm outdated
```

### Actualizar Seguras (patch)
```bash
npm update
```

### Actualizar Cypress
```bash
npm install cypress@latest
npx cypress verify
```

### Actualizar Playwright
```bash
npm install @playwright/test@latest
npx playwright install
```

---

## 🧪 Verificaciones Antes de Push

### Checklist
```bash
# 1. Tests pasan
npm run test:all

# 2. Linting ok
npm run lint

# 3. Reportes generados
npm run report

# 4. No hay console errors
# Revisar manualmente

# 5. Commit
git add .
git commit -m "chore: update tests"
git push
```

---

## 📊 Monitoreo de Tests

### Dashboard Local
```bash
# Ver Cypress Report
open cypress/reports/mochawesome-report/report.html

# Ver Playwright Report
npx playwright show-report
```

### En CI/CD
Ver GitHub Actions en `.github/workflows/tests.yml`

---

## 🐛 Debugging de Tests Fallidos

### Paso 1: Reproducir Localmente
```bash
npm run test:cypress:open
# Ejecutar el test específico
```

### Paso 2: Revisar Logs
```bash
# Con detalle
npm run test:cypress -- --reporter json > results.json
```

### Paso 3: Usar Debug
```javascript
cy.debug();
cy.pause();

// En Playwright
npx playwright test --debug
```

---

## 🔧 Agregar Nuevos Tests

### Estructura de Carpetas
```
e2e/
├── [feature].cy.js    # Nuevos tests aquí
└── README.md          # Documentar
```

### Template
```javascript
/**
 * Feature Name - Description
 * Tests para [descripción]
 */

describe('Feature Name', () => {
  beforeEach(() => {
    cy.loginWithFixture();
    cy.visit('/feature');
  });

  describe('Sub-feature', () => {
    it('Should [scenario]', () => {
      // Test code
    });
  });
});
```

---

## 🚀 Desplegar Cambios

### Workflow
1. Crear rama: `git checkout -b feature/name`
2. Hacer cambios y tests
3. Commit: `git commit -m "feat: add tests"`
4. Push: `git push origin feature/name`
5. PR en GitHub
6. Merge cuando pase CI/CD

---

## 🔐 Seguridad

### Revisar
- [ ] No hay credenciales en código
- [ ] `.env` no está versionado
- [ ] No hay API keys expuestas
- [ ] Dependencias seguras

### Comando
```bash
npm audit
npm audit fix
```

---

## 📈 Optimización de Performance

### Tests Lentos
```bash
# Ver duración de cada test
npm run test:cypress -- --reporter json > results.json

# Identificar tests > 5 segundos
```

### Soluciones
- Usar fixtures en lugar de API calls
- Parallelizar donde sea posible
- Reducir waits específicos

---

## 📚 Documentación

### Mantener Actualizada
- [ ] README.md
- [ ] Guías específicas de proyectos
- [ ] CONTRIBUTING.md
- [ ] Comentarios en código

### Generar Docs
```bash
# JSDoc comments en utils
npm run docs
```

---

## 🔍 Auditoría

### Mensualmente
```bash
# Revisar cobertura
npm run test:coverage

# Verificar vulnerabilidades
npm audit

# Linting completo
npm run lint
```

---

## 🆘 Solución de Problemas

### Tests fallan en CI pero no localmente
```bash
# Verificar variables de ambiente
echo $CYPRESS_baseUrl

# Ejecutar test específico
npm run test:cypress -- --spec "cypress/e2e/auth.cy.js"
```

### Dependencias conflictivas
```bash
# Limpieza completa
rm -rf node_modules package-lock.json
npm install

# Verificar
npx cypress verify
```

### GitHub Actions no funciona
- [ ] Revisar logs en GitHub Actions
- [ ] Verificar secrets configurados
- [ ] Revisar versión de Node.js

---

## 📊 Reportes Regulares

### Generar Reporte Completo
```bash
npm run test:all
npm run report
```

### Enviar Por Email
```bash
# Configurar notificaciones en GitHub
```

---

## 🎯 Roadmap de Mejoras

- [ ] Agregar tests de mobile
- [ ] Implementar screenshot comparison
- [ ] SonarQube integration
- [ ] Page Load Performance tests
- [ ] API Load testing con k6

---

## 📞 Contacto

Mantendedor: Alex Beltran
Email: alexbeltrann2015@gmail.com
GitHub: [@xAlex19](https://github.com/xAlex19)
LinkedIn: [linkedin.com/in/alex-beltran-215239232/](https://linkedin.com/in/alex-beltran-215239232/)

---

Última actualización: 9 de abril de 2026
