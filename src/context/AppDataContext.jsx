import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { COUPLE } from '../constants/brand'
import { DEFAULT_PARTNER_AVATARS, resolveAvatar } from '../constants/avatars'
import { useUI } from './UIContext'
import { useAuth } from './AuthContext'
import { isSupabaseConfigured, isLocalAuthEnabled, supabase } from '../utils/supabase'
import { spaceDataKey, ensureRegistry, DEMO_SPACE_ID } from '../services/bloomAuth'
import { toViewerData, toStoredData, buildDefaultAppData } from '../utils/spaceData'
import { setContentCache } from '../utils/dataHelpers'
import * as db from '../services/supabaseData'
import { playChime, playBell, playHeart } from '../utils/sounds'

const LEGACY_KEY = 'bloom-app-data'
const FLOWERS_PER_4_TASKS = 25

const buildDemoDefaults = () => {
  const base = buildDefaultAppData(COUPLE.yourName, COUPLE.partnerName)
  return {
    ...base,
    avatars: {
      me: resolveAvatar(DEFAULT_PARTNER_AVATARS.partner1, 'partner1'),
      partner: resolveAvatar(DEFAULT_PARTNER_AVATARS.partner2, 'partner2'),
    },
    moments: [],
    tasks: { todo: [], doing: [], done: [] },
    notes: [],
    galleryImages: [],
    notifications: [
      {
        id: 1,
        type: 'moment',
        from: 'partner',
        message: `${COUPLE.partnerName} added a new moment`,
        read: false,
        time: '2 hours ago',
        link: '/moments/1',
      },
      {
        id: 2,
        type: 'task',
        from: 'partner',
        message: `${COUPLE.partnerName} completed a task`,
        read: false,
        time: 'Yesterday',
        link: '/tasks',
      },
    ],
    messages: [
      { id: 1, from: 'partner', text: 'Good morning love ☀️', time: '9:02 AM' },
      { id: 2, from: 'me', text: 'Morning! Coffee is ready.', time: '9:05 AM' },
      { id: 3, from: 'partner', text: "Can't wait for our weekend trip!", time: '9:06 AM' },
    ],
  }
}

export const defaultAppData = buildDemoDefaults()

const relocateTask = (tasks, taskId, targetStatus, patch = {}) => {
  const id = String(taskId)
  const pull = (list) => list.filter((t) => String(t.id) !== id)
  const found =
    patch && patch.id != null
      ? patch
      : [...tasks.todo, ...tasks.doing, ...tasks.done].find((t) => String(t.id) === id)
  if (!found) return tasks
  const moved = {
    ...found,
    ...patch,
    status: targetStatus,
    completed: targetStatus === 'done',
    canComplete: targetStatus !== 'done' && found.canComplete !== false,
  }
  const next = { todo: pull(tasks.todo), doing: pull(tasks.doing), done: pull(tasks.done) }
  if (targetStatus === 'todo') next.todo.unshift(moved)
  else if (targetStatus === 'doing') next.doing.unshift(moved)
  else next.done.unshift(moved)
  return next
}

