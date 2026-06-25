export const formatLastSeen = (iso, isOnline = false) => {
  if (isOnline) return 'Online now'

  if (!iso) return 'Offline'

  const then = new Date(iso)
  if (Number.isNaN(then.getTime())) return 'Offline'

  const now = new Date()
  const diffMs = now.getTime() - then.getTime()
  const diffMin = Math.floor(diffMs / 60_000)

  if (diffMin < 1) return 'Last seen just now'
  if (diffMin < 60) return `Last seen ${diffMin} minute${diffMin === 1 ? '' : 's'} ago`

  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24 && now.toDateString() === then.toDateString()) {
    return `Last seen today at ${then.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`
  }

  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (yesterday.toDateString() === then.toDateString()) {
    return `Last seen yesterday at ${then.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`
  }

  if (diffHr < 48) return `Last seen ${diffHr} hours ago`

  return `Last seen ${then.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
}
