/**
 * Test Data Builders - Enterprise Pattern
 * Factory pattern for secure test data creation
 */

export class UserBuilder {
  constructor() {
    this.userData = {
      id: null,
      email: 'user@example.com',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
      phone: null,
      address: null,
    };
  }

  withEmail(email) {
    this.validateEmail(email);
    this.userData.email = email;
    return this;
  }

  withPassword(password) {
    // Validate password minimum length
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters');
    }
    this.userData.password = password;
    return this;
  }

  withFirstName(firstName) {
    this.userData.firstName = firstName;
    return this;
  }

  withLastName(lastName) {
    this.userData.lastName = lastName;
    return this;
  }

  withPhone(phone) {
    this.validatePhone(phone);
    this.userData.phone = phone;
    return this;
  }

  withAddress(address) {
    this.userData.address = address;
    return this;
  }

  asAdmin() {
    this.userData.role = 'admin';
    return this;
  }

  asPremium() {
    this.userData.role = 'premium';
    return this;
  }

  build() {
    this.validateRequired();
    return JSON.parse(JSON.stringify(this.userData));
  }

  buildJson() {
    return JSON.stringify(this.build());
  }

  validateRequired() {
    if (!this.userData.email) {
      throw new Error('Email is required');
    }
    if (!this.userData.password) {
      throw new Error('Password is required');
    }
  }

  validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) {
      throw new Error('Invalid email format');
    }
  }

  validatePhone(phone) {
    const regex = /^\d{10,15}$/;
    if (!regex.test(phone.replace(/\D/g, ''))) {
      throw new Error('Invalid phone format');
    }
  }
}

export class ProductBuilder {
  constructor() {
    this.productData = {
      id: null,
      name: 'Test Product',
      description: 'A test product',
      price: 99.99,
      quantity: 1,
      category: 'Electronics',
      inStock: true,
      sku: null,
    };
  }

  withName(name) {
    if (!name || name.length === 0) {
      throw new Error('Name cannot be empty');
    }
    this.productData.name = name;
    return this;
  }

  withPrice(price) {
    if (price < 0) {
      throw new Error('Price cannot be negative');
    }
    this.productData.price = price;
    return this;
  }

  withQuantity(quantity) {
    if (quantity < 0) {
      throw new Error('Quantity cannot be negative');
    }
    this.productData.quantity = quantity;
    return this;
  }

  withCategory(category) {
    this.productData.category = category;
    return this;
  }

  outOfStock() {
    this.productData.inStock = false;
    return this;
  }

  inStock() {
    this.productData.inStock = true;
    return this;
  }

  withSku(sku) {
    this.productData.sku = sku;
    return this;
  }

  build() {
    return JSON.parse(JSON.stringify(this.productData));
  }
}

export class OrderBuilder {
  constructor() {
    this.orderData = {
      id: null,
      userId: null,
      items: [],
      subtotal: 0,
      tax: 0,
      discount: 0,
      total: 0,
      shippingAddress: null,
      shippingCity: null,
      shippingZip: null,
      paymentMethod: 'card',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
  }

  withItem(product, quantity = 1) {
    const item = {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      subtotal: product.price * quantity,
    };
    this.orderData.items.push(item);
    this.recalculateTotal();
    return this;
  }

  withItems(items) {
    this.orderData.items = items;
    this.recalculateTotal();
    return this;
  }

  withShippingAddress(address, city, zip) {
    this.orderData.shippingAddress = address;
    this.orderData.shippingCity = city;
    this.orderData.shippingZip = zip;
    return this;
  }

  withDiscount(discountAmount) {
    this.orderData.discount = discountAmount;
    this.recalculateTotal();
    return this;
  }

  withStatus(status) {
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}`);
    }
    this.orderData.status = status;
    return this;
  }

  build() {
    if (this.orderData.items.length === 0) {
      throw new Error('Order must have at least one item');
    }
    return JSON.parse(JSON.stringify(this.orderData));
  }

  recalculateTotal() {
    const subtotal = this.orderData.items.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );
    const tax = subtotal * 0.1; // 10% tax
    this.orderData.subtotal = subtotal;
    this.orderData.tax = tax;
    this.orderData.total = subtotal + tax - this.orderData.discount;
  }
}

/**
 * Factory for quickly creating instances
 */
export const TestDataFactory = {
  createUser: (overrides = {}) => {
    const user = new UserBuilder().build();
    return { ...user, ...overrides };
  },

  createProduct: (overrides = {}) => {
    const product = new ProductBuilder().build();
    return { ...product, ...overrides };
  },

  createOrder: (overrides = {}) => {
    const order = new OrderBuilder().build();
    return { ...order, ...overrides };
  },

  createMultipleProducts: (count, baseProduct = {}) => {
    const products = [];
    for (let i = 0; i < count; i++) {
      products.push({
        ...new ProductBuilder()
          .withName(`Product ${i + 1}`)
          .build(),
        ...baseProduct,
      });
    }
    return products;
  },
};

// Exports rápidos
export const validUser = () => new UserBuilder().build();
export const validProduct = () => new ProductBuilder().build();
export const validOrder = () => new OrderBuilder().build();
