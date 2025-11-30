// Home Page Functionality
class HomePage {
    constructor() {
        this.init();
    }

    async init() {
        await this.loadFeaturedProducts();
        this.bindEvents();
    }

    async loadFeaturedProducts() {
        try {
            const productsGrid = document.getElementById('featured-products');
            if (!productsGrid) return;

            // Show loading
            productsGrid.innerHTML = '<div class="spinner"></div>';

            // Fetch products from store
            if (window.store) {
                await window.store.fetchProducts();
                const products = window.store.getState().products.slice(0, 3); // Get first 3 products
                
                productsGrid.innerHTML = products.map(product => `
                    <div class="product-card" data-id="${product.id}">
                        <div class="product-image">
                            <img src="assets/images/products/${product.image}" alt="${product.name}" onerror="this.src='assets/images/placeholder-product.jpg'">
                        </div>
                        <div class="product-info">
                            <h3 class="product-name">${product.name}</h3>
                            <p class="product-category">${product.category}</p>
                            <p class="product-description">${product.description}</p>
                            <div class="product-price">${this.formatPrice(product.price)}</div>
                            <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}">
                                <i class="fas fa-cart-plus"></i>
                                Add to Cart
                            </button>
                        </div>
                    </div>
                `).join('');

                // Bind add to cart events
                this.bindAddToCartEvents();
            }
        } catch (error) {
            console.error('Failed to load featured products:', error);
            const productsGrid = document.getElementById('featured-products');
            if (productsGrid) {
                productsGrid.innerHTML = '<p class="error-message">Failed to load products. Please try again later.</p>';
            }
        }
    }

    bindEvents() {
        // Bind quick action cards
        document.querySelectorAll('.quick-action-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const action = e.currentTarget.querySelector('h3').textContent;
                this.trackQuickAction(action);
            });
        });

        // Bind health tool cards
        document.querySelectorAll('.tool-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const tool = e.currentTarget.querySelector('h3').textContent;
                this.openHealthTool(tool);
            });
        });
    }

    bindAddToCartEvents() {
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.target.getAttribute('data-id');
                this.addToCart(productId);
            });
        });
    }

    addToCart(productId) {
        if (window.store) {
            const products = window.store.getState().products;
            const product = products.find(p => p.id == productId);
            
            if (product) {
                window.store.addToCart(product);
                
                // Show success notification
                if (window.showNotification) {
                    window.showNotification(`${product.name} added to cart!`, 'success');
                }
                
                // Update button state
                const btn = document.querySelector(`[data-id="${productId}"]`);
                if (btn) {
                    btn.innerHTML = '<i class="fas fa-check"></i> Added to Cart';
                    btn.disabled = true;
                    setTimeout(() => {
                        btn.innerHTML = '<i class="fas fa-cart-plus"></i> Add to Cart';
                        btn.disabled = false;
                    }, 2000);
                }
            }
        }
    }

    formatPrice(price) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    }

    trackQuickAction(action) {
        console.log(`Quick action performed: ${action}`);
        // In a real app, this would send to analytics
    }

    openHealthTool(toolName) {
        const tools = {
            'BMI Calculator': this.openBMICalculator,
            'Dosage Calculator': this.openDosageCalculator,
            'Drug Interactions': this.openInteractionChecker
        };

        if (tools[toolName]) {
            tools[toolName].call(this);
        }
    }

    openBMICalculator() {
        alert('BMI Calculator would open here. In a real implementation, this would open a modal with the calculator.');
        // Implementation for BMI calculator
    }

    openDosageCalculator() {
        alert('Dosage Calculator would open here.');
        // Implementation for dosage calculator
    }

    openInteractionChecker() {
        alert('Drug Interaction Checker would open here.');
        // Implementation for interaction checker
    }
}

// Initialize home page when loaded
window.addEventListener('pageLoaded', (e) => {
    if (e.detail.page === 'home') {
        new HomePage();
    }
});

// Global functions for HTML onclick handlers
window.initChat = function() {
    if (window.store) {
        window.store.toggleChat();
    }
};

window.openBMICalculator = function() {
    new HomePage().openBMICalculator();
};

window.openDosageCalculator = function() {
    new HomePage().openDosageCalculator();
};

window.openInteractionChecker = function() {
    new HomePage().openInteractionChecker();
};