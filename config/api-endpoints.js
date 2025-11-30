// API Configuration for your project structure
const API_CONFIG = {
  // Development
  development: {
    BASE_URL: 'http://localhost:8000/api/v1',
    UPLOADS_URL: 'http://localhost:8000/uploads'
  },
  // Production
  production: {
    BASE_URL: 'https://api.medicare-pharmacy.com/api/v1',
    UPLOADS_URL: 'https://api.medicare-pharmacy.com/uploads'
  }
};

const currentEnv = process.env.NODE_ENV || 'development';
export const API_BASE_URL = API_CONFIG[currentEnv].BASE_URL;
export const UPLOADS_BASE_URL = API_CONFIG[currentEnv].UPLOADS_URL;

// All API endpoints
export const ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    ME: '/auth/me'
  },
  // Prescriptions
  PRESCRIPTIONS: {
    LIST: '/prescriptions',
    UPLOAD: '/prescriptions',
    REFILL: '/prescriptions/{id}/refill',
    TRANSFER: '/prescriptions/transfer',
    STATUS: '/prescriptions/status/{rxNumber}'
  },
  // Products
  PRODUCTS: {
    LIST: '/products',
    SEARCH: '/products/search',
    FEATURED: '/products/featured',
    DETAIL: '/products/{id}',
    CATEGORIES: '/products/categories'
  },
  // Orders
  ORDERS: {
    LIST: '/orders',
    CREATE: '/orders',
    DETAIL: '/orders/{id}',
    CANCEL: '/orders/{id}/cancel'
  },
  // Chat
  CHAT: {
    SESSIONS: '/chat/sessions',
    MESSAGES: '/chat/sessions/{id}/messages',
    SEND_MESSAGE: '/chat/messages',
    START_SESSION: '/chat/sessions'
  }
};