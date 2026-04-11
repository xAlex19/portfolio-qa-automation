/**
 * Utility Functions para Testing
 * Funciones reutilizables para validaciones, reportes y helpers
 */

/**
 * Validar que un valor está dentro de un rango
 */
export const isInRange = (value, min, max) => {
  return value >= min && value <= max;
};

/**
 * Esperar a una condición
 */
export const waitFor = (condition, timeout = 5000) => {
  const startTime = Date.now();
  while (Date.now() - startTime < timeout) {
    if (condition()) return true;
  }
  return false;
};

/**
 * Formatear precio a moneda
 */
export const formatPrice = (price, locale = 'en-US', currency = 'USD') => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(price);
};

/**
 * Validar estructura de objeto
 */
export const validateObjectStructure = (obj, requiredKeys) => {
  return requiredKeys.every(key => obj.hasOwnProperty(key));
};

/**
 * Generar data aleatoria
 */
export const generateRandomEmail = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `test-${timestamp}-${random}@example.com`;
};

export const generateRandomString = (length = 10) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Retrying logic para operaciones flaky
 */
export const retry = async (fn, maxAttempts = 3, delay = 1000) => {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  throw lastError;
};

/**
 * Logging helper para debugging
 */
export const log = (message, data = null) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
  if (data) {
    console.log(JSON.stringify(data, null, 2));
  }
};

/**
 * Validaciones comunes
 */
export const validations = {
  isValidEmail: (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  isValidPhoneNumber: (phone) => {
    const regex = /^\d{10,15}$/;
    return regex.test(phone.replace(/\D/g, ''));
  },

  isValidZipCode: (zip, country = 'US') => {
    const patterns = {
      US: /^\d{5}(-\d{4})?$/,
      CA: /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i,
      UK: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i,
    };
    return patterns[country]?.test(zip) || false;
  },

  isValidCreditCard: (card) => {
    // Luhn algorithm
    const digits = card.replace(/\D/g, '');
    if (digits.length < 13) return false;

    let sum = 0;
    let isEven = false;

    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = parseInt(digits[i], 10);

      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  },

  isValidDate: (dateString) => {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  },

  isValidURL: (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },
};

/**
 * API Request Helper
 */
export const makeRequest = async (url, options = {}) => {
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: 10000,
  };

  try {
    const response = await fetch(url, { ...defaultOptions, ...options });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${data.message || 'Unknown error'}`);
    }

    return data;
  } catch (error) {
    console.error('Request failed:', error);
    throw error;
  }
};

/**
 * Performance Metrics
 */
export class PerformanceTracker {
  constructor(name) {
    this.name = name;
    this.marks = {};
  }

  start() {
    this.marks.start = performance.now();
  }

  end() {
    this.marks.end = performance.now();
  }

  getDuration() {
    return this.marks.end - this.marks.start;
  }

  log() {
    const duration = this.getDuration();
    console.log(`[${this.name}] Duration: ${duration.toFixed(2)}ms`);
    return duration;
  }
}

export default {
  isInRange,
  waitFor,
  formatPrice,
  validateObjectStructure,
  generateRandomEmail,
  generateRandomString,
  retry,
  log,
  validations,
  makeRequest,
  PerformanceTracker,
};
