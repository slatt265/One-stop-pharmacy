import { API_BASE_URL, ENDPOINTS } from '../config/api-endpoints.js';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('auth_token');
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    // Add auth token if available
    if (this.token) {
      config.headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Auth methods
  async login(credentials) {
    return this.request(ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }

  async register(userData) {
    return this.request(ENDPOINTS.AUTH.REGISTER, {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async getCurrentUser() {
    return this.request(ENDPOINTS.AUTH.ME);
  }

  // Prescription methods
  async getPrescriptions() {
    return this.request(ENDPOINTS.PRESCRIPTIONS.LIST);
  }

  async uploadPrescription(formData) {
    // For file uploads, we need to use FormData and different headers
    const url = `${this.baseURL}${ENDPOINTS.PRESCRIPTIONS.UPLOAD}`;
    
    const config = {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`
        // Don't set Content-Type - let browser set it with boundary
      },
      body: formData
    };

    const response = await fetch(url, config);
    return await response.json();
  }

  async requestRefill(prescriptionId) {
    const endpoint = ENDPOINTS.PRESCRIPTIONS.REFILL.replace('{id}', prescriptionId);
    return this.request(endpoint, {
      method: 'POST'
    });
  }

  // Product methods
  async getProducts(filters = {}) {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    
    const endpoint = `${ENDPOINTS.PRODUCTS.LIST}?${params}`;
    return this.request(endpoint);
  }

  async searchProducts(query) {
    const endpoint = `${ENDPOINTS.PRODUCTS.SEARCH}?q=${encodeURIComponent(query)}`;
    return this.request(endpoint);
  }

  async getProduct(id) {
    const endpoint = ENDPOINTS.PRODUCTS.DETAIL.replace('{id}', id);
    return this.request(endpoint);
  }

  // Order methods
  async createOrder(orderData) {
    return this.request(ENDPOINTS.ORDERS.CREATE, {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  async getOrders() {
    return this.request(ENDPOINTS.ORDERS.LIST);
  }

  // Chat methods
  async startChatSession() {
    return this.request(ENDPOINTS.CHAT.START_SESSION, {
      method: 'POST'
    });
  }

  async getChatMessages(sessionId) {
    const endpoint = ENDPOINTS.CHAT.MESSAGES.replace('{id}', sessionId);
    return this.request(endpoint);
  }

  async sendChatMessage(messageData) {
    return this.request(ENDPOINTS.CHAT.SEND_MESSAGE, {
      method: 'POST',
      body: JSON.stringify(messageData)
    });
  }

  // Update token (call this after login)
  setToken(token) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  // Remove token (call this after logout)
  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }
}

// Create singleton instance
export const apiService = new ApiService();