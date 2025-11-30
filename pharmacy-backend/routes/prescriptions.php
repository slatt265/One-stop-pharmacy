<?php

use App\Controllers\PrescriptionController;
use App\Middleware\AuthMiddleware;
use App\Middleware\ValidationMiddleware;
use App\Middleware\RateLimitMiddleware;

$router->group('/prescriptions', function ($router) {
    
    // Get all prescriptions for authenticated patient
    $router->get('/', [PrescriptionController::class, 'index'])
        ->middleware(new AuthMiddleware());
    
    // Get specific prescription details
    $router->get('/{id}', [PrescriptionController::class, 'show'])
        ->middleware(new AuthMiddleware())
        ->where('id', '[0-9]+');
    
    // Upload new prescription
    $router->post('/', [PrescriptionController::class, 'store'])
        ->middleware(new AuthMiddleware())
        ->middleware(new ValidationMiddleware('prescriptions.upload'))
        ->middleware(new RateLimitMiddleware('uploads'));
    
    // Request prescription refill
    $router->post('/{id}/refill', [PrescriptionController::class, 'requestRefill'])
        ->middleware(new AuthMiddleware())
        ->middleware(new RateLimitMiddleware('api'))
        ->where('id', '[0-9]+');
    
    // Transfer prescription from another pharmacy
    $router->post('/transfer', [PrescriptionController::class, 'transfer'])
        ->middleware(new AuthMiddleware())
        ->middleware(new ValidationMiddleware('prescriptions.transfer'))
        ->middleware(new RateLimitMiddleware('api'));
    
    // Check prescription status by RX number
    $router->get('/status/{rxNumber}', [PrescriptionController::class, 'checkStatus'])
        ->middleware(new AuthMiddleware())
        ->middleware(new RateLimitMiddleware('api'))
        ->where('rxNumber', '[A-Z0-9]+');
    
    // Get prescription history
    $router->get('/{id}/history', [PrescriptionController::class, 'history'])
        ->middleware(new AuthMiddleware())
        ->where('id', '[0-9]+');
    
    // Update prescription information
    $router->put('/{id}', [PrescriptionController::class, 'update'])
        ->middleware(new AuthMiddleware())
        ->middleware(new ValidationMiddleware('prescriptions.update'))
        ->where('id', '[0-9]+');
    
    // Search prescriptions
    $router->get('/search', [PrescriptionController::class, 'search'])
        ->middleware(new AuthMiddleware())
        ->middleware(new ValidationMiddleware('prescriptions.search'))
        ->middleware(new RateLimitMiddleware('api'));
    
    // Get prescriptions expiring soon
    $router->get('/expiring-soon', [PrescriptionController::class, 'expiringSoon'])
        ->middleware(new AuthMiddleware())
        ->middleware(new RateLimitMiddleware('api'));
    
    // Get prescriptions needing refill
    $router->get('/needing-refill', [PrescriptionController::class, 'needingRefill'])
        ->middleware(new AuthMiddleware())
        ->middleware(new RateLimitMiddleware('api'));

}, [
    'prefix' => '/api/v1',
    'middleware' => [new AuthMiddleware()]
]);

// Admin routes for prescription management (pharmacy staff only)
$router->group('/admin/prescriptions', function ($router) {
    
    // Get all prescriptions (pharmacy view)
    $router->get('/', [PrescriptionController::class, 'adminIndex'])
        ->middleware(new AuthMiddleware('pharmacist'));
    
    // Update prescription status
    $router->put('/{id}/status', [PrescriptionController::class, 'updateStatus'])
        ->middleware(new AuthMiddleware('pharmacist'))
        ->middleware(new ValidationMiddleware('prescriptions.update_status'))
        ->where('id', '[0-9]+');
    
    // Process refill request
    $router->post('/{id}/process-refill', [PrescriptionController::class, 'processRefill'])
        ->middleware(new AuthMiddleware('pharmacist'))
        ->where('id', '[0-9]+');
    
    // Get pending prescriptions
    $router->get('/pending', [PrescriptionController::class, 'pendingPrescriptions'])
        ->middleware(new AuthMiddleware('pharmacist'));
    
    // Get prescription analytics
    $router->get('/analytics', [PrescriptionController::class, 'analytics'])
        ->middleware(new AuthMiddleware('pharmacist'));

}, [
    'prefix' => '/api/v1',
    'middleware' => [new AuthMiddleware('pharmacist')]
]);

