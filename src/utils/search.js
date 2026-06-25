import { getAllMoments, getAllGalleryImages, getAllTasksFlat, getContentCache } from './dataHelpers'

const flatTasks = () => getAllTasksFlat()

export const searchAll = (query) => {
  const q = query.trim().toLowerCase()
  if (!q) return { moments: [], tasks: [], notes: [], gallery: [] }

  const match = (text) => text && String(text).toLowerCase().includes(q)
  const notes = getContentCache().notes || []

  return {
    moments: getAllMoments().filter(
      (m) => !m.hidden && (match(m.text) || match(m.date) || match(m.author))
    ),
    tasks: flatTasks().filter((t) => match(t.title) || match(t.subtitle) || match(t.due)),
    notes: notes.filter((n) => match(n.title) || match(n.content) || match(n.text) || match(n.author)),
    gallery: getAllGalleryImages().filter((g) => match(g.title) || match(g.location)),
  }
}

export const flattenSearchResults = (results) => [
  ...results.moments.map((m) => ({
    type: 'moment',
    id: m.id,
    title: m.text?.slice(0, 80) || 'Moment',
    subtitle: m.date,
    link: `/moments/${m.id}`,
  })),
  ...results.tasks.map((t) => ({
    type: 'task',
    id: t.id,
    title: t.title,
    subtitle: t.subtitle || t.status,
    link: `/tasks/${t.id}`,
  })),
  ...results.notes.map((n) => ({
    type: 'note',
    id: n.id,
    title: n.title || n.text?.slice(0, 80) || 'Note',
    subtitle: n.updated,
    link: `/notes/${n.id}`,
  })),
  ...results.gallery.map((g) => ({
    type: 'gallery',
    id: g.id,
    title: g.title,
    subtitle: g.location,
    link: `/gallery/${g.id}`,
  })),
]

export const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export const highlightParts = (text, query) => {
  if (!text || !query.trim()) return [{ text: text || '', match: false }]
  const re = new RegExp(`(${escapeRegExp(query.trim())})`, 'gi')
  const parts = String(text).split(re)
  return parts.filter(Boolean).map((part) => ({
    text: part,
    match: part.toLowerCase() === query.trim().toLowerCase(),
  }))
}
