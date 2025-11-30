// Modal Component Functionality
class ModalComponent {
    constructor() {
        this.currentModal = null;
        this.init();
    }

    init() {
        this.createModalElement();
        this.bindEvents();
    }

    createModalElement() {
        // Modal backdrop will be created when needed
    }

    bindEvents() {
        // Events are bound when modal is shown
    }

    show(options = {}) {
        const {
            title = '',
            content = '',
            footer = '',
            size = 'md',
            variant = '',
            onClose = null,
            closeOnBackdrop = true,
            closeOnEscape = true
        } = options;

        // Create or get modal backdrop
        let backdrop = document.getElementById('modal-backdrop');
        if (!backdrop) {
            backdrop = this.createBackdrop();
        }

        // Set modal content
        this.setModalContent(backdrop, { title, content, footer, size, variant });

        // Show modal
        backdrop.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Store current modal info
        this.currentModal = {
            backdrop,
            onClose,
            closeOnBackdrop,
            closeOnEscape
        };

        // Bind events
        this.bindModalEvents();

        // Focus trap
        this.trapFocus(backdrop);

        return this;
    }

    createBackdrop() {
        const backdrop = document.createElement('div');
        backdrop.id = 'modal-backdrop';
        backdrop.className = 'modal-backdrop';
        backdrop.innerHTML = `
            <div class="modal-container">
                <div class="modal" id="modal">
                    <div class="modal-header">
                        <h3 class="modal-title" id="modal-title"></h3>
                        <button class="modal-close" id="modal-close">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body" id="modal-body"></div>
                    <div class="modal-footer" id="modal-footer"></div>
                </div>
            </div>
        `;
        document.body.appendChild(backdrop);
        return backdrop;
    }

    setModalContent(backdrop, { title, content, footer, size, variant }) {
        const modal = backdrop.querySelector('.modal');
        const titleEl = backdrop.querySelector('#modal-title');
        const bodyEl = backdrop.querySelector('#modal-body');
        const footerEl = backdrop.querySelector('#modal-footer');

        // Set size and variant
        modal.className = 'modal';
        if (size) modal.classList.add(`modal-${size}`);
        if (variant) modal.classList.add(`modal-${variant}`);

        // Set content
        titleEl.textContent = title;
        
        if (typeof content === 'string') {
            bodyEl.innerHTML = content;
        } else if (content instanceof HTMLElement) {
            bodyEl.innerHTML = '';
            bodyEl.appendChild(content);
        }

        if (footer) {
            if (typeof footer === 'string') {
                footerEl.innerHTML = footer;
            } else if (footer instanceof HTMLElement) {
                footerEl.innerHTML = '';
                footerEl.appendChild(footer);
            }
        } else {
            footerEl.innerHTML = '';
        }
    }

    bindModalEvents() {
        if (!this.currentModal) return;

        const { backdrop, closeOnBackdrop, closeOnEscape } = this.currentModal;

        // Close button
        const closeBtn = backdrop.querySelector('#modal-close');
        if (closeBtn) {
            closeBtn.onclick = () => this.hide();
        }

        // Backdrop click
        if (closeOnBackdrop) {
            backdrop.onclick = (e) => {
                if (e.target === backdrop) {
                    this.hide();
                }
            };
        }

        // Escape key
        if (closeOnEscape) {
            this.escapeHandler = (e) => {
                if (e.key === 'Escape') {
                    this.hide();
                }
            };
            document.addEventListener('keydown', this.escapeHandler);
        }
    }

    hide() {
        if (!this.currentModal) return;

        const { backdrop, onClose } = this.currentModal;

        // Hide modal
        backdrop.classList.remove('active');
        document.body.style.overflow = '';

        // Remove escape handler
        if (this.escapeHandler) {
            document.removeEventListener('keydown', this.escapeHandler);
            this.escapeHandler = null;
        }

        // Call onClose callback
        if (onClose && typeof onClose === 'function') {
            onClose();
        }

        this.currentModal = null;

        // Remove backdrop after animation
        setTimeout(() => {
            if (backdrop.parentNode && !backdrop.classList.contains('active')) {
                backdrop.parentNode.removeChild(backdrop);
            }
        }, 300);
    }

    trapFocus(backdrop) {
        const focusableElements = backdrop.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length > 0) {
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            backdrop.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    if (e.shiftKey) {
                        if (document.activeElement === firstElement) {
                            e.preventDefault();
                            lastElement.focus();
                        }
                    } else {
                        if (document.activeElement === lastElement) {
                            e.preventDefault();
                            firstElement.focus();
                        }
                    }
                }
            });

            firstElement.focus();
        }
    }

    // Convenience methods
    alert(message, title = 'Alert') {
        return this.show({
            title,
            content: `<p>${message}</p>`,
            footer: '<button class="btn btn-primary" data-action="close">OK</button>'
        });
    }

    confirm(message, title = 'Confirm') {
        return new Promise((resolve) => {
            this.show({
                title,
                content: `<p>${message}</p>`,
                footer: `
                    <button class="btn btn-outline" data-action="cancel">Cancel</button>
                    <button class="btn btn-primary" data-action="confirm">Confirm</button>
                `,
                onClose: () => resolve(false)
            });

            // Handle button clicks
            const backdrop = document.getElementById('modal-backdrop');
            backdrop.addEventListener('click', (e) => {
                if (e.target.dataset.action === 'confirm') {
                    this.hide();
                    resolve(true);
                } else if (e.target.dataset.action === 'cancel') {
                    this.hide();
                    resolve(false);
                }
            });
        });
    }

    prompt(message, defaultValue = '', title = 'Prompt') {
        return new Promise((resolve) => {
            this.show({
                title,
                content: `
                    <p>${message}</p>
                    <div class="form-group">
                        <input type="text" class="form-control" id="modal-prompt-input" value="${defaultValue}">
                    </div>
                `,
                footer: `
                    <button class="btn btn-outline" data-action="cancel">Cancel</button>
                    <button class="btn btn-primary" data-action="submit">Submit</button>
                `,
                onClose: () => resolve(null)
            });

            const backdrop = document.getElementById('modal-backdrop');
            const input = backdrop.querySelector('#modal-prompt-input');

            backdrop.addEventListener('click', (e) => {
                if (e.target.dataset.action === 'submit') {
                    this.hide();
                    resolve(input.value);
                } else if (e.target.dataset.action === 'cancel') {
                    this.hide();
                    resolve(null);
                }
            });

            // Enter key to submit
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.hide();
                    resolve(input.value);
                }
            });

            input.focus();
            input.select();
        });
    }
}

// Create and export singleton instance
const modal = new ModalComponent();
window.modal = modal;
export default modal;