<?php

namespace App\Services;

use App\Utils\Responses;

class SMSService
{
    use Responses;

    private $client;
    private $fromNumber;

    public function __construct()
    {
        $this->fromNumber = $_ENV['TWILIO_PHONE_NUMBER'];
        $this->initializeClient();
    }

    /**
     * Initialize SMS client (Twilio)
     */
    private function initializeClient()
    {
        // Initialize Twilio client
        $accountSid = $_ENV['TWILIO_ACCOUNT_SID'];
        $authToken = $_ENV['TWILIO_AUTH_TOKEN'];
        
        // This would be the actual Twilio initialization
        // $this->client = new \Twilio\Rest\Client($accountSid, $authToken);
    }

    /**
     * Send prescription ready SMS
     */
    public function sendPrescriptionReadySMS($patient, $prescription)
    {
        $message = "Hi {$patient->first_name}, your prescription for {$prescription->medication_name} is ready for pickup at MediCare+ Pharmacy. RX: {$prescription->rx_number}";
        
        return $this->sendSMS($patient->phone, $message);
    }

    /**
     * Send order status update SMS
     */
    public function sendOrderStatusSMS($patient, $order, $status)
    {
        $statusMessages = [
            'ready' => "Your order #{$order->order_number} is ready for pickup at MediCare+ Pharmacy.",
            'shipped' => "Your order #{$order->order_number} has been shipped and will arrive soon.",
            'delivered' => "Your order #{$order->order_number} has been delivered.",
            'delayed' => "Your order #{$order->order_number} is delayed. We'll update you soon."
        ];

        $message = $statusMessages[$status] ?? "Your order #{$order->order_number} status has been updated.";
        
        return $this->sendSMS($patient->phone, $message);
    }

    /**
     * Send appointment reminder SMS
     */
    public function sendAppointmentReminderSMS($patient, $appointment)
    {
        $date = date('M j, Y', strtotime($appointment->appointment_date));
        $time = date('g:i A', strtotime($appointment->appointment_time));
        
        $message = "Reminder: You have an appointment at MediCare+ Pharmacy on {$date} at {$time}.";
        
        return $this->sendSMS($patient->phone, $message);
    }

    /**
     * Send refill reminder SMS
     */
    public function sendRefillReminderSMS($patient, $prescription)
    {
        $message = "Reminder: Your prescription for {$prescription->medication_name} has refills available. Reply REFILL to refill.";
        
        return $this->sendSMS($patient->phone, $message);
    }

    /**
     * Send verification code SMS
     */
    public function sendVerificationCodeSMS($phone, $code)
    {
        $message = "Your One Stop+ Pharmacy verification code is: {$code}. This code expires in 10 minutes.";
        
        return $this->sendSMS($phone, $message);
    }

    /**
     * Generic SMS sending method
     */
    public function sendSMS($to, $message)
    {
        try {
            // In real implementation, this would use Twilio API
            /*
            $message = $this->client->messages->create(
                $to,
                [
                    'from' => $this->fromNumber,
                    'body' => $message
                ]
            );
            */

            // Log SMS sending
            $this->logSMS($to, $message, true);
            
            return true;
            
        } catch (\Exception $e) {
            error_log("SMS sending failed: " . $e->getMessage());
            $this->logSMS($to, $message, false);
            return false;
        }
    }

    /**
     * Log SMS for audit purposes
     */
    private function logSMS($to, $message, $success)
    {
        $logEntry = [
            'timestamp' => date('Y-m-d H:i:s'),
            'to' => $to,
            'message' => $message,
            'success' => $success
        ];
        
        // In real implementation, this would write to a database
        error_log("SMS sent: " . json_encode($logEntry));
    }

    /**
     * Validate phone number format
     */
    public function validatePhoneNumber($phone)
    {
        $cleaned = preg_replace('/[^0-9]/', '', $phone);
        return strlen($cleaned) >= 10 && strlen($cleaned) <= 15;
    }

    /**
     * Format phone number for SMS
     */
    public function formatPhoneNumber($phone)
    {
        $cleaned = preg_replace('/[^0-9]/', '', $phone);
        
        if (strlen($cleaned) === 10) {
            return '+1' . $cleaned;
        } elseif (strlen($cleaned) === 11 && $cleaned[0] === '1') {
            return '+' . $cleaned;
        }
        
        return $phone;
    }
}