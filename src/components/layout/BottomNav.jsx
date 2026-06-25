import { NavLink } from 'react-router-dom'
import { Home, Heart, CheckSquare, MessageCircle, Settings } from 'lucide-react'

const mobileItems = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/chat', label: 'Chat', icon: MessageCircle },
  { to: '/moments', label: 'Moments', icon: Heart },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/settings', label: 'Settings', icon: Settings },
]

const BottomNav = () => (
  <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-2 glass-nav border-t border-outline-variant/20 md:hidden safe-area-pb">
    {mobileItems.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        className={({ isActive }) =>
          `flex flex-col items-center justify-center min-w-[56px] py-1.5 rounded-xl transition-all ${
            isActive ? 'text-primary' : 'text-muted'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <div className={`p-1.5 rounded-xl ${isActive ? 'bg-primary/15' : ''}`}>
              <Icon size={20} fill={isActive ? 'currentColor' : 'none'} />
            </div>
            <span className="text-[10px] mt-0.5 font-medium">{label}</span>
          </>
        )}
      </NavLink>
    ))}
  </nav>
)

export default BottomNav
