import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Users, Trash2, Copy, Calendar, KeyRound, AlertCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useUI } from '../../context/UIContext'
import { isDemoSpace } from '../../services/supabaseAuth'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import PageLoader from '../../components/ui/PageLoader'

const formatDate = (iso) => {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const partnerLine = (label, partner) => {
  if (!partner?.id && !partner?.email) {
    return (
      <p className="text-sm text-muted/80 italic">{label}: not provisioned yet</p>
    )
  }
  return (
    <p className="text-sm text-muted">
      <span className="text-foreground/70">{label}:</span> {partner.name}
      {partner.email ? ` · ${partner.email}` : ''}
    </p>
  )
}

const AdminSpacesPage = () => {
  const { spaces, spacesLoading, spacesError, removeSpace, refreshSpaces } = useAuth()
  const { confirm, showToast } = useUI()

  useEffect(() => {
    refreshSpaces()
  }, [refreshSpaces])

  const copyInvite = async (code) => {
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      showToast('Invite code copied', 'success')
    } catch {
      showToast('Could not copy invite code', 'error')
    }
  }

  const handleDelete = (space) => {
    if (isDemoSpace(space)) {
      showToast('Demo space cannot be deleted', 'error')
      return
    }
    confirm({
      title: 'Delete Bloom Space?',
      message: `This will remove "${space.name}" and all its data.`,
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: async () => {
        try {
          await removeSpace(space.id)
          showToast('Space deleted', 'info')
        } catch (err) {
          showToast(err.message, 'error')
        }
      },
    })
  }

  if (spacesLoading && spaces.length === 0 && !spacesError) {
    return <PageLoader message="Loading spaces…" showLogo={false} />
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl text-foreground">Bloom Spaces</h1>
          <p className="text-sm text-muted mt-1">
            {spaces.length} space{spaces.length === 1 ? '' : 's'} · partners sign in at{' '}
            <Link to="/login" className="text-secondary hover:text-foreground">
              /login
            </Link>
          </p>
        </div>
        <Link
          to="/admin/spaces/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl gradient-romance text-white text-sm font-semibold shrink-0"
        >
          <Plus size={16} />
          New space
        </Link>
      </div>

      {spacesError && (
        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div className="flex-1">
            <p>{spacesError}</p>
            <button
              type="button"
              onClick={refreshSpaces}
              className="mt-2 text-xs font-semibold underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {spaces.length === 0 && !spacesLoading ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-10 sm:p-14 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mx-auto mb-5">
            <Users size={28} />
          </div>
          <h2 className="font-display text-xl text-foreground mb-2">No Bloom Spaces yet</h2>
          <p className="text-sm text-muted max-w-sm mx-auto mb-6">
            Create a space with two partner accounts. They can log in immediately with the emails
            and passwords you set.
          </p>
          <Link
            to="/admin/spaces/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full gradient-romance text-white text-sm font-semibold"
          >
            <Plus size={16} />
            Create first space
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {spaces.map((space, i) => (
            <motion.article
              key={space.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card rounded-2xl p-5 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <Users size={16} className="text-primary shrink-0" />
                    <h2 className="font-display text-lg text-foreground truncate">{space.name}</h2>
                    {isDemoSpace(space) && (
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        Demo
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 mb-4">
                    {partnerLine('Partner 1', space.partner1)}
                    {partnerLine('Partner 2', space.partner2)}
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container-low">
                      <Calendar size={12} />
                      {formatDate(space.createdAt)}
                    </span>
                    {space.inviteCode && (
                      <button
                        type="button"
                        onClick={() => copyInvite(space.inviteCode)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                        title="Copy invite code"
                      >
                        <KeyRound size={12} />
                        <span className="font-mono tracking-wide">{space.inviteCode}</span>
                        <Copy size={12} className="opacity-60" />
                      </button>
                    )}
                  </div>
                </div>

                {!isDemoSpace(space) && (
                  <button
                    type="button"
                    onClick={() => handleDelete(space)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-red-500 hover:bg-red-500/10 shrink-0 self-start"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {spacesLoading && spaces.length > 0 && (
        <p className="mt-4 text-center text-xs text-muted inline-flex items-center justify-center gap-2 w-full">
          <LoadingSpinner size="sm" />
          Refreshing…
        </p>
      )}
    </div>
  )
}

export default AdminSpacesPage
