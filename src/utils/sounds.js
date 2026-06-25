let audioCtx = null
let enabled = true
let unlockInFlight = null

export const setSoundPreferences = ({ soundsEnabled }) => {
  enabled = soundsEnabled !== false
}

const canPlay = () => {
  if (!enabled) return false
  if (typeof window === 'undefined') return false
  return true
}

const getCtx = () => {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return null
    audioCtx = new Ctx()
  }
  return audioCtx
}

/** Short audible WAV beep for HTML5 Audio fallback */
const buildBeepWav = () => {
  const sampleRate = 8000
  const duration = 0.12
  const frequency = 880
  const amplitude = 0.5
  const numSamples = Math.floor(sampleRate * duration)
  const dataSize = numSamples * 2
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i))
  }

  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeStr(36, 'data')
  view.setUint32(40, dataSize, true)

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate
    const sample = Math.sin((2 * Math.PI * frequency * t)) * amplitude
    const clamped = Math.max(-1, Math.min(1, sample))
    view.setInt16(44 + i * 2, clamped * 0x7fff, true)
  }

  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return `data:audio/wav;base64,${btoa(binary)}`
}

let fallbackUri = null
const getFallbackUri = () => {
  if (!fallbackUri) fallbackUri = buildBeepWav()
  return fallbackUri
}

const playFallback = (volume = 0.35) => {
  try {
    const audio = new Audio(getFallbackUri())
    audio.volume = volume
    const p = audio.play()
    if (p?.catch) p.catch(() => {})
  } catch {
    /* ignore */
  }
}

/**
 * Unlock Web Audio on a user gesture (autoplay policy).
 * Safe to call repeatedly — resumes suspended contexts and plays a silent blip.
 */
export const initAudio = async () => {
  if (typeof window === 'undefined') return false

  const ctx = getCtx()
  if (!ctx) {
    playFallback(0.3)
    return false
  }

  if (ctx.state === 'running') return true

  if (!unlockInFlight) {
    unlockInFlight = (async () => {
      try {
        if (ctx.state === 'suspended') await ctx.resume()
        const buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
        const source = ctx.createBufferSource()
        source.buffer = buffer
        source.connect(ctx.destination)
        source.start(0)
        source.stop(ctx.currentTime + 0.001)
      } catch {
        return false
      } finally {
        unlockInFlight = null
      }
      return ctx.state === 'running'
    })()
  }

  return unlockInFlight
}

/** @deprecated use initAudio */
export const resumeAudio = initAudio

const withCtx = (fn) => {
  if (!canPlay()) return

  void (async () => {
    const ready = await initAudio()
    const ctx = getCtx()
    if (!ready || !ctx || ctx.state !== 'running') {
      playFallback()
      return
    }
    try {
      fn(ctx)
    } catch {
      playFallback()
    }
  })()
}

const tone = (ctx, { freq, duration = 0.12, type = 'sine', volume = 0.2, attack = 0.008, decay = 0.1, delay = 0, freqEnd }) => {
  const t = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t + duration)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(volume, t + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t)
  osc.stop(t + attack + decay + 0.02)
}

/** Soft tap for buttons and pills */
export const playTap = () => {
  withCtx((ctx) => {
    tone(ctx, { freq: 880, volume: 0.18, attack: 0.004, decay: 0.05, type: 'sine' })
    tone(ctx, { freq: 1320, volume: 0.14, attack: 0.003, decay: 0.04, delay: 0.012, type: 'triangle' })
  })
}

/** Gentle ascending chime for success / task complete */
export const playChime = () => {
  withCtx((ctx) => {
    tone(ctx, { freq: 523.25, volume: 0.22, attack: 0.01, decay: 0.18, type: 'sine' })
    tone(ctx, { freq: 659.25, volume: 0.18, attack: 0.01, decay: 0.22, delay: 0.09, type: 'sine' })
    tone(ctx, { freq: 783.99, volume: 0.15, attack: 0.012, decay: 0.28, delay: 0.18, type: 'triangle' })
  })
}

/** Soft whoosh for navigation */
export const playNav = () => {
  withCtx((ctx) => {
    tone(ctx, { freq: 320, freqEnd: 520, duration: 0.1, volume: 0.15, attack: 0.02, decay: 0.08, type: 'sine' })
  })
}

/** Delicate bell for flower gifts */
export const playBell = () => {
  withCtx((ctx) => {
    const freqs = [880, 1320, 1760]
    freqs.forEach((freq, i) => {
      tone(ctx, { freq, volume: 0.16 - i * 0.03, attack: 0.005, decay: 0.35 + i * 0.08, delay: i * 0.02, type: 'sine' })
    })
  })
}

/** Heart flutter for likes */
export const playHeart = () => {
  withCtx((ctx) => {
    tone(ctx, { freq: 196, volume: 0.18, attack: 0.006, decay: 0.07, type: 'sine' })
    tone(ctx, { freq: 247, volume: 0.16, attack: 0.006, decay: 0.09, delay: 0.09, type: 'triangle' })
    tone(ctx, { freq: 294, volume: 0.14, attack: 0.008, decay: 0.12, delay: 0.17, type: 'sine' })
  })
}

export const SOUND_TYPES = {
  tap: playTap,
  chime: playChime,
  nav: playNav,
  bell: playBell,
  heart: playHeart,
}

export const playSound = (type) => {
  const fn = SOUND_TYPES[type]
  if (fn) fn()
}
