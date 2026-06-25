import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, ArrowRight, KeyRound } from 'lucide-react'
import ShaderBackground from '../components/ui/ShaderBackground'
import { FloatingFlower } from '../components/ui/FloatingFlower'
import { useUI } from '../context/UIContext'
import { useAuth } from '../context/AuthContext'
import { BRAND } from '../constants/brand'
import { defaultAvatarForSlot } from '../constants/avatars'
import SupabaseConfigBanner from '../components/SupabaseConfigBanner'
import PageLoader from '../components/ui/PageLoader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { initAudio, playChime } from '../utils/sounds'
import { previewInviteCode } from '../services/supabaseAuth'
import { isLocalAuthEnabled } from '../utils/supabase'
import * as localAuth from '../services/bloomAuth'

const inputClass =
  'w-full bg-white/50 dark:bg-surface/50 border border-outline-variant/60 rounded-2xl py-4 pl-12 pr-4 text-foreground focus:border-secondary/50 focus:ring-0 transition-all placeholder:text-outline/40'

const LOGIN_MODES = {
  invite: 'invite',
  email: 'email',
}

const mapSlot = (slot, label) => ({
  userId: slot?.userId ?? slot?.user_id ?? null,
  name: slot?.name ?? label,
  email: slot?.email ?? null,
  occupied: slot?.occupied ?? Boolean(slot?.userId ?? slot?.user_id),
})

const LoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { showToast } = useUI()
  const {
    partnerLogin,
    partnerLogout,
    partnerSession,
    isPartnerAuthenticated,
    authReady,
    supabaseConfigError,
  } = useAuth()
  const [loginMode, setLoginMode] = useState(LOGIN_MODES.invite)
  const [showPassword, setShowPassword] = useState(false)
  const [inviteCode, setInviteCode] = useState('')
  const [partnerSlot, setPartnerSlot] = useState(null)
  const [preview, setPreview] = useState(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [dismissedSession, setDismissedSession] = useState(false)

  const hasActiveSession = isPartnerAuthenticated && !dismissedSession
  const isInviteMode = loginMode === LOGIN_MODES.invite

  const handleModeChange = (mode) => {
    setLoginMode(mode)
    setInviteCode('')
    setPreview(null)
    setPreviewError('')
    setPartnerSlot(null)
    setEmail('')
    setPassword('')
  }

  const handleUseAnotherAccount = async () => {
    await partnerLogout()
    setDismissedSession(true)
    setInviteCode('')
    setPreview(null)
    setPartnerSlot(null)
    setEmail('')
    setPassword('')
  }

  const lookupInvite = useCallback(async (code) => {
    const trimmed = code.trim()
    if (!trimmed) {
      setPreview(null)
      setPreviewError('')
      setPartnerSlot(null)
      return
    }
    setPreviewLoading(true)
    setPreviewError('')
    try {
      const data = isLocalAuthEnabled
        ? localAuth.previewInviteCode(trimmed)
        : await previewInviteCode(trimmed)
      setPreview(data)
      setPartnerSlot(null)
    } catch (err) {
      setPreview(null)
      setPartnerSlot(null)
      setPreviewError(err.message || 'Invalid invite code')
    } finally {
      setPreviewLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isInviteMode) return undefined
    const timer = setTimeout(() => {
      if (inviteCode.trim().length >= 4) lookupInvite(inviteCode)
      else {
        setPreview(null)
        setPreviewError('')
        setPartnerSlot(null)
      }
    }, 400)
    return () => clearTimeout(timer)
  }, [inviteCode, lookupInvite, isInviteMode])

  if (!authReady && !supabaseConfigError) {
    return <PageLoader variant="fullPage" message="Preparing your Bloom Space…" />
  }

  const p1 = preview ? mapSlot(preview.partner1, 'Partner 1') : null
  const p2 = preview ? mapSlot(preview.partner2, 'Partner 2') : null

  const slotSelectable = (slot) => {
    if (!preview || !slot) return false
    if (preview.isFull) return slot.occupied
    return Boolean(slot.email)
  }

  const selectedSlotEmail =
    partnerSlot === 'partner1' ? p1?.email : partnerSlot === 'partner2' ? p2?.email : null

  const handleSelectSlot = (slot, info) => {
    if (!slotSelectable(info)) return
    setPartnerSlot(slot)
  }

  const inviteCanSubmit =
    Boolean(preview) && Boolean(partnerSlot) && Boolean(selectedSlotEmail) && Boolean(password)
  const emailCanSubmit = Boolean(email.trim()) && Boolean(password)
  const canSubmit = isInviteMode ? inviteCanSubmit : emailCanSubmit

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (supabaseConfigError) {
      showToast(supabaseConfigError, 'error')
      return
    }

    void initAudio()
    setSubmitting(true)
    try {
      if (isInviteMode) {
        if (!preview) {
          showToast('Enter a valid invite code first', 'error')
          return
        }
        if (!partnerSlot) {
          showToast('Select which partner account you are', 'error')
          return
        }
        if (!selectedSlotEmail) {
          showToast('This partner slot has no account assigned yet', 'error')
          return
        }
        await partnerLogin(selectedSlotEmail, password, {
          inviteCode: inviteCode.trim(),
          partnerSlot,
        })
      } else {
        if (!email.trim()) {
          showToast('Enter your email address', 'error')
          return
        }
        await partnerLogin(email, password)
      }

      void initAudio().then(() => playChime())
      showToast(`Welcome back to ${BRAND.name}`, 'success')
      const dest = location.state?.from || '/dashboard'
      navigate(dest)
    } catch (err) {
      showToast(err.message || 'Login failed', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <ShaderBackground variant="dark" opacity={0.14} />

      <div className="fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-white/30 dark:bg-black/30 z-10" />
        <div
          className="w-full h-full opacity-50 mix-blend-multiply bg-cover bg-center bg-no-repeat scale-105"
          style={{
            backgroundImage:
              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuA14d8bANoEUapi-O0KUf-Rqvj2EvA6IPScSFnyzZf4Idj_3wOFESyI2i7jjH9ILJkz7OB2Pf4SPICHL8uxeHfqUDJfC8x_ehHCM4vr-zl_466fQPQOCcp1FEVuuuIHjltcTrNYghLJdIdXiDj72cd-Bs3JeJqunyDORcUUyMp7xVPxBmUCOAl8IMHrOTCRa0T4Sh3cZ6NYNunfOkOyt0-zCJmXga2lKTfil59XsgzNhUh6EX2wH_zFYOVLCqNaa0fM8q3ne8A9Fk0')",
          }}
        />
      </div>

      <main className="relative z-20 min-h-screen flex flex-col items-center justify-center px-5 py-20">
        <Link
          to="/"
          className="absolute top-6 left-5 md:left-8 text-sm text-secondary/70 hover:text-foreground transition-colors"
        >
          ← Back to home
        </Link>
        <SupabaseConfigBanner />
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <img
            src={BRAND.logo}
            alt={BRAND.name}
            className="h-24 w-auto mx-auto mb-4 rounded-xl object-contain"
          />
          <h1 className="font-display text-5xl text-on-secondary-fixed tracking-tight gradient-text">
            {BRAND.name}
          </h1>
          <p className="text-sm text-secondary/70 mt-2 uppercase tracking-widest">{BRAND.tagline}</p>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="glass-card relative w-full max-w-[440px] rounded-3xl p-8 md:p-10 shadow-[0_20px_60px_rgba(168,85,247,0.12)]"
        >
          <FloatingFlower
            className="absolute -top-6 -left-6 opacity-80 animate-[float_6s_ease-in-out_infinite]"
            size={40}
          />
          <FloatingFlower
            className="absolute -bottom-6 -right-6 opacity-80 animate-[float_6s_ease-in-out_infinite_1s]"
            size={40}
          />

          <div className="mb-6 text-center">
            <h2 className="font-display text-3xl text-foreground mb-2">Welcome Home</h2>
            <p className="text-muted text-sm">
              {isInviteMode
                ? 'Have an invite code? Enter it, pick your partner account, and sign in.'
                : 'Already have your login? Use the email and password your admin set up.'}
            </p>
          </div>

          <div
            className="mb-6 flex rounded-2xl border border-outline-variant/50 bg-surface-container-low/50 p-1"
            role="tablist"
            aria-label="Sign-in method"
          >
            {[
              { id: LOGIN_MODES.invite, label: 'Invite code', icon: KeyRound },
              { id: LOGIN_MODES.email, label: 'Email & password', icon: Mail },
            ].map(({ id, label, icon: Icon }) => {
              const active = loginMode === id
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleModeChange(id)}
                  className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-medium transition-all ${
                    active
                      ? 'bg-white dark:bg-surface shadow-sm text-foreground'
                      : 'text-muted hover:text-foreground'
                  }`}
                >
                  <Icon size={14} />
                  {label}
                </button>
              )
            })}
          </div>

          {hasActiveSession && (
            <div className="mb-6 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-center">
              <p className="text-sm text-foreground mb-3">
                Signed in as <span className="font-semibold">{partnerSession?.displayName}</span>
              </p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => navigate(location.state?.from || '/dashboard')}
                  className="px-4 py-2 rounded-full gradient-romance text-white text-sm font-medium"
                >
                  Continue to space
                </button>
                <button
                  type="button"
                  onClick={handleUseAnotherAccount}
                  className="px-4 py-2 rounded-full border border-outline-variant text-sm text-muted hover:text-foreground"
                >
                  Sign in as someone else
                </button>
              </div>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {isInviteMode ? (
              <>
                <div>
                  <label className="block text-xs text-secondary/70 mb-2 ml-1" htmlFor="inviteCode">
                    Invite code
                  </label>
                  <div className="relative">
                    <KeyRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
                    <input
                      id="inviteCode"
                      type="text"
                      required
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      placeholder="BLOOMXXXX"
                      className={inputClass}
                      autoComplete="off"
                    />
                  </div>
                  {previewLoading && (
                    <p className="text-xs text-muted mt-2 ml-1">Looking up space…</p>
                  )}
                  {previewError && (
                    <p className="text-xs text-red-500 mt-2 ml-1">{previewError}</p>
                  )}
                  {preview && (
                    <p className="text-xs text-primary mt-2 ml-1">
                      {preview.spaceName}
                      {preview.isFull ? ' · both partners registered' : ' · space has an open slot'}
                    </p>
                  )}
                </div>

                {preview && (
                  <div className="space-y-2">
                    <p className="text-xs text-secondary/70 ml-1">I am…</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { slot: 'partner1', info: p1, label: 'Partner 1' },
                        { slot: 'partner2', info: p2, label: 'Partner 2' },
                      ].map(({ slot, info, label }) => {
                        const selectable = slotSelectable(info)
                        const selected = partnerSlot === slot
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={!selectable}
                            onClick={() => handleSelectSlot(slot, info)}
                            className={`rounded-2xl border p-3 text-left transition-all ${
                              selected
                                ? 'border-primary bg-primary/10 ring-1 ring-primary/30'
                                : selectable
                                  ? 'border-outline-variant/50 hover:border-primary/40 hover:bg-surface-container-low'
                                  : 'border-outline-variant/30 opacity-50 cursor-not-allowed'
                            }`}
                          >
                            <img
                              src={defaultAvatarForSlot(slot)}
                              alt=""
                              className="w-12 h-12 rounded-full object-cover border-2 border-surface mb-2 mx-auto"
                            />
                            <div className="text-center">
                              <span className="text-xs font-semibold text-foreground block">{label}</span>
                              <p className="text-xs text-foreground truncate mt-1">{info.name}</p>
                              <p className="text-[10px] text-muted truncate">
                                {info.occupied ? 'Registered' : info.email ? 'Your account' : 'Unavailable'}
                              </p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                    {preview.isFull && (
                      <p className="text-[11px] text-muted ml-1">
                        This space is full — new members cannot join. Select your partner account and
                        enter your password to sign in.
                      </p>
                    )}
                    {partnerSlot && selectedSlotEmail && (
                      <p className="text-[11px] text-muted ml-1">
                        Signing in as <span className="font-medium text-foreground">{p1 && partnerSlot === 'partner1' ? p1.name : p2?.name}</span>
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs text-secondary/70 mb-2 ml-1" htmlFor="invitePassword">
                    Password
                  </label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
                    <input
                      id="invitePassword"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/50 dark:bg-surface/50 border border-outline-variant/60 rounded-2xl py-4 pl-12 pr-12 text-foreground focus:border-secondary/50 focus:ring-0 transition-all placeholder:text-outline/40 disabled:opacity-50"
                      disabled={!partnerSlot}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-secondary transition-colors"
                    >
                      <Eye size={18} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs text-secondary/70 mb-2 ml-1" htmlFor="email">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputClass}
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-secondary/70 mb-2 ml-1" htmlFor="emailPassword">
                    Password
                  </label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
                    <input
                      id="emailPassword"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/50 dark:bg-surface/50 border border-outline-variant/60 rounded-2xl py-4 pl-12 pr-12 text-foreground focus:border-secondary/50 focus:ring-0 transition-all placeholder:text-outline/40"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-secondary transition-colors"
                    >
                      <Eye size={18} />
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-muted ml-1">
                  Use the email and password created for your Bloom Space — no invite code needed.
                </p>
              </>
            )}

            <motion.button
              whileHover={{ scale: submitting ? 1 : 1.01 }}
              whileTap={{ scale: submitting ? 1 : 0.98 }}
              type="submit"
              disabled={submitting || !canSubmit}
              onPointerDown={() => void initAudio()}
              className="w-full gradient-romance text-white font-medium py-4 rounded-full uppercase tracking-widest shadow-lg shadow-primary/20 flex items-center justify-center gap-3 mt-2 disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <span>Enter {BRAND.name}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        <footer className="mt-12 flex gap-6 sm:gap-8 flex-wrap justify-center">
          {[
            { label: 'Privacy', to: '/privacy' },
            { label: 'Support', to: '/support' },
          ].map(({ label, to }) => (
            <Link key={to} to={to} className="text-xs text-secondary/50 hover:text-foreground transition-colors">
              {label}
            </Link>
          ))}
        </footer>
      </main>
    </div>
  )
}

export default LoginPage
