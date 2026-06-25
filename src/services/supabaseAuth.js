import {
  supabase,
  isSupabaseConfigured,
  isLocalAuthEnabled,
  requireSupabaseClient,
} from '../utils/supabase'
import * as localAuth from './bloomAuth'
import { validateNewSpacePartners } from '../utils/validateSpaceForm'

export const DEMO_SLUG = 'demo-moones-nagham'
export const DEMO_SPACE_ID = DEMO_SLUG
export const DEFAULT_ADMIN_EMAIL = 'moonesmezher9@gmail.com'

const client = () => requireSupabaseClient()

const normalizeEmail = (email) => email.trim().toLowerCase()

const mapMemberToPartner = (member) => {
  const profile = member.profiles || {}
  return {
    id: member.user_id,
    email: profile.email || '',
    name: profile.nickname || profile.display_name || 'Partner',
    partnerSlot: member.partner_slot,
  }
}

export const isDemoSpace = (space) =>
  space?.isDemo || space?.id === DEMO_SPACE_ID || space?.demoSlug === DEMO_SLUG

/** @returns {Promise<import('./bloomAuth').PartnerSessionShape|null>} */
export async function buildPartnerSession(user) {
  if (!user) return null
  const sb = client()

  const { data: membership, error } = await sb
    .from('bloom_space_members')
    .select('bloom_space_id, partner_slot, user_id')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle()

  if (error) throw error
  if (!membership?.bloom_space_id) {
    throw new Error('No Bloom Space found for this account. Ask your admin for an invite.')
  }

  const spaceId = membership.bloom_space_id

  const { data: space, error: spaceError } = await sb
    .from('bloom_spaces')
    .select('id, name, invite_code')
    .eq('id', spaceId)
    .single()
  if (spaceError) throw spaceError

  const { data: members, error: membersError } = await sb
    .from('bloom_space_members')
    .select('user_id, partner_slot')
    .eq('bloom_space_id', spaceId)
  if (membersError) throw membersError

  const memberIds = (members || []).map((m) => m.user_id).filter(Boolean)
  const { data: profiles, error: profilesError } = memberIds.length
    ? await sb.from('profiles').select('id, display_name, nickname').in('id', memberIds)
    : { data: [], error: null }
  if (profilesError) throw profilesError

  const profileById = Object.fromEntries((profiles || []).map((p) => [p.id, p]))
  const self = members?.find((m) => m.user_id === user.id)
  const other = members?.find((m) => m.user_id !== user.id)
  const selfProfile = profileById[user.id] || {}
  const otherProfile = other ? profileById[other.user_id] || {} : {}

  return {
    spaceId,
    spaceName: space?.name || 'Bloom Space',
    partnerSlot: membership.partner_slot || 'partner1',
    partnerId: user.id,
    userId: user.id,
    email: user.email,
    displayName: selfProfile.nickname || selfProfile.display_name || user.email?.split('@')[0],
    otherName: otherProfile.nickname || otherProfile.display_name || 'Partner',
    otherUserId: other?.user_id || null,
    inviteCode: space?.invite_code,
  }
}

export async function previewInviteCode(inviteCode) {
  if (isLocalAuthEnabled) return localAuth.previewInviteCode(inviteCode)

  const { data, error } = await client().rpc('preview_invite_code', {
    p_invite_code: inviteCode.trim(),
  })
  if (error) throw new Error(error.message)
  return data
}

const mapInviteSlot = (slot, fallbackName) => ({
  userId: slot?.userId ?? slot?.user_id ?? null,
  name: slot?.name ?? fallbackName,
  email: slot?.email ?? null,
  occupied: slot?.occupied ?? Boolean(slot?.userId ?? slot?.user_id),
})

export async function loginPartnerByInvite(inviteCode, partnerSlot, password, email) {
  return loginPartner(email, password, { inviteCode, partnerSlot })
}

