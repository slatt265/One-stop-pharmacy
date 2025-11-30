<?php

return [
    // Supabase Project Configuration
    'url' => env('https://oeqbrpkoeomfslrvuohy.supabase.co'),
    'key' => env('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lcWJycGtvZW9tZnNscnZ1b2h5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzMjQwOTcsImV4cCI6MjA3OTkwMDA5N30.NOBUqnLTRHqEHtcisZweOZVQiiEgvgaVI8t9eNaasRI'),
    'service_key' => env('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lcWJycGtvZW9tZnNscnZ1b2h5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDMyNDA5NywiZXhwIjoyMDc5OTAwMDk3fQ.ggqToSRqhfmYSFJW8GzU0Z9jjxech-SdnWUQSVkxPSw'),
    
    // Storage Configuration
    'storage' => [
        'prescriptions' => [
            'bucket' => 'prescriptions',
            'folder' => 'uploads/',
            'max_size' => 10240, // 10MB in KB
            'allowed_types' => ['jpg', 'jpeg', 'png', 'pdf'],
            'public' => false // Prescriptions should be private
        ],
        'avatars' => [
            'bucket' => 'avatars',
            'folder' => 'users/',
            'max_size' => 2048, // 2MB in KB
            'allowed_types' => ['jpg', 'jpeg', 'png'],
            'public' => true // Avatars can be public
        ],
        'documents' => [
            'bucket' => 'documents',
            'folder' => 'general/',
            'max_size' => 5120, // 5MB in KB
            'allowed_types' => ['pdf', 'doc', 'docx'],
            'public' => false
        ]
    ],

    // Realtime Configuration
    'realtime' => [
        'enabled' => env('SUPABASE_REALTIME_ENABLED', true),
        'channels' => [
            'chat' => 'chat_messages',
            'notifications' => 'user_notifications',
            'prescription_updates' => 'prescription_status'
        ]
    ],

    // Database Configuration
    'database' => [
        'schema' => 'public',
        'max_connections' => 50,
        'timeout' => 30
    ],

    // Auth Configuration
    'auth' => [
        'jwt_secret' => env('SUPABASE_JWT_SECRET'),
        'expiry' => 3600 // 1 hour
    ]
];