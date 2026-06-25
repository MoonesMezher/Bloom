import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle } from 'lucide-react'
import NoteCard from '../components/cards/NoteCard'
import QuoteCard from '../components/cards/QuoteCard'
import { StaggerList, StaggerItem } from '../components/ui/PageTransition'
import PageContainer from '../components/ui/PageContainer'
import { FloatingFlower } from '../components/ui/FloatingFlower'
import { useAppData } from '../context/AppDataContext'

const tabs = ['All', 'Notes', 'Quotes']

const NotesPage = () => {
  const { data } = useAppData()
  const notes = data.notes || []
  const [activeTab, setActiveTab] = useState('All')

  const filtered = notes.filter((n) => {
    if (activeTab === 'All') return true
    if (activeTab === 'Notes') return n.type === 'note'
    return n.type === 'quote'
  })

  return (
    <PageContainer>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="font-display text-4xl text-foreground">Notes & Quotes</h2>
          <p className="text-muted mt-2">Words we&apos;ve saved for each other</p>
        </div>
        <Link to="/notes/new" className="w-10 h-10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary-container/20 transition-colors">
          <PlusCircle size={24} />
        </Link>
      </header>

      <div className="flex justify-center mb-6 opacity-35 pointer-events-none">
        <FloatingFlower size={44} />
      </div>

      <div className="flex p-1 bg-surface-container-low/50 backdrop-blur rounded-full w-fit border border-outline-variant/30 mb-10">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-full text-sm transition-all ${
              activeTab === tab
                ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                : 'text-muted hover:text-secondary'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <StaggerList className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
        {filtered.map((item) => (
          <StaggerItem key={item.id} className="break-inside-avoid mb-6">
            {item.type === 'quote' ? <QuoteCard quote={item} /> : <NoteCard note={item} />}
          </StaggerItem>
        ))}
      </StaggerList>

      <div className="flex justify-center mt-12 opacity-20 pointer-events-none">
        <FloatingFlower size={52} />
      </div>
    </PageContainer>
  )
}

export default NotesPage
