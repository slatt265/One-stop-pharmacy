<?php

require_once __DIR__ . '/../vendor/autoload.php';

use App\Utils\Responses;
use App\Middleware\CorsMiddleware;

// Load environment variables
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__ . '/../');
$dotenv->load();

// Set error reporting
if ($_ENV['APP_ENV'] === 'production') {
    error_reporting(0);
    ini_set('display_errors', 0);
} else {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
}

// Set timezone
date_default_timezone_set($_ENV['APP_TIMEZONE'] ?? 'UTC');

// Initialize application
$app = new App\Application();

// Add CORS middleware
$app->addMiddleware(new CorsMiddleware());

// Register routes
require_once __DIR__ . '/../routes/api.php';

// Handle the request
$response = $app->handle($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);

// Send response
http_response_code($response->statusCode);

foreach ($response->headers as $name => $value) {
    header("$name: $value");
}

if (isset($response->filePath)) {
    // File download response
    readfile($response->filePath);
} else {
    // JSON response
    echo $response->body;
}

// Log request
$app->logRequest();