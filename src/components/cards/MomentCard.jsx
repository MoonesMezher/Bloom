import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'

const authorStyles = {
  me: { dot: 'bg-floral-pink', label: 'text-floral-pink', text: 'From Me' },
  you: { dot: 'bg-floral-purple', label: 'text-floral-purple', text: 'From You' },
  us: { dot: 'bg-secondary', label: 'text-secondary', text: 'Us' },
}

const HeartButton = ({ liked, onToggle }) => {
  const [burst, setBurst] = useState(false)

  const handleClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!liked) {
      setBurst(true)
      setTimeout(() => setBurst(false), 600)
    }
    onToggle?.()
  }

  return (
    <button onClick={handleClick} className="relative" aria-label={liked ? 'Unlike' : 'Like'}>
      <AnimatePresence>
        {burst && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.span
                key={i}
                initial={{ scale: 0, opacity: 1, x: 0, y: 0 }}
                animate={{
                  scale: 1.5,
                  opacity: 0,
                  x: Math.cos((i * Math.PI * 2) / 6) * 24,
                  y: Math.sin((i * Math.PI * 2) / 6) * 24,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute top-1/2 left-1/2 w-1.5 h-1.5 rounded-full bg-floral-pink -translate-x-1/2 -translate-y-1/2"
              />
            ))}
          </>
        )}
      </AnimatePresence>
      <motion.div whileTap={{ scale: 1.3 }}>
        <Heart
          size={20}
          className={liked ? 'text-floral-pink' : 'text-muted'}
          fill={liked ? 'currentColor' : 'none'}
        />
      </motion.div>
    </button>
  )
}

const MomentCard = ({ moment }) => {
  const { isLiked, toggleLike, data } = useAppData()
  const liked = isLiked('moments', moment.id, moment.liked)
  const commentCount = data.comments?.moments?.[String(moment.id)]?.length || 0

  if (moment.type === 'quote') {
    return (
      <Link to={`/moments/${moment.id}`} className="block">
        <motion.article
          whileHover={{ y: -4, scale: 1.02 }}
          className="glass-card rounded-2xl p-10 flex flex-col justify-center items-center text-center border-dashed border-2 border-secondary-container/50 bg-secondary-container/5 card-hover"
        >
          <span className="text-secondary text-4xl mb-4 font-display">"</span>
          <p className="font-display text-2xl md:text-3xl italic leading-snug mb-4 text-foreground">
            {moment.text}
          </p>
          <span className="text-xs text-muted mb-6">Noted on {moment.date}</span>
          <HeartButton liked={liked} onToggle={() => toggleLike('moments', moment.id)} />
          {commentCount > 0 && (
            <span className="text-[10px] text-muted mt-3">{commentCount} comment{commentCount !== 1 ? 's' : ''}</span>
          )}
        </motion.article>
      </Link>
    )
  }

  const style = authorStyles[moment.author] || authorStyles.us

  return (
    <Link to={`/moments/${moment.id}`} className="block">
      <motion.article
        whileHover={{ y: -4, scale: 1.02 }}
        className="glass-card rounded-2xl overflow-hidden shadow-xl shadow-secondary/5 card-hover"
      >
        <div className={`${moment.aspect || 'aspect-[4/5]'} w-full overflow-hidden`}>
          <img src={moment.image} alt="" className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
        </div>
        <div className="p-6 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">{moment.date}</span>
            <div className="flex items-center gap-3">
              {commentCount > 0 && (
                <span className="text-[10px] text-muted">{commentCount} 💬</span>
              )}
              <HeartButton liked={liked} onToggle={() => toggleLike('moments', moment.id)} />
            </div>
          </div>
          <p className="text-base leading-relaxed text-foreground line-clamp-3">{moment.text}</p>
          <div className="mt-2 flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
            <span className={`text-xs uppercase tracking-wider ${style.label}`}>{style.text}</span>
          </div>
        </div>
      </motion.article>
    </Link>
  )
}

export default MomentCard
