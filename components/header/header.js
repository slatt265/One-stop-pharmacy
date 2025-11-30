import { store } from '../../../scripts/store.js';

class HeaderComponent {
  constructor() {
    this.store = store;
    this.unsubscribe = null;
  }

  init() {
    this.render();
    this.bindEvents();
    
    // Subscribe to store changes
    this.unsubscribe = this.store.subscribe((state) => {
      this.updateAuthState(state);
      this.updateCartCount(state);
    });
  }

  render() {
    const isAuthenticated = this.store.isAuthenticated;
    const patient = this.store.state.patient;
    const cartCount = this.store.state.cartItemCount;

    return `
      <header class="header">
        <div class="container">
          <div class="logo">
            <a href="#home" data-navigate>MediCare+</a>
          </div>
          
          <nav class="nav">
            <a href="#home" data-navigate>Home</a>
            <a href="#products" data-navigate>Products</a>
            <a href="#prescriptions" data-navigate>Prescriptions</a>
            <a href="#health-info" data-navigate>Health Info</a>
          </nav>

          <div class="header-actions">
            <div class="cart-icon" data-cart>
              <i class="fas fa-shopping-cart"></i>
              ${cartCount > 0 ? `<span class="cart-count">${cartCount}</span>` : ''}
            </div>

            ${isAuthenticated ? `
              <div class="user-menu">
                <span>Hello, ${patient?.first_name}</span>
                <div class="dropdown">
                  <a href="#patient-portal" data-navigate>Dashboard</a>
                  <a href="#" data-logout>Logout</a>
                </div>
              </div>
            ` : `
              <div class="auth-buttons">
                <button class="btn btn-outline" data-login>Login</button>
                <button class="btn btn-primary" data-register>Register</button>
              </div>
            `}
          </div>
        </div>
      </header>
    `;
  }

  bindEvents() {
    // Navigation
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-navigate]')) {
        e.preventDefault();
        const page = e.target.getAttribute('href').replace('#', '');
        this.store.navigateTo(page);
      }

      if (e.target.matches('[data-logout]')) {
        e.preventDefault();
        this.store.logout();
      }

      if (e.target.matches('[data-login]')) {
        this.openLoginModal();
      }

      if (e.target.matches('[data-register]')) {
        this.openRegisterModal();
      }

      if (e.target.matches('[data-cart]')) {
        this.store.navigateTo('cart');
      }
    });
  }

  updateAuthState(state) {
    const authButtons = document.querySelector('.auth-buttons');
    const userMenu = document.querySelector('.user-menu');
    
    if (state.user && !userMenu) {
      this.reRender();
    } else if (!state.user && !authButtons) {
      this.reRender();
    }
  }

  updateCartCount(state) {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
      cartCount.textContent = state.cartItemCount;
    } else if (state.cartItemCount > 0) {
      this.reRender();
    }
  }

  reRender() {
    const headerElement = document.querySelector('.header');
    if (headerElement) {
      headerElement.outerHTML = this.render();
      this.bindEvents();
    }
  }

  openLoginModal() {
    // Implementation for login modal
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <h2>Login</h2>
        <form id="login-form">
          <input type="email" placeholder="Email" required>
          <input type="password" placeholder="Password" required>
          <button type="submit">Login</button>
        </form>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const credentials = {
        email: formData.get('email'),
        password: formData.get('password')
      };
      
      try {
        await this.store.login(credentials);
        modal.remove();
      } catch (error) {
        console.error('Login failed:', error);
      }
    });
  }

  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }
}

export default HeaderComponent;