import { useMemo, useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PlusCircle, MapPin, Sparkles, Heart, Calendar, MapPinned, ImagePlus } from 'lucide-react'
import { StaggerList, StaggerItem } from '../components/ui/PageTransition'
import PageContainer from '../components/ui/PageContainer'
import FilterPills from '../components/ui/FilterPills'
import EmptyState from '../components/ui/EmptyState'
import Pagination from '../components/ui/Pagination'
import AppHeader from '../components/layout/AppHeader'
import { filterGallery } from '../utils/filters'
import { usePagination, PAGE_SIZE } from '../hooks/usePagination'
import { useUI } from '../context/UIContext'
import { useAppData } from '../context/AppDataContext'
import Modal from '../components/ui/Modal'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { FloatingFlower } from '../components/ui/FloatingFlower'

const filterOptions = [
  'All',
  { label: 'Date', value: 'Date', icon: Calendar },
  { label: 'Location', value: 'Location', icon: MapPinned },
  { label: 'Favorites', value: 'Favorites', icon: Heart },
]

const yearFromImage = (img) => {
  const raw = img.capturedAt || img.date || img.created_at
  if (!raw) return null
  const year = new Date(raw).getFullYear()
  return Number.isFinite(year) ? year : null
}

const oldestYearIn = (images) => {
  const years = images.map(yearFromImage).filter((y) => y != null)
  if (!years.length) return null
  return Math.min(...years)
}

