<?php

namespace App\Controllers;

use App\Models\Chat;
use App\Models\ChatMessage;
use App\Models\Patient;
use App\Models\User;
use App\Utils\Responses;
use App\Utils\Validators;
use App\Services\NotificationService;

class ChatController
{
    use Responses, Validators;

    private $notificationService;

    public function __construct()
    {
        $this->notificationService = new NotificationService();
    }

    /**
     * Start a new chat session or return existing active session
     */
    public function startSession($request)
    {
        try {
            $patient = $request->user->patient;

            // Check for existing active session
            $existingSession = Chat::where('patient_id', $patient->id)
                ->where('status', 'active')
                ->with(['messages' => function($query) {
                    $query->orderBy('created_at', 'desc')->limit(10);
                }])
                ->first();

            if ($existingSession) {
                return $this->successResponse('Active chat session found', [
                    'session' => $existingSession,
                    'is_new' => false
                ]);
            }

            // Find available pharmacist (round-robin or based on availability)
            $pharmacist = $this->findAvailablePharmacist();

            if (!$pharmacist) {
                return $this->errorResponse('No pharmacists are currently available. Please try again later.', 503);
            }

            // Create new chat session
            $session = Chat::create([
                'patient_id' => $patient->id,
                'pharmacist_id' => $pharmacist->id,
                'status' => 'active',
                'last_message_at' => now()
            ]);

            // Send automated welcome message
            $welcomeMessage = ChatMessage::create([
                'chat_session_id' => $session->id,
                'sender_id' => $pharmacist->id,
                'message_type' => 'text',
                'content' => 'Hello! Thank you for contacting MediCare+ Pharmacy. I\'m Pharmacist ' . $pharmacist->first_name . '. How can I help you today?',
                'is_read' => false
            ]);

            // Load relationships for response
            $session->load(['pharmacist', 'messages']);

            // Notify pharmacist about new chat
            $this->notificationService->sendNewChatNotification($pharmacist, $session);

            return $this->successResponse('New chat session started', [
                'session' => $session,
                'is_new' => true
            ], 201);

        } catch (\Exception $e) {
            return $this->serverErrorResponse('Failed to start chat session: ' . $e->getMessage());
        }
    }

    /**
     * Get all chat sessions for authenticated user
     */
    public function getSessions($request)
    {
        try {
            $user = $request->user;
            $page = $request->page ?? 1;
            $perPage = $request->per_page ?? 20;

            if ($user->isPatient()) {
                $sessions = Chat::where('patient_id', $user->patient->id)
                    ->with(['pharmacist', 'lastMessage'])
                    ->orderBy('last_message_at', 'desc')
                    ->paginate($perPage, ['*'], 'page', $page);
            } else {
                // For pharmacists/admins
                $sessions = Chat::where('pharmacist_id', $user->id)
                    ->orWhere(function($query) use ($user) {
                        if ($user->isAdmin()) {
                            $query->orWhereNotNull('pharmacist_id');
                        }
                    })
                    ->with(['patient.user', 'lastMessage'])
                    ->orderBy('last_message_at', 'desc')
                    ->paginate($perPage, ['*'], 'page', $page);
            }

            return $this->successResponse('Chat sessions retrieved', [
                'sessions' => $sessions->items(),
                'pagination' => [
                    'current_page' => $sessions->currentPage(),
                    'per_page' => $sessions->perPage(),
                    'total' => $sessions->total(),
                    'last_page' => $sessions->lastPage()
                ]
            ]);

        } catch (\Exception $e) {
            return $this->serverErrorResponse('Failed to retrieve chat sessions: ' . $e->getMessage());
        }
    }

