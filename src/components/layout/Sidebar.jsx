import { NavLink } from 'react-router-dom'
import { Home, Heart, CheckSquare, StickyNote, Image, Settings, MessageCircle } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { BRAND } from '../../constants/brand'

const navItems = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/chat', label: 'Chat', icon: MessageCircle },
  { to: '/moments', label: 'Moments', icon: Heart },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/notes', label: 'Notes', icon: StickyNote },
  { to: '/gallery', label: 'Gallery', icon: Image },
  { to: '/settings', label: 'Settings', icon: Settings },
]

const Sidebar = () => {
  const { partnerDisplayName, data } = useAppData()

  return (
    <nav className="hidden md:flex fixed left-0 top-0 h-screen w-64 glass-nav border-r border-outline-variant/30 flex-col py-8 px-3 z-50">
      <div className="flex items-center gap-3 mb-8 px-3">
        <img src={BRAND.logo} alt="" className="h-10 w-10 rounded-xl object-contain shrink-0" />
        <div className="min-w-0">
          <h1 className="font-display text-xl font-semibold text-primary">{BRAND.name}</h1>
          <p className="text-[10px] text-muted uppercase tracking-widest mt-0.5">{BRAND.tagline}</p>
        </div>
      </div>

      <div className="flex-1 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-muted hover:bg-surface-container-low hover:text-foreground'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} fill={isActive ? 'currentColor' : 'none'} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>

      <div className="mt-auto border-t border-outline-variant/20 pt-4 pb-2 px-3">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            <img src={data.avatars.me} alt="" className="w-8 h-8 rounded-full border-2 border-surface object-cover" />
            <img src={data.avatars.partner} alt="" className="w-8 h-8 rounded-full border-2 border-surface object-cover" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground truncate">Me & {partnerDisplayName}</p>
            <span className="flex items-center gap-1 text-primary text-[9px] font-bold uppercase">
              <Heart size={10} fill="currentColor" />
              Together
            </span>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Sidebar
