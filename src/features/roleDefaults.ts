
import {
  isSchoolScopedRole,
  roleLabels,
  rolePermissions,
  schoolPulseRoles,
} from './auth/permissions'

import type { SchoolPulseRole } from './auth/permissions'
import type { RoleDefinition, RoleScope } from './auth/roleTypes'

const getRoleScope = (role: SchoolPulseRole): RoleScope => {
  if (role === 'master_admin' || role === 'super_admin') {
    return 'platform'
  }

  if (role === 'ministry_admin') {
    return 'ministry'
  }

  if (isSchoolScopedRole(role)) {
    return 'school'
  }

  return 'user'
}

export const builtInRoleDefinitions: RoleDefinition[] =
  schoolPulseRoles.map((role: SchoolPulseRole): RoleDefinition => ({
    id: role,
    title: roleLabels[role],
    description: `Default role configuration for ${roleLabels[role]}.`,
    permissions: [...rolePermissions[role]],
    scope: getRoleScope(role),
    isBuiltIn: true,
    isActive: true,
  }))
