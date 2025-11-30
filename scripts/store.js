import { apiService } from './api.js';

class Store {
  constructor() {
    this.state = {
      user: null,
      patient: null,
      prescriptions: [],
      products: [],
      cart: [],
      currentPage: 'home',
      isLoading: false,
      notifications: []
    };

    this.subscribers = [];
  }

  // State management
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.notifySubscribers();
  }

  subscribe(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  notifySubscribers() {
    this.subscribers.forEach(callback => callback(this.state));
  }

  // Auth actions
  async login(credentials) {
    this.setState({ isLoading: true });
    
    try {
      const result = await apiService.login(credentials);
      
      if (result.success) {
        apiService.setToken(result.data.token);
        this.setState({
          user: result.data.user,
          patient: result.data.patient,
          isLoading: false
        });
        
        this.addNotification('Login successful!', 'success');
        return result;
      }
    } catch (error) {
      this.setState({ isLoading: false });
      this.addNotification(error.message || 'Login failed', 'error');
      throw error;
    }
  }

  async register(userData) {
    this.setState({ isLoading: true });
    
    try {
      const result = await apiService.register(userData);
      
      if (result.success) {
        apiService.setToken(result.data.token);
        this.setState({
          user: result.data.user,
          patient: result.data.patient,
          isLoading: false
        });
        
        this.addNotification('Registration successful!', 'success');
        return result;
      }
    } catch (error) {
      this.setState({ isLoading: false });
      this.addNotification(error.message || 'Registration failed', 'error');
      throw error;
    }
  }

  logout() {
    apiService.clearToken();
    this.setState({
      user: null,
      patient: null,
      prescriptions: [],
      cart: []
    });
    this.addNotification('Logged out successfully', 'info');
  }

  // Prescription actions
  async loadPrescriptions() {
    this.setState({ isLoading: true });
    
    try {
      const result = await apiService.getPrescriptions();
      this.setState({
        prescriptions: result.data.prescriptions || [],
        isLoading: false
      });
    } catch (error) {
      this.setState({ isLoading: false });
      this.addNotification('Failed to load prescriptions', 'error');
    }
  }

  async uploadPrescription(formData) {
    this.setState({ isLoading: true });
    
    try {
      const result = await apiService.uploadPrescription(formData);
      this.setState({ isLoading: false });
      
      if (result.success) {
        this.addNotification('Prescription uploaded successfully!', 'success');
        // Reload prescriptions
        await this.loadPrescriptions();
      }
      
      return result;
    } catch (error) {
      this.setState({ isLoading: false });
      this.addNotification(error.message || 'Upload failed', 'error');
      throw error;
    }
  }

  // Product actions
  async loadProducts(filters = {}) {
    this.setState({ isLoading: true });
    
    try {
      const result = await apiService.getProducts(filters);
      this.setState({
        products: result.data.products || [],
        isLoading: false
      });
    } catch (error) {
      this.setState({ isLoading: false });
      this.addNotification('Failed to load products', 'error');
    }
  }

  async searchProducts(query) {
    if (!query.trim()) {
      await this.loadProducts();
      return;
    }

    this.setState({ isLoading: true });
    
    try {
      const result = await apiService.searchProducts(query);
      this.setState({
        products: result.data || [],
        isLoading: false
      });
    } catch (error) {
      this.setState({ isLoading: false });
      this.addNotification('Search failed', 'error');
    }
  }

  // Cart actions
  addToCart(product, quantity = 1) {
    const existingItem = this.state.cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.state.cart.push({
        ...product,
        quantity: quantity,
        cartId: Date.now() // Unique ID for cart item
      });
    }
    
    this.setState({ cart: [...this.state.cart] });
    this.addNotification(`${product.name} added to cart`, 'success');
  }

  removeFromCart(cartId) {
    const newCart = this.state.cart.filter(item => item.cartId !== cartId);
    this.setState({ cart: newCart });
    this.addNotification('Item removed from cart', 'info');
  }

  updateCartQuantity(cartId, quantity) {
    const item = this.state.cart.find(item => item.cartId === cartId);
    if (item) {
      item.quantity = quantity;
      this.setState({ cart: [...this.state.cart] });
    }
  }

  clearCart() {
    this.setState({ cart: [] });
  }

  // Navigation
  navigateTo(page) {
    this.setState({ currentPage: page });
  }

  // Notifications
  addNotification(message, type = 'info') {
    const notification = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date()
    };
    
    this.setState({
      notifications: [...this.state.notifications, notification]
    });

    // Auto-remove after 5 seconds
    setTimeout(() => {
      this.removeNotification(notification.id);
    }, 5000);
  }

  removeNotification(id) {
    this.setState({
      notifications: this.state.notifications.filter(notif => notif.id !== id)
    });
  }

  // Getters
  get cartTotal() {
    return this.state.cart.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }

  get cartItemCount() {
    return this.state.cart.reduce((count, item) => count + item.quantity, 0);
  }

  get isAuthenticated() {
    return !!this.state.user;
  }
}

// Create singleton store instance
export const store = new Store();