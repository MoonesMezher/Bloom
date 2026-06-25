import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
)?.trim()

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey)

/** localStorage MVP fallback — development only when Supabase env is unset */
export const isLocalAuthEnabled = import.meta.env.DEV && !isSupabaseConfigured

export const supabaseConfigError = (() => {
  if (import.meta.env.DEV) return null
  if (!supabaseUrl && !supabaseKey) {
    return 'Missing VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Set them in your hosting provider.'
  }
  if (!supabaseUrl) return 'Missing VITE_SUPABASE_URL. Set it in your hosting provider.'
  if (!supabaseKey) return 'Missing VITE_SUPABASE_ANON_KEY. Set it in your hosting provider.'
  return null
})()

if (isLocalAuthEnabled) {
  console.warn('[Bloom] Supabase env missing — using local demo fallback (dev only)')
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export function requireSupabaseClient() {
  if (supabaseConfigError) throw new Error(supabaseConfigError)
  if (!supabase) throw new Error('Supabase is not configured for this environment.')
  return supabase
}
