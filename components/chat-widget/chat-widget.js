import { realtimeService } from '../../../config/supabase-client.js';

class ChatWidget {
  constructor() {
    this.supabaseSubscription = null;
  }

  async init(sessionId) {
    // Subscribe to realtime chat messages
    this.supabaseSubscription = realtimeService.subscribeToChat(
      sessionId, 
      this.handleNewMessage.bind(this)
    );
  }

  handleNewMessage(message) {
    // Update UI with new message
    this.appendMessage(message);
    
    // Play notification sound
    this.playNotificationSound();
    
    // Update unread count
    this.updateUnreadCount();
  }

  async sendMessage(messageData) {
    try {
      // Use your existing API service
      const result = await apiService.sendChatMessage(messageData);
      
      // Message will be received via realtime subscription
      return result;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  }

  destroy() {
    if (this.supabaseSubscription) {
      this.supabaseSubscription.unsubscribe();
    }
  }
}