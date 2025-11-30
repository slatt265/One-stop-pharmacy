<?php

use App\Controllers\ProductController;
use App\Middleware\RateLimitMiddleware;

$router->get('/', [ProductController::class, 'index'])
    ->middleware(new RateLimitMiddleware('api'));

$router->get('/categories', [ProductController::class, 'categories'])
    ->middleware(new RateLimitMiddleware('api'));

$router->get('/featured', [ProductController::class, 'featured'])
    ->middleware(new RateLimitMiddleware('api'));

$router->get('/search', [ProductController::class, 'search'])
    ->middleware(new RateLimitMiddleware('api'));

$router->get('/{id}', [ProductController::class, 'show'])
    ->middleware(new RateLimitMiddleware('api'));