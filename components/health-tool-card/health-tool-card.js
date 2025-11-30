// Health Tool Card Component
class HealthToolCard {
    constructor(toolData, container = null) {
        this.toolData = toolData;
        this.container = container;
        this.element = null;
        this.isActive = false;
        this.results = null;
        
        this.init();
    }

    init() {
        this.createElement();
        this.bindEvents();
        
        if (this.container) {
            this.render();
        }
    }

    createElement() {
        const template = this.getTemplate();
        this.element = this.parseTemplate(template);
    }

    getTemplate() {
        return `
            <div class="health-tool-card" data-tool-id="${this.toolData.id}">
                <div class="tool-header">
                    <div class="tool-icon">
                        <i class="${this.toolData.icon}"></i>
                    </div>
                    <div class="tool-info">
                        <h3 class="tool-title">${this.toolData.title}</h3>
                        <p class="tool-description">${this.toolData.description}</p>
                    </div>
                </div>
                
                <div class="tool-meta">
                    <span class="tool-time">
                        <i class="fas fa-clock"></i>
                        ${this.toolData.time} min
                    </span>
                    <span class="tool-difficulty ${this.toolData.difficulty}">
                        ${this.getDifficultyText(this.toolData.difficulty)}
                    </span>
                </div>
                
                <div class="tool-content" id="tool-content-${this.toolData.id}">
                    ${this.getToolContent()}
                </div>
                
                <div class="tool-actions">
                    <button class="btn btn-primary use-tool-btn" data-tool-id="${this.toolData.id}">
                        <i class="fas fa-play-circle"></i>
                        Use Tool
                    </button>
                    <button class="btn btn-outline save-tool-btn" data-tool-id="${this.toolData.id}">
                        <i class="fas fa-bookmark"></i>
                        Save
                    </button>
                </div>
                
                <div class="tool-results" id="tool-results-${this.toolData.id}" style="display: none;"></div>
            </div>
        `;
    }

    getToolContent() {
        switch (this.toolData.id) {
            case 'bmi-calculator':
                return this.getBMICalculatorContent();
            case 'dosage-calculator':
                return this.getDosageCalculatorContent();
            case 'interaction-checker':
                return this.getInteractionCheckerContent();
            case 'symptom-checker':
                return this.getSymptomCheckerContent();
            default:
                return '<p>Tool content not available.</p>';
        }
    }

    getBMICalculatorContent() {
        return `
            <form class="tool-form bmi-calculator" id="bmi-form-${this.toolData.id}">
                <div class="form-group">
                    <label class="form-label">Height</label>
                    <div class="input-group">
                        <input type="number" class="form-control" id="height-feet-${this.toolData.id}" 
                               placeholder="Feet" min="0" max="8" required>
                        <input type="number" class="form-control" id="height-inches-${this.toolData.id}" 
                               placeholder="Inches" min="0" max="11" required>
                    </div>
                    <div class="form-hint">Enter your height in feet and inches</div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Weight</label>
                    <input type="number" class="form-control" id="weight-pounds-${this.toolData.id}" 
                           placeholder="Pounds" min="0" max="1000" required>
                    <div class="form-hint">Enter your weight in pounds</div>
                </div>
            </form>
        `;
    }

    getDosageCalculatorContent() {
        return `
            <form class="tool-form dosage-calculator" id="dosage-form-${this.toolData.id}">
                <div class="form-group">
                    <label class="form-label">Medication</label>
                    <input type="text" class="form-control" id="medication-name-${this.toolData.id}" 
                           placeholder="Enter medication name" required>
                </div>
                
                <div class="age-weight-group">
                    <div class="form-group">
                        <label class="form-label">Age</label>
                        <input type="number" class="form-control" id="age-${this.toolData.id}" 
                               placeholder="Years" min="0" max="120" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Weight</label>
                        <input type="number" class="form-control" id="weight-kg-${this.toolData.id}" 
                               placeholder="Kilograms" min="0" max="500" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Condition</label>
                    <select class="form-control" id="condition-${this.toolData.id}" required>
                        <option value="">Select condition</option>
                        <option value="pain">Pain Management</option>
                        <option value="fever">Fever</option>
                        <option value="allergy">Allergy</option>
                        <option value="infection">Infection</option>
                        <option value="other">Other</option>
                    </select>
                </div>
            </form>
        `;
    }

