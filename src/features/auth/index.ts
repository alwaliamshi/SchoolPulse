export { AuthProvider } from './AuthProvider'
export { PermissionGate } from './PermissionGate'
export { RequireAuth } from './RequireAuth'
export { useAuth } from './useAuth'
export type { AuthContextValue, AuthStatus } from './authContext'
export type { AuthSession, SchoolPulseUserProfile, SignInCredentials, UserStatus } from './authTypes'
export {
  getRolePermissions,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
  isMinistryScopedRole,
  isSchoolLeadershipRole,
  isSchoolPulseRole,
  isSchoolScopedRole,
  permissions,
  roleLabels,
  rolePermissions,
  schoolLeadershipRoles,
  schoolPulseRoles,
  schoolScopedRoles,
  supportedPermissions,
  teacherWorkflowPermissions,
} from './permissions'
export type { Permission, SchoolPulseRole } from './permissions'
