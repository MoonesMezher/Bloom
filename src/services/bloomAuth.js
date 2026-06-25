import { COUPLE } from '../constants/brand'

const SPACES_KEY = 'bloom-spaces-registry'
const ADMIN_SESSION_KEY = 'bloom-admin-session'
const PARTNER_SESSION_KEY = 'bloom-partner-session'
const ADMIN_PASSWORD_KEY = 'bloom-admin-password'
const LEGACY_DATA_KEY = 'bloom-app-data'

export const DEMO_SPACE_ID = 'demo-moones-nagham'
export const DEFAULT_ADMIN_PASSWORD = 'bloom-admin'

export const spaceDataKey = (spaceId) => `bloom-space-${spaceId}`

const generateId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

const normalizeEmail = (email) => email.trim().toLowerCase()

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch {
    localStorage.removeItem(key)
  }
  return fallback
}

const writeJson = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value))
}

export const getAdminPassword = () =>
  localStorage.getItem(ADMIN_PASSWORD_KEY) || DEFAULT_ADMIN_PASSWORD

export const setAdminPassword = (password) => {
  localStorage.setItem(ADMIN_PASSWORD_KEY, password)
}

const generateInviteCode = () =>
  `BLOOM${Math.random().toString(36).slice(2, 8).toUpperCase()}`

const demoSpace = () => ({
  id: DEMO_SPACE_ID,
  name: `${COUPLE.yourName} & ${COUPLE.partnerName}`,
  inviteCode: 'DEMO2024',
  createdAt: new Date().toISOString(),
  partner1: {
    id: 'p1-demo',
    email: 'moones@bloom.app',
    password: 'bloom2024',
    name: COUPLE.yourName,
  },
  partner2: {
    id: 'p2-demo',
    email: 'nagham@bloom.app',
    password: 'bloom2024',
    name: COUPLE.partnerName,
  },
})

export const ensureRegistry = () => {
  let spaces = readJson(SPACES_KEY, null)
  if (!spaces?.length) {
    spaces = [demoSpace()]
    writeJson(SPACES_KEY, spaces)
    if (!localStorage.getItem(spaceDataKey(DEMO_SPACE_ID))) {
      const legacy = localStorage.getItem(LEGACY_DATA_KEY)
      if (legacy) {
        localStorage.setItem(spaceDataKey(DEMO_SPACE_ID), legacy)
      }
    }
  }
  if (!localStorage.getItem(ADMIN_PASSWORD_KEY)) {
    setAdminPassword(DEFAULT_ADMIN_PASSWORD)
  }
  return spaces
}

export const getSpaces = () => ensureRegistry()

export const getSpaceById = (spaceId) => getSpaces().find((s) => s.id === spaceId) || null

export const createSpace = ({ name, partner1, partner2 }) => {
  const spaces = getSpaces()
  const email1 = normalizeEmail(partner1.email)
  const email2 = normalizeEmail(partner2.email)

  if (!name?.trim()) throw new Error('Space name is required')
  if (!email1 || !email2) throw new Error('Both partner emails are required')
  if (email1 === email2) throw new Error('Partner emails must be different')
  if (!partner1.password || !partner2.password) throw new Error('Both passwords are required')
  if (!partner1.name?.trim() || !partner2.name?.trim()) throw new Error('Both partner names are required')

  const allEmails = spaces.flatMap((s) => [s.partner1.email, s.partner2.email])
  if (allEmails.includes(email1) || allEmails.includes(email2)) {
    throw new Error('Email already used by another space')
  }

  const space = {
    id: generateId(),
    name: name.trim(),
    inviteCode: generateInviteCode(),
    createdAt: new Date().toISOString(),
    partner1: {
      id: generateId(),
      email: email1,
      password: partner1.password,
      name: partner1.name.trim(),
    },
    partner2: {
      id: generateId(),
      email: email2,
      password: partner2.password,
      name: partner2.name.trim(),
    },
  }

  spaces.push(space)
  writeJson(SPACES_KEY, spaces)
  return space
}

