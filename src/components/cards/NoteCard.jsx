import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const noteColors = {
  warm: 'bg-[#fff9f5] dark:bg-[#2d2838] border-amber-100/50 dark:border-amber-900/20',
  lavender: 'bg-[#faf5ff] dark:bg-[#2a2438] border-purple-100/50 dark:border-purple-900/20',
  cream: 'bg-[#fffef8] dark:bg-[#2c2830] border-stone-100/50 dark:border-stone-800/20',
}

const NoteCard = ({ note }) => (
  <Link to={`/notes/${note.id}`} className="block">
    <motion.article
      whileHover={{ scale: 1.02, rotate: 0.5 }}
      className={`rounded-2xl p-6 border shadow-sm card-hover ${noteColors[note.color] || noteColors.cream}`}
    >
      <h3 className="font-display text-lg font-semibold text-foreground mb-2">{note.title}</h3>
      <p className="text-sm text-muted leading-relaxed line-clamp-4">{note.content}</p>
      <p className="text-xs text-muted/60 mt-4">{note.updated}</p>
    </motion.article>
  </Link>
)

export default NoteCard
