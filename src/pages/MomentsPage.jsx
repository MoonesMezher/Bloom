import { Link } from 'react-router-dom'
import { useMemo, useState, useEffect } from 'react'
import { PlusCircle } from 'lucide-react'
import MomentCard from '../components/cards/MomentCard'
import { StaggerList, StaggerItem } from '../components/ui/PageTransition'
import { FloatingFlower } from '../components/ui/FloatingFlower'
import PageContainer from '../components/ui/PageContainer'
import FilterPills from '../components/ui/FilterPills'
import EmptyState from '../components/ui/EmptyState'
import Pagination from '../components/ui/Pagination'
import AppHeader from '../components/layout/AppHeader'
import { filterMoments } from '../utils/filters'
import { usePagination } from '../hooks/usePagination'
import { useAppData } from '../context/AppDataContext'
import { BRAND } from '../constants/brand'

const filters = ['Recent', 'Favorites', 'Hidden']

const MomentsPage = () => {
  const { data } = useAppData()
  const [activeFilter, setActiveFilter] = useState('Recent')
  const allMoments = useMemo(() => data.moments || [], [data.moments])
  const enriched = useMemo(
    () =>
      allMoments.map((m) => ({
        ...m,
        liked: data.likes.moments[String(m.id)] ?? m.liked,
      })),
    [allMoments, data.likes.moments]
  )
  const filtered = useMemo(() => filterMoments(enriched, activeFilter), [enriched, activeFilter])
  const { paginatedItems, page, totalPages, total, goNext, goPrev, reset } = usePagination(filtered)

  useEffect(() => {
    reset()
  }, [activeFilter, reset])

  return (
    <PageContainer>
      <AppHeader showBrand />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground mb-2">Moments Feed</h2>
          <p className="text-base text-muted max-w-lg">
            Every small chapter of our story, preserved in {BRAND.name}.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <FilterPills options={filters} value={activeFilter} onChange={setActiveFilter} />
          <Link
            to="/moments/new"
            className="hidden md:flex w-10 h-10 rounded-full items-center justify-center text-secondary hover:bg-secondary-container/20 transition-colors"
          >
            <PlusCircle size={24} />
          </Link>
        </div>
      </div>

      <div className="flex justify-center mb-8 opacity-40">
        <FloatingFlower size={48} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={activeFilter === 'Hidden' ? 'No hidden moments' : 'No moments yet'}
          description={
            activeFilter === 'Favorites'
              ? 'Heart a moment to see it here.'
              : activeFilter === 'Hidden'
                ? 'Hidden moments will appear here.'
                : 'Start capturing your story together.'
          }
          action={
            activeFilter !== 'Hidden' && (
              <Link
                to="/moments/new"
                className="px-5 py-2.5 rounded-xl gradient-romance text-white text-sm font-semibold"
              >
                Add a moment
              </Link>
            )
          }
        />
      ) : (
        <>
          <StaggerList className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {paginatedItems.map((moment) => (
              <StaggerItem key={moment.id}>
                <MomentCard moment={moment} />
              </StaggerItem>
            ))}
          </StaggerList>
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            pageSize={50}
            onPrev={goPrev}
            onNext={goNext}
          />
        </>
      )}

      <div className="flex justify-center mt-12 opacity-20">
        <FloatingFlower size={64} />
      </div>
    </PageContainer>
  )
}

export default MomentsPage
