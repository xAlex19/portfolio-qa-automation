# 📋 Suite de Regresión - Portfolio QA

## Descripción
Documento que detalla todos los casos de prueba de regresión que deben ejecutarse después de cada
release o cambio significativo en la aplicación.

---

## 1. CASOS DE PRUEBA DE AUTENTICACIÓN

### TC-001: Login válido
- **Precondición:** Usuario debe estar en la página de login
- **Pasos:**
  1. Completar email: user@example.com
  2. Completar password: password123
  3. Hacer click en "Submit"
- **Resultado esperado:** 
  - URL cambia a /dashboard
  - Se muestra mensaje "Welcome back, John"
  - Botón de logout es visible

### TC-002: Login con credenciales inválidas
- **Precondición:** Usuario en página de login
- **Pasos:**
  1. Completar email: wrong@email.com
  2. Completar password: wrongpass
  3. Hacer click en "Submit"
- **Resultado esperado:**
  - Permanecer en página de login
  - Mostrar error: "Invalid credentials"
  - Email y password se limpian (excepto si remember me está activo)

### TC-003: Logout
- **Precondición:** Usuario logueado en /dashboard
- **Pasos:**
  1. Hacer click en menú de usuario
  2. Seleccionar "Logout"
- **Resultado esperado:**
  - Redirigido a página home
  - Session storage está vacío
  - No se puede acceder a /dashboard sin login

---

## 2. CASOS DE PRUEBA DE PRODUCTOS

### TC-004: Búsqueda de productos
- **Precondición:** Usuario logueado en /products
- **Pasos:**
  1. Ingresar "laptop" en campo de búsqueda
  2. Presionar Enter o click Search
- **Resultado esperado:**
  - Se muestran productos relacionados a "laptop"
  - Cada producto tiene: imagen, nombre, precio, botón añadir al carrito
  - No hay errores en consola

### TC-005: Filtrar por rango de precio
- **Precondición:** Usuario en página de productos
- **Pasos:**
  1. Ingresar $100 en precio mínimo
  2. Ingresar $500 en precio máximo
  3. Hacer click en "Filter"
- **Resultado esperado:**
  - Solo se muestran productos entre $100 y $500
  - Cada producto contiene: nombre exacto, imagen, descripción
  - Contador muestra cantidad correcta

---

## 3. CASOS DE PRUEBA DE CARRITO

### TC-006: Agregar producto al carrito
- **Precondición:** Usuario logueado viendo productos
- **Pasos:**
  1. Hacer click en primer producto
  2. Hacer click en "Add to cart"
- **Resultado esperado:**
  - Toast muestra "Added to cart"
  - Badge de carrito muestra "1"
  - Producto se puede visualizar en /cart

### TC-007: Actualizar cantidad en carrito
- **Precondición:** Al menos 1 producto en carrito
- **Pasos:**
  1. Ir a /cart
  2. Cambiar cantidad a 3
  3. Hacer click "Update"
- **Resultado esperado:**
  - Cantidad se actualiza
  - Precio total recalcula correctamente
  - Badge de carrito muestra "3"

### TC-008: Eliminar producto del carrito
- **Precondición:** Producto en carrito
- **Pasos:**
  1. Ir a /cart
  2. Hacer click en "Remove" del producto
  3. Confirmar eliminación
- **Resultado esperado:**
  - Producto se elimina
  - Toast muestra "Removed from cart"
  - Total se recalcula
  - Badge de carrito disminuye

---

## 4. CASOS DE PRUEBA DE CHECKOUT

### TC-009: Completar checkout exitoso
- **Precondición:** Al menos 1 producto en carrito
- **Pasos:**
  1. Ir a /cart
  2. Hacer click en "Checkout"
  3. Completar dirección: "123 Main St"
  4. Completar ciudad: "New York"
  5. Completar ZIP: "10001"
  6. Hacer click "Continue"
  7. Ingresar tarjeta: 4111111111111111
  8. Ingresar fecha: 12/25
  9. Ingresar CVC: 123
  10. Hacer click "Place Order"
- **Resultado esperado:**
  - Redirige a /order-confirmation
  - Se genera número de orden (ORD-XXXXX)
  - Email de confirmación se envía
  - Orden aparece en /my-orders

### TC-010: Validar campos requeridos en checkout
- **Precondición:** En página de checkout
- **Pasos:**
  1. Dejar campos vacíos
  2. Hacer click en "Continue"
- **Resultado esperado:**
  - Se muestran errores: "Address is required", etc.
  - Formulario no se envía
  - UI resalta campos con error

---

## 5. CASOS DE PRUEBA DE DESCUENTOS

### TC-011: Aplicar código de descuento válido
- **Precondición:** Producto en carrito (precio $100)
- **Pasos:**
  1. Ir a /cart
  2. Ingresar "SAVE10" en campo de descuento
  3. Hacer click "Apply"
- **Resultado esperado:**
  - Descuento se aplica
  - Subtotal: $100, Descuento: -$10, Total: $90
  - Se muestra "SAVE10 applied"

### TC-012: Código de descuento inválido
- **Precondición:** Producto en carrito
- **Pasos:**
  1. Ir a /cart
  2. Ingresar "INVALID2024"
  3. Hacer click "Apply"
- **Resultado esperado:**
  - Se muestra error: "Invalid or expired code"
  - Carrito no cambia
  - Total permanece igual

---

## 6. CASOS DE PRUEBA DE ÓRDENES

### TC-013: Ver historial de órdenes
- **Precondición:** Usuario logueado con al menos 1 orden
- **Pasos:**
  1. Ir a /my-orders
- **Resultado esperado:**
  - Se listan todas las órdenes del usuario
  - Cada orden muestra: ID, fecha, total, estado
  - Botón "View Details" funciona

### TC-014: Ver detalle de orden
- **Precondición:** En /my-orders
- **Pasos:**
  1. Hacer click en primer orden
- **Resultado esperado:**
  - Redirige a /orders/{orderId}
  - Se muestran: productos, cantidades, precios, dirección de envío
  - Se muestra estado del envío

---

## REPORTE DE DEFECTOS ENCONTRADOS

### Defecto #1: [Si se encuentra alguno durante regresión]
- **Descripción:** 
- **Pasos para reproducir:**
- **Comportamiento actual:**
- **Comportamiento esperado:**
- **Severidad:** (Crítica / Alta / Media / Baja)
- **Estado:** (Abierto / En revisión / Cerrado)

---

## RESUMEN DE EJECUCIÓN

| Fecha | Ejecutado por | Total TC | Pasados | Fallidos | Bloqueantes | Estado |
|-------|---------------|----------|---------|----------|-------------|--------|
| - | Nombre | 14 | - | - | - | Pendiente |

---

## NOTAS
- Los tests automatizados en Cypress replican estos casos
- Ejecutar esta suite después de cada release
- Documentar cualquier defecto encontrado con screenshots
