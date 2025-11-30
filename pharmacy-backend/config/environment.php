<?php

return [
    'app' => [
        'name' => env('APP_NAME', 'MediCare+ Pharmacy'),
        'env' => env('APP_ENV', 'production'),
        'debug' => (bool) env('APP_DEBUG', false),
        'url' => env('APP_URL', 'http://localhost'),
        'timezone' => 'UTC',
        'locale' => 'en',
        'fallback_locale' => 'en',
    ],

    'pharmacy' => [
        'name' => 'MediCare+ Pharmacy',
        'phone' => env('PHARMACY_PHONE', '+1-555-123-4567'),
        'email' => env('PHARMACY_EMAIL', 'info@medicare-pharmacy.com'),
        'address' => '123 Healthcare Ave, Medical City, MC 12345',
        'business_hours' => [
            'monday' => ['08:00', '20:00'],
            'tuesday' => ['08:00', '20:00'],
            'wednesday' => ['08:00', '20:00'],
            'thursday' => ['08:00', '20:00'],
            'friday' => ['08:00', '18:00'],
            'saturday' => ['09:00', '17:00'],
            'sunday' => ['10:00', '16:00'],
        ]
    ],

    'security' => [
        'jwt_ttl' => env('JWT_TTL', 60),
        'jwt_refresh_ttl' => env('JWT_REFRESH_TTL', 20160),
        'bcrypt_rounds' => env('BCRYPT_ROUNDS', 12),
        'encryption_key' => env('APP_KEY'),
    ],

    'uploads' => [
        'max_file_size' => 10240, // 10MB
        'allowed_extensions' => ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx'],
        'prescription_path' => 'uploads/prescriptions/',
        'avatar_path' => 'uploads/avatars/',
    ],

    'notifications' => [
        'sms_enabled' => env('SMS_NOTIFICATIONS', true),
        'email_enabled' => env('EMAIL_NOTIFICATIONS', true),
        'push_enabled' => env('PUSH_NOTIFICATIONS', false),
    ]
];