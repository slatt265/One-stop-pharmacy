<?php

use App\Controllers\PatientController;
use App\Middleware\AuthMiddleware;

$router->get('/profile', [PatientController::class, 'profile'])
    ->middleware(new AuthMiddleware());

$router->put('/profile', [PatientController::class, 'updateProfile'])
    ->middleware(new AuthMiddleware());

$router->get('/prescriptions', [PatientController::class, 'prescriptions'])
    ->middleware(new AuthMiddleware());

$router->get('/orders', [PatientController::class, 'orders'])
    ->middleware(new AuthMiddleware());

$router->get('/dashboard', [PatientController::class, 'dashboard'])
    ->middleware(new AuthMiddleware());<?php

use App\Controllers\PatientController;
use App\Middleware\AuthMiddleware;

$router->get('/profile', [PatientController::class, 'profile'])
    ->middleware(new AuthMiddleware());

$router->put('/profile', [PatientController::class, 'updateProfile'])
    ->middleware(new AuthMiddleware());

$router->get('/prescriptions', [PatientController::class, 'prescriptions'])
    ->middleware(new AuthMiddleware());

$router->get('/orders', [PatientController::class, 'orders'])
    ->middleware(new AuthMiddleware());

$router->get('/dashboard', [PatientController::class, 'dashboard'])
    ->middleware(new AuthMiddleware());