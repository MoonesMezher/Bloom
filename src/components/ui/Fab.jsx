import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Heart, CheckSquare, StickyNote, MessageCircle } from 'lucide-react'

const menuItems = [
  { label: 'Chat', icon: MessageCircle, color: 'bg-secondary', path: '/chat' },
  { label: 'Moment', icon: Heart, color: 'bg-primary', path: '/moments/new' },
  { label: 'Task', icon: CheckSquare, color: 'bg-floral-purple', path: '/tasks/new' },
  { label: 'Note', icon: StickyNote, color: 'bg-muted', path: '/notes/new' },
]

const Fab = () => {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  return (
    <div className="fixed bottom-24 right-6 md:bottom-12 md:right-12 z-[100]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="absolute bottom-16 right-0 space-y-3"
          >
            {menuItems.map((item, i) => (
              <motion.button
                key={item.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 bg-surface shadow-xl rounded-full px-4 py-2 hover:bg-primary-container/20 transition-colors"
                onClick={() => {
                  setOpen(false)
                  navigate(item.path)
                }}
              >
                <span className="text-sm font-medium text-foreground">{item.label}</span>
                <div className={`w-10 h-10 rounded-full ${item.color} text-white flex items-center justify-center`}>
                  <item.icon size={18} />
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((o) => !o)}
        className="w-14 h-14 md:w-16 md:h-16 rounded-full gradient-romance text-white shadow-2xl flex items-center justify-center"
        aria-label="Quick add"
      >
        <motion.div animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.2 }}>
          <Plus size={28} />
        </motion.div>
      </motion.button>
    </div>
  )
}

export default Fab
