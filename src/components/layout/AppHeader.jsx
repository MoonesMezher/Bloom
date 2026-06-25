import { Link } from 'react-router-dom'
import { Search, Bell, Flower2 } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { BRAND } from '../../constants/brand'

const AppHeader = ({ showBrand = false }) => {
  const { data } = useAppData()
  const unread = data.notifications?.filter((n) => !n.read && n.from === 'partner').length || 0

  return (
    <header className="flex justify-between items-center mb-6 md:mb-8">
      {showBrand ? (
        <img
          src={BRAND.logo}
          alt={BRAND.name}
          className="h-10 w-10 rounded-xl object-contain md:hidden"
        />
      ) : (
        <div className="md:hidden" />
      )}
      <div className="hidden md:flex items-center gap-2 text-sm text-muted">
        <Flower2 size={16} className="text-primary" />
        <span className="font-semibold text-primary">{data.flowers?.me ?? 0}</span>
        <span>flowers</span>
      </div>
      <div className="flex items-center gap-1 sm:gap-2 ml-auto">
        <Link
          to="/search"
          className="p-2.5 rounded-xl text-muted hover:bg-surface-container-low hover:text-foreground transition-colors"
          aria-label="Search"
        >
          <Search size={20} />
        </Link>
        <Link
          to="/notifications"
          className="p-2.5 rounded-xl text-muted hover:bg-surface-container-low hover:text-foreground transition-colors relative"
          aria-label="Notifications"
        >
          <Bell size={20} />
          {unread > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}

export default AppHeader
