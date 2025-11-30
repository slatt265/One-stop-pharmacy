// Application Configuration
export const APP_CONFIG = {
    // App Information
    APP_NAME: 'MediCare+ Pharmacy',
    APP_VERSION: '1.0.0',
    APP_DESCRIPTION: 'Modern pharmacy management and patient portal',

    // Features Flags
    FEATURES: {
        CHAT: true,
        DELIVERY: true,
        TELEPHARMACY: false, // Coming soon
        MOBILE_APP: false,   // Coming soon
        LOYALTY_PROGRAM: true
    },

    // Pharmacy Information
    PHARMACY: {
        NAME: 'MediCare+ Pharmacy',
        ADDRESS: '123 Health Street, Medical City, MC 12345',
        PHONE: '(555) 123-HEALTH',
        EMAIL: 'info@medicareplus.com',
        HOURS: {
            weekdays: '8:00 AM - 9:00 PM',
            weekends: '9:00 AM - 6:00 PM',
            holidays: '10:00 AM - 4:00 PM'
        },
        LICENSE: {
            NUMBER: 'PHY-123456',
            STATE: 'MC',
            EXPIRY: '2024-12-31'
        }
    },

    // Services
    SERVICES: {
        DELIVERY: {
            ENABLED: true,
            RADIUS: 25, // miles
            FEE: 0,     // Free delivery
            MIN_ORDER: 0
        },
        DRIVE_THRU: {
            ENABLED: true,
            HOURS: '7:00 AM - 10:00 PM'
        },
        CURBSIDE: {
            ENABLED: true
        }
    },

    // Payment Configuration
    PAYMENT: {
        ACCEPTED_METHODS: ['credit_card', 'debit_card', 'insurance', 'hsa', 'cash'],
        CURRENCY: 'USD',
        TAX_RATE: 0.08 // 8%
    },

    // Security & Compliance
    COMPLIANCE: {
        HIPAA_COMPLIANT: true,
        DATA_RETENTION: 7, // years
        ENCRYPTION: 'AES-256'
    },

    // Notifications
    NOTIFICATIONS: {
        REFILL_REMINDERS: true,
        DELIVERY_UPDATES: true,
        HEALTH_TIPS: true,
        PROMOTIONAL: false
    },

    // Theme Configuration
    THEME: {
        PRIMARY_COLOR: '#2563eb',
        SECONDARY_COLOR: '#10b981',
        ACCENT_COLOR: '#f59e0b',
        DARK_MODE: false
    }
};

// Local Storage Keys
export const STORAGE_KEYS = {
    USER: 'medicare-current-user',
    CART: 'medicare-cart',
    PRESCRIPTIONS: 'medicare-prescriptions',
    SETTINGS: 'medicare-settings',
    CHAT_HISTORY: 'medicare-chat-history'
};

// Route Configuration
export const ROUTE_CONFIG = {
    PUBLIC_ROUTES: ['home', 'products', 'health-info'],
    PROTECTED_ROUTES: ['patient-portal', 'prescriptions'],
    AUTH_ROUTE: 'patient-portal',
    DEFAULT_ROUTE: 'home'
};