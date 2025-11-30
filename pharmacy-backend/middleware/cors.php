<?php

namespace App\Middleware;

use Closure;
use App\Utils\Responses;

class CorsMiddleware
{
    use Responses;

    public function handle($request, Closure $next)
    {
        $headers = [
            'Access-Control-Allow-Origin' => $this->getAllowedOrigins(),
            'Access-Control-Allow-Methods' => 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers' => 'Content-Type, Authorization, X-Requested-With, X-CSRF-Token',
            'Access-Control-Allow-Credentials' => 'true',
            'Access-Control-Max-Age' => '86400',
        ];

        if ($request->isMethod('OPTIONS')) {
            return $this->successResponse('OK', 200, $headers);
        }

        $response = $next($request);

        foreach ($headers as $key => $value) {
            $response->header($key, $value);
        }

        return $response;
    }

    private function getAllowedOrigins()
    {
        $allowedOrigins = [
            'http://localhost:3000',
            'https://medicare-pharmacy.com',
            'https://www.medicare-pharmacy.com',
        ];

        $frontendUrl = env('FRONTEND_URL');
        if ($frontendUrl) {
            $allowedOrigins[] = $frontendUrl;
        }

        $requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if (in_array($requestOrigin, $allowedOrigins)) {
            return $requestOrigin;
        }

        return $allowedOrigins[0];
    }
}