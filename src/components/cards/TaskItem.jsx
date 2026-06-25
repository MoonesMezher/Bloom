import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Play } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useUI } from '../../context/UIContext'
import { playTap } from '../../utils/sounds'

const tagStyles = {
  me: 'bg-primary-container/40 text-primary border-primary-container/50',
  partner: 'bg-surface-container text-muted border-outline-variant/50',
  us: 'bg-secondary-container/30 text-secondary border-secondary-container/40',
}

const TaskItem = ({ task, column = 'todo', defaultChecked = false, linkToDetail = true }) => {
  const { completeTask, startTask } = useAppData()
  const { confirm, showToast } = useUI()
  const [checked, setChecked] = useState(defaultChecked || task.completed)
  const canComplete = task.canComplete !== false && !defaultChecked && !task.completed
  const showStart = column === 'todo' && !task.completed && !defaultChecked

  const handleToggle = (e) => {
    e.preventDefault()
    e.stopPropagation()
    playTap()
    if (checked) {
      setChecked(false)
      return
    }
    if (!canComplete) {
      showToast('Only the assigned partner can complete this task', 'info')
      return
    }
    confirm({
      title: 'Complete this task?',
      message: `Mark "${task.title}" as done? You'll earn progress toward your next flower reward.`,
      confirmLabel: 'Mark complete',
      onConfirm: async () => {
        const ok = await completeTask(task.id, 'me')
        setChecked(ok)
      },
    })
  }

  const handleStart = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    playTap()
    await startTask(task.id)
  }

  const inner = (
    <div className="flex items-start gap-4">
      <div className="mt-1 flex-shrink-0">
        <motion.div
          onClick={handleToggle}
          animate={{
            background: checked
              ? 'linear-gradient(135deg, #f472b6, #a855f7)'
              : 'transparent',
            borderColor: checked ? '#f472b6' : 'var(--color-outline)',
          }}
          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center overflow-hidden ${
            canComplete || checked ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
          }`}
        >
          {checked && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.2 }}>
              <Check size={14} className="text-white" strokeWidth={3} />
            </motion.div>
          )}
        </motion.div>
      </div>
      <div className="flex-1 min-w-0">
        <h4 className={`text-sm font-medium ${checked ? 'line-through text-muted' : 'text-foreground'}`}>
          {task.title}
        </h4>
        {task.subtitle && (
          <p className="text-xs text-muted mt-1">{task.subtitle}</p>
        )}
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          {task.tag && (
            <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${tagStyles[task.tag]}`}>
              {task.tag === 'partner' ? 'Partner' : task.tag === 'me' ? 'Me' : 'Us'}
            </span>
          )}
          {showStart && (
            <button
              type="button"
              onClick={handleStart}
              className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border border-secondary/40 bg-secondary-container/20 text-secondary flex items-center gap-1 hover:bg-secondary-container/40 transition-colors"
            >
              <Play size={10} fill="currentColor" />
              Doing
            </button>
          )}
          {task.due && (
            <span className="text-xs text-muted ml-auto">{task.due}</span>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className={`p-5 rounded-2xl bg-surface shadow-sm transition-all card-hover ${
        checked ? 'opacity-60' : ''
      }`}
    >
      {linkToDetail ? (
        <Link to={`/tasks/${task.id}`} className="block">
          {inner}
        </Link>
      ) : (
        inner
      )}
    </motion.div>
  )
}

export default TaskItem
