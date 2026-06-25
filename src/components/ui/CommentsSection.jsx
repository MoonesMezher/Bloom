import { useState } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, Send } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'

const CommentsSection = ({ type, itemId }) => {
  const { data, addComment } = useAppData()
  const [text, setText] = useState('')
  const comments = data.comments?.[type]?.[String(itemId)] || []

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    addComment(type, itemId, text)
    setText('')
  }

  return (
    <section className="mt-8 pt-6 border-t border-outline-variant/20">
      <h3 className="font-display text-lg flex items-center gap-2 mb-4">
        <MessageCircle size={18} className="text-primary" />
        Comments ({comments.length})
      </h3>

      <div className="space-y-3 mb-4">
        {comments.length === 0 ? (
          <p className="text-sm text-muted">No comments yet. Start the conversation.</p>
        ) : (
          comments.map((c) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-xl px-4 py-3 text-sm ${
                c.from === 'me'
                  ? 'bg-primary/10 border border-primary/20 ml-4'
                  : 'bg-surface-container-low border border-outline-variant/30 mr-4'
              }`}
            >
              <p className="text-xs font-semibold text-primary mb-1">
                {c.from === 'me' ? 'You' : 'Partner'}
              </p>
              <p className="text-foreground leading-relaxed">{c.text}</p>
              <p className="text-[10px] text-muted mt-1.5">{c.time}</p>
            </motion.div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment…"
          className="flex-1 bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="shrink-0 w-10 h-10 rounded-xl gradient-romance text-white flex items-center justify-center disabled:opacity-40"
        >
          <Send size={16} />
        </button>
      </form>
    </section>
  )
}

export default CommentsSection