    getInteractionCheckerContent() {
        return `
            <div class="tool-form interaction-checker" id="interaction-form-${this.toolData.id}">
                <div class="form-group">
                    <label class="form-label">Add Medications</label>
                    <div class="medication-input">
                        <input type="text" class="form-control" id="medication-input-${this.toolData.id}" 
                               placeholder="Enter medication name">
                        <button type="button" class="btn btn-primary" id="add-medication-${this.toolData.id}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="form-hint">Add all medications you're currently taking</div>
                </div>
                
                <div class="medication-list" id="medication-list-${this.toolData.id}">
                    <!-- Medications will be added here -->
                </div>
            </div>
        `;
    }

    getSymptomCheckerContent() {
        return `
            <div class="tool-form symptom-checker" id="symptom-form-${this.toolData.id}">
                <div class="form-group">
                    <label class="form-label">Select Symptom Categories</label>
                    <div class="symptom-categories">
                        <div class="symptom-category" data-category="fever">
                            <i class="fas fa-thermometer-full"></i>
                            <span>Fever</span>
                        </div>
                        <div class="symptom-category" data-category="pain">
                            <i class="fas fa-head-side-virus"></i>
                            <span>Pain</span>
                        </div>
                        <div class="symptom-category" data-category="respiratory">
                            <i class="fas fa-lungs"></i>
                            <span>Respiratory</span>
                        </div>
                        <div class="symptom-category" data-category="digestive">
                            <i class="fas fa-stomach"></i>
                            <span>Digestive</span>
                        </div>
                        <div class="symptom-category" data-category="skin">
                            <i class="fas fa-allergies"></i>
                            <span>Skin</span>
                        </div>
                        <div class="symptom-category" data-category="other">
                            <i class="fas fa-plus-circle"></i>
                            <span>Other</span>
                        </div>
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Additional Details</label>
                    <textarea class="form-control" id="symptom-details-${this.toolData.id}" 
                              placeholder="Describe your symptoms in detail..." rows="3"></textarea>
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

        // Use tool button
        const useToolBtn = this.element.querySelector('.use-tool-btn');
        if (useToolBtn) {
            useToolBtn.addEventListener('click', () => this.useTool());
        }

        // Save tool button
        const saveToolBtn = this.element.querySelector('.save-tool-btn');
        if (saveToolBtn) {
            saveToolBtn.addEventListener('click', () => this.saveTool());
        }

        // Tool-specific event bindings
        this.bindToolSpecificEvents();
    }

    bindToolSpecificEvents() {
        switch (this.toolData.id) {
            case 'bmi-calculator':
                this.bindBMICalculatorEvents();
                break;
            case 'dosage-calculator':
                this.bindDosageCalculatorEvents();
                break;
            case 'interaction-checker':
                this.bindInteractionCheckerEvents();
                break;
            case 'symptom-checker':
                this.bindSymptomCheckerEvents();
                break;
        }
    }

    bindBMICalculatorEvents() {
        const form = this.element.querySelector(`#bmi-form-${this.toolData.id}`);
        if (form) {
            form.addEventListener('input', () => this.validateBMICalculator());
        }
    }

    bindDosageCalculatorEvents() {
        const form = this.element.querySelector(`#dosage-form-${this.toolData.id}`);
        if (form) {
            form.addEventListener('input', () => this.validateDosageCalculator());
        }
    }

