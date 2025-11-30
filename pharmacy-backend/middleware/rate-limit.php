<?php

namespace App\Middleware;

use Closure;
use App\Utils\Responses;

class RateLimitMiddleware
{
    use Responses;

    protected $limits = [
        'auth' => [
            'attempts' => 5,
            'window' => 60, // seconds
        ],
        'api' => [
            'attempts' => 100,
            'window' => 60,
        ],
        'uploads' => [
            'attempts' => 10,
            'window' => 3600,
        ]
    ];

    public function handle($request, Closure $next, $type = 'api')
    {
        if (!isset($this->limits[$type])) {
            return $next($request);
        }

        $key = $this->getRateLimitKey($request, $type);
        $limit = $this->limits[$type];

        $attempts = $this->getCurrentAttempts($key);
        
        if ($attempts >= $limit['attempts']) {
            return $this->errorResponse(
                'Too many requests. Please try again later.',
                429,
                ['retry_after' => $this->getRetryAfter($key, $limit['window'])]
            );
        }

        $this->incrementAttempts($key, $limit['window']);

        $response = $next($request);

        $response->header('X-RateLimit-Limit', $limit['attempts']);
        $response->header('X-RateLimit-Remaining', $limit['attempts'] - $attempts - 1);

        return $response;
    }

    private function getRateLimitKey($request, $type)
    {
        $user = $request->user ? $request->user->id : $request->ip();
        return "rate_limit:{$type}:{$user}";
    }

    private function getCurrentAttempts($key)
    {
        // Using Redis or file-based storage for rate limiting
        $storage = $this->getStorage();
        return $storage->get($key) ?: 0;
    }

    private function incrementAttempts($key, $window)
    {
        $storage = $this->getStorage();
        $current = $this->getCurrentAttempts($key);
        
        if ($current === 0) {
            $storage->set($key, 1, $window);
        } else {
            $storage->increment($key);
        }
    }

    private function getRetryAfter($key, $window)
    {
        $storage = $this->getStorage();
        $ttl = $storage->ttl($key);
        return $ttl > 0 ? $ttl : $window;
    }

    private function getStorage()
    {
        // Return Redis or file storage instance
        // For simplicity, using a basic implementation
        return new class {
            private $data = [];
            
            public function get($key) { return $this->data[$key] ?? null; }
            public function set($key, $value, $expire) { $this->data[$key] = $value; }
            public function increment($key) { $this->data[$key]++; }
            public function ttl($key) { return 60; } // Simplified
        };
    }
}