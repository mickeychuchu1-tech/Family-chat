import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import * as authApi from "../api/auth"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const sessionUser = await authApi.getSession()
        if (active) setUser(sessionUser)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const signUp = useCallback(async (data) => {
    const nextUser = await authApi.signUp(data)
    setUser(nextUser)
    return nextUser
  }, [])

  const login = useCallback(async (data) => {
    const nextUser = await authApi.login(data)
    setUser(nextUser)
    return nextUser
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    setUser(null)
  }, [])

  const requestPasswordReset = useCallback(
    (email) => authApi.requestPasswordReset(email),
    [],
  )

  const resetPassword = useCallback((data) => authApi.resetPassword(data), [])

  const value = useMemo(
    () => ({
      user,
      loading,
      signUp,
      login,
      logout,
      requestPasswordReset,
      resetPassword,
    }),
    [user, loading, signUp, login, logout, requestPasswordReset, resetPassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used inside an <AuthProvider>.")
  }

  return context
}
