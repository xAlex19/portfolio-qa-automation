# 🔌 Playwright API Testing - Guía Completa

## Descripción
Suite completa de tests de API REST usando Playwright. Valida autenticación, CRUD de productos,
carrito de compras, órdenes y manejo de errores.

---

## 📊 Cobertura de Tests

### Autenticación (4 tests)
- Login con credenciales válidas
- Login con credenciales inválidas
- Validación de campos requeridos
- Refresh token

### Productos (5 tests)
- Obtener todos los productos
- Obtener producto por ID
- Filtrar por rango de precio
- Búsqueda de productos
- Producto no encontrado (404)

### Carrito de Compras (5 tests)
- Agregar producto al carrito
- Obtener items del carrito
- Eliminar producto del carrito
- Validar límites de cantidad
- Cálculo de totales

### Órdenes (4 tests)
- Crear orden
- Obtener órdenes del usuario
- Obtener orden por ID
- Estados de orden

### Manejo de Errores (4 tests)
- Sin token de autenticación (401)
- Token inválido (403)
- Errores del servidor (500)
- Formato de error consistente

---

## 🚀 Comenzar

### Instalación
```bash
cd projects/playwright-api
npm install
npx playwright install chromium firefox
```

### Configuración
```bash
# Crear .env
cp .env.example .env

# Actualizar
API_BASE_URL=https://api.tu-app.local
```

---

## 🏃 Ejecutar Tests

### Todos los tests
```bash
npm run test:playwright
```

### Modo headless (por defecto)
```bash
npx playwright test
```

### Modo debug
```bash
npx playwright test --debug
```

### Suite específica
```bash
npx playwright test tests/api.spec.js
```

### Test específico
```bash
npx playwright test -g "Should authenticate with valid credentials"
```

### Navegadores específicos
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
```

### UI Mode (interactivo)
```bash
npx playwright test --ui
```

---

## 📊 Reportes

### Ver Reporte HTML
```bash
npx playwright show-report
```

### Generar Reporte
```bash
npx playwright test --reporter=html
```

### Trace Viewer
```bash
npx playwright show-trace trace.zip
```

---

## 🔑 Conceptos Principales

### Request Context
```javascript
const response = await request.get(`${API_BASE_URL}/products`, {
  headers: {
    Authorization: `Bearer ${authToken}`,
  },
});
```

### Assertions
```javascript
expect(response.status()).toBe(200);
const body = await response.json();
expect(body).toHaveProperty('token');
expect(body.products.length).toBeGreaterThan(0);
```

### Fixtures (setup)
```javascript
test.beforeEach(async ({ request }) => {
  // Setup: Login antes de cada test
  const response = await request.post(`${API_BASE_URL}/auth/login`, {
    data: {
      email: 'user@example.com',
      password: 'password123',
    },
  });
  const body = await response.json();
  authToken = body.token;
});
```

---

## 📁 Estructura

```
playwright-api/
├── tests/
│   └── api.spec.js           # 22+ tests
├── .env.example
├── playwright.config.js
├── package.json
├── test-results/             # Resultados
├── playwright-report/        # Reportes HTML
└── README.md
```

---

## 🧪 Tipos de Tests

### Happy Path
```javascript
test('Should authenticate with valid credentials', async ({ request }) => {
  const response = await request.post(`${API_BASE_URL}/auth/login`, {
    data: {
      email: 'user@example.com',
      password: 'password123',
    },
  });
  expect(response.status()).toBe(200);
});
```

### Error Handling
```javascript
test('Should return 401 without token', async ({ request }) => {
  const response = await request.get(`${API_BASE_URL}/products`);
  expect(response.status()).toBe(401);
});
```

### Data Validation
```javascript
test('Should filter products by price', async ({ request }) => {
  const response = await request.get(
    `${API_BASE_URL}/products?minPrice=100&maxPrice=500`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const body = await response.json();
  body.products.forEach(p => {
    expect(p.price).toBeGreaterThanOrEqual(100);
    expect(p.price).toBeLessThanOrEqual(500);
  });
});
```

---

## 🔒 Seguridad

### Headers de Seguridad
```javascript
test('Should have secure headers', async ({ request }) => {
  const response = await request.get('/');
  expect(response.headers()['x-frame-options']).toBeTruthy();
  expect(response.headers()['content-security-policy']).toBeTruthy();
});
```

### Validación de Datos Sensibles
```javascript
// No exponer tokens en URL
expect(response.url()).not.toContain('token');
```

---

## 📈 Performance

### Timeout
```javascript
const response = await request.get(`${API_BASE_URL}/products`, {
  timeout: 10000, // 10 segundos
});
```

### Parallelización
Playwright ejecuta tests en paralelo por defecto (más rápido)

---

## 🐛 Debugging

### Verbose Output
```bash
npx playwright test --reporter=list
```

### Debug Mode
```bash
npx playwright test --debug
```

### Inspect Requests
```javascript
const response = await request.get(url);
console.log('Status:', response.status());
console.log('Body:', await response.json());
```

---

## 🔄 Integración con CI/CD

Configurado en `.github/workflows/tests.yml` para ejecutarse automáticamente

---

## 📚 Recursos

- [Playwright API Testing](https://playwright.dev/docs/api-testing)
- [Assertions](https://playwright.dev/docs/test-assertions)
- [Test Fixtures](https://playwright.dev/docs/test-fixtures)
- [Debugging](https://playwright.dev/docs/debug)

---

## 🚨 Solución de Problemas

### Tests fallan en CI pero no localmente
```bash
# Verificar variables de ambiente
echo $API_BASE_URL
```

### Timeout en CI
Aumentar timeout en configuration:
```javascript
// playwright.config.js
timeout: 10000,
```

### Token expirado
Los tokens se obtienen en `beforeEach`, por lo que siempre serán frescos
