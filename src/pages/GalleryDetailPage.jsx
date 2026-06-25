import { useParams, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, MapPin } from 'lucide-react'
import BackButton from '../components/ui/BackButton'
import CommentsSection from '../components/ui/CommentsSection'
import PageContainer from '../components/ui/PageContainer'
import { getGalleryImageById } from '../utils/dataHelpers'
import { useAppData } from '../context/AppDataContext'

const GalleryDetailPage = () => {
  const { id } = useParams()
  const image = getGalleryImageById(id)
  const { isLiked, toggleLike } = useAppData()

  if (!image) return <Navigate to="/404" replace />

  const liked = isLiked('gallery', image.id, image.liked)

  return (
    <PageContainer narrow>
      <BackButton to="/gallery" label="Back to Gallery" />

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl overflow-hidden shadow-2xl shadow-secondary/20"
      >
        <img src={image.src} alt={image.title} className="w-full max-h-[70vh] object-contain bg-surface-dim" />
        <div className="glass-card rounded-none border-0 p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display text-2xl text-foreground">{image.title}</h1>
              <p className="text-sm text-muted flex items-center gap-1 mt-1">
                <MapPin size={14} />
                {image.location || 'A cherished memory'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleLike('gallery', image.id)}
              className="w-12 h-12 rounded-full flex items-center justify-center bg-primary-container/30 text-primary hover:scale-110 transition-transform"
            >
              <Heart size={22} fill={liked ? 'currentColor' : 'none'} />
            </button>
          </div>
          <CommentsSection type="gallery" itemId={image.id} />
        </div>
      </motion.div>
    </PageContainer>
  )
}

export default GalleryDetailPage
