import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

// Realtime subscriptions
export const realtimeService = {
  // Subscribe to chat messages
  subscribeToChat(sessionId, callback) {
    return supabase
      .channel(`chat:${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `chat_session_id=eq.${sessionId}`,
        },
        (payload) => {
          callback(payload.new)
        }
      )
      .subscribe()
  },

  // Subscribe to prescription updates
  subscribeToPrescriptions(patientId, callback) {
    return supabase
      .channel(`prescriptions:${patientId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'prescriptions',
          filter: `patient_id=eq.${patientId}`,
        },
        (payload) => {
          callback(payload)
        }
      )
      .subscribe()
  },

  // Subscribe to order updates
  subscribeToOrders(patientId, callback) {
    return supabase
      .channel(`orders:${patientId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `patient_id=eq.${patientId}`,
        },
        (payload) => {
          callback(payload)
        }
      )
      .subscribe()
  }
}

// File upload helpers
export const fileService = {
  // Upload prescription file
  async uploadPrescription(file, patientId) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${patientId}/${Math.random()}.${fileExt}`
    
    const { data, error } = await supabase.storage
      .from('prescriptions')
      .upload(fileName, file)

    if (error) throw error

    // Get signed URL for private file
    const { data: { signedUrl } } = await supabase.storage
      .from('prescriptions')
      .createSignedUrl(fileName, 3600) // 1 hour expiry

    return {
      path: fileName,
      url: signedUrl
    }
  },

  // Upload avatar (public)
  async uploadAvatar(file, userId) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}/${Math.random()}.${fileExt}`
    
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, {
        upsert: true
      })

    if (error) throw error

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName)

    return {
      path: fileName,
      url: publicUrl
    }
  },

  // Get file URL
  getFileUrl(bucket, path, isPublic = false) {
    if (isPublic) {
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(path)
      return publicUrl
    } else {
      // For private files, you'll need to generate signed URLs on demand
      return null
    }
  }
}