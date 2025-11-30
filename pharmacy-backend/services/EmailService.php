<?php

namespace App\Services;

use App\Utils\Responses;

class EmailService
{
    use Responses;

    private $mailer;
    private $fromEmail;
    private $fromName;

    public function __construct()
    {
        $this->fromEmail = $_ENV['MAIL_FROM_ADDRESS'] ?? 'noreply@medicare-pharmacy.com';
        $this->fromName = $_ENV['MAIL_FROM_NAME'] ?? 'MediCare+ Pharmacy';
        
        // Initialize PHPMailer or similar
        $this->initializeMailer();
    }

    /**
     * Initialize mailer configuration
     */
    private function initializeMailer()
    {
        $this->mailer = new \stdClass(); // Placeholder for actual mailer implementation
        
        // In real implementation, this would set up SMTP configuration
        // using PHPMailer, SwiftMailer, or similar
    }

    /**
     * Send welcome email to new patient
     */
    public function sendWelcomeEmail($patient, $tempPassword = null)
    {
        $subject = 'Welcome to MediCare+ Pharmacy';
        $template = $this->getWelcomeTemplate($patient, $tempPassword);
        
        return $this->sendEmail($patient->user->email, $subject, $template);
    }

    /**
     * Send prescription ready notification
     */
    public function sendPrescriptionReadyEmail($patient, $prescription)
    {
        $subject = 'Your Prescription is Ready for Pickup';
        $template = $this->getPrescriptionReadyTemplate($patient, $prescription);
        
        return $this->sendEmail($patient->user->email, $subject, $template);
    }

    /**
     * Send order confirmation email
     */
    public function sendOrderConfirmationEmail($patient, $order)
    {
        $subject = 'Order Confirmation - MediCare+ Pharmacy';
        $template = $this->getOrderConfirmationTemplate($patient, $order);
        
        return $this->sendEmail($patient->user->email, $subject, $template);
    }

    /**
     * Send password reset email
     */
    public function sendPasswordResetEmail($user, $resetToken)
    {
        $subject = 'Password Reset Request - MediCare+ Pharmacy';
        $template = $this->getPasswordResetTemplate($user, $resetToken);
        
        return $this->sendEmail($user->email, $subject, $template);
    }

    /**
     * Send appointment reminder
     */
    public function sendAppointmentReminder($patient, $appointment)
    {
        $subject = 'Appointment Reminder - MediCare+ Pharmacy';
        $template = $this->getAppointmentReminderTemplate($patient, $appointment);
        
        return $this->sendEmail($patient->user->email, $subject, $template);
    }

    /**
     * Send refill reminder
     */
    public function sendRefillReminder($patient, $prescription)
    {
        $subject = 'Prescription Refill Reminder';
        $template = $this->getRefillReminderTemplate($patient, $prescription);
        
        return $this->sendEmail($patient->user->email, $subject, $template);
    }

