
import type { SchoolPulseUserProfile } from './authTypes.ts'
import {
  hasPermission,
  teacherWorkflowPermissions,
  type Permission,
  type TeacherWorkflowPermission,
} from './permissions.ts'

const teacherWorkflowPermissionSet = new Set<string>(
  teacherWorkflowPermissions,
)

const isTeacherWorkflowPermission = (
  permission: Permission,
): permission is TeacherWorkflowPermission =>
  teacherWorkflowPermissionSet.has(permission)

export const canUser = (
  profile: SchoolPulseUserProfile,
  permission: Permission,
): boolean => {
  if (profile.status !== 'active') {
    return false
  }

  if (isTeacherWorkflowPermission(permission)) {
    return profile.permissions?.includes(permission) ?? false
  }

  return hasPermission(profile.role, permission)
}

export const canUserAny = (
  profile: SchoolPulseUserProfile,
  requiredPermissions: readonly Permission[],
): boolean =>
  requiredPermissions.some((permission) => canUser(profile, permission))

export const canUserAll = (
  profile: SchoolPulseUserProfile,
  requiredPermissions: readonly Permission[],
): boolean =>
  requiredPermissions.every((permission) => canUser(profile, permission))

export const canUserInSchool = (
  profile: SchoolPulseUserProfile,
  permission: Permission,
  schoolId: string,
): boolean => {
  if (
    typeof schoolId !== 'string' ||
    schoolId.trim().length === 0 ||
    !profile.schoolId ||
    profile.schoolId !== schoolId
  ) {
    return false
  }

  return canUser(profile, permission)
}
