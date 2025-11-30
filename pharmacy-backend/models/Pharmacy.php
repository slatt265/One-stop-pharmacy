<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pharmacy extends Model
{
    protected $fillable = [
        'name',
        'address',
        'phone',
        'email',
        'hours',
        'pharmacist_in_charge',
        'license_number',
        'is_active'
    ];

    protected $casts = [
        'hours' => 'array',
        'is_active' => 'boolean'
    ];

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function pharmacists()
    {
        return $this->hasMany(User::class)->where('role', 'pharmacist');
    }

    public function getBusinessHoursAttribute()
    {
        return $this->hours ?? [
            'monday' => ['08:00', '20:00'],
            'tuesday' => ['08:00', '20:00'],
            'wednesday' => ['08:00', '20:00'],
            'thursday' => ['08:00', '20:00'],
            'friday' => ['08:00', '18:00'],
            'saturday' => ['09:00', '17:00'],
            'sunday' => ['10:00', '16:00'],
        ];
    }

    public function isOpen()
    {
        $now = now();
        $day = strtolower($now->format('l'));
        $currentTime = $now->format('H:i');
        
        $hours = $this->business_hours[$day] ?? null;
        
        if (!$hours) {
            return false;
        }

        return $currentTime >= $hours[0] && $currentTime <= $hours[1];
    }

    public function getNextOpeningTime()
    {
        $now = now();
        
        for ($i = 0; $i < 7; $i++) {
            $date = $now->copy()->addDays($i);
            $day = strtolower($date->format('l'));
            $hours = $this->business_hours[$day] ?? null;
            
            if ($hours) {
                if ($i === 0) {
                    $currentTime = $now->format('H:i');
                    if ($currentTime < $hours[1]) {
                        return $date->setTime(...explode(':', $hours[0]));
                    }
                } else {
                    return $date->setTime(...explode(':', $hours[0]));
                }
            }
        }
        
        return null;
    }
}