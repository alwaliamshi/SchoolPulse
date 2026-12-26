import type { SchoolPulseUserProfile, UserStatus } from './authTypes.ts'
import { userStatuses } from './authTypes.ts'
import {
  isSchoolPulseRole,
  supportedPermissions,
  teacherWorkflowPermissions,
  type TeacherWorkflowPermission,
} from './permissions.ts'

const userStatusSet = new Set<string>(userStatuses)
const supportedPermissionSet = new Set<string>(supportedPermissions)
const directTeacherPermissionSet = new Set<string>(teacherWorkflowPermissions)

const isUserStatus = (value: unknown): value is UserStatus =>
  typeof value === 'string' && userStatusSet.has(value)

const isDirectTeacherPermission = (
  value: unknown,
): value is TeacherWorkflowPermission =>
  typeof value === 'string' &&
  supportedPermissionSet.has(value) &&
  directTeacherPermissionSet.has(value)

const parseDirectPermissions = (
  data: Record<string, unknown>,
): TeacherWorkflowPermission[] => {
  if (!Object.prototype.hasOwnProperty.call(data, 'permissions')) {
    return []
  }

  if (!Array.isArray(data.permissions)) {
    throw new Error('User profile permissions must be an array.')
  }

  const permissions: TeacherWorkflowPermission[] = []

  for (const permission of data.permissions) {
    if (!isDirectTeacherPermission(permission)) {
      throw new Error('User profile contains an invalid direct permission.')
    }

    permissions.push(permission)
  }

  return permissions
}

export const parseUserProfile = (
  firebaseUid: string,
  value: unknown,
): SchoolPulseUserProfile => {
  if (typeof firebaseUid !== 'string' || firebaseUid.trim().length === 0) {
    throw new Error('Firebase UID is required to parse a user profile.')
  }

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('User profile is empty or invalid.')
  }

  const data = value as Record<string, unknown>

  if (typeof data.authUid !== 'string' || data.authUid.trim().length === 0) {
    throw new Error('User profile is missing authUid.')
  }

  if (data.authUid !== firebaseUid) {
    throw new Error('User profile authUid does not match the Firebase UID.')
  }

  if (
    typeof data.displayName !== 'string' ||
    data.displayName.trim().length === 0
  ) {
    throw new Error('User profile is missing or has an empty displayName.')
  }

  if (typeof data.email !== 'string' || data.email.trim().length === 0) {
    throw new Error('User profile is missing or has an empty email.')
  }

  if (typeof data.role !== 'string' || !isSchoolPulseRole(data.role)) {
    throw new Error('User profile has an invalid SchoolPulse role.')
  }

  if (!isUserStatus(data.status)) {
    throw new Error('User profile has an invalid account status.')
  }

  if (
    Object.prototype.hasOwnProperty.call(data, 'schoolId') &&
    (typeof data.schoolId !== 'string' || data.schoolId.trim().length === 0)
  ) {
    throw new Error('User profile has an invalid schoolId.')
  }

  return {
    ...(data as Omit<SchoolPulseUserProfile, 'id'>),
    id: firebaseUid,
    authUid: data.authUid,
    displayName: data.displayName,
    email: data.email,
    role: data.role,
    status: data.status,
    permissions: parseDirectPermissions(data),
  }
}
