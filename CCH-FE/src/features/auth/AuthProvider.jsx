import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './auth-context.js'

const STAFF_TOKEN_KEY = 'cch_staff_token'
const STAFF_USER_KEY = 'cch_staff_user'

function parseJwtPayload(jwtToken) {
  if (!jwtToken || typeof jwtToken !== 'string') return null
  try {
    const parts = jwtToken.split('.')
    if (parts.length !== 3) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

export function isJwtExpired(jwtToken) {
  const parsed = parseJwtPayload(jwtToken)
  if (!parsed) return false
  if (typeof parsed.exp !== 'number') return false
  return Date.now() >= parsed.exp * 1000
}

function decodeJwtSecurityClaims(jwtToken) {
  const parsed = parseJwtPayload(jwtToken)
  const sec = parsed?.security
  if (!sec) return null
  return {
    username: sec.username || '',
    office: sec.userId || '',
    report_to: sec.parentUserId || '',
    user_level: String(sec.userLevelId ?? ''),
  }
}

function readStoredToken() {
  try {
    const token = window.sessionStorage.getItem(STAFF_TOKEN_KEY) || ''
    if (token && isJwtExpired(token)) {
      window.sessionStorage.removeItem(STAFF_TOKEN_KEY)
      window.sessionStorage.removeItem(STAFF_USER_KEY)
      return ''
    }
    return token
  } catch {
    return ''
  }
}

function readStoredUser() {
  try {
    const raw = window.sessionStorage.getItem(STAFF_USER_KEY)
    const stored = raw ? JSON.parse(raw) : null
    const token = readStoredToken()
    const claims = decodeJwtSecurityClaims(token)
    if (stored) {
      return {
        ...claims,
        ...stored,
        user_level: String(stored.user_level || stored.user_level_id || claims?.user_level || ''),
      }
    }
    return claims
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken)
  const [user, setUser] = useState(readStoredUser)

  const login = useCallback((nextToken, nextUser = null) => {
    const claims = decodeJwtSecurityClaims(nextToken)
    const mergedUser = nextUser
      ? {
          ...claims,
          ...nextUser,
          user_level: String(nextUser.user_level || nextUser.user_level_id || claims?.user_level || ''),
        }
      : claims

    try {
      window.sessionStorage.setItem(STAFF_TOKEN_KEY, nextToken)
      if (mergedUser) {
        window.sessionStorage.setItem(STAFF_USER_KEY, JSON.stringify(mergedUser))
      }
    } catch {
      // Storage can be unavailable; the in-memory session still works.
    }
    setToken(nextToken)
    setUser(mergedUser)
  }, [])

  const updateUser = useCallback((partialUser) => {
    setUser((prev) => {
      const next = {
        ...(prev || {}),
        ...partialUser,
      }
      if (partialUser?.user_level_id && !partialUser?.user_level) {
        next.user_level = String(partialUser.user_level_id)
      }
      try {
        window.sessionStorage.setItem(STAFF_USER_KEY, JSON.stringify(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }, [])

  const logout = useCallback(() => {
    try {
      window.sessionStorage.removeItem(STAFF_TOKEN_KEY)
      window.sessionStorage.removeItem(STAFF_USER_KEY)
    } catch {
      // Ignore storage failures; the in-memory session is cleared below.
    }
    setToken('')
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token), login, updateUser, logout }),
    [token, user, login, updateUser, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
