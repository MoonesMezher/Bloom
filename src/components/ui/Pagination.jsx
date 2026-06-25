import { ChevronLeft, ChevronRight } from 'lucide-react'

const Pagination = ({ page, totalPages, total, pageSize, onPrev, onNext, className = '' }) => {
  if (total <= pageSize) return null

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-8 ${className}`}>
      <p className="text-xs text-muted">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={page <= 1}
          className="flex items-center gap-1 px-3 py-2 rounded-xl border border-outline-variant text-sm text-muted hover:bg-surface-container-low disabled:opacity-40"
        >
          <ChevronLeft size={16} />
          Prev
        </button>
        <span className="text-sm text-muted px-2">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          onClick={onNext}
          disabled={page >= totalPages}
          className="flex items-center gap-1 px-3 py-2 rounded-xl border border-outline-variant text-sm text-muted hover:bg-surface-container-low disabled:opacity-40"
        >
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}

export default Pagination
