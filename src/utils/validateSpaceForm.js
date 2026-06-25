export const normalizePartnerEmail = (email) => email.trim().toLowerCase()

/**
 * @param {{ partner1: { email: string }, partner2: { email: string } }} partners
 * @param {{ partner1?: { email?: string }, partner2?: { email?: string } }[]} [existingSpaces]
 * @returns {string|null} Error message or null if valid
 */
export function validateNewSpacePartners({ partner1, partner2 }, existingSpaces = []) {
  const email1 = normalizePartnerEmail(partner1.email || '')
  const email2 = normalizePartnerEmail(partner2.email || '')

  if (!email1 || !email2) {
    return 'Both partner emails are required'
  }

  if (email1 === email2) {
    return 'Partner emails must be different — each partner needs a unique email'
  }

  const usedEmails = new Set()
  for (const space of existingSpaces) {
    if (space.partner1?.email) usedEmails.add(normalizePartnerEmail(space.partner1.email))
    if (space.partner2?.email) usedEmails.add(normalizePartnerEmail(space.partner2.email))
  }

  if (usedEmails.has(email1)) {
    return 'Partner 1 email is already used in another Bloom Space'
  }

  if (usedEmails.has(email2)) {
    return 'Partner 2 email is already used in another Bloom Space'
  }

  return null
}