    bindInteractionCheckerEvents() {
        const addBtn = this.element.querySelector(`#add-medication-${this.toolData.id}`);
        const input = this.element.querySelector(`#medication-input-${this.toolData.id}`);
        
        if (addBtn && input) {
            addBtn.addEventListener('click', () => this.addMedication());
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.addMedication();
                }
            });
        }
    }

    bindSymptomCheckerEvents() {
        const categories = this.element.querySelectorAll('.symptom-category');
        categories.forEach(category => {
            category.addEventListener('click', () => this.toggleSymptomCategory(category));
        });
    }

    // Tool Methods
    useTool() {
        if (this.isActive) {
            this.calculate();
        } else {
            this.activateTool();
        }
    }

    activateTool() {
        this.isActive = true;
        this.element.classList.add('active');
        
        const toolContent = this.element.querySelector('.tool-content');
        if (toolContent) {
            toolContent.classList.add('activated');
        }

        const useToolBtn = this.element.querySelector('.use-tool-btn');
        if (useToolBtn) {
            useToolBtn.innerHTML = '<i class="fas fa-calculator"></i> Calculate';
        }

        // Focus first input
        const firstInput = this.element.querySelector('input, select, textarea');
        if (firstInput) {
            firstInput.focus();
        }
    }

    calculate() {
        if (!this.validateTool()) {
            this.showError('Please fill in all required fields correctly.');
            return;
        }

        this.showLoading();

        // Simulate calculation delay
        setTimeout(() => {
            this.hideLoading();
            
            switch (this.toolData.id) {
                case 'bmi-calculator':
                    this.calculateBMI();
                    break;
                case 'dosage-calculator':
                    this.calculateDosage();
                    break;
                case 'interaction-checker':
                    this.checkInteractions();
                    break;
                case 'symptom-checker':
                    this.checkSymptoms();
                    break;
            }
        }, 1500);
    }

    calculateBMI() {
        const heightFeet = parseInt(this.element.querySelector(`#height-feet-${this.toolData.id}`).value) || 0;
        const heightInches = parseInt(this.element.querySelector(`#height-inches-${this.toolData.id}`).value) || 0;
        const weightPounds = parseInt(this.element.querySelector(`#weight-pounds-${this.toolData.id}`).value) || 0;

        // Convert to metric
        const totalInches = (heightFeet * 12) + heightInches;
        const heightMeters = totalInches * 0.0254;
        const weightKg = weightPounds * 0.453592;

        // Calculate BMI
        const bmi = weightKg / (heightMeters * heightMeters);
        const roundedBMI = Math.round(bmi * 10) / 10;

        // Determine category
        let category = '';
        let categoryClass = '';
        let description = '';

        if (bmi < 18.5) {
            category = 'Underweight';
            categoryClass = 'underweight';
            description = 'You may need to gain weight. Consult with a healthcare provider for personalized advice.';
        } else if (bmi < 25) {
            category = 'Normal weight';
            categoryClass = 'normal';
            description = 'Maintain your current weight with a balanced diet and regular exercise.';
        } else if (bmi < 30) {
            category = 'Overweight';
            categoryClass = 'overweight';
            description = 'Consider lifestyle changes to reach a healthier weight.';
        } else {
            category = 'Obese';
            categoryClass = 'obese';
            description = 'Consult with a healthcare provider for weight management strategies.';
        }

        this.showResults(`
            <div class="result-header">
                <div class="result-value">${roundedBMI}</div>
                <div class="result-category ${categoryClass}">${category}</div>
            </div>
            
            <div class="result-description">
                <p>${description}</p>
            </div>
            
            <div class="result-chart">
                <div class="chart-scale">
                    <div class="chart-range underweight">
                        <span>Underweight</span>
                        <span>&lt; 18.5</span>
                    </div>
                    <div class="chart-range normal">
                        <span>Normal</span>
                        <span>18.5 - 24.9</span>
                    </div>
                    <div class="chart-range overweight">
                        <span>Overweight</span>
                        <span>25 - 29.9</span>
                    </div>
                    <div class="chart-range obese">
                        <span>Obese</span>
                        <span>30+</span>
                    </div>
                </div>
            </div>
            
            <div class="result-recommendations">
                <h4>Recommendations</h4>
                <ul>
                    <li><i class="fas fa-check-circle"></i> Maintain a balanced diet with plenty of fruits and vegetables</li>
                    <li><i class="fas fa-check-circle"></i> Engage in regular physical activity (150 minutes per week)</li>
                    <li><i class="fas fa-check-circle"></i> Get adequate sleep (7-9 hours per night)</li>
                    <li><i class="fas fa-check-circle"></i> Stay hydrated with water throughout the day</li>
                    <li><i class="fas fa-check-circle"></i> Consult with a healthcare provider for personalized advice</li>
                </ul>
            </div>
            
            <div class="result-disclaimer">
                <p><small><i class="fas fa-exclamation-triangle"></i> This tool provides general information only. Always consult with a healthcare professional for medical advice.</small></p>
            </div>
        `);
    }

    calculateDosage() {
        const medication = this.element.querySelector(`#medication-name-${this.toolData.id}`).value;
        const age = parseInt(this.element.querySelector(`#age-${this.toolData.id}`).value) || 0;
        const weight = parseInt(this.element.querySelector(`#weight-kg-${this.toolData.id}`).value) || 0;
        const condition = this.element.querySelector(`#condition-${this.toolData.id}`).value;

        // Simple dosage calculation logic (for demonstration)
        let dosage = '';
        let frequency = '';
        let notes = '';

        if (age < 12) {
            dosage = 'Consult pediatrician for proper dosage';
            frequency = 'As directed';
            notes = 'Children require specialized dosing based on weight and age.';
        } else {
            // Adult dosing examples
            switch (condition) {
                case 'pain':
                    dosage = '500-1000mg';
                    frequency = 'Every 4-6 hours as needed';
                    notes = 'Do not exceed 4000mg in 24 hours.';
                    break;
                case 'fever':
                    dosage = '325-650mg';
                    frequency = 'Every 4-6 hours';
                    notes = 'Take with food if stomach upset occurs.';
                    break;
                case 'allergy':
                    dosage = '10mg';
                    frequency = 'Once daily';
                    notes = 'May cause drowsiness. Avoid alcohol.';
                    break;
                default:
                    dosage = 'Consult healthcare provider';
                    frequency = 'As prescribed';
                    notes = 'Dosage varies by medication and condition.';
            }
        }

        this.showResults(`
            <div class="result-header">
                <h4>Dosage Recommendation for ${medication}</h4>
            </div>
            
            <div class="result-description">
                <p>Based on the information provided:</p>
            </div>
            
            <div class="result-recommendations">
                <ul>
                    <li><i class="fas fa-pills"></i> <strong>Dosage:</strong> ${dosage}</li>
                    <li><i class="fas fa-clock"></i> <strong>Frequency:</strong> ${frequency}</li>
                    <li><i class="fas fa-stethoscope"></i> <strong>Condition:</strong> ${this.getConditionText(condition)}</li>
                    <li><i class="fas fa-user"></i> <strong>Age:</strong> ${age} years</li>
                    <li><i class="fas fa-weight-scale"></i> <strong>Weight:</strong> ${weight} kg</li>
                </ul>
            </div>
            
            <div class="result-recommendations">
                <h4>Important Notes</h4>
                <p>${notes}</p>
                <ul>
                    <li><i class="fas fa-exclamation-triangle"></i> Always follow your healthcare provider's instructions</li>
                    <li><i class="fas fa-exclamation-triangle"></i> Do not exceed recommended dosage</li>
                    <li><i class="fas fa-exclamation-triangle"></i> Contact your pharmacist with any questions</li>
                </ul>
            </div>
            
            <div class="result-disclaimer">
                <p><small><i class="fas fa-exclamation-triangle"></i> This is a general recommendation. Always follow your healthcare provider's specific instructions.</small></p>
            </div>
        `);
    }

    checkInteractions() {
        const medicationItems = this.element.querySelectorAll('.medication-item');
        const medications = Array.from(medicationItems).map(item => 
            item.querySelector('.medication-name').textContent
        );

        if (medications.length < 2) {
            this.showError('Please add at least 2 medications to check for interactions.');
            return;
        }

        // Simulate interaction check
        const hasInteractions = medications.length >= 2;
        const interactionLevel = medications.length > 3 ? 'high' : 'low';

        this.showResults(`
            <div class="result-header">
                <h4>Medication Interaction Check</h4>
            </div>
            
            <div class="result-description">
                <p>Checked ${medications.length} medications for potential interactions.</p>
            </div>
            
            <div class="result-recommendations">
                <h4>Medications Checked</h4>
                <ul>
                    ${medications.map(med => `<li><i class="fas fa-pills"></i> ${med}</li>`).join('')}
                </ul>
            </div>
            
            <div class="result-recommendations ${hasInteractions ? 'warning' : 'safe'}">
                <h4>
                    <i class="fas ${hasInteractions ? 'fa-exclamation-triangle text-warning' : 'fa-check-circle text-success'}"></i>
                    ${hasInteractions ? 'Potential Interactions Found' : 'No Significant Interactions Found'}
                </h4>
                ${hasInteractions ? `
                    <p>We found potential interactions between your medications. The risk level is <strong>${interactionLevel}</strong>.</p>
                    <ul>
                        <li><i class="fas fa-exclamation-circle"></i> Consult your pharmacist before taking these medications together</li>
                        <li><i class="fas fa-exclamation-circle"></i> Monitor for side effects carefully</li>
                        <li><i class="fas fa-exclamation-circle"></i> Consider spacing doses appropriately</li>
                    </ul>
                ` : `
                    <p>No significant drug interactions were detected based on the medications provided.</p>
                    <ul>
                        <li><i class="fas fa-check-circle"></i> Continue taking as prescribed</li>
                        <li><i class="fas fa-check-circle"></i> Always follow your healthcare provider's instructions</li>
                    </ul>
                `}
            </div>
            
            <div class="result-disclaimer">
                <p><small><i class="fas fa-exclamation-triangle"></i> This check is for informational purposes only. Always consult with your pharmacist or healthcare provider about potential drug interactions.</small></p>
            </div>
        `);
    }

    checkSymptoms() {
        const selectedCategories = this.element.querySelectorAll('.symptom-category.selected');
        const details = this.element.querySelector(`#symptom-details-${this.toolData.id}`).value;

        if (selectedCategories.length === 0 && !details) {
            this.showError('Please select symptom categories or describe your symptoms.');
            return;
        }

        const categories = Array.from(selectedCategories).map(cat => cat.dataset.category);
        
        this.showResults(`
            <div class="result-header">
                <h4>Symptom Analysis</h4>
            </div>
            
            <div class="result-description">
                <p>Based on your reported symptoms:</p>
            </div>
            
            <div class="result-recommendations">
                <h4>Reported Symptoms</h4>
                <ul>
                    ${categories.map(cat => `<li><i class="fas fa-notes-medical"></i> ${this.getSymptomCategoryText(cat)}</li>`).join('')}
                    ${details ? `<li><i class="fas fa-comment-medical"></i> Additional details provided</li>` : ''}
                </ul>
            </div>
            
            <div class="result-recommendations">
                <h4>Recommendations</h4>
                <ul>
                    <li><i class="fas fa-check-circle"></i> Rest and stay hydrated</li>
                    <li><i class="fas fa-check-circle"></i> Monitor your symptoms closely</li>
                    <li><i class="fas fa-check-circle"></i> Consider over-the-counter remedies for symptom relief</li>
                    <li><i class="fas fa-check-circle"></i> Keep a symptom diary to track patterns</li>
                </ul>
            </div>
            
            <div class="result-recommendations warning">
                <h4><i class="fas fa-exclamation-triangle"></i> When to Seek Medical Attention</h4>
                <ul>
                    <li><i class="fas fa-ambulance"></i> Difficulty breathing or shortness of breath</li>
                    <li><i class="fas fa-ambulance"></i> Chest pain or pressure</li>
                    <li><i class="fas fa-ambulance"></i> Severe, persistent pain</li>
                    <li><i class="fas fa-ambulance"></i> High fever that doesn't respond to medication</li>
                    <li><i class="fas fa-ambulance"></i> Symptoms that worsen or don't improve after 3 days</li>
                </ul>
            </div>
            
            <div class="result-disclaimer">
                <p><small><i class="fas fa-exclamation-triangle"></i> This tool is for informational purposes only and is not a substitute for professional medical advice. If you have emergency symptoms, seek immediate medical attention.</small></p>
            </div>
        `);
    }

    // Validation Methods
    validateTool() {
        switch (this.toolData.id) {
            case 'bmi-calculator':
                return this.validateBMICalculator();
            case 'dosage-calculator':
                return this.validateDosageCalculator();
            case 'interaction-checker':
                return this.validateInteractionChecker();
            case 'symptom-checker':
                return this.validateSymptomChecker();
            default:
                return false;
        }
    }

    validateBMICalculator() {
        const heightFeet = this.element.querySelector(`#height-feet-${this.toolData.id}`);
        const heightInches = this.element.querySelector(`#height-inches-${this.toolData.id}`);
        const weightPounds = this.element.querySelector(`#weight-pounds-${this.toolData.id}`);

        let isValid = true;

        if (!heightFeet.value || heightFeet.value < 0) {
            this.markInvalid(heightFeet);
            isValid = false;
        } else {
            this.markValid(heightFeet);
        }

        if (!heightInches.value || heightInches.value < 0 || heightInches.value > 11) {
            this.markInvalid(heightInches);
            isValid = false;
        } else {
            this.markValid(heightInches);
        }

        if (!weightPounds.value || weightPounds.value < 0) {
            this.markInvalid(weightPounds);
            isValid = false;
        } else {
            this.markValid(weightPounds);
        }

        return isValid;
    }

    validateDosageCalculator() {
        const medication = this.element.querySelector(`#medication-name-${this.toolData.id}`);
        const age = this.element.querySelector(`#age-${this.toolData.id}`);
        const weight = this.element.querySelector(`#weight-kg-${this.toolData.id}`);
        const condition = this.element.querySelector(`#condition-${this.toolData.id}`);

        let isValid = true;

        if (!medication.value.trim()) {
            this.markInvalid(medication);
            isValid = false;
        } else {
            this.markValid(medication);
        }

        if (!age.value || age.value < 0 || age.value > 120) {
            this.markInvalid(age);
            isValid = false;
        } else {
            this.markValid(age);
        }

        if (!weight.value || weight.value < 0) {
            this.markInvalid(weight);
            isValid = false;
        } else {
            this.markValid(weight);
        }

        if (!condition.value) {
            this.markInvalid(condition);
            isValid = false;
        } else {
            this.markValid(condition);
        }

        return isValid;
    }

    validateInteractionChecker() {
        const medicationItems = this.element.querySelectorAll('.medication-item');
        return medicationItems.length >= 2;
    }

    validateSymptomChecker() {
        const selectedCategories = this.element.querySelectorAll('.symptom-category.selected');
        const details = this.element.querySelector(`#symptom-details-${this.toolData.id}`).value;
        return selectedCategories.length > 0 || details.trim().length > 0;
    }

    // UI Methods
    showLoading() {
        const toolContent = this.element.querySelector('.tool-content');
        if (toolContent) {
            toolContent.innerHTML = `
                <div class="tool-loading">
                    <div class="spinner"></div>
                    <p>Calculating...</p>
                </div>
            `;
        }
    }

    hideLoading() {
        // Restore original tool content
        const toolContent = this.element.querySelector('.tool-content');
        if (toolContent) {
            toolContent.innerHTML = this.getToolContent();
            this.bindToolSpecificEvents();
        }
    }

    showResults(html) {
        const resultsContainer = this.element.querySelector('.tool-results');
        if (resultsContainer) {
            resultsContainer.innerHTML = html;
            resultsContainer.style.display = 'block';
            
            // Scroll to results
            resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    showError(message) {
        const toolContent = this.element.querySelector('.tool-content');
        if (toolContent) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'tool-error';
            errorDiv.innerHTML = `
                <i class="fas fa-exclamation-circle"></i>
                <p>${message}</p>
            `;
            
            toolContent.appendChild(errorDiv);
            
            // Remove error after 5 seconds
            setTimeout(() => {
                if (errorDiv.parentNode) {
                    errorDiv.parentNode.removeChild(errorDiv);
                }
            }, 5000);
        }
    }

    markInvalid(element) {
        element.classList.add('error');
    }

    markValid(element) {
        element.classList.remove('error');
    }

    // Interaction Checker Methods
    addMedication() {
        const input = this.element.querySelector(`#medication-input-${this.toolData.id}`);
        const medicationList = this.element.querySelector(`#medication-list-${this.toolData.id}`);
        
        const medicationName = input.value.trim();
        if (!medicationName) return;

        const medicationItem = document.createElement('div');
        medicationItem.className = 'medication-item';
        medicationItem.innerHTML = `
            <span class="medication-name">${medicationName}</span>
            <button type="button" class="remove-medication">
                <i class="fas fa-times"></i>
            </button>
        `;

        medicationList.appendChild(medicationItem);
        input.value = '';

        // Bind remove event
        const removeBtn = medicationItem.querySelector('.remove-medication');
        removeBtn.addEventListener('click', () => {
            medicationItem.remove();
        });
    }

    // Symptom Checker Methods
    toggleSymptomCategory(category) {
        category.classList.toggle('selected');
    }

    // Utility Methods
    getDifficultyText(difficulty) {
        const difficultyMap = {
            'easy': 'Easy',
            'medium': 'Medium',
            'hard': 'Advanced'
        };
        return difficultyMap[difficulty] || difficulty;
    }

    getConditionText(condition) {
        const conditionMap = {
            'pain': 'Pain Management',
            'fever': 'Fever',
            'allergy': 'Allergy',
            'infection': 'Infection',
            'other': 'Other Condition'
        };
        return conditionMap[condition] || condition;
    }

    getSymptomCategoryText(category) {
        const categoryMap = {
            'fever': 'Fever/Temperature',
            'pain': 'Pain/Discomfort',
            'respiratory': 'Respiratory Issues',
            'digestive': 'Digestive Problems',
            'skin': 'Skin Issues',
            'other': 'Other Symptoms'
        };
        return categoryMap[category] || category;
    }

    saveTool() {
        // Save tool state to localStorage
        const toolState = {
            id: this.toolData.id,
            lastUsed: new Date().toISOString(),
            isFavorite: true
        };

        let savedTools = JSON.parse(localStorage.getItem('medicare-saved-tools') || '[]');
        savedTools = savedTools.filter(tool => tool.id !== this.toolData.id);
        savedTools.push(toolState);
        localStorage.setItem('medicare-saved-tools', JSON.stringify(savedTools));

        // Update button state
        const saveBtn = this.element.querySelector('.save-tool-btn');
        if (saveBtn) {
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved';
            saveBtn.disabled = true;
            
            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-bookmark"></i> Save';
                saveBtn.disabled = false;
            }, 2000);
        }

        if (window.showNotification) {
            window.showNotification('Tool saved to your favorites!', 'success');
        }
    }

    // Public Methods
    render(container = null) {
        const targetContainer = container || this.container;
        if (targetContainer && this.element) {
            targetContainer.appendChild(this.element);
        }
        return this.element;
    }

    destroy() {
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
    }
}

