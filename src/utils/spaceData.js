/** Swap me/partner perspective for partner2 viewers. Storage is always partner1-perspective. */

import { resolveAvatar } from '../constants/avatars'

const swapPair = (obj, keyA, keyB) => {
  if (!obj) return obj
  return { ...obj, [keyA]: obj[keyB], [keyB]: obj[keyA] }
}

export const toViewerData = (stored, partnerSlot) => {
  if (!stored || partnerSlot === 'partner1') return stored

  return {
    ...stored,
    profile: stored.profile
      ? {
          ...stored.profile,
          yourName: stored.profile.partnerName,
          partnerName: stored.profile.yourName,
        }
      : stored.profile,
    partnerNickname: stored.yourNickname ?? '',
    yourNickname: stored.partnerNickname ?? '',
    flowers: swapPair(stored.flowers, 'me', 'partner'),
    taskStreak: swapPair(stored.taskStreak, 'me', 'partner'),
    avatars: swapPair(stored.avatars, 'me', 'partner'),
    stories: swapPair(stored.stories, 'me', 'partner'),
    messages: Array.isArray(stored.messages)
      ? stored.messages.map((m) => ({
          ...m,
          from: m.from === 'me' ? 'partner' : m.from === 'partner' ? 'me' : m.from,
        }))
      : stored.messages,
    notifications: Array.isArray(stored.notifications)
      ? stored.notifications.map((n) => ({
          ...n,
          from: n.from === 'me' ? 'partner' : n.from === 'partner' ? 'me' : n.from,
        }))
      : stored.notifications,
    comments: stored.comments
      ? {
          moments: swapCommentAuthors(stored.comments.moments),
          gallery: swapCommentAuthors(stored.comments.gallery),
        }
      : stored.comments,
  }
}

const swapCommentAuthors = (commentsById) => {
  if (!commentsById) return commentsById
  const next = {}
  for (const [id, list] of Object.entries(commentsById)) {
    next[id] = list.map((c) => ({
      ...c,
      from: c.from === 'me' ? 'partner' : c.from === 'partner' ? 'me' : c.from,
    }))
  }
  return next
}

export const toStoredData = (viewer, partnerSlot) => {
  if (!viewer || partnerSlot === 'partner1') return viewer
  return toViewerData(viewer, 'partner2')
}

export const buildDefaultAppData = (yourName, partnerName) => ({
  profile: {
    yourName,
    partnerName,
    anniversary: 'June 14, 2021',
  },
  partnerNickname: '',
  yourNickname: '',
  settings: {
    pushEnabled: true,
    partnerEnabled: true,
    appLock: false,
    soundsEnabled: true,
  },
  flowers: { me: 100, partner: 80 },
  taskStreak: { me: 0, partner: 2 },
  avatars: {
    me: resolveAvatar(null, 'partner1'),
    partner: resolveAvatar(null, 'partner2'),
  },
  likes: { moments: {}, gallery: {}, messages: {} },
  comments: { moments: {}, gallery: {} },
  stories: {
    me: '',
    partner: 'The day we met, everything changed. I still remember your smile across the room.',
  },
  notifications: [],
  messages: [],
  partnerLastSeen: null,
})
