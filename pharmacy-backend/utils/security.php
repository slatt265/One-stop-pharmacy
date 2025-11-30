<?php

namespace App\Utils;

class Security
{
    /**
     * Hash password using bcrypt
     */
    public static function hashPassword($password)
    {
        return password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
    }

    /**
     * Verify password against hash
     */
    public static function verifyPassword($password, $hash)
    {
        return password_verify($password, $hash);
    }

    /**
     * Generate JWT token
     */
    public static function generateJWT($payload, $expiry = 3600)
    {
        $payload['iat'] = time();
        $payload['exp'] = time() + $expiry;
        $payload['iss'] = $_ENV['APP_URL'] ?? 'http://localhost';

        return \Firebase\JWT\JWT::encode($payload, $_ENV['JWT_SECRET'], 'HS256');
    }

    /**
     * Verify JWT token
     */
    public static function verifyJWT($token)
    {
        try {
            return \Firebase\JWT\JWT::decode($token, new \Firebase\JWT\Key($_ENV['JWT_SECRET'], 'HS256'));
        } catch (\Exception $e) {
            return false;
        }
    }

    /**
     * Generate CSRF token
     */
    public static function generateCSRFToken()
    {
        $token = bin2hex(random_bytes(32));
        $_SESSION['csrf_token'] = $token;
        $_SESSION['csrf_token_time'] = time();
        return $token;
    }

    /**
     * Verify CSRF token
     */
    public static function verifyCSRFToken($token, $maxAge = 3600)
    {
        if (!isset($_SESSION['csrf_token']) || !isset($_SESSION['csrf_token_time'])) {
            return false;
        }

        if ($_SESSION['csrf_token'] !== $token) {
            return false;
        }

        if (time() - $_SESSION['csrf_token_time'] > $maxAge) {
            unset($_SESSION['csrf_token'], $_SESSION['csrf_token_time']);
            return false;
        }

        return true;
    }

    /**
     * Sanitize input data
     */
    public static function sanitize($data)
    {
        if (is_array($data)) {
            return array_map([self::class, 'sanitize'], $data);
        }

        $data = trim($data);
        $data = stripslashes($data);
        $data = htmlspecialchars($data, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        
        return $data;
    }

    /**
     * Validate email format and domain
     */
    public static function validateEmail($email)
    {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return false;
        }

        // Check domain validity
        $domain = explode('@', $email)[1];
        return checkdnsrr($domain, 'MX');
    }

    /**
     * Encrypt data
     */
    public static function encrypt($data, $key = null)
    {
        $key = $key ?: $_ENV['APP_KEY'];
        $method = 'AES-256-CBC';
        $iv = random_bytes(16);
        
        $encrypted = openssl_encrypt($data, $method, $key, 0, $iv);
        return base64_encode($iv . $encrypted);
    }

    /**
     * Decrypt data
     */
    public static function decrypt($data, $key = null)
    {
        $key = $key ?: $_ENV['APP_KEY'];
        $method = 'AES-256-CBC';
        
        $data = base64_decode($data);
        $iv = substr($data, 0, 16);
        $encrypted = substr($data, 16);
        
        return openssl_decrypt($encrypted, $method, $key, 0, $iv);
    }

    /**
     * Generate secure random string
     */
    public static function generateRandomString($length = 32)
    {
        return bin2hex(random_bytes($length / 2));
    }

    /**
     * Validate file upload for security
     */
    public static function validateUploadedFile($file)
    {
        // Check for upload errors
        if ($file['error'] !== UPLOAD_ERR_OK) {
            return false;
        }

        // Check file size (max 10MB)
        if ($file['size'] > 10 * 1024 * 1024) {
            return false;
        }

        // Check MIME type
        $allowedMimeTypes = [
            'image/jpeg', 'image/png', 'image/gif', 
            'application/pdf', 'text/plain'
        ];
        
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        if (!in_array($mimeType, $allowedMimeTypes)) {
            return false;
        }

        // Additional image validation
        if (strpos($mimeType, 'image/') === 0) {
            $imageInfo = getimagesize($file['tmp_name']);
            if (!$imageInfo) {
                return false;
            }
        }

        return true;
    }

    /**
     * Prevent SQL injection by escaping parameters
     */
    public static function escapeSQL($value, $connection = null)
    {
        if ($connection instanceof \PDO) {
            return $connection->quote($value);
        }

        // Basic escaping if no PDO connection
        return str_replace(
            ['\\', "\0", "\n", "\r", "'", '"', "\x1a"],
            ['\\\\', '\\0', '\\n', '\\r', "\\'", '\\"', '\\Z'],
            $value
        );
    }

    /**
     * Validate and sanitize phone number
     */
    public static function sanitizePhone($phone)
    {
        $cleaned = preg_replace('/[^0-9]/', '', $phone);
        
        if (strlen($cleaned) === 10) {
            return '+1' . $cleaned;
        } elseif (strlen($cleaned) === 11 && $cleaned[0] === '1') {
            return '+' . $cleaned;
        }
        
        return $phone;
    }

    /**
     * Check if password is strong enough
     */
    public static function isStrongPassword($password)
    {
        $score = 0;
        
        // Length
        if (strlen($password) >= 8) $score++;
        
        // Uppercase
        if (preg_match('/[A-Z]/', $password)) $score++;
        
        // Lowercase
        if (preg_match('/[a-z]/', $password)) $score++;
        
        // Numbers
        if (preg_match('/[0-9]/', $password)) $score++;
        
        // Special characters
        if (preg_match('/[^A-Za-z0-9]/', $password)) $score++;
        
        return $score >= 4;
    }

    /**
     * Generate secure token for password reset
     */
    public static function generateSecureToken($length = 32)
    {
        return bin2hex(random_bytes($length));
    }

    /**
     * Validate URL for security
     */
    public static function validateURL($url)
    {
        $parsed = parse_url($url);
        
        if (!isset($parsed['scheme']) || !in_array($parsed['scheme'], ['http', 'https'])) {
            return false;
        }
        
        if (!isset($parsed['host'])) {
            return false;
        }
        
        // Check for suspicious patterns
        $suspiciousPatterns = [
            '/javascript:/i',
            '/vbscript:/i',
            '/data:/i',
            '/<\s*script/i'
        ];
        
        foreach ($suspiciousPatterns as $pattern) {
            if (preg_match($pattern, $url)) {
                return false;
            }
        }
        
        return true;
    }
}