// Form validation utilities
export const Validators = {
    // Email validation
    email: (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) return 'Email is required';
        if (!emailRegex.test(value)) return 'Please enter a valid email address';
        return null;
    },

    // Password validation
    password: (value) => {
        if (!value) return 'Password is required';
        if (value.length < 8) return 'Password must be at least 8 characters long';
        if (!/(?=.*[a-z])/.test(value)) return 'Password must contain at least one lowercase letter';
        if (!/(?=.*[A-Z])/.test(value)) return 'Password must contain at least one uppercase letter';
        if (!/(?=.*\d)/.test(value)) return 'Password must contain at least one number';
        return null;
    },

    // Confirm password validation
    confirmPassword: (value, password) => {
        if (!value) return 'Please confirm your password';
        if (value !== password) return 'Passwords do not match';
        return null;
    },

    // Required field validation
    required: (value, fieldName = 'This field') => {
        if (!value || value.toString().trim() === '') {
            return `${fieldName} is required`;
        }
        return null;
    },

    // Phone number validation
    phone: (value) => {
        const phoneRegex = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
        if (!value) return 'Phone number is required';
        if (!phoneRegex.test(value.replace(/\s/g, ''))) {
            return 'Please enter a valid phone number';
        }
        return null;
    },

    // Date validation
    date: (value) => {
        if (!value) return 'Date is required';
        const date = new Date(value);
        if (isNaN(date.getTime())) return 'Please enter a valid date';
        if (date > new Date()) return 'Date cannot be in the future';
        return null;
    },

    // Number validation
    number: (value, options = {}) => {
        if (!value && value !== 0) return 'Number is required';
        const num = parseFloat(value);
        if (isNaN(num)) return 'Please enter a valid number';
        
        if (options.min !== undefined && num < options.min) {
            return `Number must be at least ${options.min}`;
        }
        if (options.max !== undefined && num > options.max) {
            return `Number must be at most ${options.max}`;
        }
        return null;
    },

    // Prescription number validation
    prescriptionNumber: (value) => {
        if (!value) return 'Prescription number is required';
        if (value.length < 6) return 'Prescription number is too short';
        if (!/^[A-Z0-9-]+$/.test(value)) {
            return 'Prescription number can only contain letters, numbers, and hyphens';
        }
        return null;
    },

    // File validation
    file: (file, options = {}) => {
        if (!file) return 'File is required';
        
        if (options.allowedTypes && !options.allowedTypes.includes(file.type)) {
            return `File type not allowed. Allowed types: ${options.allowedTypes.join(', ')}`;
        }
        
        if (options.maxSize && file.size > options.maxSize) {
            const maxSizeMB = options.maxSize / (1024 * 1024);
            return `File size must be less than ${maxSizeMB}MB`;
        }
        
        return null;
    },

    // Credit card validation
    creditCard: (value) => {
        if (!value) return 'Credit card number is required';
        
        // Remove spaces and dashes
        const cleaned = value.replace(/[\s-]/g, '');
        
        // Check if it's all numbers and correct length
        if (!/^\d+$/.test(cleaned)) return 'Credit card number must contain only numbers';
        if (cleaned.length < 13 || cleaned.length > 19) {
            return 'Credit card number must be between 13 and 19 digits';
        }
        
        // Luhn algorithm check
        let sum = 0;
        let isEven = false;
        
        for (let i = cleaned.length - 1; i >= 0; i--) {
            let digit = parseInt(cleaned.charAt(i), 10);
            
            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }
            
            sum += digit;
            isEven = !isEven;
        }
        
        if (sum % 10 !== 0) return 'Invalid credit card number';
        return null;
    },

    // Expiry date validation
    expiryDate: (value) => {
        if (!value) return 'Expiry date is required';
        
        const [month, year] = value.split('/').map(part => part.trim());
        if (!month || !year) return 'Please use MM/YY format';
        
        const monthNum = parseInt(month, 10);
        const yearNum = parseInt(year, 10);
        
        if (isNaN(monthNum) || isNaN(yearNum)) return 'Please enter valid numbers';
        if (monthNum < 1 || monthNum > 12) return 'Month must be between 01 and 12';
        
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;
        
        if (yearNum < currentYear || (yearNum === currentYear && monthNum < currentMonth)) {
            return 'Card has expired';
        }
        
        return null;
    },

    // CVV validation
    cvv: (value) => {
        if (!value) return 'CVV is required';
        if (!/^\d+$/.test(value)) return 'CVV must contain only numbers';
        if (value.length < 3 || value.length > 4) return 'CVV must be 3 or 4 digits';
        return null;
    },

    // ZIP code validation
    zipCode: (value) => {
        if (!value) return 'ZIP code is required';
        const zipRegex = /^\d{5}(-\d{4})?$/;
        if (!zipRegex.test(value)) return 'Please enter a valid ZIP code';
        return null;
    },

    // Custom validator composition
    compose: (...validators) => {
        return (value, ...args) => {
            for (const validator of validators) {
                const error = validator(value, ...args);
                if (error) return error;
            }
            return null;
        };
    },

    // Form validation helper
    validateForm: (formData, validationRules) => {
        const errors = {};
        let isValid = true;

        for (const [field, rules] of Object.entries(validationRules)) {
            const value = formData[field];
            
            if (Array.isArray(rules)) {
                for (const rule of rules) {
                    const error = rule(value, formData);
                    if (error) {
                        errors[field] = error;
                        isValid = false;
                        break;
                    }
                }
            } else {
                const error = rules(value, formData);
                if (error) {
                    errors[field] = error;
                    isValid = false;
                }
            }
        }

        return { isValid, errors };
    }
};

// Pre-defined validation rules for common forms
export const ValidationRules = {
    LOGIN: {
        email: Validators.email,
        password: Validators.required
    },

    REGISTER: {
        firstName: (value) => Validators.required(value, 'First name'),
        lastName: (value) => Validators.required(value, 'Last name'),
        email: Validators.email,
        phone: Validators.phone,
        dateOfBirth: Validators.date,
        password: Validators.password,
        confirmPassword: (value, formData) => 
            Validators.confirmPassword(value, formData.password)
    },

    PRESCRIPTION_REFILL: {
        prescriptionNumber: Validators.prescriptionNumber,
        patientName: (value) => Validators.required(value, 'Patient name')
    },

    PRESCRIPTION_TRANSFER: {
        currentPharmacy: (value) => Validators.required(value, 'Current pharmacy name'),
        pharmacyPhone: Validators.phone,
        prescriptionNumbers: (value) => Validators.required(value, 'Prescription numbers'),
        patientName: (value) => Validators.required(value, 'Patient name'),
        dateOfBirth: Validators.date
    },

    PAYMENT: {
        cardNumber: Validators.creditCard,
        expiryDate: Validators.expiryDate,
        cvv: Validators.cvv,
        cardholderName: (value) => Validators.required(value, 'Cardholder name'),
        zipCode: Validators.zipCode
    },

    ADDRESS: {
        street: (value) => Validators.required(value, 'Street address'),
        city: (value) => Validators.required(value, 'City'),
        state: (value) => Validators.required(value, 'State'),
        zipCode: Validators.zipCode
    }
};

// Export for global use
window.Validators = Validators;
window.ValidationRules = ValidationRules;