import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { Permission, SchoolPulseRole } from './permissions'
import { useAuth } from './useAuth'

interface RequireAuthProps {
  children: ReactNode
  roles?: readonly SchoolPulseRole[]
  anyPermissions?: readonly Permission[]
  allPermissions?: readonly Permission[]
  loginPath?: string
  unauthorizedPath?: string
}

export function RequireAuth({
  children,
  roles,
  anyPermissions,
  allPermissions,
  loginPath = '/login',
  unauthorizedPath = '/unauthorized',
}: RequireAuthProps) {
  const location = useLocation()
  const auth = useAuth()

  if (auth.status === 'loading') {
    return null
  }

  if (auth.status === 'unauthenticated') {
    return <Navigate to={loginPath} replace state={{ from: location }} />
  }

  if (roles && !auth.hasRole(roles)) {
    return <Navigate to={unauthorizedPath} replace />
  }

  if (anyPermissions && !auth.canAny(anyPermissions)) {
    return <Navigate to={unauthorizedPath} replace />
  }

  if (allPermissions && !auth.canAll(allPermissions)) {
    return <Navigate to={unauthorizedPath} replace />
  }

  return children
}

