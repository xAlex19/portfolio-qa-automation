/**
 * 🚀 Test Server - Servidor Express para QA Tests
 * Sirve una app de ecommerce básica que los tests necesitan
 */

const express = require('express');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Datos mockeados
const users = [
  { id: 1, email: 'user@example.com', password: 'password123', verified: true }
];

const products = [
  { id: 1, name: 'Laptop', price: 1299.99, category: 'Electronics', image: '/laptop.jpg' },
  { id: 2, name: 'Mouse', price: 29.99, category: 'Accessories', image: '/mouse.jpg' },
  { id: 3, name: 'Keyboard', price: 89.99, category: 'Accessories', image: '/keyboard.jpg' },
  { id: 4, name: 'Monitor', price: 399.99, category: 'Electronics', image: '/monitor.jpg' },
  { id: 5, name: 'Headphones', price: 199.99, category: 'Accessories', image: '/headphones.jpg' }
];

let orders = [];

// ========== HTML & CSS ==========
const getHTML = (page) => {
  const baseCSS = `
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { 
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        min-height: 100vh;
        padding: 20px;
      }
      .navbar {
        background: white;
        padding: 15px 30px;
        border-radius: 10px;
        margin-bottom: 30px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .navbar h1 { color: #667eea; font-size: 24px; }
      .nav-links { display: flex; gap: 20px; }
      .nav-links a {
        text-decoration: none;
        color: #667eea;
        font-weight: 500;
        padding: 8px 16px;
        border-radius: 5px;
        transition: all 0.3s;
      }
      .nav-links a:hover { background: #f0f0f0; }
      .container {
        max-width: 1200px;
        margin: 0 auto;
        background: white;
        border-radius: 10px;
        padding: 40px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      }
      .form-group {
        margin-bottom: 20px;
      }
      label {
        display: block;
        margin-bottom: 8px;
        color: #333;
        font-weight: 600;
      }
      input[type="text"],
      input[type="email"],
      input[type="password"],
      input[type="number"],
      select {
        width: 100%;
        padding: 12px;
        border: 2px solid #e0e0e0;
        border-radius: 5px;
        font-size: 14px;
        transition: border-color 0.3s;
      }
      input:focus,
      select:focus {
        outline: none;
        border-color: #667eea;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      }
      button {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 12px 30px;
        border: none;
        border-radius: 5px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;
      }
      button:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
      }
      .error { color: #e74c3c; font-size: 13px; margin-top: 5px; }
      .success { color: #27ae60; padding: 15px; background: #d5f4e6; border-radius: 5px; margin-bottom: 20px; }
      h2 { color: #333; margin-bottom: 30px; font-size: 28px; }
      .products-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 20px;
        margin-top: 30px;
      }
      .product-card {
        border: 1px solid #e0e0e0;
        border-radius: 10px;
        padding: 20px;
        text-align: center;
        transition: all 0.3s;
      }
      .product-card:hover {
        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        transform: translateY(-5px);
      }
      .product-name { font-weight: 600; font-size: 16px; margin: 10px 0; }
      .product-price { 
        font-size: 20px; 
        color: #667eea; 
        font-weight: bold;
        margin: 10px 0;
      }
      .product-category { font-size: 12px; color: #999; }
      .btn-small {
        padding: 8px 16px;
        font-size: 13px;
        margin-top: 10px;
      }
      .cart-item {
        background: #f9f9f9;
        padding: 15px;
        border-radius: 5px;
        margin-bottom: 15px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .cart-total {
        background: #f0f0f0;
        padding: 20px;
        border-radius: 5px;
        font-size: 18px;
        font-weight: bold;
        margin-top: 30px;
      }
      .grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 30px;
      }
      @media (max-width: 768px) {
        .grid-2 { grid-template-columns: 1fr; }
        .products-grid { grid-template-columns: 1fr; }
      }
    </style>
  `;

  if (page === 'home') {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>E-Commerce Premium</title>
        ${baseCSS}
      </head>
      <body>
        <div class="navbar">
          <h1>🛒 E-Commerce Premium</h1>
          <div class="nav-links">
            <a href="/">Home</a>
            <a href="/products">Products</a>
            <a href="/login">Login</a>
            <a href="/cart">Cart</a>
          </div>
        </div>
        <div class="container">
          <h2>Welcome to our Store</h2>
          <p style="color: #666; font-size: 16px; line-height: 1.6;">
            Discover amazing products with professional QA testing. 
            This is a demo e-commerce application for QA Automation Portfolio.
          </p>
          <div style="margin-top: 30px;">
            <a href="/products" style="
              display: inline-block;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 15px 40px;
              text-decoration: none;
              border-radius: 5px;
              font-weight: 600;
            ">Shop Now</a>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  if (page === 'products') {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Products</title>
        ${baseCSS}
      </head>
      <body>
        <div class="navbar">
          <h1>🛒 Shop Products</h1>
          <div class="nav-links">
            <a href="/">Home</a>
            <a href="/products">Products</a>
            <a href="/login">Login</a>
            <a href="/cart">Cart</a>
          </div>
        </div>
        <div role="alert" data-testid="notification-alert" id="notificationAlert" style="display: none; padding: 15px; margin-bottom: 20px; background: #4caf50; color: white; border-radius: 5px; margin-top: 20px;"></div>
        <div class="container">
          <h1>Products</h1>
          <p>Browse our selection of quality products</p>
          
          <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; margin-bottom: 30px;">
            <div class="form-group">
              <label for="search">Search Products</label>
              <input type="text" data-testid="search-input" id="search" aria-label="Search products by name" placeholder="Search...">
            </div>
            
            <div class="grid-2" style="margin-top: 15px;">
              <div class="form-group">
                <label for="minPrice">Min Price</label>
                <input type="number" data-testid="price-min" id="minPrice" aria-label="Minimum price filter" placeholder="0">
              </div>
              <div class="form-group">
                <label for="maxPrice">Max Price</label>
                <input type="number" data-testid="price-max" id="maxPrice" aria-label="Maximum price filter" placeholder="5000">
              </div>
            </div>
            
            <div class="form-group">
              <label for="category">Category</label>
              <select data-testid="category-filter" id="category" aria-label="Filter products by category">
                <option value="">All Categories</option>
                <option value="Electronics">Electronics</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>
            
            <button aria-label="Apply selected filters">Apply Filters</button>
          </div>

          <div style="margin-bottom: 20px;">
            <button data-testid="cart-button" aria-label="Go to shopping cart" style="padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 600;">🛒 View Cart</button>
          </div>

          <div class="products-grid">
            <div data-testid="product-card" class="product-card">
              <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect fill='%23667eea' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' font-size='80' fill='white' text-anchor='middle' dominant-baseline='central'%3E💻%3C/text%3E%3C/svg%3E" alt="Laptop - Premium computer" style="width: 100%; height: 150px; object-fit: cover; border-radius: 5px; margin-bottom: 10px;">
              <div data-testid="product-name" class="product-name">Laptop</div>
              <div data-testid="product-category" class="product-category">Electronics</div>
              <div data-testid="product-price" class="product-price">$1299.99</div>
              <button class="btn-small" data-testid="add-to-cart-button" aria-label="Add Laptop to cart">Add to Cart</button>
            </div>
            
            <div data-testid="product-card" class="product-card">
              <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect fill='%23764ba2' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' font-size='80' fill='white' text-anchor='middle' dominant-baseline='central'%3E🖱️%3C/text%3E%3C/svg%3E" alt="Mouse - Wireless computer mouse" style="width: 100%; height: 150px; object-fit: cover; border-radius: 5px; margin-bottom: 10px;">
              <div data-testid="product-name" class="product-name">Mouse</div>
              <div data-testid="product-category" class="product-category">Accessories</div>
              <div data-testid="product-price" class="product-price">$29.99</div>
              <button class="btn-small" data-testid="add-to-cart-button" aria-label="Add Mouse to cart">Add to Cart</button>
            </div>
            
            <div data-testid="product-card" class="product-card">
              <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect fill='%2327ae60' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' font-size='80' fill='white' text-anchor='middle' dominant-baseline='central'%3E⌨️%3C/text%3E%3C/svg%3E" alt="Keyboard - Mechanical keyboard" style="width: 100%; height: 150px; object-fit: cover; border-radius: 5px; margin-bottom: 10px;">
              <div data-testid="product-name" class="product-name">Keyboard</div>
              <div data-testid="product-category" class="product-category">Accessories</div>
              <div data-testid="product-price" class="product-price">$89.99</div>
              <button class="btn-small" data-testid="add-to-cart-button" aria-label="Add Keyboard to cart">Add to Cart</button>
            </div>
            
            <div data-testid="product-card" class="product-card">
              <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect fill='%23f39c12' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' font-size='80' fill='white' text-anchor='middle' dominant-baseline='central'%3E🖥️%3C/text%3E%3C/svg%3E" alt="Monitor - 4K Ultra HD display" style="width: 100%; height: 150px; object-fit: cover; border-radius: 5px; margin-bottom: 10px;">
              <div data-testid="product-name" class="product-name">Monitor</div>
              <div data-testid="product-category" class="product-category">Electronics</div>
              <div data-testid="product-price" class="product-price">$399.99</div>
              <button class="btn-small" data-testid="add-to-cart-button" aria-label="Add Monitor to cart">Add to Cart</button>
            </div>
          </div>
        </div>

        <script>
          // Handle "Add to Cart" button clicks
          document.querySelectorAll('[data-testid="add-to-cart-button"]').forEach(button => {
            button.addEventListener('click', (e) => {
              e.preventDefault();
              const productCard = button.closest('[data-testid="product-card"]');
              const productName = productCard.querySelector('[data-testid="product-name"]').textContent;
              
              // Show alert notification
              const alertDiv = document.getElementById('notificationAlert');
              alertDiv.textContent = `Added to cart: ${productName}`;
              alertDiv.style.display = 'block';
              
              // Hide after 3 seconds
              setTimeout(() => {
                alertDiv.style.display = 'none';
              }, 3000);
            });
          });

          // Handle cart button
          const cartBtn = document.querySelector('[data-testid="cart-button"]');
          if (cartBtn) {
            cartBtn.addEventListener('click', () => {
              window.location.href = '/cart';
            });
          }
        </script>
      </body>
      </html>
    `;
  }

  if (page === 'login') {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Login</title>
        ${baseCSS}
      </head>
      <body>
        <div class="navbar">
          <h1>🛒 Login</h1>
        </div>
        <div class="container" style="max-width: 400px;">
          <h2>Sign In</h2>
          
          <form id="loginForm">
            <div class="form-group">
              <label>Email</label>
              <input type="email" data-testid="email-input" id="email" placeholder="test@example.com" required>
            </div>
            
            <div class="form-group">
              <label>Password</label>
              <input type="password" data-testid="password-input" id="password" placeholder="••••••••" required>
            </div>
            
            <div class="form-group">
              <input type="checkbox" data-testid="remember-me" id="rememberMe">
              <label for="rememberMe" style="display: inline; margin-left: 8px;">Remember me</label>
            </div>
            
            <button type="submit" style="width: 100%; margin-bottom: 15px;" data-testid="login-button">Sign In</button>
          </form>
          
          <p style="text-align: center; color: #666;">
            Demo: user@example.com / password123
          </p>
        </div>

        <script>
          const form = document.getElementById('loginForm');
          if (form) {
            form.addEventListener('submit', async (e) => {
              e.preventDefault();
              
              const email = document.getElementById('email').value;
              const password = document.getElementById('password').value;
              
              console.log('Sending login request:', { email, password });
              
              try {
                const response = await fetch('/api/login', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email, password })
                });
                
                console.log('Response status:', response.status);
                const data = await response.json();
                console.log('Response data:', data);
                
                if (response.ok && data.success) {
                  console.log('Login successful, redirecting to /products');
                  window.location.href = '/products';
                } else {
                  const error = data.error || 'Login failed';
                  console.error('Login error:', error);
                  alert(error);
                }
              } catch (error) {
                console.error('Fetch error:', error);
                alert('Error: ' + error.message);
              }
            });
          }
        </script>
      </body>
      </html>
    `;
  }

  if (page === 'cart') {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Shopping Cart</title>
        ${baseCSS}
      </head>
      <body>
        <div class="navbar">
          <h1>🛒 Shopping Cart</h1>
        </div>
        <div class="container">
          <h2>Your Cart</h2>
          
          <div id="cartItems">
            <div data-testid="cart-item" class="cart-item">
              <div>
                <div style="font-weight: 600;">Laptop</div>
                <div style="font-size: 12px; color: #999;">Electronics</div>
              </div>
              <div>
                <input type="number" data-testid="quantity-input" value="1" min="1" max="999" style="width: 60px;">
              </div>
              <div style="font-weight: 600;">$1299.99</div>
              <button class="btn-small" data-testid="remove-item">Remove</button>
            </div>
          </div>
          
          <div style="margin-top: 30px; padding: 20px; background: #f9f9f9; border-radius: 5px;">
            <div style="margin-bottom: 10px;">
              <span>Subtotal:</span>
              <span data-testid="subtotal" style="float: right; font-weight: 600;">$1299.99</span>
            </div>
            <div style="margin-bottom: 10px;">
              <span>Tax:</span>
              <span data-testid="tax" style="float: right; font-weight: 600;">$129.99</span>
            </div>
            <div style="margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #e0e0e0;">
              <span>Discount:</span>
              <span data-testid="discount-applied" style="float: right; font-weight: 600;">0%</span>
            </div>
            <div style="font-size: 18px; font-weight: bold;">
              <span>Total:</span>
              <span data-testid="total" style="float: right; color: #667eea;">$1429.98</span>
            </div>
          </div>
          
          <div style="margin-top: 20px;">
            <input type="text" data-testid="discount-input" placeholder="Enter discount code" style="margin-bottom: 10px;">
            <button style="width: 100%; margin-bottom: 15px;" data-testid="apply-discount">Apply Discount</button>
          </div>
          
          <button style="width: 100%; background: #27ae60;" data-testid="checkout-button">Proceed to Checkout</button>
        </div>
      </body>
      </html>
    `;
  }

  return '<h1>Page not found</h1>';
};

// ========== HTML HOME ==========
app.get('/', (req, res) => {
  res.send(getHTML('home'));
});

app.get('/products', (req, res) => {
  res.send(getHTML('products'));
});

app.get('/login', (req, res) => {
  res.send(getHTML('login'));
});

app.get('/cart', (req, res) => {
  res.send(getHTML('cart'));
});

// ========== AUTH ==========
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    res.json({
      success: true,
      user: { id: user.id, email: user.email },
      token: 'test-token-123'
    });
  } else {
    res.status(401).json({ success: false, error: 'Invalid credentials' });
  }
});

// ========== PRODUCTS ==========
app.get('/api/products', (req, res) => {
  const { search, minPrice, maxPrice, category } = req.query;
  
  let filtered = [...products];
  
  if (search) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  if (minPrice) {
    filtered = filtered.filter(p => p.price >= parseFloat(minPrice));
  }
  
  if (maxPrice) {
    filtered = filtered.filter(p => p.price <= parseFloat(maxPrice));
  }
  
  if (category) {
    filtered = filtered.filter(p => p.category === category);
  }
  
  res.json(filtered);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

// ========== CART ==========
app.post('/api/cart/add', (req, res) => {
  const { productId, quantity } = req.body;
  const product = products.find(p => p.id === productId);
  
  if (product) {
    res.json({
      success: true,
      message: 'Added to cart',
      productId,
      quantity: quantity || 1
    });
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

// ========== CHECKOUT ==========
app.post('/api/orders', (req, res) => {
  const { shippingInfo, paymentInfo, items, total } = req.body;
  
  // Validate Luhn for card number
  if (!isValidLuhn(paymentInfo.cardNumber)) {
    return res.status(400).json({ error: 'Invalid card number' });
  }
  
  const orderId = `ORD-${Date.now()}`;
  const order = {
    id: orderId,
    shippingInfo,
    paymentInfo: { ...paymentInfo, cardNumber: '****' + paymentInfo.cardNumber.slice(-4) },
    items,
    total,
    status: 'PROCESSING',
    createdAt: new Date()
  };
  
  orders.push(order);
  
  res.json({
    success: true,
    orderId,
    message: 'Order placed successfully'
  });
});

app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  
  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

// ========== HEALTH ==========
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date(),
    version: '1.0.0'
  });
});

// ========== UTILITIES ==========

/**
 * Luhn Algorithm - Validate credit card numbers
 */
function isValidLuhn(cardNumber) {
  const digits = cardNumber.replace(/\D/g, '');
  
  if (digits.length < 13 || digits.length > 19) return false;
  
  let sum = 0;
  let isEven = false;
  
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i]);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
}

// ========== START SERVER ==========
const PORT = process.env.PORT || 3000;
const HOST = 'localhost';

app.listen(PORT, HOST, () => {
  console.log(`
╭─────────────────────────────────────╮
│   🚀 QA Test Server Running         │
├─────────────────────────────────────┤
│ URL:    http://${HOST}:${PORT}/         │
│ Status: ✅ Ready for tests           │
├─────────────────────────────────────┤
│ Endpoints:                          │
│   POST   /api/login                 │
│   GET    /api/products              │
│   POST   /api/cart/add              │
│   POST   /api/orders                │
│   GET    /api/orders                │
│   GET    /api/health                │
╰─────────────────────────────────────╯
  `);
});

module.exports = app;
