import { useEffect, useState, useRef } from 'react'
import { supabase, isSupabaseConfigured } from '../utils/supabase'
import * as db from '../services/supabaseData'

const HEARTBEAT_MS = 25_000

export const usePartnerPresence = (spaceId, userId, otherUserId, initialLastSeen = null) => {
  const [online, setOnline] = useState(false)
  const [lastSeen, setLastSeen] = useState(initialLastSeen)
  const channelRef = useRef(null)

  useEffect(() => {
    setLastSeen(initialLastSeen)
  }, [initialLastSeen])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !spaceId || !userId) return undefined

    let heartbeatTimer = null
    let mounted = true

    const ping = async () => {
      try {
        const seen = await db.heartbeatPresence(spaceId)
        if (mounted && seen) setLastSeen(seen)
      } catch {
        // ignore heartbeat errors
      }
    }

    const syncPartnerOnline = (channel) => {
      if (!otherUserId) return
      const state = channel.presenceState()
      setOnline(Boolean(state[otherUserId]?.length))
    }

    const channel = supabase.channel(`presence:${spaceId}`, {
      config: { presence: { key: userId } },
    })

    channelRef.current = channel

    channel.on('presence', { event: 'sync' }, () => syncPartnerOnline(channel))
    channel.on('presence', { event: 'join' }, () => syncPartnerOnline(channel))
    channel.on('presence', { event: 'leave' }, () => syncPartnerOnline(channel))

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        channel.untrack()
      } else {
        channel.track({ user_id: userId, online_at: new Date().toISOString() })
        ping()
      }
    }

    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await channel.track({ user_id: userId, online_at: new Date().toISOString() })
        await ping()
        heartbeatTimer = setInterval(ping, HEARTBEAT_MS)
      }
    })

    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      mounted = false
      if (heartbeatTimer) clearInterval(heartbeatTimer)
      document.removeEventListener('visibilitychange', handleVisibility)
      channel.untrack()
      supabase.removeChannel(channel)
      channelRef.current = null
    }
  }, [spaceId, userId, otherUserId])

  return { online, lastSeen }
}
