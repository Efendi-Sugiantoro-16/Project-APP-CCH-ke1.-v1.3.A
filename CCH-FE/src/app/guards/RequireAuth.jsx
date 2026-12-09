import { useContext, useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { AuthContext } from '../../features/auth/auth-context.js'
import { isJwtExpired } from '../../features/auth/AuthProvider.jsx'

/** Redirects unauthenticated or expired-token visitors to the staff login page. */
export function RequireAuth({ children }) {
  const { token, logout } = useContext(AuthContext)
  const location = useLocation()
  const expired = Boolean(token) && isJwtExpired(token)

  useEffect(() => {
    if (expired) {
      logout()
    }
  }, [expired, logout])

  if (!token || expired) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  return children ?? <Outlet />
}