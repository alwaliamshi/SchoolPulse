
import type { Timestamp } from 'firebase/firestore'
import type { Permission, SchoolPulseRole } from './permissions'

export type RoleScope = 'platform' | 'ministry' | 'school' | 'user'

export interface RoleDefinition {
  /** Stable identifier used by user profiles and authorization. */
  id: string

  /** Name displayed throughout SchoolPulse. */
  title: string

  /** Optional explanation of the role's responsibilities. */
  description: string

  /** Permissions selected from the existing supported permission catalogue. */
  permissions: Permission[]

  /** Determines the intended administrative scope of the role. */
  scope: RoleScope

  /** True for the original built-in SchoolPulse roles. */
  isBuiltIn: boolean

  /** Inactive roles cannot be assigned to new users. */
  isActive: boolean

  createdAt?: Timestamp
  updatedAt?: Timestamp
}

/**
 * Identifies the original built-in roles.
 * Custom role identifiers will be validated separately.
 */
export type BuiltInRoleId = SchoolPulseRole

/** Firestore collection used for configurable role definitions. */
export const ROLE_COLLECTION = 'roles'
