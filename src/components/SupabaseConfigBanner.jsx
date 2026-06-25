import { supabaseConfigError } from '../utils/supabase'

const SupabaseConfigBanner = () => {
  if (!supabaseConfigError) return null

  return (
    <div
      role="alert"
      className="w-full max-w-[440px] mb-6 rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200 text-center"
    >
      {supabaseConfigError}
    </div>
  )
}

export default SupabaseConfigBanner
