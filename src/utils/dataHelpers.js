/** Data cache for pages/helpers that read content outside React context (e.g. search). */

let contentCache = {
  moments: [],
  tasks: { todo: [], doing: [], done: [] },
  notes: [],
  galleryImages: [],
}

export const setContentCache = (partial) => {
  contentCache = { ...contentCache, ...partial }
}

export const getContentCache = () => contentCache

export const getAllMoments = () => contentCache.moments

export const getMomentById = (id) =>
  contentCache.moments.find((m) => String(m.id) === String(id))

export const getTaskById = (id) => {
  const all = [
    ...contentCache.tasks.todo,
    ...contentCache.tasks.doing,
    ...contentCache.tasks.done,
  ]
  return all.find((t) => String(t.id) === String(id))
}

export const getNoteById = (id) => contentCache.notes.find((n) => String(n.id) === String(id))

export const getAllGalleryImages = () => contentCache.galleryImages

export const getGalleryImageById = (id) =>
  contentCache.galleryImages.find((g) => String(g.id) === String(id))

export const getAllTasksFlat = () => [
  ...contentCache.tasks.todo.map((t) => ({ ...t, status: 'todo' })),
  ...contentCache.tasks.doing.map((t) => ({ ...t, status: 'doing' })),
  ...contentCache.tasks.done.map((t) => ({ ...t, status: 'done' })),
]
