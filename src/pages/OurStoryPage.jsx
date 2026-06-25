import { useState } from 'react'
import { BookOpen, Save, Flower2 } from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import PageContainer from '../components/ui/PageContainer'
import BackButton from '../components/ui/BackButton'
import { FloatingFlower } from '../components/ui/FloatingFlower'

const OurStoryPage = () => {
  const { data, partnerDisplayName, updateStory } = useAppData()
  const [myStory, setMyStory] = useState(data.stories.me)
  const [activeTab, setActiveTab] = useState('me')

  const save = () => {
    updateStory('me', myStory)
  }

  return (
    <PageContainer narrow>
      <BackButton to="/dashboard" label="Back" />
      <header className="mb-8 text-center">
        <FloatingFlower size={40} className="mx-auto mb-3 opacity-60" />
        <h1 className="font-display text-2xl md:text-3xl text-foreground flex items-center justify-center gap-2">
          <BookOpen size={24} className="text-primary" />
          Our Story
        </h1>
        <p className="text-sm text-muted mt-2">Two hearts, two chapters, one love</p>
      </header>

      <div className="flex p-1 gap-1 bg-surface-container-low rounded-2xl mb-6">
        {[
          { key: 'me', label: `${data.profile.yourName}'s story` },
          { key: 'partner', label: `${partnerDisplayName}'s story` },
        ].map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === key ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-foreground'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'me' ? (
        <div className="glass-card rounded-2xl p-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-3">
            Write your chapter
          </label>
          <textarea
            value={myStory}
            onChange={(e) => setMyStory(e.target.value)}
            rows={12}
            placeholder="How did you meet? What makes your love special? Write your story here…"
            className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-3 text-sm leading-relaxed focus:outline-none focus:border-primary/50 resize-y min-h-[200px]"
          />
          <button
            type="button"
            onClick={save}
            className="mt-4 flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-2.5 rounded-xl gradient-romance text-white text-sm font-semibold"
          >
            <Save size={16} />
            Save my story
          </button>
        </div>
      ) : (
        <article className="glass-card rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-2 text-primary mb-4">
            <Flower2 size={18} />
            <span className="text-xs font-bold uppercase tracking-widest">{partnerDisplayName}&apos;s words</span>
          </div>
          {data.stories.partner ? (
            <p className="font-display text-lg leading-relaxed text-foreground italic whitespace-pre-wrap">
              {data.stories.partner}
            </p>
          ) : (
            <p className="text-sm text-muted italic">Waiting for {partnerDisplayName} to write their story…</p>
          )}
        </article>
      )}

      {data.stories.me && activeTab === 'partner' && (
        <article className="glass-card rounded-2xl p-6 md:p-8 mt-6">
          <div className="flex items-center gap-2 text-secondary mb-4">
            <Flower2 size={18} />
            <span className="text-xs font-bold uppercase tracking-widest">Your chapter</span>
          </div>
          <p className="font-display text-lg leading-relaxed text-foreground italic whitespace-pre-wrap">
            {data.stories.me}
          </p>
        </article>
      )}
    </PageContainer>
  )
}

export default OurStoryPage
