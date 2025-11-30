<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PrescriptionController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\HealthInfoController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\PatientController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);

// Health information (public)
Route::get('/health/articles', [HealthInfoController::class, 'articles']);
Route::get('/health/articles/{id}', [HealthInfoController::class, 'showArticle']);
Route::get('/health/drugs/search', [HealthInfoController::class, 'searchDrugs']);
Route::get('/health/drugs/{id}', [HealthInfoController::class, 'drugDetails']);
Route::post('/health/bmi', [HealthInfoController::class, 'calculateBMI']);

// Products (public)
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/categories', [ProductController::class, 'categories']);
Route::get('/products/featured', [ProductController::class, 'featured']);
Route::get('/products/search', [ProductController::class, 'search']);
Route::get('/products/{id}', [ProductController::class, 'show']);

// Protected routes
Route::middleware('auth:api')->group(function () {
    // Authentication
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/auth/refresh', [AuthController::class, 'refresh']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Patient profile
    Route::get('/patients/profile', [PatientController::class, 'profile']);
    Route::put('/patients/profile', [PatientController::class, 'updateProfile']);
    Route::get('/patients/prescriptions', [PatientController::class, 'prescriptions']);
    Route::get('/patients/orders', [PatientController::class, 'orders']);

    // Prescriptions
    Route::get('/prescriptions', [PrescriptionController::class, 'index']);
    Route::post('/prescriptions', [PrescriptionController::class, 'store']);
    Route::get('/prescriptions/{id}', [PrescriptionController::class, 'show']);
    Route::post('/prescriptions/{id}/refill', [PrescriptionController::class, 'requestRefill']);
    Route::post('/prescriptions/transfer', [PrescriptionController::class, 'transfer']);
    Route::get('/prescriptions/status/{rxNumber}', [PrescriptionController::class, 'checkStatus']);

    // Orders
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);
    Route::put('/orders/{id}/cancel', [OrderController::class, 'cancel']);

    // Health tools (protected for tracking)
    Route::post('/health/interactions', [HealthInfoController::class, 'checkInteractions']);

    // Chat
    Route::post('/chat/sessions', [ChatController::class, 'startSession']);
    Route::get('/chat/sessions', [ChatController::class, 'getSessions']);
    Route::get('/chat/sessions/{id}/messages', [ChatController::class, 'getMessages']);
    Route::post('/chat/messages', [ChatController::class, 'sendMessage']);
    Route::post('/chat/sessions/{id}/close', [ChatController::class, 'closeSession']);
});

// Admin routes
Route::middleware(['auth:api', 'admin'])->prefix('admin')->group(function () {
    // Admin-specific endpoints would go here
});

// Pharmacy staff routes
Route::middleware(['auth:api', 'pharmacist'])->prefix('pharmacy')->group(function () {
    // Pharmacy staff endpoints would go here
});