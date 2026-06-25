import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import BackButton from '../components/ui/BackButton'
import PageContainer from '../components/ui/PageContainer'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { FloatingFlower } from '../components/ui/FloatingFlower'
import { useAppData } from '../context/AppDataContext'

const AddNotePage = () => {
  const navigate = useNavigate()
  const { addNote, isSaving } = useAppData()
  const [type, setType] = useState('note')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [author, setAuthor] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = await addNote({
      type,
      title,
      content,
      author,
    })
    if (ok) navigate('/notes')
  }

  return (
    <PageContainer narrow>
      <BackButton to="/notes" label="Cancel" />

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-card relative rounded-3xl p-8">
        <FloatingFlower className="pointer-events-none absolute -top-4 -right-4 opacity-30 hidden sm:block" size={44} />
        <FloatingFlower className="pointer-events-none absolute -bottom-5 -left-5 opacity-20 hidden sm:block" size={32} />
        <h1 className="font-display text-3xl text-foreground mb-2">New Note or Quote</h1>
        <p className="text-muted mb-8">Save words that matter</p>

        <div className="flex p-1 bg-surface-container-low rounded-full mb-8">
          {['note', 'quote'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`flex-1 py-2 rounded-full text-sm capitalize transition-all ${
                type === t ? 'gradient-romance text-white' : 'text-muted'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {type === 'note' ? (
            <>
              <div>
                <label className="block text-sm text-muted mb-2" htmlFor="note-title">Title</label>
                <input
                  id="note-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give it a name"
                  className="w-full bg-surface-container-low border border-outline-variant/40 rounded-2xl py-3 px-4 text-foreground focus:border-primary/50 focus:ring-0"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-muted mb-2" htmlFor="note-content">Content</label>
                <textarea
                  id="note-content"
                  rows={6}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your note..."
                  className="w-full bg-surface-container-low border border-outline-variant/40 rounded-2xl p-4 text-foreground focus:border-primary/50 focus:ring-0 resize-none"
                  required
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm text-muted mb-2" htmlFor="quote-text">Quote</label>
                <textarea
                  id="quote-text"
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="A line you love..."
                  className="w-full bg-surface-container-low border border-outline-variant/40 rounded-2xl p-4 font-display italic text-foreground focus:border-primary/50 focus:ring-0 resize-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-muted mb-2" htmlFor="quote-author">Author</label>
                <input
                  id="quote-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Who said it?"
                  className="w-full bg-surface-container-low border border-outline-variant/40 rounded-2xl py-3 px-4 text-foreground focus:border-primary/50 focus:ring-0"
                />
              </div>
            </>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isSaving}
            className="w-full gradient-romance text-white py-4 rounded-full font-medium uppercase tracking-widest disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {isSaving ? <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" /> : null}
            Save {type === 'quote' ? 'Quote' : 'Note'}
          </motion.button>
        </form>
      </motion.div>
    </PageContainer>
  )
}

export default AddNotePage
