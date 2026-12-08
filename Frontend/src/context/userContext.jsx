import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import axiosInstance from '../utils/axiosInstance'
import { API_PATH } from '../utils/apiPath'
import { authClient } from '../utils/authClient'
import { UserContext } from './userContextObject'

export function UserProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const requestId = useRef(0)

  const loadProfile = useCallback(async (signal) => {
    const id = ++requestId.current
    try {
      const { data } = await axiosInstance.get(API_PATH.AUTH.GET_PROFILE, { signal })
      if (id === requestId.current) setUser(data)
    } catch (error) {
      if (signal?.aborted) return
      if (id === requestId.current && error.response?.status === 401) setUser(null)
      throw error
    } finally {
      if (id === requestId.current && !signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    localStorage.removeItem('token')
    loadProfile(controller.signal).catch(() => {})
    return () => controller.abort()
  }, [loadProfile])

  const logout = useCallback(async () => {
    const { error } = await authClient.signOut()
    if (error) throw new Error('Could not sign out. Please try again.')
    requestId.current += 1
    setUser(null)
    setLoading(false)
  }, [])

  const value = useMemo(
    () => ({ user, loading, logout, refreshUser: loadProfile }),
    [user, loading, logout, loadProfile],
  )

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}
