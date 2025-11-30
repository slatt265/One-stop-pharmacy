<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Prescription extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'rx_number',
        'medication_name',
        'dosage',
        'quantity',
        'refills_remaining',
        'prescribed_date',
        'expiry_date',
        'doctor_name',
        'doctor_phone',
        'instructions',
        'status',
        'image_path'
    ];

    protected $casts = [
        'prescribed_date' => 'date',
        'expiry_date' => 'date',
        'refills_remaining' => 'integer',
        'quantity' => 'integer'
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function refillRequests()
    {
        return $this->hasMany(RefillRequest::class);
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active')
                    ->where('expiry_date', '>', now())
                    ->where('refills_remaining', '>', 0);
    }

    public function canRefill()
    {
        return $this->status === 'active' && 
               $this->expiry_date > now() && 
               $this->refills_remaining > 0;
    }

    public function markAsRefilled()
    {
        $this->refills_remaining -= 1;
        if ($this->refills_remaining <= 0) {
            $this->status = 'expired';
        }
        $this->save();
    }
}