    /**
     * Get messages for a specific chat session
     */
    public function getMessages($request, $sessionId)
    {
        try {
            $user = $request->user;
            $page = $request->page ?? 1;
            $perPage = $request->per_page ?? 50;

            // Verify user has access to this chat session
            $session = $this->getUserChatSession($user, $sessionId);
            if (!$session) {
                return $this->notFoundResponse('Chat session');
            }

            $messages = ChatMessage::where('chat_session_id', $sessionId)
                ->with('sender')
                ->orderBy('created_at', 'desc')
                ->paginate($perPage, ['*'], 'page', $page);

            // Mark messages as read if they're the recipient
            $this->markMessagesAsRead($sessionId, $user->id);

            return $this->successResponse('Chat messages retrieved', [
                'session' => $session,
                'messages' => $messages->items(),
                'pagination' => [
                    'current_page' => $messages->currentPage(),
                    'per_page' => $messages->perPage(),
                    'total' => $messages->total(),
                    'last_page' => $messages->lastPage()
                ]
            ]);

        } catch (\Exception $e) {
            return $this->serverErrorResponse('Failed to retrieve chat messages: ' . $e->getMessage());
        }
    }

    /**
     * Send a message in a chat session
     */
    public function sendMessage($request)
    {
        try {
            $validator = $this->validateRequest($request, [
                'session_id' => 'required|integer',
                'message_type' => 'required|in:text,file,prescription',
                'content' => 'required_if:message_type,text|string|max:2000',
                'file_url' => 'required_if:message_type,file|string',
                'prescription_id' => 'required_if:message_type,prescription|integer'
            ]);

            if ($validator->fails()) {
                return $this->validationErrorResponse($validator->errors());
            }

            $user = $request->user;

            // Verify user has access to this chat session
            $session = $this->getUserChatSession($user, $request->session_id);
            if (!$session) {
                return $this->notFoundResponse('Chat session');
            }

            // Verify session is active
            if ($session->status !== 'active') {
                return $this->errorResponse('This chat session is closed. Please start a new session.');
            }

            // Create message
            $messageData = [
                'chat_session_id' => $request->session_id,
                'sender_id' => $user->id,
                'message_type' => $request->message_type,
                'is_read' => false
            ];

            switch ($request->message_type) {
                case 'text':
                    $messageData['content'] = $request->content;
                    break;
                case 'file':
                    $messageData['file_url'] = $request->file_url;
                    $messageData['content'] = 'Shared a file';
                    break;
                case 'prescription':
                    $messageData['content'] = 'Shared prescription information';
                    // Additional validation for prescription access would go here
                    break;
            }

            $message = ChatMessage::create($messageData);

            // Update session last message timestamp
            $session->update([
                'last_message_at' => now()
            ]);

            // Load sender information
            $message->load('sender');

            // Notify the other participant
            $this->notifyRecipient($session, $message, $user);

            // Check for automated responses for common questions
            $autoResponse = $this->checkForAutoResponse($request->content, $session);
            if ($autoResponse) {
                $this->sendAutoResponse($session, $autoResponse);
            }

            return $this->successResponse('Message sent successfully', [
                'message' => $message
            ], 201);

        } catch (\Exception $e) {
            return $this->serverErrorResponse('Failed to send message: ' . $e->getMessage());
        }
    }

    /**
     * Close a chat session
     */
    public function closeSession($request, $sessionId)
    {
        try {
            $user = $request->user;

            // Verify user has access to this chat session
            $session = $this->getUserChatSession($user, $sessionId);
            if (!$session) {
                return $this->notFoundResponse('Chat session');
            }

            // Only allow closing active sessions
            if ($session->status !== 'active') {
                return $this->errorResponse('Chat session is already closed');
            }

            // Close the session
            $session->update([
                'status' => 'closed',
                'closed_at' => now(),
                'closed_by' => $user->id
            ]);

            // Send closure message
            $closureMessage = ChatMessage::create([
                'chat_session_id' => $sessionId,
                'sender_id' => $user->id,
                'message_type' => 'system',
                'content' => $user->isPatient() ? 
                    'Patient closed the chat session' : 
                    'Pharmacist closed the chat session',
                'is_read' => true
            ]);

            return $this->successResponse('Chat session closed successfully', [
                'session' => $session
            ]);

        } catch (\Exception $e) {
            return $this->serverErrorResponse('Failed to close chat session: ' . $e->getMessage());
        }
    }