export async function loginPartner(email, password, { inviteCode, partnerSlot } = {}) {
  if (isLocalAuthEnabled) {
    return localAuth.loginPartner(email, password, { inviteCode, partnerSlot })
  }

  const normalized = normalizeEmail(email)
  if (!normalized || !password) throw new Error('Email and password are required')

  const sb = client()

  if (!inviteCode?.trim()) {
    const { data, error } = await sb.auth.signInWithPassword({
      email: normalized,
      password,
    })
    if (error) throw new Error(error.message)
    return buildPartnerSession(data.user)
  }

  if (!partnerSlot) throw new Error('Select which partner account you are')

  const preview = await previewInviteCode(inviteCode)
  const slotInfo = mapInviteSlot(
    partnerSlot === 'partner1' ? preview.partner1 : preview.partner2,
    partnerSlot === 'partner1' ? 'Partner 1' : 'Partner 2'
  )

  if (!slotInfo.email) {
    throw new Error('This partner slot has no account assigned yet — ask your admin')
  }

  if (preview.isFull) {
    if (!slotInfo.occupied) {
      throw new Error('This Bloom Space is full — both partners are already registered')
    }
    if (normalizeEmail(slotInfo.email) !== normalized) {
      throw new Error('Email does not match the selected partner account')
    }
  } else if (slotInfo.occupied && normalizeEmail(slotInfo.email) !== normalized) {
    throw new Error('This partner slot is already taken — pick the other partner account')
  } else if (normalizeEmail(slotInfo.email) !== normalized) {
    throw new Error('Email does not match the selected partner account')
  }

  const { data, error } = await sb.auth.signInWithPassword({
    email: normalized,
    password,
  })
  if (error) throw new Error(error.message)

  const userId = data.user.id
  const { data: membership } = await sb
    .from('bloom_space_members')
    .select('bloom_space_id, partner_slot')
    .eq('user_id', userId)
    .eq('bloom_space_id', preview.spaceId)
    .maybeSingle()

  if (membership) {
    if (membership.partner_slot !== partnerSlot) {
      await sb.auth.signOut()
      throw new Error('Your account is registered as a different partner in this space')
    }
  } else {
    if (preview.isFull) {
      await sb.auth.signOut()
      throw new Error('This Bloom Space is full — both partners are already registered')
    }
    if (slotInfo.occupied) {
      await sb.auth.signOut()
      throw new Error('This partner slot is already taken')
    }
    const { error: joinError } = await sb.rpc('join_bloom_space', {
      p_invite_code: inviteCode.trim(),
      p_partner_slot: partnerSlot,
    })
    if (joinError) {
      await sb.auth.signOut()
      throw new Error(joinError.message)
    }
  }

  const session = await buildPartnerSession(data.user)
  if (session.spaceId !== preview.spaceId) {
    await sb.auth.signOut()
    throw new Error('This account belongs to a different Bloom Space')
  }
  if (session.partnerSlot !== partnerSlot) {
    await sb.auth.signOut()
    throw new Error('Please select the partner account that matches your login')
  }
  return session
}

export async function loginAdmin(email, password) {
  if (isLocalAuthEnabled) {
    localAuth.loginAdmin(password)
    return { loggedIn: true }
  }

  const adminEmail = normalizeEmail(email || DEFAULT_ADMIN_EMAIL)
  const { data, error } = await client().auth.signInWithPassword({
    email: adminEmail,
    password,
  })
  if (error) throw new Error(error.message)

  const { data: adminRow, error: adminError } = await client()
    .from('admins')
    .select('id, is_active')
    .eq('id', data.user.id)
    .maybeSingle()

  if (adminError) throw adminError
  if (!adminRow?.is_active) {
    await client().auth.signOut()
    throw new Error('Admin access required')
  }

  return { loggedIn: true, userId: data.user.id, email: adminEmail }
}

export async function logoutPartner() {
  if (isLocalAuthEnabled) return localAuth.logoutPartner()
  await client().auth.signOut()
}

export async function logoutAdmin() {
  if (isLocalAuthEnabled) return localAuth.logoutAdmin()
  await client().auth.signOut()
}

export async function getPartnerSession() {
  if (isLocalAuthEnabled) return localAuth.getPartnerSession()

  const {
    data: { session },
  } = await client().auth.getSession()
  if (!session?.user) return null

  try {
    return await buildPartnerSession(session.user)
  } catch {
    return null
  }
}

export async function isPartnerAuthenticated() {
  if (isLocalAuthEnabled) return localAuth.isPartnerAuthenticated()
  const session = await getPartnerSession()
  return Boolean(session?.spaceId)
}

export async function isAdminAuthenticated() {
  if (isLocalAuthEnabled) return localAuth.isAdminAuthenticated()

  const {
    data: { session },
  } = await client().auth.getSession()
  if (!session?.user) return false

  const { data } = await client()
    .from('admins')
    .select('id')
    .eq('id', session.user.id)
    .eq('is_active', true)
    .maybeSingle()

  return Boolean(data)
}

const mapSpaceRow = (row) => ({
  id: row.id,
  name: row.name,
  inviteCode: row.inviteCode ?? row.invite_code,
  createdAt: row.createdAt ?? row.created_at,
  isDemo: row.isDemo ?? row.is_demo,
  demoSlug: row.demoSlug ?? row.demo_slug,
  partner1: row.partner1 || { id: '', name: '—', email: '' },
  partner2: row.partner2 || { id: '', name: '—', email: '' },
})

const parseRpcJsonArray = (data) => {
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object') return [data]
  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

async function fetchAdminSpacesFallback() {
  const { data, error } = await client()
    .from('bloom_spaces')
    .select(
      `
      id,
      name,
      invite_code,
      created_at,
      space_settings ( is_demo, demo_slug ),
      bloom_space_members (
        user_id,
        partner_slot,
        profiles ( display_name, nickname )
      )
    `
    )
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data || []).map((space) => {
    const members = space.bloom_space_members || []
    const p1 = members.find((m) => m.partner_slot === 'partner1') || members[0]
    const p2 = members.find((m) => m.partner_slot === 'partner2') || members[1]
    const toPartner = (m) => ({
      id: m?.user_id || '',
      email: '',
      name: m?.profiles?.nickname || m?.profiles?.display_name || '—',
    })

    return mapSpaceRow({
      id: space.id,
      name: space.name,
      invite_code: space.invite_code,
      created_at: space.created_at,
      is_demo: space.space_settings?.is_demo,
      demo_slug: space.space_settings?.demo_slug,
      partner1: toPartner(p1),
      partner2: toPartner(p2),
    })
  })
}

