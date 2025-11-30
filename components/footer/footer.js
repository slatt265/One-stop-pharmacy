// Footer Component Functionality
class FooterComponent {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
    }

    bindEvents() {
        // Newsletter form submission
        const newsletterForm = document.getElementById('newsletter-form');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleNewsletterSignup(newsletterForm);
            });
        }

        // Handle footer links with data-page attribute
        document.querySelectorAll('.footer-links a[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                if (window.router) {
                    window.router.navigateTo(page);
                }
            });
        });
    }

    async handleNewsletterSignup(form) {
        const emailInput = form.querySelector('input[type="email"]');
        const email = emailInput.value.trim();

        if (!this.validateEmail(email)) {
            this.showNewsletterMessage('Please enter a valid email address.', 'error');
            return;
        }

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<div class="spinner"></div>';
        submitBtn.disabled = true;

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Success
            this.showNewsletterMessage('Thank you for subscribing to our newsletter!', 'success');
            form.reset();
            
        } catch (error) {
            this.showNewsletterMessage('Failed to subscribe. Please try again.', 'error');
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showNewsletterMessage(message, type) {
        // Remove existing message
        const existingMessage = document.querySelector('.newsletter-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create new message
        const messageEl = document.createElement('div');
        messageEl.className = `newsletter-message newsletter-${type}`;
        messageEl.textContent = message;
        
        // Add styles if not already added
        this.ensureNewsletterStyles();

        // Insert after form
        const form = document.getElementById('newsletter-form');
        form.parentNode.insertBefore(messageEl, form.nextSibling);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.style.opacity = '0';
                setTimeout(() => {
                    if (messageEl.parentNode) {
                        messageEl.parentNode.removeChild(messageEl);
                    }
                }, 300);
            }
        }, 5000);
    }

    ensureNewsletterStyles() {
        if (!document.getElementById('newsletter-styles')) {
            const styles = `
                .newsletter-message {
                    padding: var(--space-sm);
                    border-radius: var(--radius-md);
                    margin-top: var(--space-sm);
                    font-weight: 500;
                    transition: opacity 0.3s ease;
                }
                
                .newsletter-success {
                    background: var(--success);
                    color: white;
                }
                
                .newsletter-error {
                    background: var(--danger);
                    color: white;
                }
            `;
            
            const styleSheet = document.createElement('style');
            styleSheet.id = 'newsletter-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        }
    }
}

// Initialize footer component when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FooterComponent();
});