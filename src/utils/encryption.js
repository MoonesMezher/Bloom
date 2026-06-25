/** Client-side AES-GCM field encryption (shared secret in VITE_BLOOM_ENCRYPTION_KEY). */

const PREFIX = 'bloom:v1:'
const SALT = new TextEncoder().encode('bloom-together-v1')

let cachedKey = null
let cachePassphrase = null

export const isEncryptionEnabled = () => Boolean(import.meta.env.VITE_BLOOM_ENCRYPTION_KEY?.trim())

const getPassphrase = () => import.meta.env.VITE_BLOOM_ENCRYPTION_KEY?.trim() || null

const importAesKey = async () => {
  const passphrase = getPassphrase()
  if (!passphrase) return null
  if (cachedKey && cachePassphrase === passphrase) return cachedKey

  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  )
  cachedKey = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: SALT, iterations: 120_000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
  cachePassphrase = passphrase
  return cachedKey
}

const toBase64 = (bytes) => {
  const bin = String.fromCharCode(...bytes)
  return btoa(bin)
}

const fromBase64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))

export const encryptText = async (plain) => {
  if (plain == null || plain === '') return plain
  const key = await importAesKey()
  if (!key) return plain

  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encoded = new TextEncoder().encode(String(plain))
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded)
  return `${PREFIX}${toBase64(iv)}.${toBase64(new Uint8Array(cipher))}`
}

export const decryptText = async (value) => {
  if (value == null || value === '') return value
  if (!String(value).startsWith(PREFIX)) return value

  const key = await importAesKey()
  if (!key) return value

  try {
    const payload = String(value).slice(PREFIX.length)
    const [ivB64, cipherB64] = payload.split('.')
    if (!ivB64 || !cipherB64) return value
    const iv = fromBase64(ivB64)
    const cipherBytes = fromBase64(cipherB64)
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipherBytes)
    return new TextDecoder().decode(plainBuf)
  } catch {
    return '[Encrypted message — check your encryption key]'
  }
}
