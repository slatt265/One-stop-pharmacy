<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Chat extends Model
{
    protected $table = 'chat_sessions';

    protected $fillable = [
        'patient_id',
        'pharmacist_id',
        'status',
        'last_message_at'
    ];

    protected $casts = [
        'last_message_at' => 'datetime'
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function pharmacist()
    {
        return $this->belongsTo(User::class, 'pharmacist_id');
    }

    public function messages()
    {
        return $this->hasMany(ChatMessage::class, 'chat_session_id');
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeForPatient($query, $patientId)
    {
        return $query->where('patient_id', $patientId);
    }

    public function getUnreadMessagesCountAttribute()
    {
        return $this->messages()
            ->where('sender_id', '!=', auth()->id())
            ->where('is_read', false)
            ->count();
    }

    public function markAsRead()
    {
        $this->messages()
            ->where('sender_id', '!=', auth()->id())
            ->where('is_read', false)
            ->update(['is_read' => true]);
    }

    public function close()
    {
        $this->update(['status' => 'closed']);
    }

    public function isParticipant($userId)
    {
        return $this->patient_id === $userId || $this->pharmacist_id === $userId;
    }
}

class ChatMessage extends Model
{
    protected $fillable = [
        'chat_session_id',
        'sender_id',
        'message_type',
        'content',
        'file_url',
        'is_read'
    ];

    protected $casts = [
        'is_read' => 'boolean'
    ];

    public function session()
    {
        return $this->belongsTo(Chat::class, 'chat_session_id');
    }

    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }

    public function markAsRead()
    {
        $this->update(['is_read' => true]);
    }
}