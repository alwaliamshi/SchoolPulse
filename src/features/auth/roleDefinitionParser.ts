import {
  roleAssignablePermissions,
  schoolPulseRoles,
  type Permission,
} from './permissions.ts'

import type { RoleDefinition, RoleScope } from './roleTypes.ts'

const roleAssignablePermissionSet = new Set<string>(roleAssignablePermissions)
const builtInRoleIds = new Set<string>(schoolPulseRoles)

const validScopes = new Set<RoleScope>([
  'platform',
  'ministry',
  'school',
  'user',
])

/**
 * Validates role data received from Firestore.
 * Unsupported or restricted permissions are ignored.
 */
export const parseRoleDefinition = (
  id: string,
  value: Record<string, unknown>,
): RoleDefinition | null => {
  if (
    typeof value.title !== 'string' ||
    typeof value.scope !== 'string' ||
    !validScopes.has(value.scope as RoleScope) ||
    !Array.isArray(value.permissions)
  ) {
    return null
  }

  const rolePermissions = value.permissions.filter(
    (permission): permission is Permission =>
      typeof permission === 'string' &&
      roleAssignablePermissionSet.has(permission),
  )

  const isBuiltIn = builtInRoleIds.has(id)

  return {
    id,
    title: value.title,
    description:
      typeof value.description === 'string' ? value.description : '',
    permissions: rolePermissions,
    scope: value.scope as RoleScope,
    isBuiltIn,
    isActive: typeof value.isActive === 'boolean' ? value.isActive : true,
    ...(value.createdAt ? { createdAt: value.createdAt as RoleDefinition['createdAt'] } : {}),
    ...(value.updatedAt ? { updatedAt: value.updatedAt as RoleDefinition['updatedAt'] } : {}),
  }
}
