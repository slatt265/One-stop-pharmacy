<?php

use App\Controllers\AuthController;
use App\Middleware\ValidationMiddleware;
use App\Middleware\RateLimitMiddleware;

$router->post('/register', [AuthController::class, 'register'])
    ->middleware(new ValidationMiddleware('auth.register'))
    ->middleware(new RateLimitMiddleware('auth'));

$router->post('/login', [AuthController::class, 'login'])
    ->middleware(new RateLimitMiddleware('auth'));

$router->post('/logout', [AuthController::class, 'logout'])
    ->middleware(new AuthMiddleware());

$router->post('/refresh', [AuthController::class, 'refresh'])
    ->middleware(new AuthMiddleware());

$router->post('/forgot-password', [AuthController::class, 'forgotPassword'])
    ->middleware(new RateLimitMiddleware('auth'));

$router->post('/reset-password', [AuthController::class, 'resetPassword'])
    ->middleware(new RateLimitMiddleware('auth'));

$router->get('/me', [AuthController::class, 'me'])
    ->middleware(new AuthMiddleware());