    /**
     * Transfer chat session to another pharmacist
     */
    public function transferSession($request, $sessionId)
    {
        try {
            $validator = $this->validateRequest($request, [
                'pharmacist_id' => 'required|integer|exists:users,id',
                'reason' => 'nullable|string|max:500'
            ]);

            if ($validator->fails()) {
                return $this->validationErrorResponse($validator->errors());
            }

            $user = $request->user;

            // Only pharmacists or admins can transfer sessions
            if (!$user->isPharmacist() && !$user->isAdmin()) {
                return $this->forbiddenResponse();
            }

            $session = Chat::find($sessionId);
            if (!$session) {
                return $this->notFoundResponse('Chat session');
            }

            $newPharmacist = User::where('id', $request->pharmacist_id)
                ->where('role', 'pharmacist')
                ->first();

            if (!$newPharmacist) {
                return $this->errorResponse('Invalid pharmacist specified');
            }

            // Store previous pharmacist
            $previousPharmacist = $session->pharmacist_id;

            // Transfer session
            $session->update([
                'pharmacist_id' => $newPharmacist->id
            ]);

            // Send transfer notification message
            $transferMessage = ChatMessage::create([
                'chat_session_id' => $sessionId,
                'sender_id' => $user->id,
                'message_type' => 'system',
                'content' => "Chat transferred to Pharmacist {$newPharmacist->first_name}. " . ($request->reason ? "Reason: {$request->reason}" : ""),
                'is_read' => false
            ]);

            // Notify new pharmacist
            $this->notificationService->sendChatTransferNotification($newPharmacist, $session);

            return $this->successResponse('Chat session transferred successfully', [
                'session' => $session,
                'new_pharmacist' => $newPharmacist,
                'previous_pharmacist' => $previousPharmacist
            ]);

        } catch (\Exception $e) {
            return $this->serverErrorResponse('Failed to transfer chat session: ' . $e->getMessage());
        }
    }

    /**
     * Get unread message count for user
     */
    public function getUnreadCount($request)
    {
        try {
            $user = $request->user;

            if ($user->isPatient()) {
                $unreadCount = ChatMessage::whereHas('session', function($query) use ($user) {
                        $query->where('patient_id', $user->patient->id);
                    })
                    ->where('sender_id', '!=', $user->id)
                    ->where('is_read', false)
                    ->count();
            } else {
                $unreadCount = ChatMessage::whereHas('session', function($query) use ($user) {
                        $query->where('pharmacist_id', $user->id);
                    })
                    ->where('sender_id', '!=', $user->id)
                    ->where('is_read', false)
                    ->count();
            }

            return $this->successResponse('Unread message count retrieved', [
                'unread_count' => $unreadCount
            ]);

        } catch (\Exception $e) {
            return $this->serverErrorResponse('Failed to retrieve unread count: ' . $e->getMessage());
        }
    }

    /**
     * Mark all messages as read for a session
     */
    public function markAllAsRead($request, $sessionId)
    {
        try {
            $user = $request->user;

            // Verify user has access to this chat session
            $session = $this->getUserChatSession($user, $sessionId);
            if (!$session) {
                return $this->notFoundResponse('Chat session');
            }

            $updated = ChatMessage::where('chat_session_id', $sessionId)
                ->where('sender_id', '!=', $user->id)
                ->where('is_read', false)
                ->update(['is_read' => true]);

            return $this->successResponse('All messages marked as read', [
                'session_id' => $sessionId,
                'messages_updated' => $updated
            ]);

        } catch (\Exception $e) {
            return $this->serverErrorResponse('Failed to mark messages as read: ' . $e->getMessage());
        }
    }

