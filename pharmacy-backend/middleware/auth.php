<?php

namespace App\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Firebase\JWT\ExpiredException;
use Firebase\JWT\SignatureInvalidException;
use App\Utils\Responses;

class AuthMiddleware
{
    use Responses;

    public function handle($request, Closure $next, $role = null)
    {
        $token = $this->getTokenFromRequest($request);

        if (!$token) {
            return $this->errorResponse('Authentication token required', 401);
        }

        try {
            $payload = JWT::decode($token, new Key(env('JWT_SECRET'), 'HS256'));
            $request->user = $payload->user;
            
            // Check role if specified
            if ($role && $request->user->role !== $role) {
                return $this->errorResponse('Insufficient permissions', 403);
            }

        } catch (ExpiredException $e) {
            return $this->errorResponse('Token has expired', 401);
        } catch (SignatureInvalidException $e) {
            return $this->errorResponse('Invalid token signature', 401);
        } catch (\Exception $e) {
            return $this->errorResponse('Invalid authentication token', 401);
        }

        return $next($request);
    }

    private function getTokenFromRequest($request)
    {
        $header = $request->header('Authorization');
        
        if (preg_match('/Bearer\s+(.*)$/i', $header, $matches)) {
            return $matches[1];
        }

        return $request->input('token') ?: null;
    }
}