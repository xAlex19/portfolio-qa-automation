/**
 * API Client Factory - Playwright Senior Pattern
 * Create API clients with professional error handling
 */

export class ApiClient {
  constructor(baseURL, options = {}) {
    this.baseURL = baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    this.timeout = options.timeout || 10000;
    this.authToken = null;
    this.requestLog = [];
  }

  /**
   * Set authentication token
   */
  setAuthToken(token) {
    this.authToken = token;
    this.defaultHeaders.Authorization = `Bearer ${token}`;
  }

  /**
   * GET request
   */
  async get(endpoint, options = {}) {
    return this.request('GET', endpoint, null, options);
  }

  /**
   * POST request
   */
  async post(endpoint, body, options = {}) {
    return this.request('POST', endpoint, body, options);
  }

  /**
   * PUT request
   */
  async put(endpoint, body, options = {}) {
    return this.request('PUT', endpoint, body, options);
  }

  /**
   * DELETE request
   */
  async delete(endpoint, options = {}) {
    return this.request('DELETE', endpoint, null, options);
  }

  /**
   * PATCH request
   */
  async patch(endpoint, body, options = {}) {
    return this.request('PATCH', endpoint, body, options);
  }

  /**
   * Generic request with robust error handling
   */
  async request(method, endpoint, body = null, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = { ...this.defaultHeaders, ...options.headers };

    const requestConfig = {
      method,
      headers,
      timeout: options.timeout || this.timeout,
    };

    if (body) {
      requestConfig.body = typeof body === 'string' ? body : JSON.stringify(body);
    }

    const startTime = Date.now();
    let response;

    try {
      response = await fetch(url, requestConfig);
    } catch (error) {
      this.logRequest(method, url, null, error, startTime);
      throw new NetworkError(`Network error: ${error.message}`);
    }

    const duration = Date.now() - startTime;
    const responseData = await this.parseResponse(response);

    this.logRequest(method, url, response.status, responseData, duration);

    if (!response.ok) {
      this.handleErrorResponse(response.status, responseData);
    }

    return this.createResponseWrapper(response, responseData);
  }

  /**
   * Parse response
   */
  async parseResponse(response) {
    const contentType = response.headers.get('content-type');

    if (!contentType) {
      return null;
    }

    if (contentType.includes('application/json')) {
      try {
        return await response.json();
      } catch {
        throw new JsonParseError('Failed to parse JSON response');
      }
    }

    if (contentType.includes('text')) {
      return await response.text();
    }

    return await response.blob();
  }

  /**
   * Handle HTTP errors
   */
  handleErrorResponse(status, data) {
    const errors = {
      400: () => new BadRequestError(data?.message || 'Bad Request'),
      401: () => new UnauthorizedError('Unauthorized - Check token'),
      403: () => new ForbiddenError('Forbidden - Access denied'),
      404: () => new NotFoundError(data?.message || 'Resource not found'),
      409: () => new ConflictError(data?.message || 'Resource conflict'),
      422: () => new ValidationError(data?.errors || 'Validation failed'),
      429: () => new RateLimitError('Too many requests'),
      500: () => new ServerError('Internal server error'),
      503: () => new ServiceUnavailableError('Service unavailable'),
    };

    const error = errors[status]?.() || new HttpError(`HTTP ${status}`);
    error.status = status;
    error.response = data;
    throw error;
  }

  /**
   * Wrap response with utilities
   */
  createResponseWrapper(response, data) {
    return {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      data,
      ok: response.ok,

      // Utilidades
      isSuccess: () => response.ok,
      isError: () => !response.ok,
      isJson: () => response.headers.get('content-type')?.includes('json'),
      get body() {
        return data;
      },
      get json() {
        if (!this.isJson()) {
          throw new Error('Response is not JSON');
        }
        return data;
      },
    };
  }

  /**
   * Log requests
   */
  logRequest(method, url, status, response, duration) {
    const log = {
      timestamp: new Date().toISOString(),
      method,
      url,
      status,
      duration,
      response,
    };

    this.requestLog.push(log);

    if (status && status >= 400) {
      console.error(`[API ERROR] ${method} ${url} - ${status} (${duration}ms)`);
    } else {
      console.log(`[API] ${method} ${url} - ${status} (${duration}ms)`);
    }
  }

  /**
   * Get request log
   */
  getRequestLog() {
    return [...this.requestLog];
  }

  /**
   * Clear request log
   */
  clearRequestLog() {
    this.requestLog = [];
  }

  /**
   * Helper for retry logic
   */
  async retry(fn, maxAttempts = 3, delay = 1000) {
    let lastError;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError;
  }
}

/**
 * Custom Error Classes
 */
export class ApiError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ApiError';
  }
}

export class NetworkError extends ApiError {
  constructor(message) {
    super(message);
    this.name = 'NetworkError';
  }
}

export class JsonParseError extends ApiError {
  constructor(message) {
    super(message);
    this.name = 'JsonParseError';
  }
}

export class HttpError extends ApiError {
  constructor(message) {
    super(message);
    this.name = 'HttpError';
  }
}

export class BadRequestError extends HttpError {
  constructor(message) {
    super(message);
    this.name = 'BadRequestError';
  }
}

export class UnauthorizedError extends HttpError {
  constructor(message) {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends HttpError {
  constructor(message) {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends HttpError {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends HttpError {
  constructor(message) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class ValidationError extends HttpError {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class RateLimitError extends HttpError {
  constructor(message) {
    super(message);
    this.name = 'RateLimitError';
  }
}

export class ServerError extends HttpError {
  constructor(message) {
    super(message);
    this.name = 'ServerError';
  }
}

export class ServiceUnavailableError extends HttpError {
  constructor(message) {
    super(message);
    this.name = 'ServiceUnavailableError';
  }
}

/**
 * API Client Factory
 */
export const createApiClient = (baseURL, options = {}) => {
  return new ApiClient(baseURL, options);
};
