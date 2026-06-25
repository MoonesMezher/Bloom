import { createContext, useContext, useEffect, useCallback, useMemo } from 'react'
import { useAppData } from './AppDataContext'
import { setSoundPreferences, initAudio, playSound } from '../utils/sounds'

const SoundContext = createContext(null)

const isNavTarget = (el) => {
  if (!el) return false
  if (el.closest('[data-sound="nav"]')) return true
  if (el.closest('nav a[href]')) return true
  return false
}

const isGradientButton = (el) => el?.closest?.('.gradient-romance, [data-sound="tap"]')

export const SoundProvider = ({ children }) => {
  const { data } = useAppData()
  const soundsEnabled = data.settings?.soundsEnabled !== false

  useEffect(() => {
    setSoundPreferences({ soundsEnabled })
  }, [soundsEnabled])

  useEffect(() => {
    const unlock = () => {
      void initAudio()
    }
    document.addEventListener('pointerdown', unlock, { capture: true })
    document.addEventListener('keydown', unlock, { capture: true })
    document.addEventListener('touchstart', unlock, { capture: true, passive: true })
    return () => {
      document.removeEventListener('pointerdown', unlock, { capture: true })
      document.removeEventListener('keydown', unlock, { capture: true })
      document.removeEventListener('touchstart', unlock, { capture: true })
    }
  }, [])

  useEffect(() => {
    const onClick = (e) => {
      if (!soundsEnabled) return

      void initAudio()
      const target = e.target
      if (isNavTarget(target) && !isGradientButton(target)) {
        playSound('nav')
        return
      }
      if (isGradientButton(target)) {
        playSound('tap')
      }
    }

    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [soundsEnabled])

  const play = useCallback((type) => playSound(type), [])

  const value = useMemo(
    () => ({
      soundsEnabled,
      play,
      playTap: () => playSound('tap'),
      playChime: () => playSound('chime'),
      playNav: () => playSound('nav'),
      playBell: () => playSound('bell'),
      playHeart: () => playSound('heart'),
    }),
    [soundsEnabled, play]
  )

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

export const useSounds = () => {
  const ctx = useContext(SoundContext)
  if (!ctx) throw new Error('useSounds must be used within SoundProvider')
  return ctx
}
