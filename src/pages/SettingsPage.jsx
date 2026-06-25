import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import {
  Moon,
  Sun,
  Bell,
  ChevronRight,
  User,
  Sparkles,
  MessageCircle,
  Save,
  BookOpen,
  Shield,
  LifeBuoy,
  LogOut,
  Volume2,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import { BRAND } from '../constants/brand'
import PageContainer from '../components/ui/PageContainer'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { FloatingFlower } from '../components/ui/FloatingFlower'

const cardClass =
  'bg-surface border border-outline-variant/50 rounded-2xl shadow-[var(--shadow-card)]'

const Toggle = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative w-12 h-7 rounded-full transition-colors duration-300 shrink-0 ${
      checked ? 'bg-primary' : 'bg-outline-variant'
    }`}
  >
    <span
      className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
)

const SettingsPage = () => {
  const navigate = useNavigate()
  const { partnerLogout, partnerSession } = useAuth()
  const { theme, toggleTheme, isDark } = useTheme()
  const { data, setPartnerNickname, setYourNickname, updateSettings, showToast, isSaving } = useAppData()
  const { confirm } = useUI()
  const [partnerNick, setPartnerNick] = useState(data.partnerNickname)
  const [yourNick, setYourNick] = useState(data.yourNickname)

  useEffect(() => {
    setPartnerNick(data.partnerNickname)
    setYourNick(data.yourNickname)
  }, [data.partnerNickname, data.yourNickname])

  const handleSignOut = () => {
    confirm({
      title: 'Sign out?',
      message: 'You will need to sign in again to access your Bloom space.',
      confirmLabel: 'Sign out',
      destructive: true,
      onConfirm: () => {
        partnerLogout()
        showToast('Signed out', 'info')
        navigate('/')
      },
    })
  }

  const saveNicknames = async () => {
    await setPartnerNickname(partnerNick)
    await setYourNickname(yourNick)
  }

  return (
    <PageContainer narrow className="relative">
      <FloatingFlower className="pointer-events-none absolute top-8 right-4 opacity-20 hidden lg:block" size={64} />
      <header className="mb-6 relative">
          <div className="flex items-center gap-3 mb-2">
            <img src={BRAND.logo} alt="" className="h-8 w-8 rounded-lg object-contain shrink-0" />
            <div className="flex items-center gap-2 text-primary">
              <Sparkles size={16} />
              <span className="text-xs font-semibold uppercase tracking-widest">Preferences</span>
            </div>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl text-foreground">Settings</h1>
          <p className="text-muted mt-1 text-sm">Customize your {BRAND.name} space</p>
        </header>

        <div className={`${cardClass} p-4 sm:p-5 mb-6 flex flex-col sm:flex-row sm:items-center gap-4`}>
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="flex -space-x-3 shrink-0">
              <img src={data.avatars.me} alt="" className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-surface object-cover ring-2 ring-primary/30" />
              <img src={data.avatars.partner} alt="" className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-surface object-cover ring-2 ring-secondary/30" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-foreground truncate">
                {data.profile.yourName} & {data.partnerNickname || data.profile.partnerName}
              </p>
              <p className="text-sm text-muted">🌸 {data.flowers.me} flowers · Together always</p>
            </div>
          </div>
          <Link
            to="/settings/account"
            className="shrink-0 text-center sm:text-left text-sm font-medium text-primary hover:underline px-4 py-2 rounded-lg border border-primary/20 hover:bg-primary/5 transition-colors"
          >
            Edit account
          </Link>
        </div>

        <section className="mb-6">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-muted mb-3 px-1">
            Partner Nicknames
          </h2>
          <div className={`${cardClass} p-4 sm:p-5 space-y-4`}>
            <p className="text-xs text-muted">Give each other cute pet names — they show in chat and across the app.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="your-nick">
                  Your nickname
                </label>
                <input
                  id="your-nick"
                  type="text"
                  value={yourNick}
                  onChange={(e) => setYourNick(e.target.value)}
                  placeholder="e.g. Sunshine"
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="partner-nick">
                  Partner&apos;s nickname
                </label>
                <input
                  id="partner-nick"
                  type="text"
                  value={partnerNick}
                  onChange={(e) => setPartnerNick(e.target.value)}
                  placeholder="e.g. Bunny"
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/50"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={saveNicknames}
              disabled={isSaving}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl gradient-romance text-white text-sm font-semibold disabled:opacity-70"
            >
              {isSaving ? (
                <>
                  <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" />
                  Saving…
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save nicknames
                </>
              )}
            </button>
          </div>
        </section>

        <section className="mb-6">
          <Link
            to="/chat"
            className={`${cardClass} p-4 sm:p-5 flex items-center justify-between gap-4 hover:shadow-[var(--shadow-card-hover)] transition-shadow`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-primary">
                <MessageCircle size={20} />
              </div>
              <div>
                <p className="font-medium text-sm text-foreground">Open Chat</p>
                <p className="text-xs text-muted">Message {data.partnerNickname || data.profile.partnerName}</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-muted shrink-0" />
          </Link>
        </section>

        <section className="mb-6">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-muted mb-3 px-1">Appearance</h2>
          <div className={`${cardClass} divide-y divide-outline-variant/30`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  {isDark ? <Moon size={18} /> : <Sun size={18} />}
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">Theme</p>
                  <p className="text-xs text-muted">{isDark ? 'Dark mode' : 'Light mode'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => theme !== 'light' && toggleTheme()}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    !isDark ? 'bg-primary text-white' : 'text-muted hover:bg-surface-container-low'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => theme !== 'dark' && toggleTheme()}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isDark ? 'bg-secondary text-white' : 'text-muted hover:bg-surface-container-low'
                  }`}
                >
                  Dark
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Volume2 size={18} />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm text-foreground">Sound effects</p>
                  <p className="text-xs text-muted">Gentle taps & chimes on interactions</p>
                </div>
              </div>
              <Toggle
                checked={data.settings.soundsEnabled !== false}
                onChange={(v) => updateSettings({ soundsEnabled: v })}
              />
            </div>
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-muted mb-3 px-1">Account</h2>
          <div className={cardClass}>
            <Link to="/settings/account" className="flex items-center justify-between gap-3 p-4 sm:p-5 hover:bg-surface-container-low transition-colors rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <User size={18} />
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">Profile & partner link</p>
                  <p className="text-xs text-muted">Names, photos, anniversary</p>
                </div>
              </div>
              <ChevronRight size={18} className="text-muted shrink-0" />
            </Link>
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-muted mb-3 px-1">More</h2>
          <div className={`${cardClass} divide-y divide-outline-variant/30`}>
            {[
              { to: '/notifications', icon: Bell, label: 'Activity', desc: 'Partner updates' },
              { to: '/our-story', icon: BookOpen, label: 'Our Story', desc: 'Two chapters of love' },
              { to: '/privacy', icon: Shield, label: 'Privacy', desc: 'Our covenant of trust' },
              { to: '/support', icon: LifeBuoy, label: 'Support', desc: 'How we help each other' },
            ].map(({ to, icon: Icon, label, desc }) => (
              <Link key={to} to={to} className="flex items-center justify-between gap-3 p-4 sm:p-5 hover:bg-surface-container-low transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-foreground">{label}</p>
                    <p className="text-xs text-muted">{desc}</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-muted shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-muted mb-3 px-1">Session</h2>
          <div className={cardClass}>
            <div className="p-4 sm:p-5 border-b border-outline-variant/30">
              <p className="text-sm text-foreground font-medium">{partnerSession?.displayName}</p>
              <p className="text-xs text-muted mt-0.5">{partnerSession?.spaceName}</p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex items-center justify-between gap-3 p-4 sm:p-5 w-full text-left hover:bg-surface-container-low transition-colors rounded-b-2xl"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 shrink-0">
                  <LogOut size={18} />
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">Sign out</p>
                  <p className="text-xs text-muted">Leave your Bloom space on this device</p>
                </div>
              </div>
              <ChevronRight size={18} className="text-muted shrink-0" />
            </button>
          </div>
        </section>

        <p className="text-center text-[11px] text-muted mt-8">
          {BRAND.name} v1.0 · {theme} mode
        </p>
    </PageContainer>
  )
}

export default SettingsPage
