<?php

use App\Controllers\ChatController;
use App\Middleware\AuthMiddleware;
use App\Middleware\RateLimitMiddleware;

$router->post('/sessions', [ChatController::class, 'startSession'])
    ->middleware(new AuthMiddleware())
    ->middleware(new RateLimitMiddleware('api'));

$router->get('/sessions', [ChatController::class, 'getSessions'])
    ->middleware(new AuthMiddleware());

$router->get('/sessions/{id}/messages', [ChatController::class, 'getMessages'])
    ->middleware(new AuthMiddleware());

$router->post('/messages', [ChatController::class, 'sendMessage'])
    ->middleware(new AuthMiddleware())
    ->middleware(new RateLimitMiddleware('api'));

$router->post('/sessions/{id}/close', [ChatController::class, 'closeSession'])
    ->middleware(new AuthMiddleware());