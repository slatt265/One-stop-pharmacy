<?php

namespace App\Utils;

class Validators
{
    /**
     * Validate request data against rules
     */
    public function validateRequest($request, $rules)
    {
        $validator = new \Valitron\Validator((array) $request);
        $validator->rules($rules);
        
        return $validator;
    }

    /**
     * Custom validation rules
     */
    public static function registerCustomRules()
    {
        \Valitron\Validator::addRule('phone', function($field, $value, $params, $fields) {
            $cleaned = preg_replace('/[^0-9]/', '', $value);
            return strlen($cleaned) >= 10 && strlen($cleaned) <= 15;
        }, 'must be a valid phone number');

        \Valitron\Validator::addRule('password_strength', function($field, $value, $params, $fields) {
            $score = 0;
            
            // Length
            if (strlen($value) >= 8) $score++;
            
            // Uppercase
            if (preg_match('/[A-Z]/', $value)) $score++;
            
            // Lowercase
            if (preg_match('/[a-z]/', $value)) $score++;
            
            // Numbers
            if (preg_match('/[0-9]/', $value)) $score++;
            
            // Special characters
            if (preg_match('/[^A-Za-z0-9]/', $value)) $score++;
            
            return $score >= 3;
        }, 'must meet password strength requirements');

        \Valitron\Validator::addRule('rx_number', function($field, $value, $params, $fields) {
            return preg_match('/^RX[A-Z0-9]{8,15}$/i', $value);
        }, 'must be a valid prescription number');

        \Valitron\Validator::addRule('date_future', function($field, $value, $params, $fields) {
            return strtotime($value) > time();
        }, 'must be a future date');

        \Valitron\Validator::addRule('age_limit', function($field, $value, $params, $fields) {
            $age = (new \DateTime($value))->diff(new \DateTime())->y;
            $minAge = $params[0] ?? 18;
            return $age >= $minAge;
        }, 'must be at least {0} years old');
    }

    /**
     * Validate prescription data
     */
    public static function validatePrescription($data)
    {
        $validator = new \Valitron\Validator($data);
        
        $validator->rules([
            'required' => [
                ['rx_number'], ['medication_name'], ['dosage'], 
                ['quantity'], ['prescribed_date'], ['expiry_date']
            ],
            'rx_number' => [['rx_number']],
            'date' => [
                ['prescribed_date'], ['expiry_date']
            ],
            'date_after' => [
                ['expiry_date', 'prescribed_date']
            ],
            'integer' => [
                ['quantity'], ['refills_remaining']
            ],
            'min' => [
                ['quantity', 1],
                ['refills_remaining', 0]
            ]
        ]);

        return $validator->validate();
    }

    /**
     * Validate patient registration data
     */
    public static function validatePatientRegistration($data)
    {
        $validator = new \Valitron\Validator($data);
        
        $validator->rules([
            'required' => [
                ['email'], ['password'], ['first_name'], ['last_name'],
                ['date_of_birth'], ['phone']
            ],
            'email' => [['email']],
            'emailDomain' => [['email']],
            'lengthMin' => [['password', 8]],
            'password_strength' => [['password']],
            'alpha' => [['first_name'], ['last_name']],
            'date' => [['date_of_birth']],
            'age_limit' => [['date_of_birth', 18]],
            'phone' => [['phone']]
        ]);

        return $validator->validate();
    }

    /**
     * Validate order data
     */
    public static function validateOrder($data)
    {
        $validator = new \Valitron\Validator($data);
        
        $validator->rules([
            'required' => [
                ['items'], ['delivery_method']
            ],
            'array' => [['items']],
            'min' => [['items', 1]],
            'in' => [['delivery_method', ['pickup', 'delivery']]]
        ]);

        // Validate each item
        if (isset($data['items']) && is_array($data['items'])) {
            foreach ($data['items'] as $index => $item) {
                $itemValidator = new \Valitron\Validator($item);
                $itemValidator->rule('required', ['product_id', 'prescription_id'])->message('Either product_id or prescription_id is required');
                $itemValidator->rule('integer', 'quantity');
                $itemValidator->rule('min', 'quantity', 1);
                
                if (!$itemValidator->validate()) {
                    return false;
                }
            }
        }

        return $validator->validate();
    }

    /**
     * Validate file upload
     */
    public static function validateFileUpload($file, $allowedTypes = [], $maxSize = 10240)
    {
        if (!$file || !isset($file['error']) || $file['error'] !== UPLOAD_ERR_OK) {
            return false;
        }

        // Check file size
        if ($file['size'] > $maxSize * 1024) {
            return false;
        }

        // Check file type
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        if (!empty($allowedTypes) && !in_array($extension, $allowedTypes)) {
            return false;
        }

        // Additional security checks
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        $allowedMimeTypes = [
            'image/jpeg', 'image/png', 'image/jpg', 'application/pdf'
        ];

        return in_array($mimeType, $allowedMimeTypes);
    }

    /**
     * Get validation errors as formatted array
     */
    public static function getValidationErrors($validator)
    {
        $errors = [];
        
        foreach ($validator->errors() as $field => $fieldErrors) {
            $errors[$field] = $fieldErrors[0]; // Get first error per field
        }
        
        return $errors;
    }
}