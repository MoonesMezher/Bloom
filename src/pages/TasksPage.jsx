import { Link } from 'react-router-dom'
import { PlusCircle } from 'lucide-react'
import TaskItem from '../components/cards/TaskItem'
import { StaggerList, StaggerItem } from '../components/ui/PageTransition'
import { FloatingFlower } from '../components/ui/FloatingFlower'
import PageContainer from '../components/ui/PageContainer'
import { useAppData } from '../context/AppDataContext'
import { BRAND } from '../constants/brand'

const TasksPage = () => {
  const { data } = useAppData()
  const tasks = data.tasks || { todo: [], doing: [], done: [] }

  return (
  <PageContainer>
    <header className="flex justify-between items-center mb-6 md:mb-8">
      <div className="md:hidden">
        <img src={BRAND.logo} alt={BRAND.name} className="h-10 w-10 rounded-xl object-contain" />
      </div>
      <div className="hidden md:block">
        <h2 className="font-display text-3xl md:text-4xl text-foreground">Shared Tasks</h2>
        <p className="text-sm text-muted mt-1">Grow together, one task at a time</p>
      </div>
      <Link
        to="/tasks/new"
        className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container transition-colors text-muted"
      >
        <PlusCircle size={24} />
      </Link>
    </header>

    <section className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-start">
      <div className="kanban-pink rounded-2xl md:rounded-3xl p-5 md:p-6 space-y-5">
        <h3 className="font-display text-lg md:text-xl flex items-center gap-2">
          To Do
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container">
            {tasks.todo.length}
          </span>
        </h3>
        <StaggerList className="space-y-4">
          {tasks.todo.map((task) => (
            <StaggerItem key={task.id}>
              <TaskItem task={task} column="todo" />
            </StaggerItem>
          ))}
        </StaggerList>
      </div>

      <div className="kanban-purple rounded-2xl md:rounded-3xl p-5 md:p-6 space-y-5">
        <h3 className="font-display text-lg md:text-xl flex items-center gap-2">
          Doing
          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container">
            {tasks.doing.length}
          </span>
        </h3>
        <StaggerList className="space-y-4">
          {tasks.doing.map((task) => (
            <StaggerItem key={task.id}>
              <TaskItem task={task} column="doing" />
            </StaggerItem>
          ))}
        </StaggerList>
      </div>

      <div className="kanban-pink rounded-2xl md:rounded-3xl p-5 md:p-6 space-y-5">
        <h3 className="font-display text-lg md:text-xl">Done</h3>

        {tasks.done.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-6 rounded-2xl border-2 border-dashed border-primary-container/30 bg-surface/40">
            <FloatingFlower size={80} className="mb-4 opacity-60" />
            <h4 className="font-display text-center">All caught up</h4>
            <p className="text-sm text-center text-muted mt-2 max-w-[200px]">
              Take a breath and enjoy the quiet moment together.
            </p>
          </div>
        ) : (
          <StaggerList className="space-y-4">
            {tasks.done.map((task) => (
              <StaggerItem key={task.id}>
                <TaskItem task={task} defaultChecked column="done" />
              </StaggerItem>
            ))}
          </StaggerList>
        )}
      </div>
    </section>
  </PageContainer>
  )
}

export default TasksPage
