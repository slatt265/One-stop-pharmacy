// Search Bar Component
class SearchBarComponent {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            placeholder: 'Search medications, products...',
            minLength: 2,
            debounceDelay: 300,
            maxResults: 10,
            onSearch: null,
            onSelect: null,
            ...options
        };
        
        this.currentQuery = '';
        this.isLoading = false;
        this.results = [];
        this.init();
    }

    init() {
        this.render();
        this.bindEvents();
    }

    render() {
        this.container.innerHTML = `
            <div class="search-bar" id="search-bar">
                <div class="search-container">
                    <i class="fas fa-search search-icon"></i>
                    <input type="text" 
                           class="search-input" 
                           id="search-input"
                           placeholder="${this.options.placeholder}"
                           aria-label="Search products">
                    <button class="search-clear" id="search-clear" aria-label="Clear search">
                        <i class="fas fa-times"></i>
                    </button>
                    <button class="search-submit" id="search-submit" aria-label="Submit search">
                        <i class="fas fa-arrow-right"></i>
                    </button>
                </div>
                
                <div class="search-results" id="search-results">
                    <div class="search-no-results" style="display: none;">
                        <i class="fas fa-search"></i>
                        <p>No results found</p>
                    </div>
                    <div class="search-loading" style="display: none;">
                        <div class="spinner"></div>
                        <p>Searching...</p>
                    </div>
                    <div class="search-results-list" id="search-results-list"></div>
                </div>
            </div>
        `;

        this.elements = {
            searchBar: this.container.querySelector('#search-bar'),
            searchInput: this.container.querySelector('#search-input'),
            searchClear: this.container.querySelector('#search-clear'),
            searchSubmit: this.container.querySelector('#search-submit'),
            searchResults: this.container.querySelector('#search-results'),
            noResults: this.container.querySelector('.search-no-results'),
            loading: this.container.querySelector('.search-loading'),
            resultsList: this.container.querySelector('#search-results-list')
        };
    }

    bindEvents() {
        // Input events
        this.elements.searchInput.addEventListener('input', 
            this.debounce((e) => this.handleInput(e), this.options.debounceDelay)
        );

        this.elements.searchInput.addEventListener('focus', () => this.showResults());
        this.elements.searchInput.addEventListener('keydown', (e) => this.handleKeydown(e));

        // Clear button
        this.elements.searchClear.addEventListener('click', () => this.clearSearch());

        // Submit button
        this.elements.searchSubmit.addEventListener('click', () => this.performSearch());

        // Click outside to close results
        document.addEventListener('click', (e) => {
            if (!this.elements.searchBar.contains(e.target)) {
                this.hideResults();
            }
        });
    }

    handleInput(e) {
        const query = e.target.value.trim();
        this.currentQuery = query;

        // Update clear button visibility
        this.updateClearButton();

        if (query.length >= this.options.minLength) {
            this.performSearch();
        } else {
            this.hideResults();
        }
    }

    handleKeydown(e) {
        switch (e.key) {
            case 'Enter':
                e.preventDefault();
                this.performSearch();
                break;
            case 'Escape':
                this.hideResults();
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.focusFirstResult();
                break;
        }
    }

    async performSearch() {
        if (this.currentQuery.length < this.options.minLength) {
            this.hideResults();
            return;
        }

        this.showLoading();
        this.isLoading = true;

        try {
            // Call custom search function or use default
            if (this.options.onSearch) {
                this.results = await this.options.onSearch(this.currentQuery);
            } else {
                this.results = await this.defaultSearch(this.currentQuery);
            }

            this.displayResults();
        } catch (error) {
            console.error('Search failed:', error);
            this.showError('Search failed. Please try again.');
        } finally {
            this.hideLoading();
            this.isLoading = false;
        }
    }

    async defaultSearch(query) {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));

        // Get products from store or use mock data
        let products = [];
        if (window.store) {
            products = window.store.getState().products || [];
        }

        // Simple search implementation
        const searchTerm = query.toLowerCase();
        return products.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm)
        ).slice(0, this.options.maxResults);
    }

    displayResults() {
        if (!this.elements.resultsList) return;

        if (this.results.length === 0) {
            this.showNoResults();
            return;
        }

        this.elements.resultsList.innerHTML = this.results.map(result => `
            <div class="search-result-item" data-id="${result.id}">
                <div class="search-result-image">
                    ${result.image ? 
                        `<img src="assets/images/products/${result.image}" alt="${result.name}" 
                              onerror="this.parentNode.innerHTML='<i class=\"fas fa-pills\"></i>'">` :
                        '<i class="fas fa-pills"></i>'
                    }
                </div>
                <div class="search-result-content">
                    <div class="search-result-title">${result.name}</div>
                    <div class="search-result-category">${this.formatCategory(result.category)}</div>
                </div>
                <div class="search-result-price">${this.formatPrice(result.price)}</div>
                <div class="search-result-actions">
                    <button class="btn btn-sm btn-outline quick-view-btn" data-id="${result.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-primary add-to-cart-btn" 
                            data-id="${result.id}"
                            ${!result.inStock ? 'disabled' : ''}>
                        <i class="fas fa-cart-plus"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Bind result item events
        this.bindResultEvents();

        this.showResults();
    }

    bindResultEvents() {
        // Result item click
        this.elements.resultsList.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('button')) {
                    this.selectResult(item.dataset.id);
                }
            });
        });

        // Quick view buttons
        this.elements.resultsList.querySelectorAll('.quick-view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.quickView(btn.dataset.id);
            });
        });

        // Add to cart buttons
        this.elements.resultsList.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.addToCart(btn.dataset.id);
            });
        });
    }

    selectResult(resultId) {
        const result = this.results.find(r => r.id == resultId);
        if (result) {
            if (this.options.onSelect) {
                this.options.onSelect(result);
            }
            this.hideResults();
            this.elements.searchInput.value = result.name;
            this.updateClearButton();
        }
    }

    quickView(productId) {
        const product = this.results.find(r => r.id == productId);
        if (product) {
            // Dispatch quick view event
            const event = new CustomEvent('productQuickView', {
                detail: { product }
            });
            window.dispatchEvent(event);
            this.hideResults();
        }
    }

    addToCart(productId) {
        const product = this.results.find(r => r.id == productId);
        if (product && window.store) {
            window.store.addToCart(product);
            
            if (window.showNotification) {
                window.showNotification(`${product.name} added to cart!`, 'success');
            }
            
            this.hideResults();
        }
    }

    // UI Methods
    showResults() {
        if (this.elements.searchResults) {
            this.elements.searchResults.classList.add('active');
        }
    }

    hideResults() {
        if (this.elements.searchResults) {
            this.elements.searchResults.classList.remove('active');
        }
    }

    showLoading() {
        this.hideResults();
        if (this.elements.loading) {
            this.elements.loading.style.display = 'block';
        }
        this.showResults();
    }

    hideLoading() {
        if (this.elements.loading) {
            this.elements.loading.style.display = 'none';
        }
    }

    showNoResults() {
        this.hideLoading();
        if (this.elements.noResults) {
            this.elements.noResults.style.display = 'block';
        }
        if (this.elements.resultsList) {
            this.elements.resultsList.innerHTML = '';
        }
        this.showResults();
    }

    hideNoResults() {
        if (this.elements.noResults) {
            this.elements.noResults.style.display = 'none';
        }
    }

    updateClearButton() {
        if (this.elements.searchClear) {
            const hasValue = this.elements.searchInput.value.length > 0;
            this.elements.searchClear.classList.toggle('visible', hasValue);
        }
    }

    clearSearch() {
        this.elements.searchInput.value = '';
        this.currentQuery = '';
        this.updateClearButton();
        this.hideResults();
        this.elements.searchInput.focus();
    }

    focusFirstResult() {
        const firstResult = this.elements.resultsList?.querySelector('.search-result-item');
        if (firstResult) {
            firstResult.focus();
        }
    }

    showError(message) {
        // Simple error display - could be enhanced with proper error state
        console.error('Search error:', message);
        this.showNoResults();
    }

    // Utility Methods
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
            'vitamins': 'Vitamins',
            'personal-care': 'Personal Care',
            'medical-devices': 'Medical Devices',
            'first-aid': 'First Aid',
            'diabetes-care': 'Diabetes Care'
        };
        return categoryMap[category] || category;
    }

    // Public Methods
    focus() {
        this.elements.searchInput.focus();
    }

    setValue(value) {
        this.elements.searchInput.value = value;
        this.currentQuery = value;
        this.updateClearButton();
    }

    getValue() {
        return this.elements.searchInput.value;
    }

    destroy() {
        // Clean up event listeners
        document.removeEventListener('click', this.handleClickOutside);
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
}

// Factory function
export function createSearchBar(container, options = {}) {
    return new SearchBarComponent(container, options);
}

// Export for global use
window.SearchBar = SearchBarComponent;
window.createSearchBar = createSearchBar;