const GalleryPage = () => {
  const navigate = useNavigate()
  const { showToast } = useUI()
  const { data, addGalleryPhoto, isSaving } = useAppData()
  const fileRef = useRef(null)
  const [activeFilter, setActiveFilter] = useState('All')
  const [addOpen, setAddOpen] = useState(false)
  const [pendingFile, setPendingFile] = useState(null)
  const [newTitle, setNewTitle] = useState('')
  const [previewUrl, setPreviewUrl] = useState(null)

  const allImages = useMemo(() => data.galleryImages || [], [data.galleryImages])
  const enriched = useMemo(
    () =>
      allImages.map((img) => ({
        ...img,
        liked: data.likes.gallery[String(img.id)] ?? img.liked,
      })),
    [allImages, data.likes.gallery]
  )
  const filtered = useMemo(() => filterGallery(enriched, activeFilter), [enriched, activeFilter])
  const { paginatedItems, page, totalPages, total, goNext, goPrev, reset, hasNext } = usePagination(filtered)

  const oldestYear = useMemo(() => oldestYearIn(filtered), [filtered])
  const nextPageOldestYear = useMemo(() => {
    if (!hasNext) return null
    const olderItems = filtered.slice(page * PAGE_SIZE)
    return oldestYearIn(olderItems) ?? oldestYear
  }, [filtered, hasNext, page, oldestYear])

  const onThisDayImage = useMemo(() => {
    const today = new Date()
    const month = today.getMonth()
    const day = today.getDate()
    return allImages.find((img) => {
      const raw = img.capturedAt || img.date
      if (!raw) return false
      const d = new Date(raw)
      return d.getMonth() === month && d.getDate() === day
    })
  }, [allImages])

  useEffect(() => {
    reset()
  }, [activeFilter, reset])

  const handleAddPhoto = () => {
    setNewTitle('')
    setPendingFile(null)
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
    setAddOpen(true)
  }

  const handleChooseFile = () => {
    fileRef.current?.click()
  }

  const handleFileSelected = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPendingFile(file)
    if (!newTitle.trim()) {
      setNewTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '))
    }
    setPreviewUrl(URL.createObjectURL(file))
  }

  const closeAddModal = () => {
    setAddOpen(false)
    setPendingFile(null)
    setNewTitle('')
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
  }

  const handleSubmitPhoto = async () => {
    if (!newTitle.trim()) {
      showToast('Please enter a title for this memory', 'error')
      return
    }
    if (!pendingFile) {
      showToast('Please choose a photo', 'error')
      return
    }
    const ok = await addGalleryPhoto({ imageFile: pendingFile, title: newTitle.trim() })
    if (ok) closeAddModal()
  }

  const handleLoadOlder = () => {
    goNext()
    if (nextPageOldestYear) {
      showToast(`Showing memories from ${nextPageOldestYear}`, 'success')
    }
  }

  return (
    <>
    <PageContainer>
      <AppHeader />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelected}
      />
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="font-display text-3xl md:text-4xl text-foreground">Gallery</h2>
          <p className="text-muted text-sm mt-1">A timeline of our shared life</p>
        </div>
        <button
          type="button"
          onClick={handleAddPhoto}
          disabled={isSaving}
          className="w-11 h-11 flex items-center justify-center rounded-full bg-secondary-container/20 hover:bg-secondary-container/40 transition-colors disabled:opacity-50"
          aria-label="Add photo"
        >
          <PlusCircle size={22} className="text-secondary" />
        </button>
      </header>

      <div className="flex justify-center mb-6 opacity-40 pointer-events-none">
        <FloatingFlower size={48} />
      </div>

      <section className="mb-12">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-xl md:text-2xl flex items-center gap-2">
            <Sparkles size={20} className="text-secondary" />
            On This Day
          </h3>
          {onThisDayImage && (
            <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
              {yearFromImage(onThisDayImage)
                ? `${new Date().getFullYear() - yearFromImage(onThisDayImage)} ${
                    new Date().getFullYear() - yearFromImage(onThisDayImage) === 1 ? 'Year' : 'Years'
                  } Ago Today`
                : 'A Memory From Today'}
            </span>
          )}
        </div>

        {onThisDayImage ? (
          <motion.div
            whileHover={{ scale: 1.005 }}
            onClick={() => navigate(`/gallery/${onThisDayImage.id}`)}
            className="relative w-full h-[280px] sm:h-[350px] md:h-[420px] rounded-2xl md:rounded-3xl overflow-hidden shadow-[0_20px_40px_rgba(168,85,247,0.15)] cursor-pointer group"
          >
            <img
              src={onThisDayImage.src}
              alt=""
              className="w-full h-full object-cover brightness-95 group-hover:scale-105 transition-transform duration-1000 opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-secondary/60 via-transparent to-transparent flex flex-col justify-end p-5 md:p-8">
              <div className="glass-card p-5 md:p-6 rounded-2xl w-full md:max-w-md">
                {onThisDayImage.location && (
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin size={14} className="text-white" />
                    <p className="text-xs text-white/90">{onThisDayImage.location}</p>
                  </div>
                )}
                <h4 className="font-display text-lg md:text-2xl text-white mb-2 italic">{onThisDayImage.title}</h4>
              </div>
            </div>
          </motion.div>
        ) : (
          <p className="text-sm text-muted text-center py-8 rounded-2xl border border-dashed border-outline-variant/40">
            No photo from this calendar day yet — add one to see it here each year.
          </p>
        )}
      </section>

      <section className="mb-8 sticky top-4 z-30 flex justify-center">
        <FilterPills options={filterOptions} value={activeFilter} onChange={setActiveFilter} />
      </section>

      {activeFilter === 'Location' && filtered.length > 0 && (
        <p className="text-xs text-muted text-center mb-6">Sorted by location</p>
      )}
      {activeFilter === 'Date' && filtered.length > 0 && (
        <p className="text-xs text-muted text-center mb-6">Newest memories first</p>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="No photos here"
          description={activeFilter === 'Favorites' ? 'Like photos to see them in favorites.' : 'Add your first memory together.'}
        />
      ) : (
        <>
          <StaggerList className="masonry">
            {paginatedItems.map((img) => (
            <StaggerItem key={img.id}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(`/gallery/${img.id}`)}
                className={`masonry-item relative group rounded-2xl overflow-hidden cursor-pointer border border-outline-variant/10 shadow-sm ${
                  img.tall ? 'h-96 md:h-[500px]' : img.medium ? 'h-72 md:h-80' : ''
                }`}
              >
                <img
                  src={img.src}
                  alt={img.title}
                  className={`w-full rounded-2xl transition-transform duration-700 group-hover:scale-110 ${
                    img.tall || img.medium ? 'h-full object-cover' : ''
                  }`}
                />
                <div className="absolute inset-0 bg-secondary/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <div className="w-full flex justify-between items-center text-white gap-2">
                    <div className="min-w-0">
                      <span className="text-sm block truncate">{img.title}</span>
                      {img.location && (
                        <span className="text-[10px] text-white/80 flex items-center gap-1 mt-0.5">
                          <MapPin size={10} />
                          {img.location}
                        </span>
                      )}
                    </div>
                    <Heart size={18} fill={img.liked ? 'currentColor' : 'none'} className="shrink-0" />
                  </div>
                </div>
              </motion.div>
            </StaggerItem>
          ))}
          </StaggerList>
          <Pagination page={page} totalPages={totalPages} total={total} pageSize={50} onPrev={goPrev} onNext={goNext} />
        </>
      )}

      {total > 0 && (
        <div className="mt-16 flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-[2px] bg-secondary/20" />
          <p className="text-sm text-muted text-center max-w-xs px-4">
            {hasNext
              ? nextPageOldestYear
                ? `End of recent memories. Scroll back further to ${nextPageOldestYear}.`
                : 'More memories are waiting — keep scrolling back.'
              : oldestYear
                ? `You have reached the beginning of your shared gallery (${oldestYear}).`
                : 'You have reached the beginning of your shared gallery.'}
          </p>
          {hasNext && (
            <button
              type="button"
              onClick={handleLoadOlder}
              className="text-sm text-secondary hover:underline underline-offset-4 font-semibold"
            >
              Load Older Memories
            </button>
          )}
        </div>
      )}
      <div className="flex justify-center mt-12 opacity-20 pointer-events-none">
        <FloatingFlower size={56} />
      </div>
    </PageContainer>

      <Modal open={addOpen} onClose={closeAddModal} title="Add to gallery">
        <p className="text-sm text-muted mb-5">Give your memory a title, then choose a photo.</p>

        <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="gallery-title">
          Title <span className="text-primary">*</span>
        </label>
        <input
          id="gallery-title"
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="e.g. Beach sunset, First dance…"
          required
          maxLength={120}
          autoFocus
          className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/50 mb-4"
        />

        <label className="block text-xs font-medium text-muted mb-1.5">
          Photo <span className="text-primary">*</span>
        </label>
        <button
          type="button"
          onClick={handleChooseFile}
          className="w-full rounded-xl border border-dashed border-outline-variant/60 bg-surface-container-low py-6 px-4 text-center hover:border-primary/40 transition-colors mb-4"
        >
          {previewUrl ? (
            <img src={previewUrl} alt="" className="max-h-48 mx-auto rounded-xl object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted">
              <ImagePlus size={28} className="text-primary" />
              <span className="text-sm">Tap to choose a photo</span>
            </div>
          )}
        </button>
        {previewUrl && (
          <button
            type="button"
            onClick={handleChooseFile}
            className="text-xs text-primary hover:underline mb-4"
          >
            Choose a different photo
          </button>
        )}

        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end mt-2">
          <button
            type="button"
            onClick={closeAddModal}
            className="px-4 py-2.5 rounded-xl border border-outline-variant text-sm font-medium text-muted hover:bg-surface-container-low"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmitPhoto}
            disabled={!newTitle.trim() || !pendingFile || isSaving}
            className="px-4 py-2.5 rounded-xl gradient-romance text-white text-sm font-semibold disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" />
                Uploading…
              </>
            ) : (
              'Save memory'
            )}
          </button>
        </div>
      </Modal>
    </>
  )
}

export default GalleryPage
