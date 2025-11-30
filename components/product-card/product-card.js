// Product Card Component
class ProductCardComponent {
    constructor(product) {
        this.product = product;
        this.element = null;
        this.init();
    }

    init() {
        this.createElement();
        this.bindEvents();
    }

    createElement() {
        const template = this.getTemplate();
        this.element = this.parseTemplate(template);
    }

    getTemplate() {
        return `
            <div class="product-card" data-product-id="${this.product.id}">
                ${this.product.isPrescription ? '<span class="product-badge prescription">Rx</span>' : ''}
                ${this.product.onSale ? '<span class="product-badge sale">Sale</span>' : ''}
                ${!this.product.inStock ? '<span class="product-badge out-of-stock">Out of Stock</span>' : ''}
                
                <div class="product-image">
                    <img src="assets/images/products/${this.product.image}" alt="${this.product.name}" 
                         onerror="this.src='assets/images/placeholder-product.jpg'">
                </div>
                
                <div class="product-info">
                    <h3 class="product-name">${this.product.name}</h3>
                    <p class="product-category">${this.formatCategory(this.product.category)}</p>
                    <p class="product-description">${this.product.description}</p>
                    
                    ${this.product.rating ? `
                        <div class="product-rating">
                            <div class="rating-stars">
                                ${this.generateStarRating(this.product.rating)}
                            </div>
                            <span class="rating-value">${this.product.rating}</span>
                            ${this.product.reviewCount ? `
                                <span class="review-count">(${this.product.reviewCount})</span>
                            ` : ''}
                        </div>
                    ` : ''}
                    
                    <div class="product-price">
                        ${this.product.originalPrice ? `
                            <span class="original-price">${this.formatPrice(this.product.originalPrice)}</span>
                        ` : ''}
                        <span class="current-price">${this.formatPrice(this.product.price)}</span>
                    </div>
                    
                    <div class="product-meta">
                        <div class="stock-status ${this.getStockStatusClass()}">
                            <i class="fas ${this.getStockIcon()}"></i>
                            ${this.getStockText()}
                        </div>
                        ${this.product.shipping ? `
                            <div class="shipping-info">
                                <i class="fas fa-shipping-fast"></i>
                                ${this.product.shipping}
                            </div>
                        ` : ''}
                    </div>
                    
                    <div class="product-actions">
                        <button class="btn btn-primary add-to-cart" 
                                data-product-id="${this.product.id}"
                                ${!this.product.inStock ? 'disabled' : ''}>
                            <i class="fas fa-cart-plus"></i>
                            ${this.product.inStock ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                        <button class="btn btn-outline quick-view" data-product-id="${this.product.id}">
                            <i class="fas fa-eye"></i>
                            View
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    parseTemplate(template) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = template;
        return tempDiv.firstElementChild;
    }

    bindEvents() {
        if (!this.element) return;

        // Add to cart button
        const addToCartBtn = this.element.querySelector('.add-to-cart');
        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', () => this.addToCart());
        }

        // Quick view button
        const quickViewBtn = this.element.querySelector('.quick-view');
        if (quickViewBtn) {
            quickViewBtn.addEventListener('click', () => this.quickView());
        }

        // Click on card (excluding buttons)
        this.element.addEventListener('click', (e) => {
            if (!e.target.closest('button')) {
                this.showProductDetails();
            }
        });
    }

    addToCart() {
        if (!this.product.inStock) return;

        if (window.store) {
            window.store.addToCart(this.product);
            
            if (window.showNotification) {
                window.showNotification(`${this.product.name} added to cart!`, 'success');
            }

            // Update button state
            const btn = this.element.querySelector('.add-to-cart');
            if (btn) {
                const originalHTML = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i> Added!';
                btn.disabled = true;
                
                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                    btn.disabled = false;
                }, 2000);
            }
        }
    }

    quickView() {
        // Dispatch event for product quick view
        const event = new CustomEvent('productQuickView', {
            detail: { product: this.product }
        });
        window.dispatchEvent(event);
    }

    showProductDetails() {
        // Dispatch event for product details
        const event = new CustomEvent('productDetails', {
            detail: { product: this.product }
        });
        window.dispatchEvent(event);
    }

    // Utility methods
    formatPrice(price) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    }

    formatCategory(category) {
        const categoryMap = {
            'prescription': 'Prescription',
            'otc': 'Over-the-Counter',
            'vitamins': 'Vitamins & Supplements',
            'personal-care': 'Personal Care',
            'medical-devices': 'Medical Devices',
            'first-aid': 'First Aid',
            'diabetes-care': 'Diabetes Care'
        };
        return categoryMap[category] || category;
    }

    generateStarRating(rating) {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        for (let i = 1; i <= 5; i++) {
            if (i <= fullStars) {
                stars.push('<i class="fas fa-star rating-star filled"></i>');
            } else if (i === fullStars + 1 && hasHalfStar) {
                stars.push('<i class="fas fa-star-half-alt rating-star filled"></i>');
            } else {
                stars.push('<i class="far fa-star rating-star"></i>');
            }
        }

        return stars.join('');
    }

    getStockStatusClass() {
        if (!this.product.inStock) return 'out-of-stock';
        if (this.product.stockQuantity < 10) return 'low-stock';
        return 'in-stock';
    }

    getStockIcon() {
        if (!this.product.inStock) return 'fa-times-circle';
        if (this.product.stockQuantity < 10) return 'fa-exclamation-triangle';
        return 'fa-check-circle';
    }

    getStockText() {
        if (!this.product.inStock) return 'Out of Stock';
        if (this.product.stockQuantity < 10) return 'Low Stock';
        return 'In Stock';
    }

    // Public methods
    render(container) {
        if (container && this.element) {
            container.appendChild(this.element);
        }
        return this.element;
    }

    update(product) {
        this.product = { ...this.product, ...product };
        const newElement = this.parseTemplate(this.getTemplate());
        if (this.element.parentNode) {
            this.element.parentNode.replaceChild(newElement, this.element);
        }
        this.element = newElement;
        this.bindEvents();
    }

    destroy() {
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
    }
}

// Factory function for creating product cards
export function createProductCard(product, container = null) {
    const card = new ProductCardComponent(product);
    if (container) {
        card.render(container);
    }
    return card;
}

// Batch creation
export function createProductCards(products, container) {
    return products.map(product => createProductCard(product, container));
}

// Export for global use
window.ProductCard = ProductCardComponent;
window.createProductCard = createProductCard;