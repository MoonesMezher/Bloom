import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import BackButton from '../components/ui/BackButton'
import PageContainer from '../components/ui/PageContainer'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { useAppData } from '../context/AppDataContext'

const AddTaskPage = () => {
  const navigate = useNavigate()
  const { addTask, isSaving } = useAppData()
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [tag, setTag] = useState('us')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = await addTask({ title, subtitle, tag })
    if (ok) navigate('/tasks')
  }

  return (
    <PageContainer narrow>
      <BackButton to="/tasks" label="Cancel" />

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-3xl p-8">
        <h1 className="font-display text-3xl text-foreground mb-2">New Task</h1>
        <p className="text-muted mb-8">Add something to do together</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm text-muted mb-2" htmlFor="task-title">Task</label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-2xl py-3 px-4 text-foreground focus:border-primary/50 focus:ring-0"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-muted mb-2" htmlFor="task-note">Notes (optional)</label>
            <textarea
              id="task-note"
              rows={3}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Any extra details..."
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-2xl p-4 text-foreground focus:border-primary/50 focus:ring-0 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm text-muted mb-2">Assign to</label>
            <div className="flex gap-2">
              {['me', 'partner', 'us'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTag(t)}
                  className={`px-4 py-2 rounded-full text-sm capitalize transition-all ${
                    tag === t
                      ? 'gradient-romance text-white'
                      : 'bg-surface-container-low text-muted hover:text-foreground'
                  }`}
                >
                  {t === 'partner' ? 'Partner' : t === 'me' ? 'Me' : 'Us'}
                </button>
              ))}
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isSaving}
            className="w-full gradient-romance text-white py-4 rounded-full font-medium uppercase tracking-widest disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {isSaving ? <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" /> : null}
            Add Task
          </motion.button>
        </form>
      </motion.div>
    </PageContainer>
  )
}

export default AddTaskPage
