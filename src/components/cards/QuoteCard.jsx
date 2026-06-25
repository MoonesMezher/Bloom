import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Quote } from 'lucide-react'

const QuoteCard = ({ quote }) => (
  <Link to={`/notes/${quote.id}`} className="block">
    <motion.article
      whileHover={{ scale: 1.02 }}
      className="rounded-2xl p-8 bg-gradient-to-br from-secondary-container/40 via-primary-container/20 to-secondary/10 border border-secondary-container/30 card-hover"
    >
      <Quote size={28} className="text-secondary mb-4 opacity-60" />
      <p className="font-display text-xl md:text-2xl italic leading-relaxed text-foreground mb-4 line-clamp-4">
        {quote.text}
      </p>
      <p className="text-sm text-muted font-medium">— {quote.author}</p>
      <p className="text-xs text-muted/60 mt-3">{quote.updated}</p>
    </motion.article>
  </Link>
)

export default QuoteCard
