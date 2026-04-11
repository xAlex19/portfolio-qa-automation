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
  { id: 1, email: 'test@example.com', password: 'password123', verified: true }
];

const products = [
  { id: 1, name: 'Laptop', price: 1299.99, category: 'Electronics', image: '/laptop.jpg' },
  { id: 2, name: 'Mouse', price: 29.99, category: 'Accessories', image: '/mouse.jpg' },
  { id: 3, name: 'Keyboard', price: 89.99, category: 'Accessories', image: '/keyboard.jpg' },
  { id: 4, name: 'Monitor', price: 399.99, category: 'Electronics', image: '/monitor.jpg' },
  { id: 5, name: 'Headphones', price: 199.99, category: 'Accessories', image: '/headphones.jpg' }
];

let orders = [];

// ========== HTML HOME ==========
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>E-Commerce App</title>
      <style>
        body { font-family: Arial; margin: 20px; background: #f5f5f5; }
        .header { background: white; padding: 20px; border-radius: 5px; }
        .nav { margin: 20px 0; }
        .nav a { margin-right: 20px; text-decoration: none; color: #0066cc; }
        .container { max-width: 1200px; margin: 0 auto; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🛒 E-Commerce Test App</h1>
        <p>Test server para QA Automation Portfolio</p>
      </div>
      <div class="nav">
        <a href="/products">Products</a>
        <a href="/login">Login</a>
        <a href="/cart">Cart</a>
        <a href="/api/health">Health</a>
      </div>
      <div class="container">
        <p>✅ Server is running and ready for tests</p>
      </div>
    </body>
    </html>
  `);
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