export const deleteSpace = (spaceId) => {
  if (spaceId === DEMO_SPACE_ID) throw new Error('Cannot delete the demo space')
  const spaces = getSpaces().filter((s) => s.id !== spaceId)
  writeJson(SPACES_KEY, spaces)
  localStorage.removeItem(spaceDataKey(spaceId))
}

export const findPartnerInSpace = (space, email) => {
  const normalized = normalizeEmail(email)
  if (normalizeEmail(space.partner1.email) === normalized) {
    return { slot: 'partner1', partner: space.partner1, other: space.partner2 }
  }
  if (normalizeEmail(space.partner2.email) === normalized) {
    return { slot: 'partner2', partner: space.partner2, other: space.partner1 }
  }
  return null
}

export const previewInviteCode = (inviteCode) => {
  const code = inviteCode?.trim()
  if (!code) throw new Error('Invite code is required')

  const space = getSpaces().find(
    (s) => s.inviteCode && s.inviteCode.toUpperCase() === code.toUpperCase()
  )
  if (!space) throw new Error('Invalid invite code')

  const slotPayload = (partner, label) => ({
    userId: partner.id,
    name: partner.name,
    email: partner.email,
    occupied: Boolean(partner.email),
  })

  return {
    spaceId: space.id,
    spaceName: space.name,
    inviteCode: space.inviteCode,
    memberCount: 2,
    isFull: true,
    partner1: slotPayload(space.partner1, 'Partner 1'),
    partner2: slotPayload(space.partner2, 'Partner 2'),
  }
}

const buildPartnerSessionFromMatch = (space, match) => ({
  spaceId: space.id,
  spaceName: space.name,
  partnerSlot: match.slot,
  partnerId: match.partner.id,
  email: match.partner.email,
  displayName: match.partner.name,
  otherName: match.other.name,
  inviteCode: space.inviteCode,
})

export const loginPartner = (email, password, { inviteCode, partnerSlot } = {}) => {
  const normalized = normalizeEmail(email)
  if (!normalized || !password) throw new Error('Email and password are required')

  if (!inviteCode?.trim()) {
    for (const space of getSpaces()) {
      const match = findPartnerInSpace(space, normalized)
      if (match && match.partner.password === password) {
        const session = buildPartnerSessionFromMatch(space, match)
        writeJson(PARTNER_SESSION_KEY, session)
        return session
      }
    }
    throw new Error('Invalid email or password')
  }

  if (!partnerSlot) throw new Error('Select which partner account you are')

  const preview = previewInviteCode(inviteCode)
  const slotInfo = partnerSlot === 'partner1' ? preview.partner1 : preview.partner2

  if (!slotInfo.email) {
    throw new Error('This partner slot has no account assigned yet — ask your admin')
  }

  if (normalizeEmail(slotInfo.email) !== normalized) {
    throw new Error('Email does not match the selected partner account')
  }

  const space = getSpaces().find((s) => s.id === preview.spaceId)
  if (!space) throw new Error('Invalid invite code')

  const match = findPartnerInSpace(space, normalized)
  if (!match || match.slot !== partnerSlot) {
    throw new Error('Invalid email or password for this partner account')
  }
  if (match.partner.password !== password) {
    throw new Error('Invalid email or password')
  }

  const session = buildPartnerSessionFromMatch(space, match)
  writeJson(PARTNER_SESSION_KEY, session)
  return session
}

export const getPartnerSession = () => readJson(PARTNER_SESSION_KEY, null)

export const logoutPartner = () => {
  localStorage.removeItem(PARTNER_SESSION_KEY)
}

export const loginAdmin = (password) => {
  if (password !== getAdminPassword()) throw new Error('Invalid admin password')
  const session = { loggedIn: true, at: Date.now() }
  writeJson(ADMIN_SESSION_KEY, session)
  return session
}

export const getAdminSession = () => readJson(ADMIN_SESSION_KEY, null)

export const logoutAdmin = () => {
  localStorage.removeItem(ADMIN_SESSION_KEY)
}

export const isPartnerAuthenticated = () => Boolean(getPartnerSession()?.spaceId)

export const isAdminAuthenticated = () => Boolean(getAdminSession()?.loggedIn)
