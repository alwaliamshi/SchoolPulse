
import {
  collection,
  getDocs,
} from 'firebase/firestore'

import { db } from '../../lib/firebase'
import { builtInRoleDefinitions } from '../roleDefaults'

import { parseRoleDefinition } from './roleDefinitionParser'

import type { RoleDefinition } from './roleTypes'

const ROLE_COLLECTION = 'roles'

/**
 * Loads role definitions from Firestore.
 *
 * Existing built-in roles remain available as fallbacks.
 * Firestore definitions override defaults with matching IDs.
 * Custom roles are included when their documents are valid.
 *
 * This function does not write to Firestore.
 */
export const getRoleDefinitions = async (): Promise<RoleDefinition[]> => {
  const snapshot = await getDocs(collection(db, ROLE_COLLECTION))

  const roleMap = new Map<string, RoleDefinition>(
    builtInRoleDefinitions.map((role) => [role.id, role]),
  )

  for (const roleDocument of snapshot.docs) {
    const role = parseRoleDefinition(
      roleDocument.id,
      roleDocument.data(),
    )

    if (role) {
      roleMap.set(role.id, role)
    }
  }

  return Array.from(roleMap.values()).sort((a, b) =>
    a.title.localeCompare(b.title),
  )
}

/**
 * Loads one role by its stable ID.
 */
export const getRoleDefinition = async (
  roleId: string,
): Promise<RoleDefinition | null> => {
  const roles = await getRoleDefinitions()
  return roles.find((role) => role.id === roleId) ?? null
}
