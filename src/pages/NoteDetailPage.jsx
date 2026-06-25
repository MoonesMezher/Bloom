import { useParams, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Quote } from 'lucide-react'
import BackButton from '../components/ui/BackButton'
import PageContainer from '../components/ui/PageContainer'
import { FloatingFlower } from '../components/ui/FloatingFlower'
import { getNoteById } from '../utils/dataHelpers'

const NoteDetailPage = () => {
  const { id } = useParams()
  const note = getNoteById(id)

  if (!note) return <Navigate to="/404" replace />

  const isQuote = note.type === 'quote'

  return (
    <PageContainer narrow>
      <BackButton to="/notes" label="Back to Notes" />

      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative rounded-3xl p-8 md:p-12 ${
          isQuote
            ? 'bg-gradient-to-br from-secondary-container/40 via-primary-container/20 to-secondary/10 border border-secondary-container/30'
            : 'glass-card'
        }`}
      >
        <FloatingFlower className="pointer-events-none absolute top-4 right-4 opacity-25 hidden sm:block" size={40} />
        {isQuote ? (
          <>
            <Quote size={32} className="text-secondary mb-6 opacity-60" />
            <p className="font-display text-2xl md:text-4xl italic leading-relaxed text-foreground mb-6">
              {note.text}
            </p>
            <p className="text-base text-muted font-medium">— {note.author}</p>
          </>
        ) : (
          <>
            <h1 className="font-display text-3xl md:text-4xl text-foreground mb-4">{note.title}</h1>
            <p className="text-lg text-muted leading-relaxed whitespace-pre-wrap">{note.content}</p>
          </>
        )}
        <p className="text-xs text-muted/60 mt-8 pt-6 border-t border-outline-variant/20">
          Last updated {note.updated}
        </p>
      </motion.article>
    </PageContainer>
  )
}

export default NoteDetailPage
