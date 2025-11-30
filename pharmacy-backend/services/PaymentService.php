<?php

namespace App\Services;

use App\Utils\Responses;

class PaymentService
{
    use Responses;

    private $stripeSecret;
    private $stripePublic;

    public function __construct()
    {
        $this->stripeSecret = $_ENV['STRIPE_SECRET_KEY'];
        $this->stripePublic = $_ENV['STRIPE_PUBLIC_KEY'];
        
        // Initialize Stripe
        \Stripe\Stripe::setApiKey($this->stripeSecret);
    }

    /**
     * Create payment intent for order
     */
    public function createPaymentIntent($order, $paymentMethodId = null)
    {
        try {
            $paymentIntentData = [
                'amount' => $this->formatAmount($order->total_amount),
                'currency' => 'usd',
                'metadata' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                    'patient_id' => $order->patient_id
                ]
            ];

            if ($paymentMethodId) {
                $paymentIntentData['payment_method'] = $paymentMethodId;
                $paymentIntentData['confirm'] = true;
                $paymentIntentData['return_url'] = $_ENV['APP_URL'] . '/payment/complete';
            }

            $paymentIntent = \Stripe\PaymentIntent::create($paymentIntentData);

            return [
                'success' => true,
                'client_secret' => $paymentIntent->client_secret,
                'payment_intent_id' => $paymentIntent->id,
                'status' => $paymentIntent->status
            ];

        } catch (\Stripe\Exception\CardException $e) {
            return [
                'success' => false,
                'error' => $e->getError()->message,
                'code' => $e->getError()->code
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => 'Payment processing failed'
            ];
        }
    }

    /**
     * Confirm payment intent
     */
    public function confirmPaymentIntent($paymentIntentId)
    {
        try {
            $paymentIntent = \Stripe\PaymentIntent::retrieve($paymentIntentId);
            $paymentIntent->confirm();

            return [
                'success' => true,
                'status' => $paymentIntent->status,
                'payment_intent' => $paymentIntent
            ];

        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Refund payment
     */
    public function refundPayment($paymentIntentId, $amount = null)
    {
        try {
            $refundData = ['payment_intent' => $paymentIntentId];
            
            if ($amount) {
                $refundData['amount'] = $this->formatAmount($amount);
            }

            $refund = \Stripe\Refund::create($refundData);

            return [
                'success' => true,
                'refund_id' => $refund->id,
                'status' => $refund->status,
                'amount' => $this->formatAmountFromStripe($refund->amount)
            ];

        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Create customer in Stripe
     */
    public function createCustomer($patient, $paymentMethodId = null)
    {
        try {
            $customerData = [
                'email' => $patient->user->email,
                'name' => $patient->first_name . ' ' . $patient->last_name,
                'phone' => $patient->phone,
                'metadata' => [
                    'patient_id' => $patient->id,
                    'user_id' => $patient->user_id
                ]
            ];

            if ($paymentMethodId) {
                $customerData['payment_method'] = $paymentMethodId;
            }

            $customer = \Stripe\Customer::create($customerData);

            return [
                'success' => true,
                'customer_id' => $customer->id
            ];

        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Save payment method for customer
     */
    public function savePaymentMethod($customerId, $paymentMethodId)
    {
        try {
            $paymentMethod = \Stripe\PaymentMethod::retrieve($paymentMethodId);
            $paymentMethod->attach(['customer' => $customerId]);

            // Set as default payment method
            \Stripe\Customer::update($customerId, [
                'invoice_settings' => ['default_payment_method' => $paymentMethodId]
            ]);

            return [
                'success' => true,
                'payment_method' => $paymentMethod
            ];

        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Get customer's payment methods
     */
    public function getCustomerPaymentMethods($customerId)
    {
        try {
            $paymentMethods = \Stripe\PaymentMethod::all([
                'customer' => $customerId,
                'type' => 'card'
            ]);

            return [
                'success' => true,
                'payment_methods' => $paymentMethods->data
            ];

        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Format amount for Stripe (cents)
     */
    private function formatAmount($amount)
    {
        return (int) ($amount * 100);
    }

    /**
     * Format amount from Stripe (dollars)
     */
    private function formatAmountFromStripe($amount)
    {
        return $amount / 100;
    }

    /**
     * Handle Stripe webhook
     */
    public function handleWebhook($payload, $signature)
    {
        try {
            $event = \Stripe\Webhook::constructEvent(
                $payload,
                $signature,
                $_ENV['STRIPE_WEBHOOK_SECRET']
            );

            switch ($event->type) {
                case 'payment_intent.succeeded':
                    return $this->handlePaymentSucceeded($event->data->object);
                
                case 'payment_intent.payment_failed':
                    return $this->handlePaymentFailed($event->data->object);
                
                case 'charge.refunded':
                    return $this->handleRefundProcessed($event->data->object);
                
                default:
                    return ['success' => true, 'handled' => false];
            }

        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Handle successful payment
     */
    private function handlePaymentSucceeded($paymentIntent)
    {
        // Update order status in database
        $orderId = $paymentIntent->metadata->order_id;
        
        // This would update the order status in your database
        // Order::where('id', $orderId)->update(['payment_status' => 'paid']);
        
        return [
            'success' => true,
            'order_id' => $orderId,
            'payment_intent_id' => $paymentIntent->id
        ];
    }

    /**
     * Handle failed payment
     */
    private function handlePaymentFailed($paymentIntent)
    {
        $orderId = $paymentIntent->metadata->order_id;
        
        // Update order status to payment failed
        // Order::where('id', $orderId)->update(['payment_status' => 'failed']);
        
        return [
            'success' => true,
            'order_id' => $orderId,
            'payment_intent_id' => $paymentIntent->id
        ];
    }

    /**
     * Handle refund processed
     */
    private function handleRefundProcessed($charge)
    {
        // Update refund status in database
        return ['success' => true];
    }

    /**
     * Get payment intent status
     */
    public function getPaymentIntentStatus($paymentIntentId)
    {
        try {
            $paymentIntent = \Stripe\PaymentIntent::retrieve($paymentIntentId);
            
            return [
                'success' => true,
                'status' => $paymentIntent->status,
                'amount' => $this->formatAmountFromStripe($paymentIntent->amount),
                'currency' => $paymentIntent->currency
            ];

        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }
}