// Keeps track of who is signed in for the whole site.
import { useCallback, useMemo, useState } from 'react'
import { http } from '../api/http'
import { useSessionBootstrap } from '../hooks/useSessionBootstrap'
import { clearCache } from '../lib/pageCache'
import { AuthContext } from './authContext'
import { getGoogleToken } from '../lib/firebase'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const { data } = await http.get('/auth/me')
      setUser(data.user)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useSessionBootstrap(refresh)

  const login = useCallback(async (email, password) => {
    const { data } = await http.post('/auth/login', { email, password })
    setUser(data.user)
  }, [])

  const register = useCallback(async (email, password) => {
    const { data } = await http.post('/auth/register', { email, password })
    setUser(data.user)
  }, [])

  const loginWithGoogle = useCallback(async () => {
    const idToken = await getGoogleToken()
    const { data } = await http.post('/auth/google', { idToken })
    setUser(data.user)
    return data
  }, [])

  const logout = useCallback(async () => {
    await http.post('/auth/logout')
    clearCache()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      loginWithGoogle,
      register,
      logout,
      setUser,
    }),
    [user, loading, login, loginWithGoogle, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
