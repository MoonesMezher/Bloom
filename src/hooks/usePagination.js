import { useMemo, useState, useCallback } from 'react'

export const PAGE_SIZE = 50

export const usePagination = (items, pageSize = PAGE_SIZE) => {
  const [page, setPage] = useState(1)

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))

  const safePage = Math.min(page, totalPages)

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return items.slice(start, start + pageSize)
  }, [items, safePage, pageSize])

  const goNext = useCallback(() => setPage((p) => Math.min(p + 1, totalPages)), [totalPages])
  const goPrev = useCallback(() => setPage((p) => Math.max(p - 1, 1)), [])
  const reset = useCallback(() => setPage(1), [])

  return {
    page: safePage,
    setPage,
    totalPages,
    paginatedItems,
    goNext,
    goPrev,
    reset,
    hasNext: safePage < totalPages,
    hasPrev: safePage > 1,
    total: items.length,
    pageSize,
  }
}
