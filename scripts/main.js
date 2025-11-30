import { store } from './store.js';
import Router from './router.js';
import HeaderComponent from '../components/header/header.js';
import FooterComponent from '../components/footer/footer.js';

class PharmacyApp {
  constructor() {
    this.store = store;
    this.router = new Router();
    this.header = new HeaderComponent();
    this.footer = new FooterComponent();
    this.currentPage = null;
  }

  async init() {
    console.log('🚀 Initializing MediCare+ Pharmacy App...');
    
    // Initialize core components
    this.initializeLayout();
    this.initializeRouter();
    this.initializeStore();
    
    // Check for existing auth
    await this.checkExistingAuth();
    
    console.log('✅ App initialized successfully');
  }

  initializeLayout() {
    // Render header and footer
    const headerElement = document.createElement('div');
    headerElement.innerHTML = this.header.render();
    document.body.prepend(headerElement);
    this.header.init();

    const footerElement = document.createElement('div');
    footerElement.innerHTML = this.footer.render();
    document.body.appendChild(footerElement);
    this.footer.init();
  }

  initializeRouter() {
    // Define routes
    this.router.addRoute('home', async () => {
      const { default: HomePage } = await import('../pages/home/home.js');
      this.renderPage(new HomePage());
    });

    this.router.addRoute('products', async () => {
      const { default: ProductsPage } = await import('../pages/products/products.js');
      this.renderPage(new ProductsPage());
    });

    this.router.addRoute('prescriptions', async () => {
      if (!this.store.isAuthenticated) {
        this.store.navigateTo('home');
        this.store.addNotification('Please login to access prescriptions', 'warning');
        return;
      }
      const { default: PrescriptionsPage } = await import('../pages/prescriptions/prescriptions.js');
      this.renderPage(new PrescriptionsPage());
    });

    this.router.addRoute('patient-portal', async () => {
      if (!this.store.isAuthenticated) {
        this.store.navigateTo('home');
        this.store.addNotification('Please login to access patient portal', 'warning');
        return;
      }
      const { default: PatientPortalPage } = await import('../pages/patient-portal/patient-portal.js');
      this.renderPage(new PatientPortalPage());
    });

    // Start router
    this.router.start();

    // Subscribe to navigation changes
    this.store.subscribe((state) => {
      if (state.currentPage !== this.currentPage) {
        this.router.navigate(state.currentPage);
        this.currentPage = state.currentPage;
      }
    });
  }

  initializeStore() {
    // Subscribe to store for global state changes
    this.store.subscribe((state) => {
      // Handle global state changes here
      this.handleGlobalStateChanges(state);
    });
  }

  async checkExistingAuth() {
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        // Verify token is still valid by fetching current user
        await this.store.getCurrentUser();
      } catch (error) {
        // Token is invalid, clear it
        this.store.clearToken();
      }
    }
  }

  async renderPage(PageClass) {
    // Clean up current page
    if (this.currentPageInstance) {
      await this.currentPageInstance.destroy?.();
    }

    // Render new page
    const mainElement = document.getElementById('main-content') || this.createMainElement();
    const pageInstance = new PageClass();
    
    mainElement.innerHTML = await pageInstance.render();
    await pageInstance.init?.();
    
    this.currentPageInstance = pageInstance;
  }

  createMainElement() {
    const mainElement = document.createElement('main');
    mainElement.id = 'main-content';
    const header = document.querySelector('.header');
    header.after(mainElement);
    return mainElement;
  }

  handleGlobalStateChanges(state) {
    // Handle notifications
    state.notifications.forEach(notification => {
      this.showNotification(notification);
    });
  }

  showNotification(notification) {
    // Implementation for showing toast notifications
    const toast = document.createElement('div');
    toast.className = `toast toast-${notification.type}`;
    toast.innerHTML = `
      <div class="toast-content">
        <span class="toast-message">${notification.message}</span>
        <button class="toast-close">&times;</button>
      </div>
    `;

    document.body.appendChild(toast);

    // Auto remove after 5 seconds
    setTimeout(() => {
      toast.remove();
    }, 5000);

    // Close on click
    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.remove();
    });
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const app = new PharmacyApp();
  app.init();
  
  // Make app globally available for debugging
  window.PharmacyApp = app;
});

export default PharmacyApp;