const parseSortDate = (item) => {
  if (item.sortDate) return new Date(item.sortDate).getTime()
  if (item.date) return new Date(item.date).getTime()
  return 0
}

export const filterMoments = (moments, filter) => {
  switch (filter) {
    case 'Favorites':
      return moments.filter((m) => m.liked && !m.hidden)
    case 'Hidden':
      return moments.filter((m) => m.hidden)
    case 'Recent':
    default:
      return [...moments]
        .filter((m) => !m.hidden)
        .sort((a, b) => parseSortDate(b) - parseSortDate(a))
  }
}

export const filterGallery = (images, filter) => {
  switch (filter) {
    case 'Favorites':
      return images.filter((img) => img.liked)
    case 'Date':
      return [...images].sort(
        (a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime()
      )
    case 'Location':
      return [...images].sort((a, b) => (a.location || '').localeCompare(b.location || ''))
    case 'All':
    default:
      return images
  }
}
