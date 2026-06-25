import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Users,
  Heart,
  CheckSquare,
  MessageCircle,
  Image,
  Flower2,
  LayoutGrid,
} from 'lucide-react'
import { fetchAdminStatistics } from '../../services/supabaseAuth'
import PageLoader from '../../components/ui/PageLoader'

const statCards = [
  { key: 'totalSpaces', label: 'Bloom Spaces', icon: LayoutGrid },
  { key: 'totalPartners', label: 'Partners', icon: Users },
  { key: 'totalMoments', label: 'Moments', icon: Heart },
  { key: 'totalTasks', label: 'Tasks', icon: CheckSquare },
  { key: 'completedTasks', label: 'Completed tasks', icon: CheckSquare },
  { key: 'totalMessages', label: 'Chat messages', icon: MessageCircle },
  { key: 'totalGalleryImages', label: 'Gallery photos', icon: Image },
  { key: 'totalFlowerBalance', label: 'Flowers (total)', icon: Flower2 },
  { key: 'totalLikes', label: 'Likes', icon: Heart },
  { key: 'totalComments', label: 'Comments', icon: MessageCircle },
]

const AdminStatsPage = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchAdminStatistics()
        if (!cancelled) setStats(data)
      } catch (err) {
        if (!cancelled) {
          setStats(null)
          setError(err.message || 'Could not load statistics')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return <PageLoader message="Loading statistics…" showLogo={false} />
  }

  if (!stats) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center text-muted text-sm">
        <p>{error || 'Statistics unavailable.'}</p>
        <p className="mt-2 text-xs">
          Re-run <code className="text-foreground/80">admin_get_statistics</code> in Supabase SQL
          Editor if counts stay at zero.
        </p>
      </div>
    )
  }

  const breakdown = Array.isArray(stats.spaceBreakdown) ? stats.spaceBreakdown : []

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl text-foreground">Statistics</h1>
        <p className="text-sm text-muted mt-1">Platform-wide activity across all Bloom Spaces</p>
        {stats.partial && (
          <p className="text-xs text-amber-500/90 mt-2">
            Showing space counts only — run the latest SQL migration for full activity stats.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-8">
        {statCards.map(({ key, label, icon: Icon }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="glass-card rounded-2xl p-4 sm:p-5"
          >
            <div className="flex items-center gap-2 text-primary mb-2">
              <Icon size={16} />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {label}
              </span>
            </div>
            <p className="font-display text-2xl sm:text-3xl text-foreground">
              {stats[key] ?? 0}
            </p>
          </motion.div>
        ))}
      </div>

      <section>
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-muted mb-3 px-1">
          Per space
        </h2>
        {breakdown.length === 0 ? (
          <div className="glass-card rounded-2xl p-6 text-center text-sm text-muted">
            No spaces yet.
          </div>
        ) : (
          <div className="glass-card rounded-2xl overflow-hidden divide-y divide-outline-variant/30">
            <div className="hidden sm:grid sm:grid-cols-6 gap-2 px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-muted bg-surface-container-low/50">
              <span className="col-span-2">Space</span>
              <span>Partners</span>
              <span>Moments</span>
              <span>Tasks</span>
              <span>Flowers</span>
            </div>
            {breakdown.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-2 sm:grid-cols-6 gap-2 px-5 py-4 text-sm items-center"
              >
                <div className="col-span-2 min-w-0">
                  <p className="font-medium text-foreground truncate">{row.name}</p>
                  {row.isDemo && (
                    <span className="text-[10px] uppercase text-primary">Demo</span>
                  )}
                </div>
                <p className="text-muted">{row.partners ?? 0}</p>
                <p className="text-muted">{row.moments ?? 0}</p>
                <p className="text-muted">{row.tasks ?? 0}</p>
                <p className="text-muted">{row.flowers ?? 0}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminStatsPage
