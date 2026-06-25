import { supabase, isSupabaseConfigured } from '../utils/supabase'
import { defaultAvatarForSlot, resolveAvatar } from '../constants/avatars'
import { buildDefaultAppData } from '../utils/spaceData'
import { hydrateImageRows, hydrateRowImage, signedUrlForPath } from './supabaseStorage'
import { encryptText, decryptText } from '../utils/encryption'

const ensureAuthSession = async () => {
  if (!supabase) throw new Error('Supabase is not configured')
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession()
  if (error) throw error
  if (!session?.access_token) throw new Error('Not signed in')
  return session
}

const hydrateAvatarUrl = async (url, slot) => {
  if (!url) return defaultAvatarForSlot(slot)
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url
  }
  try {
    const signed = await signedUrlForPath('avatars', url)
    if (signed) return signed
  } catch {
    // fall through to default
  }
  return defaultAvatarForSlot(slot)
}

const mapRpcPayload = async (payload, partnerSession, userId) => {
  const members = payload.members || []
  const selfMember = members.find((m) => m.user_id === userId)
  const otherMember = members.find((m) => m.user_id !== userId)
  const selfProfile = selfMember?.profiles || {}
  const otherProfile = otherMember?.profiles || {}

  const balances = payload.flower_balances || []
  const myBalance = balances.find((b) => b.user_id === userId)
  const partnerBalance = balances.find((b) => b.user_id === otherMember?.user_id)

  const nicknames = payload.partner_nicknames || []
  const myNicknameForPartner = nicknames.find(
    (n) => n.giver_id === userId && n.receiver_id === otherMember?.user_id
  )

  const stories = { me: '', partner: '' }

  const settings = payload.settings
  const selfSlot = selfMember?.partner_slot || 'partner1'
  const otherSlot = otherMember?.partner_slot || 'partner2'
  const [avatarMe, avatarPartner] = await Promise.all([
    hydrateAvatarUrl(selfProfile.avatar_url, selfSlot),
    hydrateAvatarUrl(otherProfile.avatar_url, otherSlot),
  ])

  const messageRows = await Promise.all((payload.messages || []).map((m) => mapMessageRow(m, userId)))
  const noteRows = await Promise.all((payload.notes || []).map((n) => mapNoteRow(n)))
  const momentRows = await Promise.all((payload.moments || []).map((m) => mapMomentRow(m)))

  for (const story of payload.stories || []) {
    const content = await decryptText(story.content)
    if (story.author_id === userId) stories.me = content
    else if (story.author_id === otherMember?.user_id) stories.partner = content
  }

  return {
    profile: {
      yourName: selfProfile.display_name || selfProfile.nickname || partnerSession.displayName,
      partnerName: otherProfile.display_name || otherProfile.nickname || partnerSession.otherName,
      anniversary: settings?.anniversary || 'June 14, 2021',
    },
    partnerNickname: myNicknameForPartner?.nickname || '',
    yourNickname: selfProfile.nickname || '',
    settings: {
      pushEnabled: settings?.push_enabled ?? true,
      partnerEnabled: settings?.partner_notifications_enabled ?? true,
      appLock: settings?.app_lock ?? false,
      soundsEnabled: settings?.sounds_enabled ?? true,
    },
    flowers: {
      me: myBalance?.balance ?? 0,
      partner: partnerBalance?.balance ?? 0,
    },
    taskStreak: {
      me: myBalance?.task_streak ?? 0,
      partner: partnerBalance?.task_streak ?? 0,
    },
    avatars: {
      me: avatarMe,
      partner: avatarPartner,
    },
    likes: buildLikesMap(payload.likes, userId),
    comments: buildCommentsMap(payload.comments, userId),
    stories,
    messages: messageRows,
    notifications: (payload.notifications || []).map((n) => mapNotificationRow(n, userId)),
    moments: momentRows,
    tasks: groupTasks(payload.tasks || [], userId),
    notes: noteRows,
    galleryImages: (payload.gallery_images || []).map(mapGalleryRow),
    partnerLastSeen: otherProfile.last_seen_at || null,
    _meta: {
      spaceId: partnerSession.spaceId,
      userId,
      otherUserId: otherMember?.user_id,
    },
  }
}

async function fetchSpaceAppDataViaRpc(spaceId, partnerSession, userId) {
  const { data, error } = await supabase.rpc('get_partner_space_data', {
    p_space_id: spaceId,
  })
  if (error) throw error
  const hydrated = {
    ...data,
    moments: await hydrateImageRows(data.moments || [], 'moment-photos'),
    gallery_images: await hydrateImageRows(data.gallery_images || [], 'gallery-photos'),
  }
  return await mapRpcPayload(hydrated, partnerSession, userId)
}

async function fetchSpaceAppDataLegacy(spaceId, partnerSession, userId) {
  const membersRes = await supabase
    .from('bloom_space_members')
    .select('user_id, partner_slot')
    .eq('bloom_space_id', spaceId)
  if (membersRes.error) throw membersRes.error

  const memberIds = (membersRes.data || []).map((m) => m.user_id).filter(Boolean)
  const profilesRes = memberIds.length
    ? await supabase
        .from('profiles')
        .select('id, display_name, nickname, avatar_url, last_seen_at')
        .in('id', memberIds)
    : { data: [], error: null }
  if (profilesRes.error) throw profilesRes.error

  const profileById = Object.fromEntries((profilesRes.data || []).map((p) => [p.id, p]))
  const members = (membersRes.data || []).map((m) => ({
    ...m,
    profiles: profileById[m.user_id] || null,
  }))

  const queries = [
    () => supabase.from('space_settings').select('*').eq('bloom_space_id', spaceId).maybeSingle(),
    () => supabase.from('flower_balances').select('*').eq('bloom_space_id', spaceId),
    () => supabase.from('partner_nicknames').select('*').eq('bloom_space_id', spaceId),
    () => supabase.from('stories').select('*').eq('bloom_space_id', spaceId),
    () =>
      supabase
        .from('moments')
        .select('*')
        .eq('bloom_space_id', spaceId)
        .order('created_at', { ascending: false }),
    () => supabase.from('tasks').select('*').eq('bloom_space_id', spaceId).order('sort_order'),
    () =>
      supabase
        .from('notes')
        .select('*')
        .eq('bloom_space_id', spaceId)
        .order('updated_at', { ascending: false }),
    () =>
      supabase
        .from('gallery_images')
        .select('*')
        .eq('bloom_space_id', spaceId)
        .order('captured_at', { ascending: false }),
    () => supabase.from('likes').select('*').eq('bloom_space_id', spaceId),
    () =>
      supabase
        .from('comments')
        .select('*')
        .eq('bloom_space_id', spaceId)
        .order('created_at'),
    () =>
      supabase
        .from('messages')
        .select('*')
        .eq('bloom_space_id', spaceId)
        .order('created_at'),
    () =>
      supabase
        .from('notifications')
        .select('*')
        .eq('bloom_space_id', spaceId)
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
  ]

  const results = []
  for (const run of queries) {
    const res = await run()
    if (res.error) throw res.error
    results.push(res)
  }

  const [
    settingsRes,
    balancesRes,
    nicknamesRes,
    storiesRes,
    momentsRes,
    tasksRes,
    notesRes,
    galleryRes,
    likesRes,
    commentsRes,
    messagesRes,
    notificationsRes,
  ] = results

  return await mapRpcPayload(
    {
      members,
      settings: settingsRes.data,
      flower_balances: balancesRes.data || [],
      partner_nicknames: nicknamesRes.data || [],
      stories: storiesRes.data || [],
      moments: await hydrateImageRows(momentsRes.data || [], 'moment-photos'),
      tasks: tasksRes.data || [],
      notes: notesRes.data || [],
      gallery_images: await hydrateImageRows(galleryRes.data || [], 'gallery-photos'),
      likes: likesRes.data || [],
      comments: commentsRes.data || [],
      messages: messagesRes.data || [],
      notifications: notificationsRes.data || [],
    },
    partnerSession,
    userId
  )
}

const formatDate = (value) => {
  if (!value) return ''
  const d = new Date(value.includes('T') ? value : `${value}T12:00:00`)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

const formatTime = (iso) => {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

const relativeTime = (iso) => {
  if (!iso) return 'Just now'
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return formatDate(iso)
}

const mapMomentAuthor = (author) => {
  if (author === 'partner') return 'you'
  return author || 'me'
}

export const mapMomentRow = async (row) => {
  const text = await decryptText(row.body || row.title || '')
  return {
    id: row.id,
    date: formatDate(row.moment_date || row.created_at),
    sortDate: row.moment_date || row.created_at?.slice(0, 10) || '',
    text,
    title: row.title,
    type: row.kind === 'quote' ? 'quote' : undefined,
    author: mapMomentAuthor(row.author),
    liked: (row.like_count || 0) > 0,
    hidden: row.is_hidden,
    aspect: row.aspect_ratio || 'aspect-[4/5]',
    image: row.image_url ?? row.image ?? null,
  }
}

export const mapTaskRow = (row, userId) => ({
  id: row.id,
  title: row.title,
  subtitle: row.subtitle || row.description || '',
  tag:
    userId && row.assignee_id
      ? row.assignee_id === userId
        ? row.tag === 'us'
          ? 'us'
          : 'me'
        : 'partner'
      : row.tag || 'us',
  due: row.due_label,
  completed: row.status === 'done',
  status: row.status,
  assigneeId: row.assignee_id,
  canComplete: userId ? row.assignee_id === userId && row.status !== 'done' : true,
})

export const mapNoteRow = async (row) => {
  if (row.type === 'quote' || row.note_type === 'quote') {
    const text = await decryptText(row.text ?? row.content)
    return {
      id: row.id,
      type: 'quote',
      text,
      author: row.author ?? row.quote_author ?? '',
      updated: row.updated ?? relativeTime(row.updated_at),
    }
  }
  const content = await decryptText(row.content)
  return {
    id: row.id,
    type: 'note',
    title: row.title || 'Note',
    content,
    updated: row.updated ?? relativeTime(row.updated_at),
    color: row.color ?? (row.color_theme || 'warm'),
  }
}

export const mapGalleryRow = (row) => ({
  id: row.id,
  title: row.title,
  liked: (row.like_count || 0) > 0,
  location: row.location || '',
  capturedAt: row.captured_at || row.created_at?.slice(0, 10) || '',
  src: row.image_url ?? row.src ?? null,
  tall: row.is_tall,
  medium: row.is_medium,
})

const groupTasks = (rows, userId) => {
  const mapped = rows.map((row) => mapTaskRow(row, userId))
  return {
    todo: mapped.filter((t) => t.status === 'todo'),
    doing: mapped.filter((t) => t.status === 'doing'),
    done: mapped.filter((t) => t.status === 'done'),
  }
}

const notifTypeMap = {
  flower_gifted: 'gift',
  flower_earned: 'gift',
  task_completed: 'task',
  chat_message: 'chat',
  moment_added: 'moment',
  gallery_activity: 'gallery',
  story_updated: 'story',
  profile_updated: 'profile',
  comment_added: 'moment',
  like_added: 'moment',
  partner_joined: 'profile',
}

export const mapNotificationRow = (row, userId) => ({
  id: row.id,
  type: notifTypeMap[row.type] || 'moment',
  from: row.actor_id && row.actor_id !== userId ? 'partner' : 'partner',
  message: row.message,
  read: row.is_read,
  time: relativeTime(row.created_at),
  link: row.link_path || '/dashboard',
})

export const mapMessageRow = async (row, userId) => ({
  id: row.id,
  from: row.sender_id === userId ? 'me' : 'partner',
  text: await decryptText(row.body),
  time: formatTime(row.created_at),
})

const buildLikesMap = (likes, userId) => {
  const moments = {}
  const gallery = {}
  const messages = {}
  for (const like of likes || []) {
    const key = String(like.target_id)
    if (like.user_id === userId) {
      if (like.target_type === 'moment') moments[key] = true
      if (like.target_type === 'gallery') gallery[key] = true
      if (like.target_type === 'message') messages[key] = true
    }
  }
  return { moments, gallery, messages }
}

const buildCommentsMap = (comments, userId) => {
  const moments = {}
  const gallery = {}
  for (const c of comments || []) {
    const key = String(c.target_id)
    const bucket = c.target_type === 'moment' ? moments : gallery
    if (!bucket[key]) bucket[key] = []
    bucket[key].push({
      id: c.id,
      from: c.user_id === userId ? 'me' : 'partner',
      text: c.body,
      time: formatTime(c.created_at),
    })
  }
  return { moments, gallery }
}

export async function fetchSpaceAppData(partnerSession) {
  if (!isSupabaseConfigured || !supabase || !partnerSession?.spaceId) {
    return null
  }

  await ensureAuthSession()

  const spaceId = partnerSession.spaceId
  const userId = partnerSession.userId || partnerSession.partnerId

  try {
    return await fetchSpaceAppDataViaRpc(spaceId, partnerSession, userId)
  } catch (rpcErr) {
    if (import.meta.env.DEV) {
      console.warn('[Bloom] get_partner_space_data RPC failed, using legacy loader', rpcErr)
    }
    return fetchSpaceAppDataLegacy(spaceId, partnerSession, userId)
  }
}

export async function updateProfile(userId, updates) {
  if (!supabase) return
  const row = {}
  if (updates.yourName) row.display_name = updates.yourName
  if (Object.keys(row).length) {
    const { error } = await supabase.from('profiles').update(row).eq('id', userId)
    if (error) throw error
  }
}

export async function updateSpaceSettings(spaceId, updates) {
  if (!supabase) return
  const row = {}
  if ('pushEnabled' in updates) row.push_enabled = updates.pushEnabled
  if ('partnerEnabled' in updates) row.partner_notifications_enabled = updates.partnerEnabled
  if ('appLock' in updates) row.app_lock = updates.appLock
  if ('soundsEnabled' in updates) row.sounds_enabled = updates.soundsEnabled
  if (updates.anniversary) row.anniversary = updates.anniversary
  const { error } = await supabase.from('space_settings').update(row).eq('bloom_space_id', spaceId)
  if (error) throw error
}

export async function setPartnerNickname(spaceId, giverId, receiverId, nickname) {
  if (!supabase) return
  const trimmed = nickname.trim()
  const { error } = await supabase.from('partner_nicknames').upsert(
    {
      bloom_space_id: spaceId,
      giver_id: giverId,
      receiver_id: receiverId,
      nickname: trimmed,
    },
    { onConflict: 'bloom_space_id,giver_id,receiver_id' }
  )
  if (error) throw error
}

export async function setYourNickname(userId, nickname) {
  if (!supabase) return
  const { error } = await supabase
    .from('profiles')
    .update({ nickname: nickname.trim() })
    .eq('id', userId)
  if (error) throw error
}

export async function uploadAvatar(userId, file) {
  if (!supabase) throw new Error('Supabase is not configured')
  await ensureAuthSession()

  const ext = file.name?.split('.').pop()?.toLowerCase() || 'jpg'
  const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext) ? ext : 'jpg'
  const path = `${userId}/avatar.${safeExt}`

  const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file, {
    cacheControl: '3600',
    upsert: true,
    contentType: file.type || `image/${safeExt}`,
  })
  if (uploadError) throw uploadError

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ avatar_url: path })
    .eq('id', userId)
  if (profileError) throw profileError

  return signedUrlForPath('avatars', path)
}

