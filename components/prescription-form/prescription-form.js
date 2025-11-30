// Prescription Form Component
class PrescriptionForm {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            type: 'refill', // 'refill', 'transfer', 'upload'
            patientData: null,
            onSubmit: null,
            onCancel: null,
            ...options
        };

        this.currentStep = 1;
        this.totalSteps = 4;
        this.formData = {};
        this.isSubmitting = false;
        
        this.init();
    }

    init() {
        this.render();
        this.bindEvents();
        this.loadStep(1);
    }

    render() {
        const formConfig = this.getFormConfig();
        
        this.container.innerHTML = `
            <div class="prescription-form-container prescription-${this.options.type}" data-form-type="${this.options.type}">
                <form class="prescription-form" id="prescription-form-${this.options.type}">
                    <!-- Form Header -->
                    <div class="form-header">
                        <h3 class="form-title">${formConfig.title}</h3>
                        <p class="form-description">${formConfig.description}</p>
                    </div>

                    <!-- Progress Steps -->
                    <div class="form-progress" id="form-progress-${this.options.type}">
                        <div class="progress-steps">
                            ${[1, 2, 3, 4].map(step => `
                                <div class="progress-step" data-step="${step}">
                                    <div class="step-number">${step}</div>
                                    <div class="step-label">${this.getStepLabel(step)}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Form Steps Container -->
                    <div class="form-steps" id="form-steps-${this.options.type}"></div>

                    <!-- Form Actions -->
                    <div class="form-actions">
                        <button type="button" class="btn btn-outline form-prev" id="form-prev-${this.options.type}">
                            <i class="fas fa-arrow-left"></i>
                            Previous
                        </button>
                        
                        <button type="button" class="btn btn-outline form-cancel" id="form-cancel-${this.options.type}">
                            Cancel
                        </button>
                        
                        <button type="button" class="btn btn-primary form-next" id="form-next-${this.options.type}">
                            Next
                            <i class="fas fa-arrow-right"></i>
                        </button>
                        
                        <button type="submit" class="btn btn-primary form-submit" id="form-submit-${this.options.type}">
                            <i class="fas fa-paper-plane"></i>
                            Submit ${formConfig.submitText}
                        </button>
                    </div>

                    <!-- Form Status -->
                    <div class="form-status" id="form-status-${this.options.type}">
                        <div class="status-message">
                            <i class="fas fa-spinner fa-spin"></i>
                            <span class="status-text">Processing your request...</span>
                        </div>
                    </div>
                </form>

                <!-- Form Success Modal -->
                <div class="form-success-modal" id="form-success-${this.options.type}">
                    <div class="success-content">
                        <div class="success-icon">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <h3 class="success-title">Success!</h3>
                        <p class="success-message" id="success-message-${this.options.type}"></p>
                        <div class="success-actions">
                            <button class="btn btn-primary success-close" data-form-type="${this.options.type}">
                                Close
                            </button>
                            <button class="btn btn-outline success-another" data-form-type="${this.options.type}">
                                Submit Another
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.elements = {
            form: this.container.querySelector(`#prescription-form-${this.options.type}`),
            progress: this.container.querySelector(`#form-progress-${this.options.type}`),
            steps: this.container.querySelector(`#form-steps-${this.options.type}`),
            prevBtn: this.container.querySelector(`#form-prev-${this.options.type}`),
            nextBtn: this.container.querySelector(`#form-next-${this.options.type}`),
            cancelBtn: this.container.querySelector(`#form-cancel-${this.options.type}`),
            submitBtn: this.container.querySelector(`#form-submit-${this.options.type}`),
            status: this.container.querySelector(`#form-status-${this.options.type}`),
            successModal: this.container.querySelector(`#form-success-${this.options.type}`),
            successMessage: this.container.querySelector(`#success-message-${this.options.type}`)
        };

        this.updateNavigation();
    }

    bindEvents() {
        // Navigation buttons
        this.elements.prevBtn.addEventListener('click', () => this.previousStep());
        this.elements.nextBtn.addEventListener('click', () => this.nextStep());
        this.elements.cancelBtn.addEventListener('click', () => this.cancelForm());
        this.elements.submitBtn.addEventListener('click', (e) => this.submitForm(e));

        // Form submission
        this.elements.form.addEventListener('submit', (e) => this.submitForm(e));

        // Success modal buttons
        const successClose = this.elements.successModal.querySelector('.success-close');
        const successAnother = this.elements.successModal.querySelector('.success-another');
        
        successClose.addEventListener('click', () => this.closeSuccessModal());
        successAnother.addEventListener('click', () => this.resetForm());
    }

    // Step Management
    loadStep(step) {
        this.currentStep = step;
        
        // Update progress
        this.updateProgress();
        
        // Load step content
        this.elements.steps.innerHTML = this.getStepContent(step);
        
        // Bind step-specific events
        this.bindStepEvents(step);
        
        // Update navigation
        this.updateNavigation();
        
        // Scroll to top
        this.elements.steps.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    getStepContent(step) {
        switch (step) {
            case 1:
                return this.getPatientInfoStep();
            case 2:
                return this.getPrescriptionInfoStep();
            case 3:
                return this.getPharmacyInfoStep();
            case 4:
                return this.getReviewStep();
            default:
                return '<p>Step content not available.</p>';
        }
    }

    getPatientInfoStep() {
        return `
            <div class="form-step" data-step="1">
                <div class="form-section">
                    <div class="section-header">
                        <h4 class="section-title">Patient Information</h4>
                        <p class="section-description">Please provide the patient's basic information.</p>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="patient-first-name-${this.options.type}">
                                First Name <span class="required">*</span>
                            </label>
                            <input type="text" 
                                   class="form-control" 
                                   id="patient-first-name-${this.options.type}"
                                   name="patientFirstName"
                                   value="${this.formData.patientFirstName || ''}"
                                   required>
                            <div class="form-error" id="error-patient-first-name-${this.options.type}"></div>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label" for="patient-last-name-${this.options.type}">
                                Last Name <span class="required">*</span>
                            </label>
                            <input type="text" 
                                   class="form-control" 
                                   id="patient-last-name-${this.options.type}"
                                   name="patientLastName"
                                   value="${this.formData.patientLastName || ''}"
                                   required>
                            <div class="form-error" id="error-patient-last-name-${this.options.type}"></div>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="patient-dob-${this.options.type}">
                                Date of Birth <span class="required">*</span>
                            </label>
                            <input type="date" 
                                   class="form-control" 
                                   id="patient-dob-${this.options.type}"
                                   name="patientDOB"
                                   value="${this.formData.patientDOB || ''}"
                                   required>
                            <div class="form-error" id="error-patient-dob-${this.options.type}"></div>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label" for="patient-phone-${this.options.type}">
                                Phone Number <span class="required">*</span>
                            </label>
                            <input type="tel" 
                                   class="form-control" 
                                   id="patient-phone-${this.options.type}"
                                   name="patientPhone"
                                   value="${this.formData.patientPhone || ''}"
                                   required>
                            <div class="form-error" id="error-patient-phone-${this.options.type}"></div>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="patient-email-${this.options.type}">
                            Email Address
                        </label>
                        <input type="email" 
                               class="form-control" 
                               id="patient-email-${this.options.type}"
                               name="patientEmail"
                               value="${this.formData.patientEmail || ''}">
                        <div class="form-hint">We'll send confirmation and updates to this email</div>
                    </div>
                </div>
                
                ${this.options.type === 'transfer' ? `
                    <div class="form-section">
                        <div class="section-header">
                            <h4 class="section-title">Current Pharmacy Information</h4>
                            <p class="section-description">Where is your prescription currently filled?</p>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label" for="current-pharmacy-${this.options.type}">
                                Pharmacy Name <span class="required">*</span>
                            </label>
                            <input type="text" 
                                   class="form-control" 
                                   id="current-pharmacy-${this.options.type}"
                                   name="currentPharmacy"
                                   value="${this.formData.currentPharmacy || ''}"
                                   required>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label" for="pharmacy-phone-${this.options.type}">
                                Pharmacy Phone <span class="required">*</span>
                            </label>
                            <input type="tel" 
                                   class="form-control" 
                                   id="pharmacy-phone-${this.options.type}"
                                   name="pharmacyPhone"
                                   value="${this.formData.pharmacyPhone || ''}"
                                   required>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    getPrescriptionInfoStep() {
        const isTransfer = this.options.type === 'transfer';
        const isUpload = this.options.type === 'upload';
        
        return `
            <div class="form-step" data-step="2">
                <div class="form-section">
                    <div class="section-header">
                        <h4 class="section-title">Prescription Information</h4>
                        <p class="section-description">
                            ${isTransfer ? 'Provide the prescription numbers you want to transfer' : 
                              isUpload ? 'Upload your prescription document' : 
                              'Enter your prescription details for refill'}
                        </p>
                    </div>
                    
                    ${isUpload ? this.getUploadSection() : this.getPrescriptionDetailsSection()}
                </div>
                
                ${isTransfer ? `
                    <div class="form-section">
                        <div class="section-header">
                            <h4 class="section-title">Multiple Prescriptions</h4>
                            <p class="section-description">You can transfer multiple prescriptions at once.</p>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Additional Prescription Numbers</label>
                            <textarea class="form-control" 
                                      id="additional-prescriptions-${this.options.type}"
                                      name="additionalPrescriptions"
                                      rows="3"
                                      placeholder="Enter additional prescription numbers, one per line">${this.formData.additionalPrescriptions || ''}</textarea>
                            <div class="form-hint">Enter one prescription number per line</div>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    getUploadSection() {
        return `
            <div class="file-upload-area" id="file-upload-${this.options.type}">
                <input type="file" 
                       class="file-input" 
                       id="prescription-file-${this.options.type}"
                       accept=".jpg,.jpeg,.png,.pdf"
                       multiple>
                
                <div class="file-upload-icon">
                    <i class="fas fa-file-prescription"></i>
                </div>
                
                <div class="file-upload-text">
                    <h4>Upload Your Prescription</h4>
                    <p>Drag and drop your files here or click to browse</p>
                </div>
                
                <button type="button" class="btn btn-outline">
                    Choose Files
                </button>
                
                <div class="file-requirements">
                    <small>Supported formats: JPG, PNG, PDF | Max file size: 5MB each</small>
                </div>
            </div>
            
            <div class="uploaded-files" id="uploaded-files-${this.options.type}">
                <!-- Uploaded files will appear here -->
            </div>
        `;
    }

    getPrescriptionDetailsSection() {
        const isTransfer = this.options.type === 'transfer';
        
        return `
            <div class="form-group">
                <label class="form-label" for="prescription-number-${this.options.type}">
                    Prescription Number <span class="required">*</span>
                </label>
                <input type="text" 
                       class="form-control" 
                       id="prescription-number-${this.options.type}"
                       name="prescriptionNumber"
                       value="${this.formData.prescriptionNumber || ''}"
                       placeholder="${isTransfer ? 'RX123456' : 'Enter your prescription number'}"
                       required>
                <div class="form-hint">Find this number on your prescription bottle or label</div>
            </div>
            
            <div class="form-group">
                <label class="form-label" for="medication-name-${this.options.type}">
                    Medication Name
                </label>
                <input type="text" 
                       class="form-control" 
                       id="medication-name-${this.options.type}"
                       name="medicationName"
                       value="${this.formData.medicationName || ''}"
                       placeholder="e.g., Lisinopril 10mg">
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label" for="doctor-name-${this.options.type}">
                        Prescribing Doctor
                    </label>
                    <input type="text" 
                           class="form-control" 
                           id="doctor-name-${this.options.type}"
                           name="doctorName"
                           value="${this.formData.doctorName || ''}"
                           placeholder="Dr. Smith">
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="refills-left-${this.options.type}">
                        Refills Remaining
                    </label>
                    <input type="number" 
                           class="form-control" 
                           id="refills-left-${this.options.type}"
                           name="refillsLeft"
                           value="${this.formData.refillsLeft || ''}"
                           min="0"
                           max="11"
                           placeholder="0">
                </div>
            </div>
        `;
    }

    getPharmacyInfoStep() {
        return `
            <div class="form-step" data-step="3">
                <div class="form-section">
                    <div class="section-header">
                        <h4 class="section-title">Pharmacy & Delivery Options</h4>
                        <p class="section-description">Choose how you'd like to receive your medication.</p>
                    </div>
                    
                    <div class="delivery-options">
                        <div class="delivery-option" data-option="pickup">
                            <div class="option-icon">
                                <i class="fas fa-store"></i>
                            </div>
                            <div class="option-title">Store Pickup</div>
                            <div class="option-description">Pick up at your preferred MediCare+ location</div>
                        </div>
                        
                        <div class="delivery-option" data-option="delivery">
                            <div class="option-icon">
                                <i class="fas fa-truck"></i>
                            </div>
                            <div class="option-title">Home Delivery</div>
                            <div class="option-description">Free delivery to your address</div>
                        </div>
                        
                        <div class="delivery-option" data-option="drive-thru">
                            <div class="option-icon">
                                <i class="fas fa-car"></i>
                            </div>
                            <div class="option-title">Drive-Thru</div>
                            <div class="option-description">Quick pickup without leaving your car</div>
                        </div>
                    </div>
                    
                    <div class="form-group" id="pharmacy-location-group-${this.options.type}" style="display: none;">
                        <label class="form-label" for="pharmacy-location-${this.options.type}">
                            Preferred Pharmacy Location
                        </label>
                        <select class="form-control" id="pharmacy-location-${this.options.type}" name="pharmacyLocation">
                            <option value="">Select a location</option>
                            <option value="main">Main Street Pharmacy</option>
                            <option value="downtown">Downtown Medical Center</option>
                            <option value="north">Northside Health Plaza</option>
                        </select>
                    </div>
                    
                    <div class="form-group" id="delivery-address-group-${this.options.type}" style="display: none;">
                        <label class="form-label" for="delivery-address-${this.options.type}">
                            Delivery Address
                        </label>
                        <textarea class="form-control" 
                                  id="delivery-address-${this.options.type}"
                                  name="deliveryAddress"
                                  rows="3"
                                  placeholder="Enter your complete delivery address">${this.formData.deliveryAddress || ''}</textarea>
                    </div>
                </div>
                
                <div class="form-section insurance-section">
                    <div class="section-header">
                        <h4 class="section-title">Insurance Information</h4>
                        <p class="section-description">Help us process your prescription with your insurance.</p>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Do you have insurance coverage?</label>
                        <div class="radio-group">
                            <div class="radio-item">
                                <input type="radio" 
                                       id="insurance-yes-${this.options.type}"
                                       name="hasInsurance" 
                                       value="yes"
                                       ${this.formData.hasInsurance === 'yes' ? 'checked' : ''}>
                                <label class="radio-label" for="insurance-yes-${this.options.type}">Yes</label>
                            </div>
                            <div class="radio-item">
                                <input type="radio" 
                                       id="insurance-no-${this.options.type}"
                                       name="hasInsurance" 
                                       value="no"
                                       ${this.formData.hasInsurance === 'no' ? 'checked' : ''}>
                                <label class="radio-label" for="insurance-no-${this.options.type}">No</label>
                            </div>
                        </div>
                    </div>
                    
                    <div class="insurance-info" id="insurance-details-${this.options.type}" style="display: none;">
                        <div class="form-group">
                            <label class="form-label" for="insurance-provider-${this.options.type}">
                                Insurance Provider
                            </label>
                            <input type="text" 
                                   class="form-control" 
                                   id="insurance-provider-${this.options.type}"
                                   name="insuranceProvider"
                                   value="${this.formData.insuranceProvider || ''}">
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label" for="member-id-${this.options.type}">
                                Member ID
                            </label>
                            <input type="text" 
                                   class="form-control" 
                                   id="member-id-${this.options.type}"
                                   name="memberId"
                                   value="${this.formData.memberId || ''}">
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getReviewStep() {
        const formConfig = this.getFormConfig();
        
        return `
            <div class="form-step" data-step="4">
                <div class="form-section review-section">
                    <div class="section-header">
                        <h4 class="section-title">Review Your Information</h4>
                        <p class="section-description">Please review all information before submitting.</p>
                    </div>
                    
                    <div class="review-items">
                        <div class="review-item">
                            <div class="review-label">Patient Name</div>
                            <div class="review-value">${this.formData.patientFirstName || ''} ${this.formData.patientLastName || ''}</div>
                            <button type="button" class="review-edit" data-step="1">Edit</button>
                        </div>
                        
                        <div class="review-item">
                            <div class="review-label">Date of Birth</div>
                            <div class="review-value">${this.formatDate(this.formData.patientDOB) || 'Not provided'}</div>
                            <button type="button" class="review-edit" data-step="1">Edit</button>
                        </div>
                        
                        <div class="review-item">
                            <div class="review-label">Contact Phone</div>
                            <div class="review-value">${this.formData.patientPhone || 'Not provided'}</div>
                            <button type="button" class="review-edit" data-step="1">Edit</button>
                        </div>
                        
                        ${this.formData.prescriptionNumber ? `
                            <div class="review-item">
                                <div class="review-label">Prescription Number</div>
                                <div class="review-value">${this.formData.prescriptionNumber}</div>
                                <button type="button" class="review-edit" data-step="2">Edit</button>
                            </div>
                        ` : ''}
                        
                        ${this.formData.medicationName ? `
                            <div class="review-item">
                                <div class="review-label">Medication</div>
                                <div class="review-value">${this.formData.medicationName}</div>
                                <button type="button" class="review-edit" data-step="2">Edit</button>
                            </div>
                        ` : ''}
                        
                        ${this.formData.deliveryOption ? `
                            <div class="review-item">
                                <div class="review-label">Delivery Method</div>
                                <div class="review-value">${this.getDeliveryOptionText(this.formData.deliveryOption)}</div>
                                <button type="button" class="review-edit" data-step="3">Edit</button>
                            </div>
                        ` : ''}
                        
                        ${this.formData.hasInsurance ? `
                            <div class="review-item">
                                <div class="review-label">Insurance</div>
                                <div class="review-value">${this.formData.hasInsurance === 'yes' ? 'Yes' : 'No'}</div>
                                <button type="button" class="review-edit" data-step="3">Edit</button>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <div class="form-section">
                    <div class="section-header">
                        <h4 class="section-title">Terms & Conditions</h4>
                    </div>
                    
                    <div class="form-group">
                        <div class="checkbox-item">
                            <input type="checkbox" 
                                   id="terms-accept-${this.options.type}"
                                   name="termsAccepted"
                                   ${this.formData.termsAccepted ? 'checked' : ''}
                                   required>
                            <label class="checkbox-label" for="terms-accept-${this.options.type}">
                                I agree to the <a href="#terms" target="_blank">Terms of Service</a> and 
                                <a href="#privacy" target="_blank">Privacy Policy</a>. I confirm that all 
                                information provided is accurate to the best of my knowledge.
                                <span class="required">*</span>
                            </label>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <div class="checkbox-item">
                            <input type="checkbox" 
                                   id="hipaa-consent-${this.options.type}"
                                   name="hipaaConsent"
                                   ${this.formData.hipaaConsent ? 'checked' : ''}
                                   required>
                            <label class="checkbox-label" for="hipaa-consent-${this.options.type}">
                                I consent to the use and disclosure of my protected health information 
                                for the purpose of processing this prescription request.
                                <span class="required">*</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    bindStepEvents(step) {
        switch (step) {
            case 2:
                if (this.options.type === 'upload') {
                    this.bindUploadEvents();
                }
                break;
            case 3:
                this.bindDeliveryEvents();
                this.bindInsuranceEvents();
                break;
            case 4:
                this.bindReviewEvents();
                break;
        }

        // Bind input events to save data
        this.bindInputEvents();
    }

    bindUploadEvents() {
        const uploadArea = this.elements.steps.querySelector(`#file-upload-${this.options.type}`);
        const fileInput = this.elements.steps.querySelector(`#prescription-file-${this.options.type}`);

        if (uploadArea && fileInput) {
            // Click to upload
            uploadArea.addEventListener('click', () => fileInput.click());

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
                this.handleFileDrop(e.dataTransfer.files);
            });

            // File input change
            fileInput.addEventListener('change', (e) => {
                this.handleFileSelect(e.target.files);
            });
        }
    }

    bindDeliveryEvents() {
        const deliveryOptions = this.elements.steps.querySelectorAll('.delivery-option');
        
        deliveryOptions.forEach(option => {
            option.addEventListener('click', () => {
                // Remove selected class from all options
                deliveryOptions.forEach(opt => opt.classList.remove('selected'));
                
                // Add selected class to clicked option
                option.classList.add('selected');
                
                const deliveryOption = option.dataset.option;
                this.formData.deliveryOption = deliveryOption;
                
                // Show/hide relevant fields
                this.toggleDeliveryFields(deliveryOption);
            });
        });

        // Set initial state if data exists
        if (this.formData.deliveryOption) {
            const selectedOption = this.elements.steps.querySelector(`[data-option="${this.formData.deliveryOption}"]`);
            if (selectedOption) {
                selectedOption.classList.add('selected');
                this.toggleDeliveryFields(this.formData.deliveryOption);
            }
        }
    }

    bindInsuranceEvents() {
        const insuranceRadios = this.elements.steps.querySelectorAll('input[name="hasInsurance"]');
        const insuranceDetails = this.elements.steps.querySelector(`#insurance-details-${this.options.type}`);

        insuranceRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.formData.hasInsurance = e.target.value;
                if (insuranceDetails) {
                    insuranceDetails.style.display = e.target.value === 'yes' ? 'block' : 'none';
                }
            });
        });

        // Set initial state
        if (this.formData.hasInsurance && insuranceDetails) {
            insuranceDetails.style.display = this.formData.hasInsurance === 'yes' ? 'block' : 'none';
        }
    }

    bindReviewEvents() {
        const editButtons = this.elements.steps.querySelectorAll('.review-edit');
        
        editButtons.forEach(button => {
            button.addEventListener('click', () => {
                const step = parseInt(button.dataset.step);
                this.loadStep(step);
            });
        });
    }

    bindInputEvents() {
        // Save form data on input change
        const inputs = this.elements.steps.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.saveFormData(e.target);
            });
            
            input.addEventListener('input', (e) => {
                this.saveFormData(e.target);
            });
        });
    }

    // Navigation Methods
    nextStep() {
        if (this.currentStep < this.totalSteps) {
            if (this.validateStep(this.currentStep)) {
                this.loadStep(this.currentStep + 1);
            }
        }
    }

    previousStep() {
        if (this.currentStep > 1) {
            this.loadStep(this.currentStep - 1);
        }
    }

    updateNavigation() {
        // Show/hide buttons based on current step
        this.elements.prevBtn.style.display = this.currentStep > 1 ? 'block' : 'none';
        this.elements.nextBtn.style.display = this.currentStep < this.totalSteps ? 'block' : 'none';
        this.elements.submitBtn.style.display = this.currentStep === this.totalSteps ? 'block' : 'none';
        this.elements.progress.style.display = this.totalSteps > 1 ? 'block' : 'none';

        // Update button texts
        if (this.currentStep === this.totalSteps) {
            const formConfig = this.getFormConfig();
            this.elements.submitBtn.innerHTML = `
                <i class="fas fa-paper-plane"></i>
                Submit ${formConfig.submitText}
            `;
        }
    }

    updateProgress() {
        const steps = this.elements.progress.querySelectorAll('.progress-step');
        
        steps.forEach((step, index) => {
            const stepNumber = index + 1;
            step.classList.remove('active', 'completed');
            
            if (stepNumber === this.currentStep) {
                step.classList.add('active');
            } else if (stepNumber < this.currentStep) {
                step.classList.add('completed');
            }
        });
    }

    // Validation Methods
    validateStep(step) {
        let isValid = true;

        // Clear previous errors
        this.clearErrors();

        switch (step) {
            case 1:
                isValid = this.validatePatientInfo();
                break;
            case 2:
                isValid = this.validatePrescriptionInfo();
                break;
            case 3:
                isValid = this.validatePharmacyInfo();
                break;
            case 4:
                isValid = this.validateReview();
                break;
        }

        return isValid;
    }

    validatePatientInfo() {
        let isValid = true;

        // Required fields
        const requiredFields = [
            'patientFirstName',
            'patientLastName', 
            'patientDOB',
            'patientPhone'
        ];

        if (this.options.type === 'transfer') {
            requiredFields.push('currentPharmacy', 'pharmacyPhone');
        }

        requiredFields.forEach(field => {
            const value = this.formData[field];
            if (!value || value.toString().trim() === '') {
                this.showError(field, 'This field is required');
                isValid = false;
            }
        });

        // Email validation
        if (this.formData.patientEmail && !this.isValidEmail(this.formData.patientEmail)) {
            this.showError('patientEmail', 'Please enter a valid email address');
            isValid = false;
        }

        // Phone validation
        if (this.formData.patientPhone && !this.isValidPhone(this.formData.patientPhone)) {
            this.showError('patientPhone', 'Please enter a valid phone number');
            isValid = false;
        }

        return isValid;
    }

    validatePrescriptionInfo() {
        let isValid = true;

        if (this.options.type === 'upload') {
            // Validate file upload
            if (!this.formData.uploadedFiles || this.formData.uploadedFiles.length === 0) {
                this.showError('prescriptionFile', 'Please upload at least one prescription file');
                isValid = false;
            }
        } else {
            // Validate prescription number
            if (!this.formData.prescriptionNumber) {
                this.showError('prescriptionNumber', 'Prescription number is required');
                isValid = false;
            }
        }

        return isValid;
    }

    validatePharmacyInfo() {
        let isValid = true;

        // Delivery option required
        if (!this.formData.deliveryOption) {
            this.showError('deliveryOption', 'Please select a delivery method');
            isValid = false;
        }

        // Location required for pickup/drive-thru
        if (this.formData.deliveryOption && 
            ['pickup', 'drive-thru'].includes(this.formData.deliveryOption) && 
            !this.formData.pharmacyLocation) {
            this.showError('pharmacyLocation', 'Please select a pharmacy location');
            isValid = false;
        }

        // Address required for delivery
        if (this.formData.deliveryOption === 'delivery' && !this.formData.deliveryAddress) {
            this.showError('deliveryAddress', 'Please enter a delivery address');
            isValid = false;
        }

        return isValid;
    }

    validateReview() {
        let isValid = true;

        // Terms acceptance required
        if (!this.formData.termsAccepted) {
            this.showError('termsAccepted', 'You must accept the terms and conditions');
            isValid = false;
        }

        // HIPAA consent required
        if (!this.formData.hipaaConsent) {
            this.showError('hipaaConsent', 'HIPAA consent is required');
            isValid = false;
        }

        return isValid;
    }

    // Form Submission
    async submitForm(e) {
        if (e) e.preventDefault();

        if (!this.validateStep(this.currentStep)) {
            return;
        }

        this.isSubmitting = true;
        this.showLoading();

        try {
            // Prepare submission data
            const submissionData = this.prepareSubmissionData();

            // Call onSubmit callback if provided
            if (this.options.onSubmit) {
                await this.options.onSubmit(submissionData);
            } else {
                // Default submission handling
                await this.defaultSubmit(submissionData);
            }

            this.showSuccess();

        } catch (error) {
            this.showError('submission', error.message || 'Submission failed. Please try again.');
        } finally {
            this.hideLoading();
            this.isSubmitting = false;
        }
    }

    prepareSubmissionData() {
        const baseData = {
            type: this.options.type,
            timestamp: new Date().toISOString(),
            patientInfo: {
                firstName: this.formData.patientFirstName,
                lastName: this.formData.patientLastName,
                dateOfBirth: this.formData.patientDOB,
                phone: this.formData.patientPhone,
                email: this.formData.patientEmail
            },
            delivery: {
                method: this.formData.deliveryOption,
                location: this.formData.pharmacyLocation,
                address: this.formData.deliveryAddress
            },
            insurance: {
                hasInsurance: this.formData.hasInsurance,
                provider: this.formData.insuranceProvider,
                memberId: this.formData.memberId
            }
        };

        // Add type-specific data
        switch (this.options.type) {
            case 'refill':
                baseData.prescription = {
                    number: this.formData.prescriptionNumber,
                    medication: this.formData.medicationName,
                    doctor: this.formData.doctorName,
                    refillsLeft: this.formData.refillsLeft
                };
                break;
            case 'transfer':
                baseData.transfer = {
                    currentPharmacy: this.formData.currentPharmacy,
                    pharmacyPhone: this.formData.pharmacyPhone,
                    prescriptionNumber: this.formData.prescriptionNumber,
                    additionalPrescriptions: this.formData.additionalPrescriptions
                };
                break;
            case 'upload':
                baseData.upload = {
                    files: this.formData.uploadedFiles || [],
                    details: this.formData.uploadDetails
                };
                break;
        }

        return baseData;
    }

    async defaultSubmit(data) {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Simulate successful submission
        console.log('Prescription form submitted:', data);
        
        // In a real application, this would make an actual API call
        return { success: true, id: 'RX-' + Date.now() };
    }

    // UI Methods
    showLoading() {
        this.elements.status.style.display = 'block';
        this.elements.submitBtn.disabled = true;
    }

    hideLoading() {
        this.elements.status.style.display = 'none';
        this.elements.submitBtn.disabled = false;
    }

    showSuccess() {
        const formConfig = this.getFormConfig();
        const successMessage = this.getSuccessMessage();
        
        this.elements.successMessage.textContent = successMessage;
        this.elements.successModal.style.display = 'flex';
    }

    showError(field, message) {
        const errorElement = this.elements.steps.querySelector(`#error-${field}-${this.options.type}`);
        if (errorElement) {
            errorElement.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
        }

        // Also mark the input as error
        const inputElement = this.elements.steps.querySelector(`#${field}-${this.options.type}`);
        if (inputElement) {
            inputElement.classList.add('error');
        }
    }

    clearErrors() {
        const errorElements = this.elements.steps.querySelectorAll('.form-error');
        errorElements.forEach(element => {
            element.innerHTML = '';
        });

        const inputElements = this.elements.steps.querySelectorAll('.form-control.error');
        inputElements.forEach(element => {
            element.classList.remove('error');
        });
    }

    // Utility Methods
    getFormConfig() {
        const configs = {
            refill: {
                title: 'Prescription Refill',
                description: 'Quickly refill your existing prescriptions with MediCare+.',
                submitText: 'Refill Request'
            },
            transfer: {
                title: 'Transfer Prescription',
                description: 'Transfer your prescriptions to MediCare+ from another pharmacy.',
                submitText: 'Transfer Request'
            },
            upload: {
                title: 'Upload Prescription',
                description: 'Upload a new prescription from your healthcare provider.',
                submitText: 'Upload Prescription'
            }
        };

        return configs[this.options.type] || configs.refill;
    }

    getStepLabel(step) {
        const labels = {
            1: 'Patient Info',
            2: 'Prescription Info',
            3: 'Pharmacy Info',
            4: 'Review & Submit'
        };
        return labels[step] || `Step ${step}`;
    }

    getSuccessMessage() {
        const messages = {
            refill: 'Your prescription refill request has been submitted successfully! We will notify you when it\'s ready for pickup.',
            transfer: 'Your prescription transfer request has been received! We will contact you within 24 hours to complete the transfer.',
            upload: 'Your prescription has been uploaded successfully! Our pharmacy team will review it and contact you shortly.'
        };
        return messages[this.options.type] || 'Your request has been submitted successfully!';
    }

    getDeliveryOptionText(option) {
        const options = {
            pickup: 'Store Pickup',
            delivery: 'Home Delivery',
            drive-thru: 'Drive-Thru Pickup'
        };
        return options[option] || option;
    }

    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US');
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPhone(phone) {
        const phoneRegex = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }

    // File Handling Methods
    handleFileSelect(files) {
        this.handleFiles(Array.from(files));
    }

    handleFileDrop(files) {
        this.handleFiles(Array.from(files));
    }

    handleFiles(files) {
        const validFiles = files.filter(file => {
            const isValidType = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'].includes(file.type);
            const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB
            
            if (!isValidType) {
                this.showError('prescriptionFile', `File type not supported: ${file.name}`);
                return false;
            }
            
            if (!isValidSize) {
                this.showError('prescriptionFile', `File too large: ${file.name} (max 5MB)`);
                return false;
            }
            
            return true;
        });

        if (validFiles.length > 0) {
            this.addFilesToUploadList(validFiles);
        }
    }

    addFilesToUploadList(files) {
        const uploadedFilesContainer = this.elements.steps.querySelector(`#uploaded-files-${this.options.type}`);
        
        if (!this.formData.uploadedFiles) {
            this.formData.uploadedFiles = [];
        }

        files.forEach(file => {
            const fileId = 'file-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
            
            const fileItem = document.createElement('div');
            fileItem.className = 'uploaded-file';
            fileItem.innerHTML = `
                <div class="file-info">
                    <div class="file-icon">
                        <i class="fas ${file.type === 'application/pdf' ? 'fa-file-pdf' : 'fa-file-image'}"></i>
                    </div>
                    <div class="file-details">
                        <div class="file-name">${file.name}</div>
                        <div class="file-size">${this.formatFileSize(file.size)}</div>
                    </div>
                </div>
                <div class="file-actions">
                    <button type="button" class="file-action file-preview" data-file-id="${fileId}">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button type="button" class="file-action file-remove" data-file-id="${fileId}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;

            uploadedFilesContainer.appendChild(fileItem);

            // Store file reference
            this.formData.uploadedFiles.push({
                id: fileId,
                file: file,
                name: file.name,
                size: file.size,
                type: file.type
            });

            // Bind remove event
            const removeBtn = fileItem.querySelector('.file-remove');
            removeBtn.addEventListener('click', () => {
                this.removeFile(fileId);
                fileItem.remove();
            });

            // Bind preview event
            const previewBtn = fileItem.querySelector('.file-preview');
            previewBtn.addEventListener('click', () => {
                this.previewFile(fileId);
            });
        });
    }

    removeFile(fileId) {
        this.formData.uploadedFiles = this.formData.uploadedFiles.filter(f => f.id !== fileId);
    }

    previewFile(fileId) {
        const fileData = this.formData.uploadedFiles.find(f => f.id === fileId);
        if (fileData) {
            const fileURL = URL.createObjectURL(fileData.file);
            window.open(fileURL, '_blank');
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Form Management Methods
    saveFormData(element) {
        const name = element.name;
        let value = element.value;

        // Handle different input types
        if (element.type === 'checkbox') {
            value = element.checked;
        } else if (element.type === 'radio') {
            if (element.checked) {
                value = element.value;
            } else {
                return; // Don't save unchecked radios
            }
        }

        this.formData[name] = value;
    }

    toggleDeliveryFields(option) {
        const locationGroup = this.elements.steps.querySelector(`#pharmacy-location-group-${this.options.type}`);
        const addressGroup = this.elements.steps.querySelector(`#delivery-address-group-${this.options.type}`);

        if (locationGroup) {
            locationGroup.style.display = ['pickup', 'drive-thru'].includes(option) ? 'block' : 'none';
        }

        if (addressGroup) {
            addressGroup.style.display = option === 'delivery' ? 'block' : 'none';
        }
    }

    cancelForm() {
        if (this.options.onCancel) {
            this.options.onCancel();
        } else {
            if (confirm('Are you sure you want to cancel? Any unsaved information will be lost.')) {
                this.destroy();
            }
        }
    }

    closeSuccessModal() {
        this.elements.successModal.style.display = 'none';
        this.destroy();
    }

    resetForm() {
        this.elements.successModal.style.display = 'none';
        this.formData = {};
        this.currentStep = 1;
        this.loadStep(1);
    }

    destroy() {
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
}

// Factory function for creating prescription forms
export function createPrescriptionForm(container, options = {}) {
    return new PrescriptionForm(container, options);
}

// Pre-defined form types
export const PRESCRIPTION_FORM_TYPES = {
    REFILL: 'refill',
    TRANSFER: 'transfer',
    UPLOAD: 'upload'
};

// Export for global use
window.PrescriptionForm = PrescriptionForm;
window.createPrescriptionForm = createPrescriptionForm;
window.PRESCRIPTION_FORM_TYPES = PRESCRIPTION_FORM_TYPES;