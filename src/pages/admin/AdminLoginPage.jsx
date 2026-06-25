import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Lock, Mail, ArrowRight } from 'lucide-react'
import ShaderBackground from '../../components/ui/ShaderBackground'
import { useAuth } from '../../context/AuthContext'
import { useUI } from '../../context/UIContext'
import { DEFAULT_ADMIN_EMAIL } from '../../services/supabaseAuth'
import { BRAND } from '../../constants/brand'
import SupabaseConfigBanner from '../../components/SupabaseConfigBanner'
import PageLoader from '../../components/ui/PageLoader'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const AdminLoginPage = () => {
  const navigate = useNavigate()
  const { adminLogin, adminLoggedIn, authReady, supabaseConfigError } = useAuth()
  const { showToast } = useUI()
  const [email, setEmail] = useState(DEFAULT_ADMIN_EMAIL)
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (adminLoggedIn) navigate('/admin/spaces', { replace: true })
  }, [adminLoggedIn, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (supabaseConfigError) {
      showToast(supabaseConfigError, 'error')
      return
    }
    setSubmitting(true)
    try {
      await adminLogin(email, password)
      showToast('Welcome, admin', 'success')
      navigate('/admin/spaces')
    } catch (err) {
      showToast(err.message || 'Login failed', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (!authReady && !supabaseConfigError) {
    return <PageLoader variant="fullPage" message="Loading admin…" showLogo={false} />
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <ShaderBackground variant="dark" opacity={0.14} />
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-5 py-16">
        <SupabaseConfigBanner />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card w-full max-w-md rounded-3xl p-8 shadow-xl"
        >
          <div className="flex items-center gap-3 mb-8">
            <img src={BRAND.logo} alt={BRAND.name} className="h-12 w-12 rounded-2xl object-contain shrink-0" />
            <div>
              <h1 className="font-display text-2xl text-foreground">{BRAND.name} Admin</h1>
              <p className="text-sm text-muted">Manage Bloom Spaces</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs text-muted mb-2" htmlFor="admin-email">
                Admin email
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={DEFAULT_ADMIN_EMAIL}
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-2xl py-3.5 pl-12 pr-4 text-foreground focus:border-primary/50 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-muted mb-2" htmlFor="admin-password">
                Admin password
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-2xl py-3.5 pl-12 pr-4 text-foreground focus:border-primary/50 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full gradient-romance text-white font-medium py-3.5 rounded-full flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted">
            <Link to="/" className="text-secondary hover:text-foreground transition-colors">
              Partner login
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  )
}

export default AdminLoginPage
