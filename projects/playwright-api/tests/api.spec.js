/**
 * Playwright - API Testing
 * Suite de tests para validar APIs REST
 */

import { test, expect } from '@playwright/test';

const API_BASE_URL = process.env.API_BASE_URL || 'https://api.demo.local';

test.describe('API - Authentication', () => {
  test('Should authenticate with valid credentials', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth/login`, {
      data: {
        email: 'user@example.com',
        password: 'password123',
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty('token');
    expect(body).toHaveProperty('user');
  });

  test('Should return 401 with invalid credentials', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth/login`, {
      data: {
        email: 'wrong@email.com',
        password: 'wrongpass',
      },
    });

    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body).toHaveProperty('error');
  });

  test('Should validate required fields', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth/login`, {
      data: {
        email: 'user@example.com',
      },
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.errors).toContainEqual(
      expect.objectContaining({
        field: 'password',
      })
    );
  });

  test('Should refresh authentication token', async ({ request }) => {
    // Login
    const loginResponse = await request.post(`${API_BASE_URL}/auth/login`, {
      data: {
        email: 'user@example.com',
        password: 'password123',
      },
    });

    const { refreshToken } = await loginResponse.json();

    // Refresh
    const refreshResponse = await request.post(`${API_BASE_URL}/auth/refresh`, {
      headers: {
        Authorization: `Bearer ${refreshToken}`,
      },
    });

    expect(refreshResponse.status()).toBe(200);
    const body = await refreshResponse.json();
    expect(body).toHaveProperty('token');
  });
});

test.describe('API - Products', () => {
  let authToken;

  test.beforeEach(async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth/login`, {
      data: {
        email: 'user@example.com',
        password: 'password123',
      },
    });
    const body = await response.json();
    authToken = body.token;
  });

  test('Should get all products', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/products`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.products)).toBeTruthy();
    expect(body.products.length).toBeGreaterThan(0);
  });

  test('Should get product by ID', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/products/1`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty('id');
    expect(body).toHaveProperty('name');
    expect(body).toHaveProperty('price');
  });

  test('Should filter products by price', async ({ request }) => {
    const response = await request.get(
      `${API_BASE_URL}/products?minPrice=100&maxPrice=500`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    expect(response.status()).toBe(200);
    const body = await response.json();

    body.products.forEach((product) => {
      expect(product.price).toBeGreaterThanOrEqual(100);
      expect(product.price).toBeLessThanOrEqual(500);
    });
  });

  test('Should search products', async ({ request }) => {
    const response = await request.get(
      `${API_BASE_URL}/products?search=laptop`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.products.length).toBeGreaterThan(0);

    body.products.forEach((product) => {
      expect(product.name.toLowerCase()).toContain('laptop');
    });
  });

  test('Should return 404 for non-existent product', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/products/99999`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    expect(response.status()).toBe(404);
  });
});

test.describe('API - Shopping Cart', () => {
  let authToken;

  test.beforeEach(async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth/login`, {
      data: {
        email: 'user@example.com',
        password: 'password123',
      },
    });
    const body = await response.json();
    authToken = body.token;
  });

  test('Should add product to cart', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/cart/add`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        productId: 1,
        quantity: 2,
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty('cartId');
    expect(body.items).toHaveLength(1);
  });

  test('Should get cart items', async ({ request }) => {
    // Add product first
    await request.post(`${API_BASE_URL}/cart/add`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        productId: 1,
        quantity: 2,
      },
    });

    // Get cart
    const response = await request.get(`${API_BASE_URL}/cart`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.items)).toBeTruthy();
  });

  test('Should remove product from cart', async ({ request }) => {
    // Add product
    await request.post(`${API_BASE_URL}/cart/add`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        productId: 1,
        quantity: 1,
      },
    });

    // Remove product
    const response = await request.post(`${API_BASE_URL}/cart/remove`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        productId: 1,
      },
    });

    expect(response.status()).toBe(200);
  });

  test('Should validate cart quantity limits', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/cart/add`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        productId: 1,
        quantity: 1000,
      },
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body).toHaveProperty('error');
  });
});

test.describe('API - Orders', () => {
  let authToken;

  test.beforeEach(async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth/login`, {
      data: {
        email: 'user@example.com',
        password: 'password123',
      },
    });
    const body = await response.json();
    authToken = body.token;
  });

  test('Should create order', async ({ request }) => {
    // Add product to cart
    await request.post(`${API_BASE_URL}/cart/add`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        productId: 1,
        quantity: 1,
      },
    });

    // Create order
    const response = await request.post(`${API_BASE_URL}/orders`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        shippingAddress: '123 Main St',
        shippingCity: 'New York',
        shippingZip: '10001',
        paymentMethod: 'card',
      },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body).toHaveProperty('orderId');
    expect(body).toHaveProperty('status');
  });

  test('Should get user orders', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/orders`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.orders)).toBeTruthy();
  });

  test('Should get order by ID', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/orders/1`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty('orderId');
    expect(body).toHaveProperty('items');
  });
});

test.describe('API - Error Handling', () => {
  test('Should return 401 without authentication token', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/products`);

    expect(response.status()).toBe(401);
  });

  test('Should return 403 with invalid token', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/products`, {
      headers: {
        Authorization: 'Bearer invalid-token',
      },
    });

    expect(response.status()).toBe(403);
  });

  test('Should handle server errors gracefully', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/error-endpoint`);

    expect([500, 404]).toContain(response.status());
    const body = await response.json();
    expect(body).toHaveProperty('error');
  });

  test('Should have consistent error format', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth/login`, {
      data: {
        email: 'wrong@email.com',
        password: 'wrongpass',
      },
    });

    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body).toHaveProperty('error');
    expect(body).toHaveProperty('message');
    expect(body).toHaveProperty('timestamp');
  });
});