export async function fetchAdminSpaces() {
  if (isLocalAuthEnabled) return localAuth.getSpaces()

  const { data, error } = await client().rpc('admin_list_spaces')

  if (error) {
    const missingRpc =
      error.code === '42883' ||
      error.code === 'PGRST202' ||
      /admin_list_spaces/i.test(error.message || '')
    if (missingRpc) return fetchAdminSpacesFallback()
    throw error
  }

  return parseRpcJsonArray(data).map(mapSpaceRow)
}

async function fetchAdminStatisticsFallback() {
  const spaces = await fetchAdminSpaces()
  const partnerCount = spaces.reduce((n, s) => {
    let count = 0
    if (s.partner1?.id || s.partner1?.email) count += 1
    if (s.partner2?.id || s.partner2?.email) count += 1
    return n + count
  }, 0)

  return {
    totalSpaces: spaces.length,
    demoSpaces: spaces.filter((s) => s.isDemo).length,
    totalPartners: partnerCount,
    totalMoments: 0,
    totalTasks: 0,
    completedTasks: 0,
    totalNotes: 0,
    totalGalleryImages: 0,
    totalMessages: 0,
    totalNotifications: 0,
    totalFlowerBalance: 0,
    totalLikes: 0,
    totalComments: 0,
    spaceBreakdown: spaces.map((s) => ({
      id: s.id,
      name: s.name,
      isDemo: s.isDemo,
      createdAt: s.createdAt,
      partners:
        (s.partner1?.id || s.partner1?.email ? 1 : 0) +
        (s.partner2?.id || s.partner2?.email ? 1 : 0),
      moments: 0,
      tasks: 0,
      messages: 0,
      flowers: 0,
    })),
    partial: true,
  }
}

export async function fetchAdminStatistics() {
  if (isLocalAuthEnabled) {
    const spaces = localAuth.getSpaces()
    return {
      totalSpaces: spaces.length,
      demoSpaces: 0,
      totalPartners: spaces.length * 2,
      totalMoments: 0,
      totalTasks: 0,
      completedTasks: 0,
      totalNotes: 0,
      totalGalleryImages: 0,
      totalMessages: 0,
      totalNotifications: 0,
      totalFlowerBalance: 0,
      totalLikes: 0,
      totalComments: 0,
      spaceBreakdown: spaces.map((s) => ({
        id: s.id,
        name: s.name,
        isDemo: false,
        partners: 2,
        moments: 0,
        tasks: 0,
        messages: 0,
        flowers: 0,
      })),
    }
  }

  const { data, error } = await client().rpc('admin_get_statistics')

  if (error) {
    const missingRpc =
      error.code === '42883' ||
      error.code === 'PGRST202' ||
      /admin_get_statistics/i.test(error.message || '')
    if (missingRpc) return fetchAdminStatisticsFallback()
    throw error
  }

  if (data && typeof data === 'object' && !Array.isArray(data)) return data
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return fetchAdminStatisticsFallback()
    }
  }
  return fetchAdminStatisticsFallback()
}

export async function createSpace({
  name,
  partner1,
  partner2,
  isDemo = false,
  existingSpaces = [],
}) {
  if (isLocalAuthEnabled) {
    const validationError = validateNewSpacePartners({ partner1, partner2 }, existingSpaces)
    if (validationError) throw new Error(validationError)
    return localAuth.createSpace({ name, partner1, partner2 })
  }

  const validationError = validateNewSpacePartners({ partner1, partner2 }, existingSpaces)
  if (validationError) throw new Error(validationError)

  const { data: space, error } = await client().rpc('admin_create_bloom_space', {
    p_name: name.trim(),
    p_partner1_email: normalizeEmail(partner1.email),
    p_partner1_name: partner1.name.trim(),
    p_partner1_password: partner1.password,
    p_partner2_email: normalizeEmail(partner2.email),
    p_partner2_name: partner2.name.trim(),
    p_partner2_password: partner2.password,
    p_is_demo: isDemo,
    p_demo_slug: isDemo ? DEMO_SLUG : null,
  })
  if (error) throw new Error(error.message)

  return {
    id: space.id,
    name: space.name,
    inviteCode: space.invite_code,
    partner1: { ...partner1, email: normalizeEmail(partner1.email) },
    partner2: { ...partner2, email: normalizeEmail(partner2.email) },
  }
}

export async function deleteSpace(spaceId) {
  if (isLocalAuthEnabled) return localAuth.deleteSpace(spaceId)

  const { error } = await client().rpc('admin_delete_bloom_space', {
    p_space_id: spaceId,
  })
  if (error) throw new Error(error.message)
}

export function onAuthStateChange(callback) {
  if (!isSupabaseConfigured || !supabase) return () => {}
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session)
  })
  return () => subscription.unsubscribe()
}
