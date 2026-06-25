import { useParams, Navigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import BackButton from '../components/ui/BackButton'
import CommentsSection from '../components/ui/CommentsSection'
import PageContainer from '../components/ui/PageContainer'
import { getMomentById } from '../utils/dataHelpers'
import { useAppData } from '../context/AppDataContext'

const authorLabels = { me: 'From Me', you: 'From You', us: 'Us' }

const MomentDetailPage = () => {
  const { id } = useParams()
  const moment = getMomentById(id)
  const { isLiked, toggleLike } = useAppData()

  if (!moment) return <Navigate to="/404" replace />

  const liked = isLiked('moments', moment.id, moment.liked)

  return (
    <PageContainer narrow>
      <BackButton to="/moments" label="Back to Moments" />

      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl overflow-hidden"
      >
        {moment.image && (
          <div className="aspect-[4/3] w-full overflow-hidden">
            <img src={moment.image} alt="" className="w-full h-full object-cover" />
          </div>
        )}

        <div className="p-6 md:p-10">
          <div className="flex items-center justify-between mb-6">
            <span className="text-sm text-muted">{moment.date}</span>
            {moment.author && (
              <span className="text-xs uppercase tracking-wider text-primary font-semibold">
                {authorLabels[moment.author]}
              </span>
            )}
          </div>

          <p className={`leading-relaxed text-foreground ${moment.type === 'quote' ? 'font-display text-2xl md:text-3xl italic' : 'text-lg'}`}>
            {moment.text}
          </p>

          <div className="flex items-center gap-4 mt-8 pt-6 border-t border-outline-variant/20">
            <button
              type="button"
              onClick={() => toggleLike('moments', moment.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary-container/30 text-primary hover:bg-primary-container/50 transition-colors"
            >
              <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
              {liked ? 'Loved' : 'Love this'}
            </button>
          </div>

          <CommentsSection type="moments" itemId={moment.id} />
        </div>
      </motion.article>

      <div className="mt-8 text-center">
        <Link to="/moments" className="text-sm text-secondary hover:underline">
          View all moments
        </Link>
      </div>
    </PageContainer>
  )
}

export default MomentDetailPage
