<?php

namespace App\Middleware;

use Closure;
use App\Utils\Validators;
use App\Utils\Responses;

class ValidationMiddleware
{
    use Validators, Responses;

    protected $rules = [
        'auth.register' => [
            'email' => 'required|email|unique:users',
            'password' => 'required|min:8|confirmed',
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'date_of_birth' => 'required|date',
            'phone' => 'required|string|max:20',
        ],
        'prescriptions.upload' => [
            'rx_number' => 'required|string|unique:prescriptions',
            'medication_name' => 'required|string|max:255',
            'dosage' => 'required|string|max:100',
            'quantity' => 'required|integer|min:1',
            'refills_remaining' => 'required|integer|min:0',
            'prescribed_date' => 'required|date',
            'expiry_date' => 'required|date|after:prescribed_date',
            'doctor_name' => 'required|string|max:255',
            'doctor_phone' => 'required|string|max:20',
        ],
        'orders.create' => [
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required_without:items.*.prescription_id|exists:products,id',
            'items.*.prescription_id' => 'required_without:items.*.product_id|exists:prescriptions,id',
            'items.*.quantity' => 'required|integer|min:1',
            'delivery_method' => 'required|in:pickup,delivery',
        ]
    ];

    public function handle($request, Closure $next, $validationRule)
    {
        if (!isset($this->rules[$validationRule])) {
            return $this->errorResponse('Validation rule not found', 500);
        }

        $validator = $this->validateRequest($request, $this->rules[$validationRule]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, [
                'errors' => $validator->errors()
            ]);
        }

        return $next($request);
    }
}