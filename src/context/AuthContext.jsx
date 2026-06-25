import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, isLocalAuthEnabled, supabaseConfigError, supabase } from '../utils/supabase'
import * as supabaseAuth from '../services/supabaseAuth'
import * as localAuth from '../services/bloomAuth'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [partnerSession, setPartnerSession] = useState(null)
  const [adminLoggedIn, setAdminLoggedIn] = useState(false)
  const [spaces, setSpaces] = useState([])
  const [spacesLoading, setSpacesLoading] = useState(false)
  const [spacesError, setSpacesError] = useState(null)
  const [authReady, setAuthReady] = useState(isLocalAuthEnabled)

  const refreshSpaces = useCallback(async () => {
    setSpacesLoading(true)
    setSpacesError(null)
    try {
      if (isSupabaseConfigured) {
        const list = await supabaseAuth.fetchAdminSpaces()
        setSpaces(list)
      } else {
        setSpaces(localAuth.getSpaces())
      }
    } catch (err) {
      setSpaces([])
      setSpacesError(err?.message || 'Could not load spaces')
    } finally {
      setSpacesLoading(false)
    }
  }, [])

  const hydrate = useCallback(async () => {
    if (isLocalAuthEnabled) {
      setPartnerSession(localAuth.getPartnerSession())
      setAdminLoggedIn(localAuth.isAdminAuthenticated())
      setSpaces(localAuth.getSpaces())
      setAuthReady(true)
      return
    }

    if (supabaseConfigError) {
      setPartnerSession(null)
      setAdminLoggedIn(false)
      setSpaces([])
      setAuthReady(true)
      return
    }

    try {
      if (!supabase) {
        setPartnerSession(null)
        setAdminLoggedIn(false)
        return
      }

      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session?.access_token) {
        setPartnerSession(null)
        setAdminLoggedIn(false)
        setSpaces([])
        return
      }

      const [partner, admin] = await Promise.all([
        supabaseAuth.getPartnerSession(),
        supabaseAuth.isAdminAuthenticated(),
      ])
      setPartnerSession(partner)
      setAdminLoggedIn(admin)
      if (admin) await refreshSpaces()
    } finally {
      setAuthReady(true)
    }
  }, [refreshSpaces])

  useEffect(() => {
    hydrate()
    if (!isSupabaseConfigured) return undefined
    return supabaseAuth.onAuthStateChange(() => {
      hydrate()
    })
  }, [hydrate])

  const partnerLogin = useCallback(async (email, password, options = {}) => {
    const session = await supabaseAuth.loginPartner(email, password, options)
    setPartnerSession(session)
    setAdminLoggedIn(false)
    return session
  }, [])

  const partnerLogout = useCallback(async () => {
    await supabaseAuth.logoutPartner()
    setPartnerSession(null)
  }, [])

  const adminLogin = useCallback(async (email, password) => {
    await supabaseAuth.loginAdmin(email, password)
    setAdminLoggedIn(true)
    setPartnerSession(null)
    await refreshSpaces()
  }, [refreshSpaces])

  const adminLogout = useCallback(async () => {
    await supabaseAuth.logoutAdmin()
    setAdminLoggedIn(false)
  }, [])

  const addSpace = useCallback(
    async (payload) => {
      const space = await supabaseAuth.createSpace({ ...payload, existingSpaces: spaces })
      await refreshSpaces()
      return space
    },
    [refreshSpaces, spaces]
  )

  const removeSpace = useCallback(
    async (spaceId) => {
      await supabaseAuth.deleteSpace(spaceId)
      await refreshSpaces()
    },
    [refreshSpaces]
  )

  const value = useMemo(
    () => ({
      partnerSession,
      isPartnerAuthenticated: Boolean(partnerSession?.spaceId),
      partnerLogin,
      partnerLogout,
      adminLoggedIn,
      adminLogin,
      adminLogout,
      spaces,
      spacesLoading,
      spacesError,
      addSpace,
      removeSpace,
      refreshSpaces,
      authReady,
      isSupabaseConfigured,
      isLocalAuthEnabled,
      supabaseConfigError,
    }),
    [
      partnerSession,
      partnerLogin,
      partnerLogout,
      adminLoggedIn,
      adminLogin,
      adminLogout,
      spaces,
      spacesLoading,
      spacesError,
      addSpace,
      removeSpace,
      refreshSpaces,
      authReady,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
