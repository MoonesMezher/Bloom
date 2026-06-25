import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ImagePlus } from 'lucide-react'
import BackButton from '../components/ui/BackButton'
import PageContainer from '../components/ui/PageContainer'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { FloatingFlower } from '../components/ui/FloatingFlower'
import { useAppData } from '../context/AppDataContext'

const todayIso = () => new Date().toISOString().slice(0, 10)

const AddMomentPage = () => {
  const navigate = useNavigate()
  const { addMoment, isSaving } = useAppData()
  const fileRef = useRef(null)
  const [text, setText] = useState('')
  const [momentDate, setMomentDate] = useState(todayIso)
  const [author, setAuthor] = useState('us')
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = await addMoment({ text, author, imageFile, momentDate })
    if (ok) navigate('/moments')
  }

  return (
    <PageContainer narrow>
      <BackButton to="/moments" label="Cancel" />

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-card relative rounded-3xl p-8">
        <FloatingFlower className="pointer-events-none absolute -top-4 -right-4 opacity-30 hidden sm:block" size={48} />
        <FloatingFlower className="pointer-events-none absolute -bottom-6 -left-6 opacity-20 hidden sm:block" size={36} />
        <h1 className="font-display text-3xl text-foreground mb-2">New Moment</h1>
        <p className="text-muted mb-8">Capture a memory from a special day</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm text-muted mb-2" htmlFor="moment-date">
              Date <span className="text-primary">*</span>
            </label>
            <input
              id="moment-date"
              type="date"
              value={momentDate}
              onChange={(e) => setMomentDate(e.target.value)}
              max={todayIso()}
              required
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-2xl px-4 py-3 text-foreground focus:border-primary/50 focus:ring-0"
            />
          </div>

          <div>
            <label className="block text-sm text-muted mb-2" htmlFor="moment-text">Your memory</label>
            <textarea
              id="moment-text"
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What made today special?"
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-2xl p-4 text-foreground focus:border-primary/50 focus:ring-0 resize-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-muted mb-2">Who is this from?</label>
            <div className="flex gap-2">
              {['me', 'you', 'us'].map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAuthor(a)}
                  className={`px-4 py-2 rounded-full text-sm capitalize transition-all ${
                    author === a
                      ? 'gradient-romance text-white'
                      : 'bg-surface-container-low text-muted hover:text-foreground'
                  }`}
                >
                  {a === 'me' ? 'Me' : a === 'you' ? 'You' : 'Us'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-muted mb-2">Photo (optional)</label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full rounded-2xl border border-dashed border-outline-variant/60 bg-surface-container-low py-8 px-4 text-center hover:border-primary/40 transition-colors"
            >
              {previewUrl ? (
                <img src={previewUrl} alt="" className="max-h-48 mx-auto rounded-xl object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted">
                  <ImagePlus size={28} className="text-primary" />
                  <span className="text-sm">Tap to upload a photo</span>
                </div>
              )}
            </button>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isSaving}
            className="w-full gradient-romance text-white py-4 rounded-full font-medium uppercase tracking-widest disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {isSaving ? <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" /> : null}
            Save Moment
          </motion.button>
        </form>
      </motion.div>
    </PageContainer>
  )
}

export default AddMomentPage