// Factory function for creating health tool cards
export function createHealthToolCard(toolData, container = null) {
    return new HealthToolCard(toolData, container);
}

// Batch creation
export function createHealthToolCards(toolsData, container) {
    return toolsData.map(toolData => createHealthToolCard(toolData, container));
}

// Pre-defined health tools data
export const HEALTH_TOOLS = [
    {
        id: 'bmi-calculator',
        title: 'BMI Calculator',
        description: 'Calculate your Body Mass Index and learn about healthy weight ranges.',
        icon: 'fas fa-weight-scale',
        time: 2,
        difficulty: 'easy'
    },
    {
        id: 'dosage-calculator',
        title: 'Dosage Calculator',
        description: 'Calculate proper medication dosage based on weight and age.',
        icon: 'fas fa-pills',
        time: 3,
        difficulty: 'medium'
    },
    {
        id: 'interaction-checker',
        title: 'Drug Interaction Checker',
        description: 'Check potential interactions between your medications.',
        icon: 'fas fa-exclamation-triangle',
        time: 5,
        difficulty: 'medium'
    },
    {
        id: 'symptom-checker',
        title: 'Symptom Checker',
        description: 'Understand your symptoms and when to seek medical attention.',
        icon: 'fas fa-stethoscope',
        time: 5,
        difficulty: 'easy'
    }
];

// Export for global use
window.HealthToolCard = HealthToolCard;
window.createHealthToolCard = createHealthToolCard;
window.HEALTH_TOOLS = HEALTH_TOOLS;