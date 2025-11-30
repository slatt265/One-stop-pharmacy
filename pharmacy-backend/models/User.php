<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'email',
        'password',
        'role',
        'is_verified',
        'email_verified_at'
    ];

    protected $hidden = [
        'password_hash',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'is_verified' => 'boolean',
    ];

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [];
    }

    public function patient()
    {
        return $this->hasOne(Patient::class);
    }

    public function chatSessions()
    {
        return $this->hasMany(ChatSession::class, 'patient_id');
    }

    public function isPatient()
    {
        return $this->role === 'patient';
    }

    public function isPharmacist()
    {
        return $this->role === 'pharmacist';
    }

    public function isAdmin()
    {
        return $this->role === 'admin';
    }
}