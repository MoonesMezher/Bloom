import { useParams, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, User } from 'lucide-react'
import BackButton from '../components/ui/BackButton'
import PageContainer from '../components/ui/PageContainer'
import TaskItem from '../components/cards/TaskItem'
import { getTaskById } from '../utils/dataHelpers'

const tagLabels = { me: 'Me', partner: 'Partner', us: 'Us' }

const TaskDetailPage = () => {
  const { id } = useParams()
  const task = getTaskById(id)

  if (!task) return <Navigate to="/404" replace />

  return (
    <PageContainer narrow>
      <BackButton to="/tasks" label="Back to Tasks" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-8 md:p-10"
      >
        <div className="mb-6">
          <TaskItem task={task} defaultChecked={task.completed} linkToDetail={false} />
        </div>

        <h1 className="font-display text-3xl text-foreground mb-3">{task.title}</h1>
        {task.subtitle && <p className="text-lg text-muted mb-6">{task.subtitle}</p>}

        <div className="flex flex-wrap gap-4 pt-6 border-t border-outline-variant/20">
          {task.tag && (
            <div className="flex items-center gap-2 text-sm text-muted">
              <User size={16} className="text-primary" />
              <span>Assigned to: <strong className="text-foreground">{tagLabels[task.tag]}</strong></span>
            </div>
          )}
          {task.due && (
            <div className="flex items-center gap-2 text-sm text-muted">
              <Calendar size={16} className="text-secondary" />
              <span>Due: <strong className="text-foreground">{task.due}</strong></span>
            </div>
          )}
        </div>

        {task.collaborators && (
          <p className="mt-6 text-sm text-muted bg-secondary-container/20 rounded-xl p-4">
            Both of you are working on this together.
          </p>
        )}
      </motion.div>
    </PageContainer>
  )
}

export default TaskDetailPage