const mergeDefaults = (parsed, names) => {
  const base = names ? buildDefaultAppData(names.yourName, names.partnerName) : buildDemoDefaults()
  return {
    ...base,
    ...parsed,
    profile: { ...base.profile, ...(parsed.profile || {}) },
    settings: { ...base.settings, ...(parsed.settings || {}) },
    flowers: { ...base.flowers, ...(parsed.flowers || {}) },
    taskStreak: { ...base.taskStreak, ...(parsed.taskStreak || {}) },
    avatars: {
      me: resolveAvatar(parsed.avatars?.me ?? base.avatars.me, 'partner1'),
      partner: resolveAvatar(parsed.avatars?.partner ?? base.avatars.partner, 'partner2'),
    },
    likes: {
      moments: { ...base.likes.moments, ...(parsed.likes?.moments || {}) },
      gallery: { ...base.likes.gallery, ...(parsed.likes?.gallery || {}) },
      messages: { ...base.likes.messages, ...(parsed.likes?.messages || {}) },
    },
    comments: {
      moments: { ...base.comments.moments, ...(parsed.comments?.moments || {}) },
      gallery: { ...base.comments.gallery, ...(parsed.comments?.gallery || {}) },
    },
    stories: { ...base.stories, ...(parsed.stories || {}) },
    moments: Array.isArray(parsed.moments) ? parsed.moments : base.moments,
    tasks: parsed.tasks || base.tasks,
    notes: Array.isArray(parsed.notes) ? parsed.notes : base.notes,
    galleryImages: Array.isArray(parsed.galleryImages) ? parsed.galleryImages : base.galleryImages,
    messages: Array.isArray(parsed.messages) ? parsed.messages : base.messages,
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
    partnerLastSeen: parsed.partnerLastSeen ?? base.partnerLastSeen,
  }
}

const loadLocalData = (spaceId, partnerSlot, names) => {
  ensureRegistry()
  const key = spaceDataKey(spaceId)
  try {
    let raw = localStorage.getItem(key)
    if (!raw && spaceId === DEMO_SPACE_ID) {
      const legacy = localStorage.getItem(LEGACY_KEY)
      if (legacy) {
        raw = legacy
        localStorage.setItem(key, legacy)
      }
    }
    if (raw) {
      const stored = mergeDefaults(JSON.parse(raw), names)
      return toViewerData(stored, partnerSlot)
    }
  } catch {
    localStorage.removeItem(key)
  }
  const fresh = names ? buildDefaultAppData(names.yourName, names.partnerName) : buildDemoDefaults()
  if (spaceId === DEMO_SPACE_ID) {
    return toViewerData(fresh, partnerSlot)
  }
  return toViewerData(
    { ...fresh, avatars: {
      me: resolveAvatar(DEFAULT_PARTNER_AVATARS.partner1, 'partner1'),
      partner: resolveAvatar(DEFAULT_PARTNER_AVATARS.partner2, 'partner2'),
    } },
    partnerSlot
  )
}

const syncContentCache = (data) => {
  setContentCache({
    moments: data.moments || [],
    tasks: data.tasks || { todo: [], doing: [], done: [] },
    notes: data.notes || [],
    galleryImages: data.galleryImages || [],
  })
}

const noop = () => {}

const fallbackContext = {
  data: defaultAppData,
  dataLoading: false,
  isSaving: false,
  isSendingMessage: false,
  isGiftingFlowers: false,
  partnerDisplayName: defaultAppData.profile.partnerName,
  updateProfile: noop,
  setPartnerNickname: noop,
  setYourNickname: noop,
  updateSettings: noop,
  sendMessage: noop,
  showToast: noop,
  confirm: noop,
  setAvatar: noop,
  toggleLike: noop,
  isLiked: () => false,
  addComment: noop,
  completeTask: noop,
  startTask: noop,
  giftFlowers: noop,
  updateStory: noop,
  markNotificationRead: noop,
  markAllNotificationsRead: noop,
  pushPartnerNotification: noop,
  reloadSpaceData: noop,
  addNote: noop,
  addMoment: noop,
  addTask: noop,
  addGalleryPhoto: noop,
}

const AppDataContext = createContext(fallbackContext)

