import { store } from '../../../scripts/store.js';
import ProductCard from '../../../components/product-card/product-card.js';

class ProductsPage {
  constructor() {
    this.store = store;
    this.unsubscribe = null;
    this.productCard = new ProductCard();
  }

  async init() {
    this.render();
    this.bindEvents();
    
    // Load products
    await this.store.loadProducts();
    
    // Subscribe to store changes
    this.unsubscribe = this.store.subscribe((state) => {
      this.renderProducts(state.products);
      this.updateLoadingState(state.isLoading);
    });
  }

  render() {
    return `
      <section class="products-page">
        <div class="page-header">
          <div class="container">
            <h1>Our Products</h1>
            <p>Discover our wide range of health and wellness products</p>
          </div>
        </div>

        <div class="products-section">
          <div class="container">
            <div class="products-controls">
              <div class="search-control">
                <input type="text" id="product-search" placeholder="Search products..." class="form-control">
              </div>
              <div class="filter-controls">
                <select id="category-filter" class="form-control">
                  <option value="">All Categories</option>
                  <option value="prescription">Prescription</option>
                  <option value="otc">Over-the-Counter</option>
                  <option value="vitamins">Vitamins</option>
                </select>
              </div>
            </div>

            <div class="products-container">
              <aside class="products-sidebar">
                <!-- Filters would go here -->
              </aside>

              <main class="products-main">
                <div id="products-loading" class="loading-spinner" style="display: none;">
                  <div class="spinner"></div>
                  <p>Loading products...</p>
                </div>
                
                <div id="products-grid" class="products-grid">
                  <!-- Products will be rendered here -->
                </div>
              </main>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  bindEvents() {
    // Search functionality
    const searchInput = document.getElementById('product-search');
    if (searchInput) {
      searchInput.addEventListener('input', this.debounce((e) => {
        this.store.searchProducts(e.target.value);
      }, 300));
    }

    // Category filter
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
      categoryFilter.addEventListener('change', (e) => {
        this.store.loadProducts({ category: e.target.value });
      });
    }
  }

  renderProducts(products) {
    const productsGrid = document.getElementById('products-grid');
    if (!productsGrid) return;

    if (products.length === 0) {
      productsGrid.innerHTML = `
        <div class="no-products">
          <i class="fas fa-search"></i>
          <h3>No products found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      `;
      return;
    }

    productsGrid.innerHTML = products.map(product => 
      this.productCard.render(product)
    ).join('');

    // Bind product card events
    this.bindProductCardEvents();
  }

  bindProductCardEvents() {
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = e.target.closest('.product-card').dataset.id;
        const product = this.store.state.products.find(p => p.id == productId);
        if (product) {
          this.store.addToCart(product);
        }
      });
    });

    document.querySelectorAll('.quick-view-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = e.target.closest('.product-card').dataset.id;
        this.showQuickView(productId);
      });
    });
  }

  updateLoadingState(isLoading) {
    const loadingElement = document.getElementById('products-loading');
    const productsGrid = document.getElementById('products-grid');
    
    if (loadingElement && productsGrid) {
      loadingElement.style.display = isLoading ? 'block' : 'none';
      productsGrid.style.display = isLoading ? 'none' : 'grid';
    }
  }

  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  showQuickView(productId) {
    // Implementation for quick view modal
    console.log('Show quick view for product:', productId);
  }

  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }
}

export default ProductsPage;