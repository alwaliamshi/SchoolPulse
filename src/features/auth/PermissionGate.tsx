import type { ReactNode } from 'react'
import type { Permission, SchoolPulseRole } from './permissions'
import { useAuth } from './useAuth'

interface PermissionGateProps {
  children: ReactNode
  fallback?: ReactNode
  roles?: readonly SchoolPulseRole[]
  anyPermissions?: readonly Permission[]
  allPermissions?: readonly Permission[]
}

export function PermissionGate({
  children,
  fallback = null,
  roles,
  anyPermissions,
  allPermissions,
}: PermissionGateProps) {
  const auth = useAuth()

  if (auth.status !== 'authenticated') {
    return fallback
  }

  if (roles && !auth.hasRole(roles)) {
    return fallback
  }

  if (anyPermissions && !auth.canAny(anyPermissions)) {
    return fallback
  }

  if (allPermissions && !auth.canAll(allPermissions)) {
    return fallback
  }

  return children
}