// Validation rules for prescription routes
$validationRules = [
    'prescriptions.upload' => [
        'rx_number' => 'required|string|unique:prescriptions|max:50',
        'medication_name' => 'required|string|max:255',
        'dosage' => 'required|string|max:100',
        'quantity' => 'required|integer|min:1|max:1000',
        'refills_remaining' => 'required|integer|min:0|max:11',
        'prescribed_date' => 'required|date|before_or_equal:today',
        'expiry_date' => 'required|date|after:prescribed_date',
        'doctor_name' => 'required|string|max:255',
        'doctor_phone' => 'required|string|max:20|phone',
        'instructions' => 'nullable|string|max:1000',
        'prescription_image' => 'required|file|mimes:jpg,jpeg,png,pdf|max:10240'
    ],
    
    'prescriptions.transfer' => [
        'current_pharmacy_name' => 'required|string|max:255',
        'current_pharmacy_phone' => 'required|string|max:20|phone',
        'current_pharmacy_address' => 'required|string|max:500',
        'rx_numbers' => 'required|array|min:1|max:10',
        'rx_numbers.*' => 'required|string|max:50',
        'patient_name' => 'required|string|max:255',
        'patient_dob' => 'required|date|before:today',
        'patient_phone' => 'required|string|max:20|phone'
    ],
    
    'prescriptions.update' => [
        'instructions' => 'nullable|string|max:1000',
        'allergies' => 'nullable|string|max:500',
        'medical_conditions' => 'nullable|string|max:500'
    ],
    
    'prescriptions.search' => [
        'q' => 'required|string|min:2|max:100'
    ],
    
    'prescriptions.update_status' => [
        'status' => 'required|in:pending,active,ready,expired,cancelled',
        'notes' => 'nullable|string|max:500'
    ]
];

// Register validation rules
foreach ($validationRules as $ruleName => $rules) {
    ValidationMiddleware::registerRules($ruleName, $rules);
}

