<?php

namespace App\Services;

use App\Utils\Responses;

class NotificationService
{
    use Responses;

    private $emailService;
    private $smsService;
    private $pushService;

    public function __construct()
    {
        $this->emailService = new EmailService();
        $this->smsService = new SMSService();
        $this->pushService = new PushNotificationService();
    }

    /**
     * Send prescription ready notification
     */
    public function sendPrescriptionReadyNotification($patient, $prescription, $channels = ['email', 'sms'])
    {
        $results = [];

        if (in_array('email', $channels)) {
            $results['email'] = $this->emailService->sendPrescriptionReadyEmail($patient, $prescription);
        }

        if (in_array('sms', $channels)) {
            $results['sms'] = $this->smsService->sendPrescriptionReadySMS($patient, $prescription);
        }

        if (in_array('push', $channels)) {
            $results['push'] = $this->pushService->sendPrescriptionReadyPush($patient, $prescription);
        }

        return $results;
    }

    /**
     * Send order status notification
     */
    public function sendOrderStatusNotification($patient, $order, $status, $channels = ['email', 'sms'])
    {
        $results = [];

        if (in_array('email', $channels)) {
            $results['email'] = $this->emailService->sendOrderConfirmationEmail($patient, $order);
        }

        if (in_array('sms', $channels)) {
            $results['sms'] = $this->smsService->sendOrderStatusSMS($patient, $order, $status);
        }

        if (in_array('push', $channels)) {
            $results['push'] = $this->pushService->sendOrderStatusPush($patient, $order, $status);
        }

        return $results;
    }

    /**
     * Send appointment reminder
     */
    public function sendAppointmentReminder($patient, $appointment, $channels = ['email', 'sms'])
    {
        $results = [];

        if (in_array('email', $channels)) {
            $results['email'] = $this->emailService->sendAppointmentReminder($patient, $appointment);
        }

        if (in_array('sms', $channels)) {
            $results['sms'] = $this->smsService->sendAppointmentReminderSMS($patient, $appointment);
        }

        if (in_array('push', $channels)) {
            $results['push'] = $this->pushService->sendAppointmentReminderPush($patient, $appointment);
        }

        return $results;
    }

    /**
     * Send refill reminder
     */
    public function sendRefillReminder($patient, $prescription, $channels = ['email', 'sms'])
    {
        $results = [];

        if (in_array('email', $channels)) {
            $results['email'] = $this->emailService->sendRefillReminder($patient, $prescription);
        }

        if (in_array('sms', $channels)) {
            $results['sms'] = $this->smsService->sendRefillReminderSMS($patient, $prescription);
        }

        if (in_array('push', $channels)) {
            $results['push'] = $this->pushService->sendRefillReminderPush($patient, $prescription);
        }

        return $results;
    }

    /**
     * Send welcome notification
     */
    public function sendWelcomeNotification($patient, $tempPassword = null, $channels = ['email'])
    {
        $results = [];

        if (in_array('email', $channels)) {
            $results['email'] = $this->emailService->sendWelcomeEmail($patient, $tempPassword);
        }

        if (in_array('sms', $channels)) {
            $results['sms'] = $this->smsService->sendWelcomeSMS($patient);
        }

        return $results;
    }

    /**
     * Send password reset notification
     */
    public function sendPasswordResetNotification($user, $resetToken, $channels = ['email'])
    {
        $results = [];

        if (in_array('email', $channels)) {
            $results['email'] = $this->emailService->sendPasswordResetEmail($user, $resetToken);
        }

        if (in_array('sms', $channels)) {
            $results['sms'] = $this->smsService->sendPasswordResetSMS($user, $resetToken);
        }

        return $results;
    }

    /**
     * Send system notification
     */
    public function sendSystemNotification($patient, $title, $message, $channels = ['email'])
    {
        $results = [];

        if (in_array('email', $channels)) {
            $results['email'] = $this->emailService->sendSystemEmail($patient, $title, $message);
        }

        if (in_array('sms', $channels)) {
            $results['sms'] = $this->smsService->sendSystemSMS($patient, $message);
        }

        if (in_array('push', $channels)) {
            $results['push'] = $this->pushService->sendSystemPush($patient, $title, $message);
        }

        return $results;
    }