    /**
     * Search chat messages
     */
    public function searchMessages($request)
    {
        try {
            $validator = $this->validateRequest($request, [
                'q' => 'required|string|min:2|max:100',
                'session_id' => 'nullable|integer'
            ]);

            if ($validator->fails()) {
                return $this->validationErrorResponse($validator->errors());
            }

            $user = $request->user;
            $searchTerm = $request->q;

            $query = ChatMessage::where('content', 'like', "%{$searchTerm}%")
                ->whereHas('session', function($query) use ($user) {
                    if ($user->isPatient()) {
                        $query->where('patient_id', $user->patient->id);
                    } else {
                        $query->where('pharmacist_id', $user->id);
                    }
                })
                ->with(['session', 'sender'])
                ->orderBy('created_at', 'desc')
                ->limit(50);

            if ($request->session_id) {
                $query->where('chat_session_id', $request->session_id);
            }

            $messages = $query->get();

            return $this->successResponse('Message search completed', [
                'messages' => $messages,
                'search_term' => $searchTerm,
                'result_count' => $messages->count()
            ]);

        } catch (\Exception $e) {
            return $this->serverErrorResponse('Failed to search messages: ' . $e->getMessage());
        }
    }

    /**
     * Get chat statistics for dashboard
     */
    public function getStatistics($request)
    {
        try {
            $user = $request->user;

            // Only pharmacists and admins can view statistics
            if (!$user->isPharmacist() && !$user->isAdmin()) {
                return $this->forbiddenResponse();
            }

            $timeframe = $request->timeframe ?? 'week'; // week, month, year

            $query = Chat::query();

            switch ($timeframe) {
                case 'week':
                    $query->where('created_at', '>=', now()->subWeek());
                    break;
                case 'month':
                    $query->where('created_at', '>=', now()->subMonth());
                    break;
                case 'year':
                    $query->where('created_at', '>=', now()->subYear());
                    break;
            }

            $stats = [
                'total_sessions' => $query->count(),
                'active_sessions' => $query->where('status', 'active')->count(),
                'closed_sessions' => $query->where('status', 'closed')->count(),
                'average_messages_per_session' => $this->getAverageMessagesPerSession($timeframe),
                'average_response_time' => $this->getAverageResponseTime($timeframe),
                'busiest_hours' => $this->getBusiestHours($timeframe)
            ];

            if ($user->isAdmin()) {
                $stats['pharmacist_performance'] = $this->getPharmacistPerformance($timeframe);
            }

            return $this->successResponse('Chat statistics retrieved', [
                'statistics' => $stats,
                'timeframe' => $timeframe
            ]);

        } catch (\Exception $e) {
            return $this->serverErrorResponse('Failed to retrieve chat statistics: ' . $e->getMessage());
        }
    }

    /**
     * Helper Methods
     */

    /**
     * Find available pharmacist using round-robin algorithm
     */
    private function findAvailablePharmacist()
    {
        // Get all active pharmacists
        $pharmacists = User::where('role', 'pharmacist')
            ->where('is_verified', true)
            ->where('is_active', true)
            ->get();

        if ($pharmacists->isEmpty()) {
            return null;
        }

        // Simple round-robin - in production, you might want more sophisticated logic
        // based on current workload, online status, etc.
        $leastBusyPharmacist = $pharmacists->sortBy(function($pharmacist) {
            return Chat::where('pharmacist_id', $pharmacist->id)
                ->where('status', 'active')
                ->count();
        })->first();

        return $leastBusyPharmacist;
    }

    /**
     * Get chat session with user access verification
     */
    private function getUserChatSession($user, $sessionId)
    {
        if ($user->isPatient()) {
            return Chat::where('id', $sessionId)
                ->where('patient_id', $user->patient->id)
                ->first();
        } else {
            return Chat::where('id', $sessionId)
                ->where(function($query) use ($user) {
                    $query->where('pharmacist_id', $user->id);
                    if ($user->isAdmin()) {
                        $query->orWhereNotNull('pharmacist_id');
                    }
                })
                ->first();
        }
    }

