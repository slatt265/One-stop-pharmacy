<?php

use App\Controllers\OrderController;
use App\Middleware\AuthMiddleware;
use App\Middleware\ValidationMiddleware;

$router->get('/', [OrderController::class, 'index'])
    ->middleware(new AuthMiddleware());

$router->post('/', [OrderController::class, 'store'])
    ->middleware(new AuthMiddleware())
    ->middleware(new ValidationMiddleware('orders.create'));

$router->get('/{id}', [OrderController::class, 'show'])
    ->middleware(new AuthMiddleware());

$router->put('/{id}/cancel', [OrderController::class, 'cancel'])
    ->middleware(new AuthMiddleware());