    /**
     * Log notification for audit purposes
     */
    private function logNotification($patientId, $type, $channels, $results)
    {
        $logEntry = [
            'patient_id' => $patientId,
            'type' => $type,
            'channels' => $channels,
            'results' => $results,
            'sent_at' => date('Y-m-d H:i:s')
        ];

        // In real implementation, this would write to a database
        error_log("Notification sent: " . json_encode($logEntry));
    }

    /**
     * Get notification preferences for patient
     */
    public function getNotificationPreferences($patientId)
    {
        // This would fetch from database
        return [
            'email' => true,
            'sms' => true,
            'push' => false,
            'prescription_ready' => ['email', 'sms'],
            'order_updates' => ['email', 'sms'],
            'appointment_reminders' => ['email', 'sms'],
            'refill_reminders' => ['email'],
            'promotional' => ['email']
        ];
    }

    /**
     * Update notification preferences
     */
    public function updateNotificationPreferences($patientId, $preferences)
    {
        // This would update in database
        return [
            'success' => true,
            'preferences' => $preferences
        ];
    }
}

class PushNotificationService
{
    /**
     * Send prescription ready push notification
     */
    public function sendPrescriptionReadyPush($patient, $prescription)
    {
        $title = "Prescription Ready";
        $message = "Your prescription for {$prescription->medication_name} is ready for pickup";
        
        return $this->sendPush($patient, $title, $message, [
            'type' => 'prescription_ready',
            'prescription_id' => $prescription->id,
            'rx_number' => $prescription->rx_number
        ]);
    }

    /**
     * Send order status push notification
     */
    public function sendOrderStatusPush($patient, $order, $status)
    {
        $title = "Order Update";
        $message = "Your order #{$order->order_number} status has been updated";
        
        return $this->sendPush($patient, $title, $message, [
            'type' => 'order_update',
            'order_id' => $order->id,
            'status' => $status
        ]);
    }

    /**
     * Send appointment reminder push notification
     */
    public function sendAppointmentReminderPush($patient, $appointment)
    {
        $date = date('M j, Y', strtotime($appointment->appointment_date));
        $title = "Appointment Reminder";
        $message = "You have an appointment on {$date} at {$appointment->appointment_time}";
        
        return $this->sendPush($patient, $title, $message, [
            'type' => 'appointment_reminder',
            'appointment_id' => $appointment->id
        ]);
    }

    /**
     * Send refill reminder push notification
     */
    public function sendRefillReminderPush($patient, $prescription)
    {
        $title = "Refill Reminder";
        $message = "Your prescription for {$prescription->medication_name} has refills available";
        
        return $this->sendPush($patient, $title, $message, [
            'type' => 'refill_reminder',
            'prescription_id' => $prescription->id
        ]);
    }

    /**
     * Send system push notification
     */
    public function sendSystemPush($patient, $title, $message, $data = [])
    {
        return $this->sendPush($patient, $title, $message, array_merge($data, [
            'type' => 'system'
        ]));
    }

    /**
     * Generic push notification sender
     */
    private function sendPush($patient, $title, $message, $data = [])
    {
        try {
            // This would integrate with Firebase Cloud Messaging (FCM) or similar
            // For now, we'll simulate the push notification
            
            $payload = [
                'to' => $patient->push_token, // This would be stored in the database
                'notification' => [
                    'title' => $title,
                    'body' => $message,
                    'sound' => 'default'
                ],
                'data' => $data
            ];

            // In real implementation, this would send to FCM
            // $response = $this->sendToFCM($payload);
            
            $this->logPush($patient->id, $title, $message, true);
            
            return true;
            
        } catch (\Exception $e) {
            $this->logPush($patient->id, $title, $message, false, $e->getMessage());
            return false;
        }
    }

    /**
     * Log push notification
     */
    private function logPush($patientId, $title, $message, $success, $error = null)
    {
        $logEntry = [
            'patient_id' => $patientId,
            'title' => $title,
            'message' => $message,
            'success' => $success,
            'error' => $error,
            'sent_at' => date('Y-m-d H:i:s')
        ];

        error_log("Push notification: " . json_encode($logEntry));
    }

    /**
     * Register push token for patient
     */
    public function registerPushToken($patientId, $token, $platform)
    {
        // This would store the push token in the database
        return [
            'success' => true,
            'message' => 'Push token registered successfully'
        ];
    }

    /**
     * Unregister push token
     */
    public function unregisterPushToken($patientId, $token)
    {
        // This would remove the push token from the database
        return [
            'success' => true,
            'message' => 'Push token unregistered successfully'
        ];
    }
}