<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'order_number',
        'total_amount',
        'status',
        'payment_status',
        'delivery_method',
        'delivery_address',
        'pharmacy_id',
        'estimated_ready_time',
        'ready_at',
        'picked_up_at',
        'delivered_at',
        'cancelled_at',
        'cancellation_reason',
        'notes',
        'prescription_verified',
        'insurance_processed',
        'payment_intent_id'
    ];

    protected $casts = [
        'total_amount' => 'decimal:2',
        'estimated_ready_time' => 'datetime',
        'ready_at' => 'datetime',
        'picked_up_at' => 'datetime',
        'delivered_at' => 'datetime',
        'cancelled_at' => 'datetime',
        'prescription_verified' => 'boolean',
        'insurance_processed' => 'boolean'
    ];

    /**
     * Relationships
     */
    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function pharmacy()
    {
        return $this->belongsTo(Pharmacy::class);
    }

    public function prescriptions()
    {
        return $this->hasManyThrough(Prescription::class, OrderItem::class, 'order_id', 'id', 'id', 'prescription_id');
    }

    public function products()
    {
        return $this->hasManyThrough(Product::class, OrderItem::class, 'order_id', 'id', 'id', 'product_id');
    }

    /**
     * Scopes
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeConfirmed($query)
    {
        return $query->where('status', 'confirmed');
    }

    public function scopeProcessing($query)
    {
        return $query->where('status', 'processing');
    }

    public function scopeReady($query)
    {
        return $query->where('status', 'ready');
    }

    public function scopeDelivered($query)
    {
        return $query->where('status', 'delivered');
    }

    public function scopeCancelled($query)
    {
        return $query->where('status', 'cancelled');
    }

    public function scopeForPatient($query, $patientId)
    {
        return $query->where('patient_id', $patientId);
    }

    public function scopeRecent($query, $days = 30)
    {
        return $query->where('created_at', '>=', now()->subDays($days));
    }

    public function scopeNeedsAttention($query)
    {
        return $query->whereIn('status', ['pending', 'confirmed'])
                    ->where('estimated_ready_time', '<=', now()->addHours(2));
    }

    public function scopeWithPrescriptions($query)
    {
        return $query->whereHas('items', function($q) {
            $q->whereNotNull('prescription_id');
        });
    }

    public function scopeWithProducts($query)
    {
        return $query->whereHas('items', function($q) {
            $q->whereNotNull('product_id');
        });
    }

    /**
     * Accessors
     */
    public function getFormattedTotalAttribute()
    {
        return '$' . number_format($this->total_amount, 2);
    }

    public function getIsPrescriptionOrderAttribute()
    {
        return $this->items()->whereNotNull('prescription_id')->exists();
    }

    public function getIsProductOrderAttribute()
    {
        return $this->items()->whereNotNull('product_id')->exists();
    }

    public function getIsMixedOrderAttribute()
    {
        return $this->is_prescription_order && $this->is_product_order;
    }

    public function getItemCountAttribute()
    {
        return $this->items()->count();
    }

    public function getStatusBadgeAttribute()
    {
        $badges = [
            'pending' => 'bg-yellow-100 text-yellow-800',
            'confirmed' => 'bg-blue-100 text-blue-800',
            'processing' => 'bg-indigo-100 text-indigo-800',
            'ready' => 'bg-green-100 text-green-800',
            'delivered' => 'bg-gray-100 text-gray-800',
            'cancelled' => 'bg-red-100 text-red-800'
        ];

        return $badges[$this->status] ?? 'bg-gray-100 text-gray-800';
    }

    public function getEstimatedReadyTimeFormattedAttribute()
    {
        return $this->estimated_ready_time ? $this->estimated_ready_time->format('M j, Y g:i A') : 'Not set';
    }

    public function getIsOverdueAttribute()
    {
        if (!$this->estimated_ready_time || in_array($this->status, ['ready', 'delivered', 'cancelled'])) {
            return false;
        }

        return $this->estimated_ready_time < now();
    }

    public function getCanBeCancelledAttribute()
    {
        return in_array($this->status, ['pending', 'confirmed', 'processing']);
    }

    public function getDeliveryTimeRemainingAttribute()
    {
        if (!$this->estimated_ready_time || in_array($this->status, ['ready', 'delivered', 'cancelled'])) {
            return null;
        }

        $now = now();
        if ($this->estimated_ready_time <= $now) {
            return 'Overdue';
        }

        $diff = $this->estimated_ready_time->diff($now);
        
        if ($diff->d > 0) {
            return $diff->d . ' day' . ($diff->d > 1 ? 's' : '');
        } elseif ($diff->h > 0) {
            return $diff->h . ' hour' . ($diff->h > 1 ? 's' : '');
        } else {
            return $diff->i . ' minute' . ($diff->i > 1 ? 's' : '');
        }
    }

    /**
     * Methods
     */
    public function markAsConfirmed()
    {
        $this->update([
            'status' => 'confirmed',
            'estimated_ready_time' => $this->calculateEstimatedReadyTime()
        ]);
    }

    public function markAsProcessing()
    {
        $this->update(['status' => 'processing']);
    }

    public function markAsReady()
    {
        $this->update([
            'status' => 'ready',
            'ready_at' => now()
        ]);
    }

    public function markAsPickedUp()
    {
        $this->update([
            'status' => 'delivered',
            'picked_up_at' => now()
        ]);
    }

    public function markAsDelivered()
    {
        $this->update([
            'status' => 'delivered',
            'delivered_at' => now()
        ]);
    }

    public function cancel($reason = null)
    {
        $this->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
            'cancellation_reason' => $reason
        ]);

        // Restore product stock
        $this->restoreProductStock();
        
        // Restore prescription refills
        $this->restorePrescriptionRefills();
    }

    public function calculateTotal()
    {
        $total = 0;
        
        foreach ($this->items as $item) {
            $total += $item->quantity * $item->unit_price;
        }
        
        return $total;
    }

    public function recalculateTotal()
    {
        $this->update(['total_amount' => $this->calculateTotal()]);
    }

    public function addItem($itemData)
    {
        $item = OrderItem::create(array_merge($itemData, ['order_id' => $this->id]));
        
        // Update product stock if it's a product
        if ($item->product_id) {
            $product = Product::find($item->product_id);
            if ($product) {
                $product->decrement('stock_quantity', $item->quantity);
            }
        }
        
        // Update prescription refills if it's a prescription
        if ($item->prescription_id) {
            $prescription = Prescription::find($item->prescription_id);
            if ($prescription && $prescription->canRefill()) {
                $prescription->markAsRefilled();
            }
        }
        
        $this->recalculateTotal();
        
        return $item;
    }

    public function removeItem($itemId)
    {
        $item = OrderItem::where('order_id', $this->id)->find($itemId);
        
        if ($item) {
            // Restore product stock
            if ($item->product_id) {
                $product = Product::find($item->product_id);
                if ($product) {
                    $product->increment('stock_quantity', $item->quantity);
                }
            }
            
            // Restore prescription refill
            if ($item->prescription_id) {
                $prescription = Prescription::find($item->prescription_id);
                if ($prescription) {
                    $prescription->increment('refills_remaining');
                    if ($prescription->status === 'expired') {
                        $prescription->update(['status' => 'active']);
                    }
                }
            }
            
            $item->delete();
            $this->recalculateTotal();
        }
        
        return $item;
    }

    private function calculateEstimatedReadyTime()
    {
        $baseTime = now();
        
        // Base time based on delivery method
        switch ($this->delivery_method) {
            case 'pickup':
                $baseTime->addHours(4); // 4 hours for pickup
                break;
            case 'delivery':
                $baseTime->addHours(24); // 24 hours for delivery
                break;
            default:
                $baseTime->addHours(6); // 6 hours default
        }
        
        // Adjust based on order complexity
        if ($this->is_prescription_order) {
            $baseTime->addHours(1); // Extra time for prescription verification
        }
        
        // Adjust based on time of day (not processing during closed hours)
        if ($baseTime->hour < 8) {
            $baseTime->setTime(8, 0); // Start at 8 AM
        } elseif ($baseTime->hour >= 20) {
            $baseTime->addDays(1)->setTime(8, 0); // Next day at 8 AM
        }
        
        return $baseTime;
    }

    private function restoreProductStock()
    {
        foreach ($this->items as $item) {
            if ($item->product_id) {
                $product = Product::find($item->product_id);
                if ($product) {
                    $product->increment('stock_quantity', $item->quantity);
                }
            }
        }
    }

    private function restorePrescriptionRefills()
    {
        foreach ($this->items as $item) {
            if ($item->prescription_id) {
                $prescription = Prescription::find($item->prescription_id);
                if ($prescription) {
                    $prescription->increment('refills_remaining');
                    if ($prescription->status === 'expired') {
                        $prescription->update(['status' => 'active']);
                    }
                }
            }
        }
    }

    public function getOrderSummary()
    {
        $summary = [
            'prescriptions' => [],
            'products' => [],
            'total_items' => 0,
            'total_amount' => $this->total_amount
        ];
        
        foreach ($this->items as $item) {
            if ($item->prescription) {
                $summary['prescriptions'][] = [
                    'name' => $item->prescription->medication_name,
                    'quantity' => $item->quantity,
                    'price' => $item->unit_price
                ];
            } elseif ($item->product) {
                $summary['products'][] = [
                    'name' => $item->product->name,
                    'quantity' => $item->quantity,
                    'price' => $item->unit_price
                ];
            }
            
            $summary['total_items'] += $item->quantity;
        }
        
        return $summary;
    }

    public function isReadyForPickup()
    {
        return $this->status === 'ready' && $this->delivery_method === 'pickup';
    }

    public function isReadyForDelivery()
    {
        return $this->status === 'ready' && $this->delivery_method === 'delivery';
    }

    public function requiresPrescriptionVerification()
    {
        return $this->is_prescription_order && !$this->prescription_verified;
    }

    public function requiresInsuranceProcessing()
    {
        return $this->is_prescription_order && !$this->insurance_processed;
    }

    /**
     * Static Methods
     */
    public static function generateOrderNumber()
    {
        $prefix = 'ORD';
        $date = date('Ymd');
        $random = strtoupper(substr(uniqid(), -6));
        
        return $prefix . $date . $random;
    }

    public static function getStatusCounts($patientId = null)
    {
        $query = self::query();
        
        if ($patientId) {
            $query->where('patient_id', $patientId);
        }
        
        return $query->selectRaw('status, count(*) as count')
                    ->groupBy('status')
                    ->pluck('count', 'status')
                    ->toArray();
    }

    public static function getRecentOrders($days = 7, $patientId = null)
    {
        $query = self::with(['items.product', 'items.prescription'])
                    ->where('created_at', '>=', now()->subDays($days))
                    ->orderBy('created_at', 'desc');
        
        if ($patientId) {
            $query->where('patient_id', $patientId);
        }
        
        return $query->get();
    }

    /**
     * Event Handlers
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($order) {
            if (empty($order->order_number)) {
                $order->order_number = self::generateOrderNumber();
            }
        });

        static::created(function ($order) {
            // Log order creation
            ActivityLog::create([
                'action' => 'order_created',
                'description' => "Order {$order->order_number} created",
                'patient_id' => $order->patient_id,
                'metadata' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                    'total_amount' => $order->total_amount
                ]
            ]);
        });

        static::updated(function ($order) {
            // Log status changes
            if ($order->isDirty('status')) {
                ActivityLog::create([
                    'action' => 'order_status_changed',
                    'description' => "Order {$order->order_number} status changed from {$order->getOriginal('status')} to {$order->status}",
                    'patient_id' => $order->patient_id,
                    'metadata' => [
                        'order_id' => $order->id,
                        'order_number' => $order->order_number,
                        'old_status' => $order->getOriginal('status'),
                        'new_status' => $order->status
                    ]
                ]);
            }
        });
    }
}