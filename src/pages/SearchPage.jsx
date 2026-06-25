import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, Heart, CheckSquare, StickyNote, Image, X } from 'lucide-react'
import { searchAll, flattenSearchResults, highlightParts } from '../utils/search'
import PageContainer from '../components/ui/PageContainer'
import BackButton from '../components/ui/BackButton'
import AppHeader from '../components/layout/AppHeader'
import { FloatingFlower } from '../components/ui/FloatingFlower'

const icons = { moment: Heart, task: CheckSquare, note: StickyNote, gallery: Image }
const typeLabels = { moment: 'Moments', task: 'Tasks', note: 'Notes', gallery: 'Gallery' }

const Highlight = ({ text, query }) => {
  const parts = highlightParts(text, query)
  return (
    <>
      {parts.map((part, i) =>
        part.match ? (
          <mark key={i} className="bg-primary/20 text-foreground rounded px-0.5">
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </>
  )
}

const SearchPage = () => {
  const [query, setQuery] = useState('')

  const grouped = useMemo(() => {
    if (!query.trim()) return []
    const flat = flattenSearchResults(searchAll(query))
    const map = new Map()
    for (const item of flat) {
      if (!map.has(item.type)) map.set(item.type, [])
      map.get(item.type).push(item)
    }
    return [...map.entries()]
  }, [query])

  const totalResults = grouped.reduce((sum, [, items]) => sum + items.length, 0)

  return (
    <PageContainer narrow>
      <AppHeader />
      <BackButton to="/dashboard" label="Back" />
      <h1 className="font-display text-2xl md:text-3xl text-foreground mb-6 flex items-center gap-2">
        <Search size={24} className="text-primary" />
        Search
      </h1>

      <div className="relative mb-8">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search moments, tasks, notes, photos…"
          autoFocus
          aria-label="Search your shared space"
          className="w-full bg-surface-container-low border border-outline-variant/50 rounded-2xl py-3.5 pl-11 pr-11 text-sm focus:outline-none focus:border-primary/50"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-muted hover:bg-surface-container hover:text-foreground"
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {!query.trim() ? (
        <div className="text-center py-12 text-muted text-sm">
          <FloatingFlower size={48} className="mx-auto mb-4 opacity-40" />
          Type to search across your shared space
        </div>
      ) : totalResults === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted text-sm">No results for &ldquo;{query}&rdquo;</p>
          <p className="text-xs text-muted/70 mt-2">Try a different keyword or check spelling</p>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(([type, items]) => {
            const Icon = icons[type] || Search
            return (
              <section key={type}>
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-muted mb-3 px-1 flex items-center gap-2">
                  <Icon size={14} className="text-primary" />
                  {typeLabels[type] || type}
                  <span className="text-muted/60">({items.length})</span>
                </h2>
                <ul className="space-y-2">
                  {items.map((r) => (
                    <li key={`${r.type}-${r.id}`}>
                      <Link
                        to={r.link}
                        className="flex items-center gap-3 p-4 rounded-xl bg-surface border border-outline-variant/30 hover:border-primary/30 transition-colors"
                      >
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <Icon size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground line-clamp-2">
                            <Highlight text={r.title} query={query} />
                          </p>
                          {r.subtitle && (
                            <p className="text-xs text-muted mt-0.5 truncate">
                              <Highlight text={r.subtitle} query={query} />
                            </p>
                          )}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </PageContainer>
  )
}

export default SearchPage
