<?php

namespace App\Utils;

class Helpers
{
    /**
     * Generate a unique prescription number
     */
    public static function generateRxNumber()
    {
        return 'RX' . date('Ymd') . strtoupper(substr(uniqid(), -6));
    }

    /**
     * Generate a unique order number
     */
    public static function generateOrderNumber()
    {
        return 'ORD' . date('YmdHis') . rand(100, 999);
    }

    /**
     * Format phone number to E.164 format
     */
    public static function formatPhoneNumber($phone)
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
     * Calculate age from date of birth
     */
    public static function calculateAge($dateOfBirth)
    {
        $birthDate = new \DateTime($dateOfBirth);
        $today = new \DateTime();
        $age = $today->diff($birthDate);
        return $age->y;
    }

    /**
     * Validate email format
     */
    public static function isValidEmail($email)
    {
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    /**
     * Generate a random temporary password
     */
    public static function generateTempPassword($length = 8)
    {
        $chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        $password = '';
        
        for ($i = 0; $i < $length; $i++) {
            $password .= $chars[random_int(0, strlen($chars) - 1)];
        }
        
        return $password;
    }

    /**
     * Format currency amount
     */
    public static function formatCurrency($amount, $currency = 'USD')
    {
        $formatter = new \NumberFormatter('en_US', \NumberFormatter::CURRENCY);
        return $formatter->formatCurrency($amount, $currency);
    }

    /**
     * Calculate estimated delivery time
     */
    public static function calculateDeliveryTime($deliveryMethod, $orderTime = null)
    {
        $orderTime = $orderTime ?: time();
        $baseTime = $orderTime;
        
        switch ($deliveryMethod) {
            case 'pickup':
                $baseTime += 4 * 3600; // 4 hours for pickup
                break;
            case 'delivery':
                $baseTime += 24 * 3600; // 24 hours for delivery
                break;
            default:
                $baseTime += 6 * 3600; // 6 hours default
        }
        
        return date('Y-m-d H:i:s', $baseTime);
    }

    /**
     * Sanitize user input
     */
    public static function sanitizeInput($input)
    {
        if (is_array($input)) {
            return array_map([self::class, 'sanitizeInput'], $input);
        }
        
        return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
    }

    /**
     * Check if string contains HTML
     */
    public static function containsHTML($string)
    {
        return $string !== strip_tags($string);
    }

    /**
     * Generate a verification code
     */
    public static function generateVerificationCode($length = 6)
    {
        return str_pad(random_int(0, pow(10, $length) - 1), $length, '0', STR_PAD_LEFT);
    }

    /**
     * Convert array to CSV string
     */
    public static function arrayToCsv($array)
    {
        $output = fopen('php://temp', 'r+');
        
        foreach ($array as $row) {
            fputcsv($output, $row);
        }
        
        rewind($output);
        $csv = stream_get_contents($output);
        fclose($output);
        
        return $csv;
    }
}