export async function setAvatarUrl(userId, url) {
  if (!supabase) return
  const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', userId)
  if (error) throw error
}

export const parseFlowerBalances = (rows, userId, otherUserId) => {
  const my = (rows || []).find((b) => b.user_id === userId)
  const partner = (rows || []).find((b) => b.user_id === otherUserId)
  return {
    flowers: { me: my?.balance ?? 0, partner: partner?.balance ?? 0 },
    taskStreak: { me: my?.task_streak ?? 0, partner: partner?.task_streak ?? 0 },
  }
}

export async function sendMessage(spaceId, senderId, text) {
  if (!supabase) return null
  const body = await encryptText(text.trim())
  const { data, error } = await supabase
    .from('messages')
    .insert({ bloom_space_id: spaceId, sender_id: senderId, body })
    .select()
    .single()
  if (error) throw error
  return data
}

const uploadSpaceFile = async (bucket, spaceId, userId, file) => {
  const ext = file.name?.split('.').pop()?.toLowerCase() || 'jpg'
  const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic'].includes(ext) ? ext : 'jpg'
  const path = `${spaceId}/${userId}/${crypto.randomUUID()}.${safeExt}`
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || `image/${safeExt}`,
  })
  if (error) throw error

  const { data: signed, error: signError } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, 60 * 60 * 24 * 365)
  if (signError) throw signError

  return { path, url: signed.signedUrl }
}

const mapUiMomentAuthor = (author) => {
  if (author === 'you') return 'partner'
  return author || 'us'
}

export async function createNote(spaceId, userId, payload) {
  if (!supabase) return null
  await ensureAuthSession()

  const isQuote = payload.type === 'quote'
  const rawContent = isQuote
    ? payload.content?.trim() || payload.text?.trim() || ''
    : payload.content?.trim() || ''
  const row = {
    bloom_space_id: spaceId,
    created_by: userId,
    note_type: isQuote ? 'quote' : 'note',
    title: isQuote ? null : payload.title?.trim() || 'Note',
    content: await encryptText(rawContent),
    quote_author: isQuote ? payload.author?.trim() || null : null,
    color_theme: isQuote ? null : payload.color || 'warm',
  }
  const { data, error } = await supabase.from('notes').insert(row).select().single()
  if (error) throw error
  return mapNoteRow(data)
}

export async function createMoment(spaceId, userId, payload) {
  if (!supabase) return null
  await ensureAuthSession()

  let imageUrl = null
  let storagePath = null

  if (payload.imageFile) {
    const uploaded = await uploadSpaceFile('moment-photos', spaceId, userId, payload.imageFile)
    imageUrl = uploaded.url
    storagePath = uploaded.path
  }

  const row = {
    bloom_space_id: spaceId,
    created_by: userId,
    kind: imageUrl ? 'photo' : 'quote',
    body: await encryptText(payload.text?.trim() || ''),
    moment_date: payload.momentDate || payload.date || new Date().toISOString().slice(0, 10),
    image_url: imageUrl,
    storage_path: storagePath,
    author: mapUiMomentAuthor(payload.author),
    aspect_ratio: payload.aspect || 'aspect-[4/5]',
  }
  const { data, error } = await supabase.from('moments').insert(row).select().single()
  if (error) throw error
  const hydrated = await hydrateRowImage(data, 'moment-photos')
  return mapMomentRow(hydrated)
}

export async function createTask(spaceId, userId, assigneeId, payload) {
  if (!supabase) return null
  await ensureAuthSession()

  const { count } = await supabase
    .from('tasks')
    .select('*', { count: 'exact', head: true })
    .eq('bloom_space_id', spaceId)
    .eq('status', 'todo')

  const row = {
    bloom_space_id: spaceId,
    title: payload.title?.trim() || 'Task',
    subtitle: payload.subtitle?.trim() || null,
    description: payload.subtitle?.trim() || null,
    tag: payload.tag || 'us',
    status: 'todo',
    assignee_id: assigneeId,
    created_by: userId,
    sort_order: (count ?? 0) + 1,
  }
  const { data, error } = await supabase.from('tasks').insert(row).select().single()
  if (error) throw error
  return mapTaskRow(data, userId)
}

export async function createGalleryImage(spaceId, userId, payload) {
  if (!supabase) return null
  await ensureAuthSession()
  if (!payload.imageFile) throw new Error('Choose a photo to upload')
  const title = payload.title?.trim()
  if (!title) throw new Error('Title is required')

  const uploaded = await uploadSpaceFile('gallery-photos', spaceId, userId, payload.imageFile)
  const row = {
    bloom_space_id: spaceId,
    created_by: userId,
    title,
    location: payload.location?.trim() || null,
    captured_at: new Date().toISOString().slice(0, 10),
    image_url: uploaded.url,
    storage_path: uploaded.path,
    is_tall: Boolean(payload.isTall),
    is_medium: Boolean(payload.isMedium),
  }
  const { data, error } = await supabase.from('gallery_images').insert(row).select().single()
  if (error) throw error
  const hydrated = await hydrateRowImage(data, 'gallery-photos')
  return mapGalleryRow(hydrated)
}

export async function toggleLike(spaceId, userId, targetType, targetId) {
  if (!supabase) return false
  const dbType =
    targetType === 'moments' ? 'moment' : targetType === 'messages' ? 'message' : 'gallery'
  const { data: existing } = await supabase
    .from('likes')
    .select('id')
    .eq('user_id', userId)
    .eq('target_type', dbType)
    .eq('target_id', targetId)
    .maybeSingle()

  if (existing) {
    await supabase.from('likes').delete().eq('id', existing.id)
    return false
  }

  await supabase.from('likes').insert({
    bloom_space_id: spaceId,
    user_id: userId,
    target_type: dbType,
    target_id: targetId,
  })
  return true
}

export async function addComment(spaceId, userId, targetType, targetId, body) {
  if (!supabase) return null
  const dbType = targetType === 'moments' ? 'moment' : 'gallery'
  const { data, error } = await supabase
    .from('comments')
    .insert({
      bloom_space_id: spaceId,
      user_id: userId,
      target_type: dbType,
      target_id: targetId,
      body: body.trim(),
    })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function completeTask(taskId, userId) {
  if (!supabase) return null
  await ensureAuthSession()

  const { data: existing, error: fetchError } = await supabase
    .from('tasks')
    .select('id, assignee_id, status')
    .eq('id', taskId)
    .maybeSingle()
  if (fetchError) throw fetchError
  if (!existing) throw new Error('Task not found')
  if (existing.status === 'done') return mapTaskRow(existing, userId)
  if (existing.assignee_id !== userId) {
    throw new Error('Only the assigned partner can complete this task')
  }

  const { data, error } = await supabase
    .from('tasks')
    .update({
      status: 'done',
      completed_by: userId,
      completed_at: new Date().toISOString(),
    })
    .eq('id', taskId)
    .eq('assignee_id', userId)
    .select()
    .maybeSingle()
  if (error) throw error
  if (!data) {
    throw new Error('Could not complete this task. Only the assigned partner can mark it done.')
  }
  return mapTaskRow(data, userId)
}

export async function updateTaskStatus(taskId, status, userId) {
  if (!supabase) return null
  await ensureAuthSession()

  const { data, error } = await supabase
    .from('tasks')
    .update({ status })
    .eq('id', taskId)
    .select()
    .maybeSingle()
  if (error) throw error
  if (!data) throw new Error('Could not update this task')
  return mapTaskRow(data, userId)
}

export async function giftFlowers(spaceId, amount, message = null) {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('gift_flowers', {
    p_space_id: spaceId,
    p_amount: amount,
    p_message: message,
  })
  if (error) throw error
  return data
}

export async function getFlowerScores(spaceId) {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('get_flower_scores', { p_space_id: spaceId })
  if (error) throw error
  return data?.flower_balances || []
}

export async function heartbeatPresence(spaceId) {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('heartbeat_presence', { p_space_id: spaceId })
  if (error) throw error
  return data
}

export async function updateStory(spaceId, authorId, content) {
  if (!supabase) return
  await supabase.from('stories').upsert(
    { bloom_space_id: spaceId, author_id: authorId, content },
    { onConflict: 'bloom_space_id,author_id' }
  )
}

export async function markNotificationRead(notificationId) {
  if (!supabase) return
  await supabase.from('notifications').update({ is_read: true }).eq('id', notificationId)
}

export async function markAllNotificationsRead(userId, spaceId) {
  if (!supabase) return
  await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('bloom_space_id', spaceId)
    .eq('is_read', false)
}

export async function refreshFlowerBalances(spaceId, userId, otherUserId) {
  if (!supabase) return null
  try {
    const rows = await getFlowerScores(spaceId)
    return parseFlowerBalances(rows, userId, otherUserId)
  } catch {
    const { data } = await supabase.from('flower_balances').select('*').eq('bloom_space_id', spaceId)
    return parseFlowerBalances(data, userId, otherUserId)
  }
}

export function subscribeToSpace(spaceId, userId, onChange) {
  if (!supabase) return () => {}

  const channel = supabase
    .channel(`bloom-space-${spaceId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `bloom_space_id=eq.${spaceId}`,
      },
      (payload) => onChange('messages', payload.new)
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: `bloom_space_id=eq.${spaceId}`,
      },
      () => onChange('notifications')
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'flower_balances',
        filter: `bloom_space_id=eq.${spaceId}`,
      },
      () => onChange('flowers')
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}

export function emptyAppData(names) {
  const base = buildDefaultAppData(names?.yourName || 'You', names?.partnerName || 'Partner')
  return {
    ...base,
    moments: [],
    tasks: { todo: [], doing: [], done: [] },
    notes: [],
    galleryImages: [],
  }
}
