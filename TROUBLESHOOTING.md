# 🆘 Troubleshooting Guide

Soluciones rápidas para problemas comunes.

---

## Tests No Funcionan

### Error: `Cannot find module 'cypress'`
```bash
npm install
npx cypress verify
```

### Error: `EACCES: permission denied`
```bash
sudo chown -R $USER:$GROUP ~/.npm
npm install
```

### Error: `Port already in use`
```bash
# Encontrar proceso en puerto
lsof -i :3000

# Matar proceso
kill -9 <PID>
```

---

## Cypress Issues

### Tests se cuelgan
```javascript
// Aumentar timeout
cy.get('[data-testid="item"]', { timeout: 15000 });
```

### ResizeObserver error
```javascript
// Ya está manejado en e2e.js
// Si persiste, limpiar caché:
npx cypress cache clear
```

### Chrome no inicia
```bash
# Verificar instalación
npx cypress verify --force

# Reinstalar
rm -rf ~/.cache/Cypress
npm install cypress
```

---

## Playwright Issues

### Navegadores no instalados
```bash
npx playwright install chromium firefox
npx playwright install-deps
```

### Timeout en tests
```javascript
// En playwright.config.js
timeout: 30000,
```

### Port ocupado
```bash
# Cambiar puerto en config
webServer: {
  command: 'npm run server',
  port: 3000,
}
```

---

## Node.js Issues

### Versión incorrecta
```bash
# Ver versión requerida
cat .nvmrc

# Cambiar versión
nvm use 18

# O actualizar
brew upgrade node
```

### npm corrupto
```bash
# Limpiar caché
npm cache clean --force

# Reinstalar
npm install -g npm@latest
```

---

## GitHub Actions Issues

### Tests fallan en CI
1. Revisar logs en GitHub
2. Verificar variables de ambiente
3. Ejecutar localmente

### Artifacts no se guardan
```yaml
# Revisar .github/workflows/tests.yml
- uses: actions/upload-artifact@v3
  with:
    name: reports
    path: cypress/reports/
```

---

## Docker Issues

### Build falla
```bash
# Limpiar caché
docker system prune -a

# Rebuild
docker build --no-cache -t qa-portfolio .
```

### Container se detiene
```bash
# Ver logs
docker logs <container_id>

# Ejecutar interactivamente
docker run -it qa-portfolio bash
```

---

## Performance Issues

### Tests muy lentos
```bash
# Perfil de Cypress
npx cypress run --profile

# Identificar problemas
```

### Memory leak
```javascript
// Limpiar en afterEach
afterEach(() => {
  cy.clearAllLocalStorage();
  cy.clearAllCookies();
});
```

---

## Seguridad

### Token expirado
```javascript
// Los tests usan login fresco en beforeEach
const token = await login();
```

### Credenciales expuestas
```bash
# Buscar en git
git log -p -S 'password' | grep -v '^\+'

# Remediar
git filter-repo --replace-text replacements.txt
```

---

## Reporting Issues

Al reportar un issue, incluir:
```markdown
### Descripción
[Descripción clara]

### Pasos para reproducir
1. ...
2. ...

### Comportamiento actual
[Actual]

### Esperado
[Esperado]

### Ambiente
- OS: [macOS/Linux/Windows]
- Node: [versión]
- npm: [versión]
- Cypress: [versión]

### Logs
[Incluir error logs]
```

---

## Recursos

- [Cypress Troubleshooting](https://docs.cypress.io/guides/references/troubleshooting)
- [Playwright Troubleshooting](https://playwright.dev/docs/troubleshooting)
- [npm Help](https://docs.npmjs.com/)
- [Node.js Help](https://nodejs.org/en/docs/)

---

¿No encontraste tu problema? Abre una issue! 📝
