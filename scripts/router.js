// Client-side Router
export function initRouter() {
    const router = {
        routes: {
            'home': { title: 'Home - MediCare+', page: 'home' },
            'products': { title: 'Products - MediCare+', page: 'products' },
            'prescriptions': { title: 'Prescriptions - MediCare+', page: 'prescriptions' },
            'health-info': { title: 'Health Information - MediCare+', page: 'health-info' },
            'patient-portal': { title: 'Patient Portal - MediCare+', page: 'patient-portal' }
        },
        
        init() {
            // Handle browser back/forward
            window.addEventListener('popstate', (e) => {
                this.handleRouteChange();
            });

            // Handle link clicks
            document.addEventListener('click', (e) => {
                const link = e.target.closest('a[data-page]');
                if (link) {
                    e.preventDefault();
                    const page = link.getAttribute('data-page');
                    this.navigateTo(page);
                }
            });

            // Handle hash changes
            window.addEventListener('hashchange', () => {
                this.handleHashRoute();
            });

            // Initial route handling
            this.handleInitialRoute();
        },

        handleInitialRoute() {
            if (window.location.hash) {
                this.handleHashRoute();
            } else {
                this.navigateTo('home', false);
            }
        },

        handleHashRoute() {
            const hash = window.location.hash.substring(1); // Remove #
            const route = this.routes[hash] || this.routes['home'];
            this.loadRoute(route);
        },

        navigateTo(page, addToHistory = true) {
            const route = this.routes[page];
            if (!route) {
                console.warn(`Route not found: ${page}`);
                return;
            }

            if (addToHistory) {
                window.history.pushState({ page }, '', `#${page}`);
            }

            this.loadRoute(route);
        },

        async loadRoute(route) {
            try {
                // Update page title
                document.title = route.title;

                // Load the page
                if (window.app && window.app.loadPage) {
                    await window.app.loadPage(route.page);
                }

                // Update active navigation
                this.updateActiveNav(route.page);

                // Scroll to top
                window.scrollTo(0, 0);

            } catch (error) {
                console.error('Failed to load route:', error);
                this.showErrorPage();
            }
        },

        updateActiveNav(activePage) {
            // Update desktop navigation
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('data-page') === activePage) {
                    link.classList.add('active');
                }
            });

            // Update mobile navigation
            document.querySelectorAll('.mobile-nav-link').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('data-page') === activePage) {
                    link.classList.add('active');
                }
            });
        },

        showErrorPage() {
            const mainContent = document.getElementById('main-content');
            if (mainContent) {
                mainContent.innerHTML = `
                    <div class="error-page">
                        <div class="error-content">
                            <i class="fas fa-exclamation-triangle"></i>
                            <h2>Page Not Found</h2>
                            <p>Sorry, the page you're looking for doesn't exist.</p>
                            <button class="btn btn-primary" onclick="router.navigateTo('home')">
                                Return to Home
                            </button>
                        </div>
                    </div>
                `;
            }
        }
    };

    window.router = router;
    return router;
}