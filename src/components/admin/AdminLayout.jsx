import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutGrid, BarChart3, Settings, LogOut } from 'lucide-react'
import ShaderBackground from '../ui/ShaderBackground'
import { useAuth } from '../../context/AuthContext'
import { useUI } from '../../context/UIContext'
import { BRAND } from '../../constants/brand'

const navClass = ({ isActive }) =>
  `inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
    isActive
      ? 'bg-primary/15 text-primary'
      : 'text-muted hover:text-foreground hover:bg-surface-container-low'
  }`

const AdminLayout = () => {
  const navigate = useNavigate()
  const { adminLogout } = useAuth()
  const { confirm, showToast } = useUI()

  return (
    <div className="relative min-h-screen">
      <ShaderBackground variant="dark" opacity={0.14} />
      <div className="relative z-10 max-w-5xl mx-auto px-5 py-8 sm:py-10">
        <header className="flex flex-col gap-5 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={BRAND.logo}
                alt={BRAND.name}
                className="h-10 w-10 rounded-xl object-contain shrink-0"
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                  {BRAND.name} Admin
                </p>
                <p className="text-sm text-muted">Manage Bloom Spaces</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                confirm({
                  title: 'Sign out?',
                  message: 'You will need to sign in again to manage Bloom spaces.',
                  confirmLabel: 'Sign out',
                  destructive: true,
                  onConfirm: () => {
                    adminLogout()
                    showToast('Signed out', 'info')
                    navigate('/admin')
                  },
                })
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-outline-variant text-sm text-muted hover:bg-surface-container-low self-start sm:self-auto"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>

          <nav className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-surface-container-low/80 border border-outline-variant/30">
            <NavLink to="/admin/spaces" end className={navClass}>
              <LayoutGrid size={16} />
              Spaces
            </NavLink>
            <NavLink to="/admin/stats" className={navClass}>
              <BarChart3 size={16} />
              Statistics
            </NavLink>
            <NavLink to="/admin/settings" className={navClass}>
              <Settings size={16} />
              Settings
            </NavLink>
          </nav>
        </header>

        <Outlet />
      </div>
    </div>
  )
}

export default AdminLayout
