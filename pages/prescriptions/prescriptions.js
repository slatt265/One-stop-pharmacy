// Prescriptions Page Functionality
class PrescriptionsPage {
    constructor() {
        this.currentPrescriptions = [];
        this.init();
    }

    async init() {
        await this.loadPrescriptions();
        this.bindEvents();
        this.setupFileUpload();
    }

    async loadPrescriptions() {
        try {
            const prescriptionList = document.getElementById('prescription-list');
            const emptyState = document.getElementById('empty-prescriptions');
            
            if (!prescriptionList) return;

            // Show loading
            prescriptionList.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Loading your prescriptions...</p></div>';

            // Fetch prescriptions from store
            if (window.store) {
                await window.store.fetchPrescriptions();
                this.currentPrescriptions = window.store.getState().prescriptions;
                
                this.displayPrescriptions();
            }
        } catch (error) {
            console.error('Failed to load prescriptions:', error);
            this.showError('Failed to load prescriptions. Please try again later.');
        }
    }

    displayPrescriptions() {
        const prescriptionList = document.getElementById('prescription-list');
        const emptyState = document.getElementById('empty-prescriptions');
        
        if (!prescriptionList || !emptyState) return;

        if (this.currentPrescriptions.length === 0) {
            prescriptionList.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        prescriptionList.style.display = 'flex';
        emptyState.style.display = 'none';

        prescriptionList.innerHTML = this.currentPrescriptions.map(prescription => `
            <div class="prescription-item">
                <div class="prescription-header">
                    <div class="prescription-info">
                        <h4>${prescription.medication}</h4>
                        <div class="prescription-meta">
                            <span><strong>RX#:</strong> ${prescription.id}</span>
                            <span><strong>Doctor:</strong> ${prescription.doctor}</span>
                            <span><strong>Last Filled:</strong> ${this.formatDate(prescription.dateFilled)}</span>
                        </div>
                    </div>
                    <div class="prescription-status status-${this.getStatusClass(prescription.status)}">
                        ${prescription.status}
                    </div>
                </div>

                <div class="prescription-details">
                    <div class="detail-item">
                        <span class="detail-label">Refills Remaining</span>
                        <span class="detail-value">${prescription.refillsLeft}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Next Refill Available</span>
                        <span class="detail-value">${this.calculateNextRefillDate(prescription.dateFilled)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Pharmacy</span>
                        <span class="detail-value">MediCare+ Main</span>
                    </div>
                </div>

                <div class="prescription-footer">
                    <div class="refill-info">
                        ${prescription.refillsLeft > 0 ? 
                            `${prescription.refillsLeft} refill${prescription.refillsLeft !== 1 ? 's' : ''} available` :
                            'No refills remaining'
                        }
                    </div>
                    <div class="prescription-actions-small">
                        ${prescription.refillsLeft > 0 ? `
                            <button class="btn btn-primary btn-sm" onclick="prescriptionsPage.requestRefill('${prescription.id}')">
                                Request Refill
                            </button>
                        ` : `
                            <button class="btn btn-outline btn-sm" onclick="prescriptionsPage.contactDoctor('${prescription.id}')">
                                Contact Doctor
                            </button>
                        `}
                        <button class="btn btn-outline btn-sm" onclick="prescriptionsPage.viewDetails('${prescription.id}')">
                            View Details
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    getStatusClass(status) {
        const statusMap = {
            'Ready for Pickup': 'ready',
            'In Progress': 'pending',
            'Refill Required': 'refill',
            'Pending Insurance': 'pending',
            'Ready for Pickup': 'ready'
        };
        return statusMap[status] || 'pending';
    }

    calculateNextRefillDate(lastFilledDate) {
        const lastFilled = new Date(lastFilledDate);
        const nextRefill = new Date(lastFilled);
        nextRefill.setDate(nextRefill.getDate() + 28); // 28 days for most prescriptions
        
        return this.formatDate(nextRefill.toISOString().split('T')[0]);
    }

    formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    }

    bindEvents() {
        // Form submissions
        const refillForm = document.getElementById('refill-form');
        const transferForm = document.getElementById('transfer-form');
        const uploadForm = document.getElementById('upload-form');

        if (refillForm) {
            refillForm.addEventListener('submit', (e) => this.handleRefillSubmit(e));
        }
        if (transferForm) {
            transferForm.addEventListener('submit', (e) => this.handleTransferSubmit(e));
        }
        if (uploadForm) {
            uploadForm.addEventListener('submit', (e) => this.handleUploadSubmit(e));
        }

        // Modal close events
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    modal.style.display = 'none';
                }
            });
        });

        // Close modals on outside click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });
    }

    setupFileUpload() {
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('prescription-file');

        if (!uploadArea || !fileInput) return;

        // Click to upload
        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileSelect(files[0]);
            }
        });

        // File input change
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileSelect(e.target.files[0]);
            }
        });
    }

    handleFileSelect(file) {
        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
        if (!validTypes.includes(file.type)) {
            this.showNotification('Please select a JPG, PNG, or PDF file.', 'error');
            return;
        }

        // Validate file size (5MB max)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            this.showNotification('File size must be less than 5MB.', 'error');
            return;
        }

        // Display uploaded file
        this.displayUploadedFile(file);
    }

    displayUploadedFile(file) {
        const uploadedFiles = document.getElementById('uploaded-files');
        const fileName = document.getElementById('uploaded-file-name');
        const uploadArea = document.getElementById('upload-area');

        if (uploadedFiles && fileName) {
            fileName.textContent = file.name;
            uploadedFiles.style.display = 'block';
            uploadArea.style.display = 'none';
        }
    }

    removeUploadedFile() {
        const uploadedFiles = document.getElementById('uploaded-files');
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('prescription-file');

        if (uploadedFiles && uploadArea && fileInput) {
            uploadedFiles.style.display = 'none';
            uploadArea.style.display = 'block';
            fileInput.value = '';
        }
    }

    // Modal Management
    showRefillForm() {
        this.showModal('refill-modal');
    }

    showTransferForm() {
        this.showModal('transfer-modal');
    }

    showUploadForm() {
        this.showModal('upload-modal');
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }

    // Form Handlers
    async handleRefillSubmit(e) {
        e.preventDefault();
        
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            this.showNotification('Refill request submitted successfully!', 'success');
            this.closeModal('refill-modal');
            
            // Refresh prescriptions
            this.loadPrescriptions();
            
        } catch (error) {
            this.showNotification('Failed to submit refill request. Please try again.', 'error');
        }
    }

    async handleTransferSubmit(e) {
        e.preventDefault();
        
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            this.showNotification('Transfer request submitted! We will contact you within 24 hours.', 'success');
            this.closeModal('transfer-modal');
            
        } catch (error) {
            this.showNotification('Failed to submit transfer request. Please try again.', 'error');
        }
    }

    async handleUploadSubmit(e) {
        e.preventDefault();
        
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            this.showNotification('Prescription uploaded successfully! We will process it within 2 hours.', 'success');
            this.closeModal('upload-modal');
            this.removeUploadedFile();
            
        } catch (error) {
            this.showNotification('Failed to upload prescription. Please try again.', 'error');
        }
    }

    // Action Methods
    async syncPrescriptions() {
        try {
            this.showNotification('Syncing prescriptions...', 'info');
            await this.loadPrescriptions();
            this.showNotification('Prescriptions synced successfully!', 'success');
        } catch (error) {
            this.showNotification('Failed to sync prescriptions.', 'error');
        }
    }

    checkStatus() {
        const rxNumber = document.getElementById('rx-number').value.trim();
        
        if (!rxNumber) {
            this.showNotification('Please enter a prescription number.', 'warning');
            return;
        }

        // Simulate status check
        const statuses = ['Ready for Pickup', 'In Progress', 'Pending Insurance'];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        
        this.showNotification(`Prescription ${rxNumber} status: ${randomStatus}`, 'info');
    }

    requestRefill(prescriptionId) {
        const prescription = this.currentPrescriptions.find(p => p.id === prescriptionId);
        if (prescription) {
            this.showNotification(`Refill requested for ${prescription.medication}`, 'success');
            
            // Update local state
            const updatedPrescriptions = this.currentPrescriptions.map(p => 
                p.id === prescriptionId ? { ...p, status: 'In Progress' } : p
            );
            this.currentPrescriptions = updatedPrescriptions;
            this.displayPrescriptions();
        }
    }

    contactDoctor(prescriptionId) {
        const prescription = this.currentPrescriptions.find(p => p.id === prescriptionId);
        if (prescription) {
            this.showNotification(`Contacting Dr. ${prescription.doctor.split(' ')[1]} for ${prescription.medication} refill authorization.`, 'info');
        }
    }

    viewDetails(prescriptionId) {
        const prescription = this.currentPrescriptions.find(p => p.id === prescriptionId);
        if (prescription) {
            this.showNotification(`Showing details for ${prescription.medication}`, 'info');
            // In a real app, this would open a detailed view modal
        }
    }

    callPharmacy() {
        this.showNotification('Calling MediCare+ Pharmacy at (555) 123-HEALTH', 'info');
        // In a real app, this would initiate a phone call
    }

    requestCallback() {
        this.showNotification('Callback request submitted. We will call you within 30 minutes.', 'success');
    }

    // Utility Methods
    showNotification(message, type) {
        if (window.showNotification) {
            window.showNotification(message, type);
        } else {
            alert(message); // Fallback
        }
    }

    showError(message) {
        const prescriptionList = document.getElementById('prescription-list');
        if (prescriptionList) {
            prescriptionList.innerHTML = `
                <div class="error-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Something went wrong</h3>
                    <p>${message}</p>
                    <button class="btn btn-primary" onclick="prescriptionsPage.loadPrescriptions()">
                        Try Again
                    </button>
                </div>
            `;
        }
    }
}

// Initialize prescriptions page when loaded
window.addEventListener('pageLoaded', (e) => {
    if (e.detail.page === 'prescriptions') {
        window.prescriptionsPage = new PrescriptionsPage();
    }
});