// Route documentation
$prescriptionRoutesDoc = [
    'endpoints' => [
        [
            'method' => 'GET',
            'path' => '/api/v1/prescriptions',
            'description' => 'Get all prescriptions for authenticated patient',
            'authentication' => 'Required',
            'parameters' => 'None',
            'response' => 'List of prescriptions with statistics'
        ],
        [
            'method' => 'GET',
            'path' => '/api/v1/prescriptions/{id}',
            'description' => 'Get specific prescription details',
            'authentication' => 'Required',
            'parameters' => 'prescription ID',
            'response' => 'Prescription details with order history'
        ],
        [
            'method' => 'POST',
            'path' => '/api/v1/prescriptions',
            'description' => 'Upload new prescription',
            'authentication' => 'Required',
            'parameters' => 'Prescription data + image file',
            'response' => 'Created prescription object'
        ],
        [
            'method' => 'POST',
            'path' => '/api/v1/prescriptions/{id}/refill',
            'description' => 'Request prescription refill',
            'authentication' => 'Required',
            'parameters' => 'prescription ID',
            'response' => 'Refill request confirmation'
        ],
        [
            'method' => 'POST',
            'path' => '/api/v1/prescriptions/transfer',
            'description' => 'Transfer prescriptions from another pharmacy',
            'authentication' => 'Required',
            'parameters' => 'Transfer request data',
            'response' => 'Transfer initiation confirmation'
        ],
        [
            'method' => 'GET',
            'path' => '/api/v1/prescriptions/status/{rxNumber}',
            'description' => 'Check prescription status by RX number',
            'authentication' => 'Required',
            'parameters' => 'RX number',
            'response' => 'Prescription status information'
        ],
        [
            'method' => 'GET',
            'path' => '/api/v1/prescriptions/{id}/history',
            'description' => 'Get prescription fill history',
            'authentication' => 'Required',
            'parameters' => 'prescription ID',
            'response' => 'Fill history with dates and quantities'
        ],
        [
            'method' => 'PUT',
            'path' => '/api/v1/prescriptions/{id}',
            'description' => 'Update prescription information',
            'authentication' => 'Required',
            'parameters' => 'prescription ID + update data',
            'response' => 'Updated prescription object'
        ],
        [
            'method' => 'GET',
            'path' => '/api/v1/prescriptions/search',
            'description' => 'Search prescriptions by medication or doctor',
            'authentication' => 'Required',
            'parameters' => 'search query (q)',
            'response' => 'Matching prescriptions'
        ],
        [
            'method' => 'GET',
            'path' => '/api/v1/prescriptions/expiring-soon',
            'description' => 'Get prescriptions expiring within threshold',
            'authentication' => 'Required',
            'parameters' => 'days threshold (optional)',
            'response' => 'List of expiring prescriptions'
        ],
        [
            'method' => 'GET',
            'path' => '/api/v1/prescriptions/needing-refill',
            'description' => 'Get prescriptions with low refill count',
            'authentication' => 'Required',
            'parameters' => 'None',
            'response' => 'List of prescriptions needing refill'
        ]
    ],
    
    'admin_endpoints' => [
        [
            'method' => 'GET',
            'path' => '/api/v1/admin/prescriptions',
            'description' => 'Get all prescriptions (pharmacy view)',
            'authentication' => 'Pharmacist role required',
            'parameters' => 'Pagination and filters',
            'response' => 'All prescriptions with patient details'
        ],
        [
            'method' => 'PUT',
            'path' => '/api/v1/admin/prescriptions/{id}/status',
            'description' => 'Update prescription status',
            'authentication' => 'Pharmacist role required',
            'parameters' => 'prescription ID + status data',
            'response' => 'Updated prescription'
        ],
        [
            'method' => 'POST',
            'path' => '/api/v1/admin/prescriptions/{id}/process-refill',
            'description' => 'Process refill request',
            'authentication' => 'Pharmacist role required',
            'parameters' => 'prescription ID',
            'response' => 'Refill processing result'
        ],
        [
            'method' => 'GET',
            'path' => '/api/v1/admin/prescriptions/pending',
            'description' => 'Get pending prescriptions',
            'authentication' => 'Pharmacist role required',
            'parameters' => 'None',
            'response' => 'Pending prescriptions requiring action'
        ],
        [
            'method' => 'GET',
            'path' => '/api/v1/admin/prescriptions/analytics',
            'description' => 'Get prescription analytics',
            'authentication' => 'Pharmacist role required',
            'parameters' => 'Date range filters',
            'response' => 'Analytics data and metrics'
        ]
    ]
];

// Export route documentation for API docs
if (function_exists('register_api_docs')) {
    register_api_docs('prescriptions', $prescriptionRoutesDoc);
}

// Rate limiting configuration for prescription routes
$rateLimitConfig = [
    'prescriptions_upload' => [
        'attempts' => 5,
        'window' => 3600, // 1 hour
        'message' => 'Too many prescription uploads. Please try again later.'
    ],
    'prescriptions_refill' => [
        'attempts' => 10,
        'window' => 300, // 5 minutes
        'message' => 'Too many refill requests. Please wait before trying again.'
    ],
    'prescriptions_general' => [
        'attempts' => 100,
        'window' => 60, // 1 minute
        'message' => 'Too many prescription requests. Please slow down.'
    ]
];

// Register rate limiting for prescription endpoints
foreach ($rateLimitConfig as $key => $config) {
    RateLimitMiddleware::registerLimit($key, $config);
}

return $router;