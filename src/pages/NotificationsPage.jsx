import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Bell,
  CheckCheck,
  Heart,
  CheckSquare,
  Image,
  MessageCircle,
  Gift,
  BookOpen,
  User,
  Flower2,
} from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import PageContainer from '../components/ui/PageContainer'
import BackButton from '../components/ui/BackButton'
import AppHeader from '../components/layout/AppHeader'
import { FloatingFlower } from '../components/ui/FloatingFlower'

const typeIcons = {
  moment: Heart,
  task: CheckSquare,
  gallery: Image,
  chat: MessageCircle,
  gift: Gift,
  story: BookOpen,
  profile: User,
}

const NotificationsPage = () => {
  const { data, markNotificationRead, markAllNotificationsRead } = useAppData()

  const items = useMemo(() => {
    const list = (data.notifications ?? []).filter((n) => n.from === 'partner')
    return [...list].sort((a, b) => {
      if (a.read !== b.read) return a.read ? 1 : -1
      return (b.id ?? 0) - (a.id ?? 0)
    })
  }, [data.notifications])

  const unread = items.filter((n) => !n.read).length

  return (
    <PageContainer narrow>
      <AppHeader />
      <BackButton to="/dashboard" label="Back" />
      <header className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl text-foreground flex items-center gap-2">
            <Bell size={24} className="text-primary" />
            Notifications
          </h1>
          <p className="text-sm text-muted mt-1">
            {unread > 0 ? `${unread} new from your partner` : 'All caught up'}
          </p>
        </div>
        {unread > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="text-xs text-primary font-medium flex items-center gap-1 shrink-0 hover:underline"
          >
            <CheckCheck size={14} />
            Mark all read
          </button>
        )}
      </header>

      {items.length === 0 ? (
        <div className="text-center py-16">
          <FloatingFlower size={64} className="mx-auto mb-4 opacity-50" />
          <p className="text-muted text-sm">No partner activity yet</p>
          <p className="text-xs text-muted/70 mt-2">
            When your partner adds moments, completes tasks, or sends gifts, you&apos;ll see it here.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((n) => {
            const Icon = typeIcons[n.type] || Flower2
            return (
              <li key={n.id}>
                <Link
                  to={n.link || '/dashboard'}
                  onClick={() => markNotificationRead(n.id)}
                  className={`flex items-start gap-3 p-4 rounded-2xl border transition-colors ${
                    n.read
                      ? 'bg-surface border-outline-variant/30 opacity-70'
                      : 'bg-primary/5 border-primary/20'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      n.read ? 'bg-surface-container-low text-muted' : 'bg-primary/10 text-primary'
                    }`}
                  >
                    <Icon size={18} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{n.message}</p>
                    <p className="text-[10px] text-muted mt-1">{n.time}</p>
                  </div>
                  {!n.read && (
                    <span
                      className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2"
                      aria-label="Unread"
                    />
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </PageContainer>
  )
}

export default NotificationsPage