    /**
     * Generic email sending method
     */
    public function sendEmail($to, $subject, $body, $attachments = [])
    {
        try {
            // In real implementation, this would use PHPMailer or similar
            $mail = $this->createMailInstance();
            
            $mail->setFrom($this->fromEmail, $this->fromName);
            $mail->addAddress($to);
            $mail->Subject = $subject;
            $mail->Body = $body;
            $mail->isHTML(true);
            
            // Add attachments if any
            foreach ($attachments as $attachment) {
                $mail->addAttachment($attachment['path'], $attachment['name']);
            }
            
            // Send email
            $result = $mail->send(); // This would be the actual send method
            
            // Log email sending
            $this->logEmail($to, $subject, $result);
            
            return $result;
            
        } catch (\Exception $e) {
            error_log("Email sending failed: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Create mail instance (placeholder for actual implementation)
     */
    private function createMailInstance()
    {
        // This would return a configured PHPMailer instance
        return new \stdClass();
    }

    /**
     * Get welcome email template
     */
    private function getWelcomeTemplate($patient, $tempPassword = null)
    {
        return "
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
                    .content { padding: 20px; background: #f9fafb; }
                    .footer { padding: 20px; text-align: center; color: #6b7280; }
                </style>
            </head>
            <body>
                <div class='container'>
                    <div class='header'>
                        <h1>Welcome to MediCare+ Pharmacy</h1>
                    </div>
                    <div class='content'>
                        <p>Dear {$patient->first_name},</p>
                        <p>Welcome to MediCare+ Pharmacy! Your account has been successfully created.</p>
                        " . ($tempPassword ? "<p>Your temporary password is: <strong>{$tempPassword}</strong></p>" : "") . "
                        <p>You can now:</p>
                        <ul>
                            <li>Refill your prescriptions online</li>
                            <li>View your order history</li>
                            <li>Chat with our pharmacists</li>
                            <li>Access health information</li>
                        </ul>
                        <p>We're committed to providing you with the best pharmacy care.</p>
                    </div>
                    <div class='footer'>
                        <p>&copy; " . date('Y') . " MediCare+ Pharmacy. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        ";
    }

    /**
     * Get prescription ready template
     */
    private function getPrescriptionReadyTemplate($patient, $prescription)
    {
        return "
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #10b981; color: white; padding: 20px; text-align: center; }
                    .content { padding: 20px; background: #f9fafb; }
                </style>
            </head>
            <body>
                <div class='container'>
                    <div class='header'>
                        <h1>Prescription Ready for Pickup</h1>
                    </div>
                    <div class='content'>
                        <p>Dear {$patient->first_name},</p>
                        <p>Your prescription for <strong>{$prescription->medication_name}</strong> is ready for pickup.</p>
                        <p><strong>Prescription Details:</strong></p>
                        <ul>
                            <li>Medication: {$prescription->medication_name}</li>
                            <li>Dosage: {$prescription->dosage}</li>
                            <li>Quantity: {$prescription->quantity}</li>
                            <li>RX Number: {$prescription->rx_number}</li>
                        </ul>
                        <p>You can pick up your prescription at our pharmacy during business hours.</p>
                        <p><strong>Pharmacy Hours:</strong><br>
                        Monday-Friday: 8:00 AM - 8:00 PM<br>
                        Saturday: 9:00 AM - 5:00 PM<br>
                        Sunday: 10:00 AM - 4:00 PM</p>
                    </div>
                </div>
            </body>
            </html>
        ";
    }

    /**
     * Get order confirmation template
     */
    private function getOrderConfirmationTemplate($patient, $order)
    {
        return "
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
                    .order-details { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #3b82f6; }
                </style>
            </head>
            <body>
                <div class='container'>
                    <div class='header'>
                        <h1>Order Confirmation</h1>
                    </div>
                    <div class='content'>
                        <p>Dear {$patient->first_name},</p>
                        <p>Thank you for your order! Here are your order details:</p>
                        
                        <div class='order-details'>
                            <p><strong>Order Number:</strong> {$order->order_number}</p>
                            <p><strong>Order Date:</strong> " . date('F j, Y', strtotime($order->created_at)) . "</p>
                            <p><strong>Total Amount:</strong> $" . number_format($order->total_amount, 2) . "</p>
                            <p><strong>Delivery Method:</strong> " . ucfirst($order->delivery_method) . "</p>
                        </div>
                        
                        <p>We'll notify you when your order is ready for pickup/delivery.</p>
                    </div>
                </div>
            </body>
            </html>
        ";
    }

    /**
     * Get password reset template
     */
    private function getPasswordResetTemplate($user, $resetToken)
    {
        $resetLink = $_ENV['APP_URL'] . "/reset-password?token=" . $resetToken;
        
        return "
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #ef4444; color: white; padding: 20px; text-align: center; }
                    .button { background: #ef4444; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
                </style>
            </head>
            <body>
                <div class='container'>
                    <div class='header'>
                        <h1>Password Reset Request</h1>
                    </div>
                    <div class='content'>
                        <p>We received a request to reset your password for your MediCare+ Pharmacy account.</p>
                        <p>Click the button below to reset your password:</p>
                        <p style='text-align: center;'>
                            <a href='{$resetLink}' class='button'>Reset Password</a>
                        </p>
                        <p>This link will expire in 1 hour for security reasons.</p>
                        <p>If you didn't request a password reset, please ignore this email.</p>
                    </div>
                </div>
            </body>
            </html>
        ";
    }

    /**
     * Log email sending for audit purposes
     */
    private function logEmail($to, $subject, $success)
    {
        $logEntry = [
            'timestamp' => date('Y-m-d H:i:s'),
            'to' => $to,
            'subject' => $subject,
            'success' => $success
        ];
        
        // In real implementation, this would write to a database or log file
        error_log("Email sent: " . json_encode($logEntry));
    }
}