export const AppDataProvider = ({ children }) => {
  const { showToast, confirm } = useUI()
  const { partnerSession, isPartnerAuthenticated, authReady, partnerLogout } = useAuth()

  const spaceId = partnerSession?.spaceId
  const partnerSlot = partnerSession?.partnerSlot || 'partner1'
  const userId = partnerSession?.userId || partnerSession?.partnerId
  const otherUserId = partnerSession?.otherUserId
  const profileNames = useMemo(
    () =>
      partnerSession
        ? { yourName: partnerSession.displayName, partnerName: partnerSession.otherName }
        : null,
    [partnerSession?.displayName, partnerSession?.otherName]
  )

  const [data, setData] = useState(defaultAppData)
  const [dataLoading, setDataLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isSendingMessage, setIsSendingMessage] = useState(false)
  const [isGiftingFlowers, setIsGiftingFlowers] = useState(false)
  const loadGenerationRef = useRef(0)
  const partnerSessionRef = useRef(partnerSession)
  const showToastRef = useRef(showToast)

  partnerSessionRef.current = partnerSession
  showToastRef.current = showToast

  const loadSpaceData = useCallback(async () => {
    if (!isPartnerAuthenticated || !spaceId) return

    const generation = ++loadGenerationRef.current
    setDataLoading(true)
    if (isLocalAuthEnabled) {
      try {
        const local = loadLocalData(spaceId, partnerSlot, profileNames)
        if (generation !== loadGenerationRef.current) return
        setData(local)
        syncContentCache(local)
      } finally {
        if (generation === loadGenerationRef.current) setDataLoading(false)
      }
      return
    }

    try {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession()
        if (generation !== loadGenerationRef.current) return
        if (!session?.access_token) {
          await partnerLogout()
          return
        }
      }

      const raw = await db.fetchSpaceAppData(partnerSessionRef.current)
      if (generation !== loadGenerationRef.current) return
      setData(raw)
      syncContentCache(raw)
    } catch (err) {
      if (generation !== loadGenerationRef.current) return
      if (import.meta.env.DEV) console.error('[Bloom] Failed to load space data', err)
      const fallback = mergeDefaults(db.emptyAppData(profileNames), profileNames)
      setData(fallback)
      syncContentCache(fallback)
      showToastRef.current(err?.message || 'Could not load your Bloom Space', 'error')
    } finally {
      if (generation === loadGenerationRef.current) setDataLoading(false)
    }
  }, [isPartnerAuthenticated, spaceId, partnerSlot, profileNames, partnerLogout])

  const loadSpaceDataRef = useRef(loadSpaceData)
  loadSpaceDataRef.current = loadSpaceData

  useEffect(() => {
    if (!authReady) return
    if (isPartnerAuthenticated && spaceId) {
      loadSpaceDataRef.current()
    } else {
      setData(defaultAppData)
      syncContentCache(defaultAppData)
      setDataLoading(false)
    }
  }, [authReady, isPartnerAuthenticated, spaceId, partnerSlot])

  useEffect(() => {
    if (!isSupabaseConfigured || !isPartnerAuthenticated || !spaceId) return undefined

    return db.subscribeToSpace(spaceId, userId, async (kind, row) => {
      if (kind === 'messages' && row) {
        const msg = await db.mapMessageRow(row, userId)
        setData((d) => {
          if (d.messages.some((m) => String(m.id) === String(msg.id))) return d
          return { ...d, messages: [...d.messages, msg] }
        })
        return
      }
      if (kind === 'messages') {
        const raw = await db.fetchSpaceAppData(partnerSessionRef.current)
        setData((d) => ({ ...d, messages: raw.messages }))
      } else if (kind === 'notifications') {
        const raw = await db.fetchSpaceAppData(partnerSessionRef.current)
        setData((d) => ({ ...d, notifications: raw.notifications }))
      } else if (kind === 'flowers' && otherUserId) {
        const balances = await db.refreshFlowerBalances(spaceId, userId, otherUserId)
        if (balances) {
          setData((d) => ({
            ...d,
            flowers: balances.flowers,
            taskStreak: balances.taskStreak,
          }))
        }
      }
    })
  }, [isPartnerAuthenticated, spaceId, userId, otherUserId, partnerSlot])

  useEffect(() => {
    if (isLocalAuthEnabled && isPartnerAuthenticated && spaceId) {
      const stored = toStoredData(data, partnerSlot)
      localStorage.setItem(spaceDataKey(spaceId), JSON.stringify(stored))
    }
  }, [data, isPartnerAuthenticated, spaceId, partnerSlot])

  useEffect(() => {
    syncContentCache(data)
  }, [data.moments, data.tasks, data.notes, data.galleryImages])

  const pushPartnerNotification = useCallback((notif) => {
    setData((d) => ({
      ...d,
      notifications: [
        { id: Date.now(), read: false, time: 'Just now', from: 'me', ...notif },
        ...d.notifications,
      ],
    }))
  }, [])

  const addPartnerActivityNotification = useCallback((notif) => {
    if (!data.settings.partnerEnabled) return
    setData((d) => ({
      ...d,
      notifications: [
        { id: Date.now() + 1, read: false, time: 'Just now', from: 'partner', ...notif },
        ...d.notifications,
      ],
    }))
  }, [data.settings.partnerEnabled])

  const updateProfile = useCallback(
    async (updates) => {
      setIsSaving(true)
      try {
        setData((d) => ({ ...d, profile: { ...d.profile, ...updates } }))
        if (isSupabaseConfigured && userId) {
          await db.updateProfile(userId, updates)
          if (updates.anniversary && spaceId) {
            await db.updateSpaceSettings(spaceId, { anniversary: updates.anniversary })
          }
        }
        showToast('Profile updated')
      } finally {
        setIsSaving(false)
      }
    },
    [showToast, userId, spaceId]
  )

  const setPartnerNickname = useCallback(
    async (nickname) => {
      setIsSaving(true)
      try {
        const trimmed = nickname.trim()
        setData((d) => ({ ...d, partnerNickname: trimmed }))
        if (isSupabaseConfigured && spaceId && userId && otherUserId) {
          await db.setPartnerNickname(spaceId, userId, otherUserId, trimmed)
        }
        showToast('Partner nickname saved 💜')
      } catch (err) {
        showToast(err.message || 'Could not save partner nickname', 'error')
      } finally {
        setIsSaving(false)
      }
    },
    [showToast, spaceId, userId, otherUserId]
  )

  const setYourNickname = useCallback(
    async (nickname) => {
      setIsSaving(true)
      try {
        const trimmed = nickname.trim()
        setData((d) => ({ ...d, yourNickname: trimmed }))
        if (isSupabaseConfigured && userId) {
          await db.setYourNickname(userId, trimmed)
        }
        showToast('Your nickname saved')
      } catch (err) {
        showToast(err.message || 'Could not save your nickname', 'error')
      } finally {
        setIsSaving(false)
      }
    },
    [showToast, userId]
  )

  const updateSettings = useCallback(
    async (updates) => {
      setIsSaving(true)
      try {
        setData((d) => ({ ...d, settings: { ...d.settings, ...updates } }))
        if (isSupabaseConfigured && spaceId) {
          await db.updateSpaceSettings(spaceId, updates)
        }
        const key = Object.keys(updates)[0]
        if (key === 'pushEnabled') {
          showToast(updates.pushEnabled ? 'Notifications enabled' : 'Notifications disabled', 'info')
        } else if (key === 'appLock') {
          showToast(updates.appLock ? 'App lock enabled' : 'App lock disabled', 'info')
        } else if (key === 'soundsEnabled') {
          showToast(updates.soundsEnabled ? 'Sound effects on' : 'Sound effects off', 'info')
        }
      } finally {
        setIsSaving(false)
      }
    },
    [showToast, spaceId]
  )

  const setAvatar = useCallback(
    async (who, file, errorMsg) => {
      if (errorMsg) {
        showToast(errorMsg, 'error')
        return
      }
      if (!file) return
      if (who === 'partner') {
        showToast('Your partner updates their photo from their account', 'info')
        return
      }
      setIsSaving(true)
      try {
        const url =
          isSupabaseConfigured && userId
            ? await db.uploadAvatar(userId, file)
            : URL.createObjectURL(file)
        setData((d) => ({ ...d, avatars: { ...d.avatars, me: url } }))
        showToast('Photo updated 🌸')
      } catch (err) {
        showToast(err.message || 'Could not update photo', 'error')
      } finally {
        setIsSaving(false)
      }
    },
    [showToast, userId]
  )

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = text.trim()
      if (!trimmed) return

      if (isSupabaseConfigured && spaceId && userId) {
        setIsSendingMessage(true)
        try {
          const row = await db.sendMessage(spaceId, userId, trimmed)
          const msg = await db.mapMessageRow(row, userId)
          setData((d) => {
            if (d.messages.some((m) => String(m.id) === String(msg.id))) return d
            return { ...d, messages: [...d.messages, msg] }
          })
        } catch (err) {
          showToast(err.message || 'Could not send message', 'error')
        } finally {
          setIsSendingMessage(false)
        }
        return
      }

      const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      setData((d) => ({
        ...d,
        messages: [...d.messages, { id: Date.now(), from: 'me', text: trimmed, time }],
      }))
      pushPartnerNotification({
        type: 'chat',
        message: `New message from ${data.profile.yourName}`,
        link: '/chat',
      })
    },
    [spaceId, userId, showToast, pushPartnerNotification, data.profile.yourName]
  )

  const resolveTaskAssignee = useCallback(
    (tag) => {
      if (tag === 'partner') return otherUserId || userId
      return userId
    },
    [userId, otherUserId]
  )

  const addNote = useCallback(
    async (payload) => {
      setIsSaving(true)
      try {
        if (isSupabaseConfigured && spaceId && userId) {
          const note = await db.createNote(spaceId, userId, payload)
          setData((d) => ({ ...d, notes: [note, ...d.notes] }))
          syncContentCache({ notes: [note, ...data.notes] })
        } else {
          const note =
            payload.type === 'quote'
              ? {
                  id: Date.now(),
                  type: 'quote',
                  text: payload.content,
                  author: payload.author || '',
                  updated: 'Just now',
                }
              : {
                  id: Date.now(),
                  type: 'note',
                  title: payload.title,
                  content: payload.content,
                  updated: 'Just now',
                  color: 'warm',
                }
          setData((d) => ({ ...d, notes: [note, ...d.notes] }))
        }
        showToast(payload.type === 'quote' ? 'Quote saved' : 'Note saved')
        return true
      } catch (err) {
        showToast(err.message || 'Could not save note', 'error')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [spaceId, userId, showToast, data.notes]
  )

  const addMoment = useCallback(
    async (payload) => {
      setIsSaving(true)
      try {
        if (isSupabaseConfigured && spaceId && userId) {
          const moment = await db.createMoment(spaceId, userId, payload)
          setData((d) => ({ ...d, moments: [moment, ...d.moments] }))
          syncContentCache({ moments: [moment, ...data.moments] })
        } else {
          const d = payload.momentDate
            ? new Date(`${payload.momentDate}T12:00:00`)
            : new Date()
          const moment = {
            id: Date.now(),
            date: d.toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            }),
            sortDate: payload.momentDate || new Date().toISOString().slice(0, 10),
            text: payload.text,
            author: payload.author,
            liked: false,
            aspect: 'aspect-[4/5]',
            image: payload.imageFile ? URL.createObjectURL(payload.imageFile) : undefined,
          }
          setData((d) => ({ ...d, moments: [moment, ...d.moments] }))
        }
        showToast('Moment saved')
        return true
      } catch (err) {
        showToast(err.message || 'Could not save moment', 'error')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [spaceId, userId, showToast, data.moments]
  )

  const addTask = useCallback(
    async (payload) => {
      setIsSaving(true)
      try {
        if (isSupabaseConfigured && spaceId && userId) {
          const assigneeId = resolveTaskAssignee(payload.tag)
          const task = await db.createTask(spaceId, userId, assigneeId, payload)
          setData((d) => ({
            ...d,
            tasks: { ...d.tasks, todo: [...d.tasks.todo, task] },
          }))
          syncContentCache({
            tasks: { ...data.tasks, todo: [...data.tasks.todo, task] },
          })
        } else {
          const task = {
            id: Date.now(),
            title: payload.title,
            subtitle: payload.subtitle || '',
            tag: payload.tag,
            completed: false,
            status: 'todo',
          }
          setData((d) => ({
            ...d,
            tasks: { ...d.tasks, todo: [...d.tasks.todo, task] },
          }))
        }
        showToast('Task added')
        return true
      } catch (err) {
        showToast(err.message || 'Could not add task', 'error')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [spaceId, userId, showToast, resolveTaskAssignee, data.tasks]
  )

  const addGalleryPhoto = useCallback(
    async (payload) => {
      const title = payload.title?.trim()
      if (!title) {
        showToast('Please enter a title for this photo', 'error')
        return false
      }
      setIsSaving(true)
      try {
        if (isSupabaseConfigured && spaceId && userId) {
          const image = await db.createGalleryImage(spaceId, userId, { ...payload, title })
          setData((d) => ({ ...d, galleryImages: [image, ...d.galleryImages] }))
          syncContentCache({ galleryImages: [image, ...data.galleryImages] })
        } else if (payload.imageFile) {
          const image = {
            id: Date.now(),
            title,
            liked: false,
            location: payload.location || '',
            capturedAt: new Date().toISOString().slice(0, 10),
            src: URL.createObjectURL(payload.imageFile),
          }
          setData((d) => ({ ...d, galleryImages: [image, ...d.galleryImages] }))
        }
        showToast('Photo added to gallery')
        return true
      } catch (err) {
        showToast(err.message || 'Could not upload photo', 'error')
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [spaceId, userId, showToast, data.galleryImages]
  )

  const toggleLike = useCallback(
    async (type, id) => {
      const key = String(id)
      let liked = false

      if (isSupabaseConfigured && spaceId && userId) {
        try {
          liked = await db.toggleLike(spaceId, userId, type, id)
        } catch (err) {
          showToast(err.message || 'Could not update like', 'error')
          return
        }
      } else {
        setData((d) => {
          const current = d.likes[type][key]
          liked = !current
          return {
            ...d,
            likes: { ...d.likes, [type]: { ...d.likes[type], [key]: liked } },
          }
        })
        pushPartnerNotification({
          type: type === 'moments' ? 'moment' : 'gallery',
          message: `${data.profile.yourName} loved a ${type === 'moments' ? 'moment' : 'photo'}`,
          link: type === 'moments' ? `/moments/${id}` : `/gallery/${id}`,
        })
      }

      setData((d) => ({
        ...d,
        likes: { ...d.likes, [type]: { ...d.likes[type], [key]: liked } },
      }))
      if (liked) playHeart()
    },
    [spaceId, userId, showToast, pushPartnerNotification, data.profile.yourName]
  )

  const isLiked = useCallback(
    (type, id, fallback = false) => {
      const key = String(id)
      const stored = data.likes[type]?.[key]
      return stored !== undefined ? stored : fallback
    },
    [data.likes]
  )

  const addComment = useCallback(
    async (type, id, text) => {
      const trimmed = text.trim()
      if (!trimmed) return
      const key = String(id)

      if (isSupabaseConfigured && spaceId && userId) {
        try {
          const row = await db.addComment(spaceId, userId, type, id, trimmed)
          const comment = {
            id: row.id,
            from: 'me',
            text: row.body,
            time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
          }
          setData((d) => ({
            ...d,
            comments: {
              ...d.comments,
              [type]: { ...d.comments[type], [key]: [...(d.comments[type][key] || []), comment] },
            },
          }))
        } catch (err) {
          showToast(err.message || 'Could not add comment', 'error')
          return
        }
      } else {
        const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
        const comment = { id: Date.now(), from: 'me', text: trimmed, time }
        setData((d) => ({
          ...d,
          comments: {
            ...d.comments,
            [type]: { ...d.comments[type], [key]: [...(d.comments[type][key] || []), comment] },
          },
        }))
        pushPartnerNotification({
          type: type === 'moments' ? 'moment' : 'gallery',
          message: `${data.profile.yourName} commented on a ${type === 'moments' ? 'moment' : 'photo'}`,
          link: type === 'moments' ? `/moments/${id}` : `/gallery/${id}`,
        })
      }
      showToast('Comment added')
    },
    [spaceId, userId, showToast, pushPartnerNotification, data.profile.yourName]
  )

  const completeTask = useCallback(
    async (taskId, who = 'me') => {
      if (who !== 'me') return false

      if (isSupabaseConfigured && taskId && userId) {
        try {
          const completed = await db.completeTask(taskId, userId)
          let balances = null
          if (otherUserId) {
            balances = await db.refreshFlowerBalances(spaceId, userId, otherUserId)
          }
          setData((d) => {
            const nextTasks = relocateTask(d.tasks, taskId, 'done', completed)
            syncContentCache({ tasks: nextTasks })
            return {
              ...d,
              tasks: nextTasks,
              flowers: balances?.flowers ?? d.flowers,
              taskStreak: balances?.taskStreak ?? d.taskStreak,
            }
          })
          playChime()
          showToast('Task completed 🌸', 'success')
          return true
        } catch (err) {
          showToast(err.message || 'Could not complete task', 'error')
          return false
        }
      }

      let earned = false
      setData((d) => {
        const streak = d.taskStreak[who] + 1
        const flowers = { ...d.flowers }
        let newStreak = streak
        if (streak >= 4) {
          flowers[who] += FLOWERS_PER_4_TASKS
          newStreak = 0
          earned = who === 'me'
        }
        const nextTasks = relocateTask(d.tasks, taskId, 'done', {
          completed: true,
          status: 'done',
          canComplete: false,
        })
        syncContentCache({ tasks: nextTasks })
        return {
          ...d,
          tasks: nextTasks,
          taskStreak: { ...d.taskStreak, [who]: newStreak },
          flowers,
        }
      })
      playChime()
      if (earned) showToast(`+${FLOWERS_PER_4_TASKS} flowers earned! 🌸`, 'success')
      return true
    },
    [userId, otherUserId, spaceId, showToast]
  )

  const startTask = useCallback(
    async (taskId) => {
      if (isSupabaseConfigured && taskId) {
        try {
          const updated = await db.updateTaskStatus(taskId, 'doing', userId)
          setData((d) => {
            const nextTasks = relocateTask(d.tasks, taskId, 'doing', updated)
            syncContentCache({ tasks: nextTasks })
            return { ...d, tasks: nextTasks }
          })
          showToast('Moved to Doing', 'success')
          return true
        } catch (err) {
          showToast(err.message || 'Could not update task', 'error')
          return false
        }
      }

      setData((d) => {
        const nextTasks = relocateTask(d.tasks, taskId, 'doing', { status: 'doing' })
        syncContentCache({ tasks: nextTasks })
        return { ...d, tasks: nextTasks }
      })
      showToast('Moved to Doing', 'success')
      return true
    },
    [userId, showToast]
  )

  const giftFlowers = useCallback(
    async (amount, message = null) => {
      const count = Math.floor(Number(amount))
      if (!Number.isFinite(count) || count < 1) {
        showToast('Enter at least 1 flower', 'error')
        return false
      }
      if (count > data.flowers.me) {
        showToast('Not enough flowers', 'error')
        return false
      }

      if (isSupabaseConfigured && spaceId) {
        setIsGiftingFlowers(true)
        const previous = { me: data.flowers.me, partner: data.flowers.partner }
        setData((d) => ({
          ...d,
          flowers: { me: d.flowers.me - count, partner: d.flowers.partner + count },
        }))
        try {
          const result = await db.giftFlowers(spaceId, count, message)
          const balances = db.parseFlowerBalances(
            result?.flower_balances,
            userId,
            otherUserId
          )
          setData((d) => ({
            ...d,
            flowers: balances.flowers,
            taskStreak: balances.taskStreak,
          }))
        } catch (err) {
          setData((d) => ({
            ...d,
            flowers: { me: previous.me, partner: previous.partner },
          }))
          showToast(err.message || 'Could not gift flowers', 'error')
          return false
        } finally {
          setIsGiftingFlowers(false)
        }
      } else {
        setData((d) => ({
          ...d,
          flowers: { me: d.flowers.me - count, partner: d.flowers.partner + count },
        }))
        pushPartnerNotification({
          type: 'gift',
          message: `${data.profile.yourName} gifted you ${count} flowers`,
          link: '/dashboard',
        })
      }

      playBell()
      showToast(`Gifted ${count} flowers to ${data.partnerNickname || data.profile.partnerName}! 🌸`)
      return true
    },
    [
      data.flowers.me,
      data.profile,
      data.partnerNickname,
      spaceId,
      userId,
      otherUserId,
      partnerSlot,
      showToast,
      pushPartnerNotification,
    ]
  )

  const updateStory = useCallback(
    async (who, text) => {
      setData((d) => ({ ...d, stories: { ...d.stories, [who]: text } }))
      if (isSupabaseConfigured && spaceId && userId && who === 'me') {
        await db.updateStory(spaceId, userId, text)
      }
      showToast('Story saved')
    },
    [showToast, spaceId, userId]
  )

  const markNotificationRead = useCallback(
    async (id) => {
      setData((d) => ({
        ...d,
        notifications: d.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }))
      if (isSupabaseConfigured) {
        await db.markNotificationRead(id)
      }
    },
    []
  )

  const markAllNotificationsRead = useCallback(async () => {
    setData((d) => ({
      ...d,
      notifications: d.notifications.map((n) =>
        n.from === 'partner' ? { ...n, read: true } : n
      ),
    }))
    if (isSupabaseConfigured && userId && spaceId) {
      await db.markAllNotificationsRead(userId, spaceId)
    }
    showToast('All caught up', 'info')
  }, [showToast, userId, spaceId])

  const partnerDisplayName = data.partnerNickname || data.profile?.partnerName || COUPLE.partnerName

  const value = useMemo(
    () => ({
      data,
      dataLoading,
      isSaving,
      isSendingMessage,
      isGiftingFlowers,
      partnerDisplayName,
      updateProfile,
      setPartnerNickname,
      setYourNickname,
      updateSettings,
      sendMessage,
      showToast,
      confirm,
      setAvatar,
      toggleLike,
      isLiked,
      addComment,
      completeTask,
      startTask,
      giftFlowers,
      updateStory,
      markNotificationRead,
      markAllNotificationsRead,
      pushPartnerNotification,
      addPartnerActivityNotification,
      reloadSpaceData: loadSpaceData,
      addNote,
      addMoment,
      addTask,
      addGalleryPhoto,
    }),
    [
      data,
      dataLoading,
      isSaving,
      isSendingMessage,
      isGiftingFlowers,
      partnerDisplayName,
      updateProfile,
      setPartnerNickname,
      setYourNickname,
      updateSettings,
      sendMessage,
      showToast,
      confirm,
      setAvatar,
      toggleLike,
      isLiked,
      addComment,
      completeTask,
      startTask,
      giftFlowers,
      updateStory,
      markNotificationRead,
      markAllNotificationsRead,
      pushPartnerNotification,
      addPartnerActivityNotification,
      loadSpaceData,
      addNote,
      addMoment,
      addTask,
      addGalleryPhoto,
    ]
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export const useAppData = () => useContext(AppDataContext)