    /**
     * Mark messages as read for a specific user
     */
    private function markMessagesAsRead($sessionId, $userId)
    {
        return ChatMessage::where('chat_session_id', $sessionId)
            ->where('sender_id', '!=', $userId)
            ->where('is_read', false)
            ->update(['is_read' => true]);
    }

    /**
     * Notify recipient about new message
     */
    private function notifyRecipient($session, $message, $sender)
    {
        $recipientId = $sender->isPatient() ? $session->pharmacist_id : $session->patient->user_id;
        
        $this->notificationService->sendNewMessageNotification(
            $recipientId,
            $session,
            $message
        );
    }

    /**
     * Check for automated responses to common questions
     */
    private function checkForAutoResponse($message, $session)
    {
        $message = strtolower(trim($message));
        
        $autoResponses = [
            'hours' => "Our pharmacy hours are:\nMonday-Friday: 8:00 AM - 8:00 PM\nSaturday: 9:00 AM - 5:00 PM\nSunday: 10:00 AM - 4:00 PM",
            'location' => "We're located at:\n123 Healthcare Ave, Medical City, MC 12345\nPhone: (555) 123-4567",
            'refill' => "You can refill your prescriptions through our website, mobile app, or by calling us. Would you like me to help you with a specific prescription refill?",
            'transfer' => "We can help transfer your prescriptions from another pharmacy. You'll need your prescription numbers and the previous pharmacy's information. Would you like to start the transfer process?",
            'delivery' => "We offer free prescription delivery within a 10-mile radius. Delivery times are typically within 24 hours. Would you like to schedule a delivery?",
            'insurance' => "We accept most major insurance plans. You can check if we accept your specific plan by providing your insurance information, or you can call us at (555) 123-4567 to verify.",
            'price' => "Medication prices can vary based on your insurance and the specific medication. I can check the price for a particular medication if you'd like."
        ];

        foreach ($autoResponses as $keyword => $response) {
            if (strpos($message, $keyword) !== false) {
                return $response;
            }
        }

        return null;
    }

    /**
     * Send automated response
     */
    private function sendAutoResponse($session, $response)
    {
        // Small delay to make it feel more natural
        sleep(2);

        ChatMessage::create([
            'chat_session_id' => $session->id,
            'sender_id' => $session->pharmacist_id,
            'message_type' => 'text',
            'content' => $response,
            'is_read' => false,
            'is_auto_response' => true
        ]);

        $session->update(['last_message_at' => now()]);
    }

    /**
     * Get average messages per session
     */
    private function getAverageMessagesPerSession($timeframe)
    {
        $sessions = Chat::where('created_at', '>=', now()->sub($timeframe))->get();
        
        if ($sessions->isEmpty()) {
            return 0;
        }

        $totalMessages = ChatMessage::whereIn('chat_session_id', $sessions->pluck('id'))->count();
        
        return round($totalMessages / $sessions->count(), 2);
    }

    /**
     * Get average response time
     */
    private function getAverageResponseTime($timeframe)
    {
        // This would calculate the average time between patient messages and pharmacist responses
        // Simplified implementation
        return "2.5 minutes";
    }

    /**
     * Get busiest hours
     */
    private function getBusiestHours($timeframe)
    {
        // This would analyze message timestamps to find busiest hours
        return [
            'morning' => '9:00 AM - 11:00 AM',
            'afternoon' => '2:00 PM - 4:00 PM',
            'evening' => '6:00 PM - 8:00 PM'
        ];
    }

    /**
     * Get pharmacist performance metrics
     */
    private function getPharmacistPerformance($timeframe)
    {
        // This would provide performance metrics for each pharmacist
        return [
            'average_response_time' => [],
            'sessions_handled' => [],
            'customer_satisfaction' => []
        ];
    }
}